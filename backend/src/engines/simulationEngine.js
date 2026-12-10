/**
 * Deterministic Simulation Engine for CascadeGuard.
 * Implements computeAmplification(), computeDeadlineBudget(), computeCapacity(),
 * and seed-based deterministic simulation runs.
 */

/**
 * Mulberry32 PRNG for deterministic seeded runs.
 * @param {number} seed
 * @returns {() => number}
 */
function createSeededRng(seed) {
  let state = (Number(seed) || 1) >>> 0;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Compute retry amplification factor across the dependency graph.
 * In a cascade, each downstream edge multiplies incoming attempts by (1 + retries).
 * @param {object} graph - { nodes, edges }
 * @param {object} policyConfig - { edges: Record<edgeId, { retries, timeoutMs, backoffMs, jitter, deadlineMs }> }
 * @param {object} scenario - { entryServiceId, baseRps, failureRate }
 * @returns {{ amplificationFactor: number, perEdgeAttempts: Record<string, number> }}
 */
function computeAmplification(graph = {}, policyConfig = {}, scenario = {}) {
  const nodes = graph.nodes || [];
  const edges = graph.edges || [];
  const edgePolicies = policyConfig.edges || {};
  const entryId = scenario.entryServiceId || (nodes[0] && nodes[0].id);
  const failureRate = scenario.failureRate ?? 1.0;

  const perEdgeAttempts = {};
  const nodeLoad = {};
  for (const n of nodes) nodeLoad[n.id] = 0;
  if (entryId) nodeLoad[entryId] = 1;

  // Topological / BFS propagation (bounded by nodes.length to stay safe on cycles)
  const queue = entryId ? [entryId] : [];
  const visits = new Map();

  while (queue.length > 0) {
    const current = queue.shift();
    const count = (visits.get(current) || 0) + 1;
    if (count > nodes.length + 1) continue;
    visits.set(current, count);

    const outgoing = edges.filter((e) => e.source === current);
    for (const edge of outgoing) {
      const edgeId = edge.id || `${edge.source}->${edge.target}`;
      const policy = edgePolicies[edgeId] || {};
      const retries = Math.max(0, Number(policy.retries ?? 2));
      const multiplier = 1 + retries * failureRate;
      const attempts = Number((nodeLoad[current] * multiplier).toFixed(4));

      perEdgeAttempts[edgeId] = attempts;
      nodeLoad[edge.target] = Number(((nodeLoad[edge.target] || 0) + attempts).toFixed(4));
      queue.push(edge.target);
    }
  }

  const totalAttempts = Object.values(perEdgeAttempts).reduce((acc, v) => acc + v, 0);
  const amplificationFactor = edges.length > 0
    ? Number(Math.max(1, totalAttempts / edges.length).toFixed(4))
    : 1;

  return { amplificationFactor, perEdgeAttempts };
}

/**
 * Compute deadline budget consumption along call paths.
 * @param {object} graph
 * @param {object} policyConfig
 * @param {object} scenario
 * @returns {{ deadlineConsumedPct: number, violations: Array<{ edgeId: string, worstCaseMs: number, deadlineMs: number }> }}
 */
function computeDeadlineBudget(graph = {}, policyConfig = {}, scenario = {}) {
  const edges = graph.edges || [];
  const edgePolicies = policyConfig.edges || {};
  const globalDeadlineMs = Number(scenario.globalDeadlineMs ?? 5000);

  let totalWorstCaseMs = 0;
  const violations = [];

  for (const edge of edges) {
    const edgeId = edge.id || `${edge.source}->${edge.target}`;
    const policy = edgePolicies[edgeId] || {};
    const timeoutMs = Number(policy.timeoutMs ?? 2000);
    const retries = Math.max(0, Number(policy.retries ?? 2));
    const backoffMs = Number(policy.backoffMs ?? 100);
    const deadlineMs = Number(policy.deadlineMs ?? globalDeadlineMs);

    const worstCaseMs = timeoutMs * (1 + retries) + backoffMs * retries;
    totalWorstCaseMs += worstCaseMs;

    if (worstCaseMs > deadlineMs) {
      violations.push({ edgeId, worstCaseMs, deadlineMs });
    }
  }

  const deadlineConsumedPct = globalDeadlineMs > 0
    ? Number(((totalWorstCaseMs / globalDeadlineMs) * 100).toFixed(2))
    : 0;

  return { deadlineConsumedPct, violations };
}

/**
 * Compute per-service utilization and identify capacity bottlenecks.
 * @param {object} graph
 * @param {object} policyConfig
 * @param {object} scenario
 * @returns {{ bottlenecks: Array<{ serviceId: string, utilizationPct: number }>, utilizationPerService: Record<string, number> }}
 */
function computeCapacity(graph = {}, policyConfig = {}, scenario = {}) {
  const nodes = graph.nodes || [];
  const baseRps = Number(scenario.baseRps ?? 100);
  const { perEdgeAttempts } = computeAmplification(graph, policyConfig, scenario);
  const edges = graph.edges || [];

  const incomingMultiplier = {};
  for (const n of nodes) incomingMultiplier[n.id] = 1;
  for (const edge of edges) {
    const edgeId = edge.id || `${edge.source}->${edge.target}`;
    incomingMultiplier[edge.target] = Math.max(
      incomingMultiplier[edge.target] || 1,
      perEdgeAttempts[edgeId] || 1
    );
  }

  const utilizationPerService = {};
  const bottlenecks = [];

  for (const node of nodes) {
    const capacityRps = Number(node.capacityRps ?? node.data?.capacityRps ?? 250);
    const effectiveRps = baseRps * (incomingMultiplier[node.id] || 1);
    const utilizationPct = capacityRps > 0
      ? Number(((effectiveRps / capacityRps) * 100).toFixed(2))
      : 100;

    utilizationPerService[node.id] = utilizationPct;
    if (utilizationPct >= 85) {
      bottlenecks.push({ serviceId: node.id, utilizationPct });
    }
  }

  return { bottlenecks, utilizationPerService };
}

/**
 * Run full deterministic simulation with optional seed.
 * @param {object} graph
 * @param {object} policyConfig
 * @param {object} scenario
 * @param {number} [seed=42]
 */
function runSimulation(graph, policyConfig, scenario = {}, seed = 42) {
  const rng = createSeededRng(seed);
  const jitterSample = Number((rng() * 0.05).toFixed(5));

  const amplification = computeAmplification(graph, policyConfig, scenario);
  const deadline = computeDeadlineBudget(graph, policyConfig, scenario);
  const capacity = computeCapacity(graph, policyConfig, scenario);

  return {
    seed,
    jitterSample,
    ...amplification,
    ...deadline,
    ...capacity,
    simulatedAt: new Date().toISOString(),
  };
}

module.exports = {
  createSeededRng,
  computeAmplification,
  computeDeadlineBudget,
  computeCapacity,
  runSimulation,
};
