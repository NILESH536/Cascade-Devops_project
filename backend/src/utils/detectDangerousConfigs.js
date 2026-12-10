/**
 * Detect dangerous timeout, retry, backoff, and deadline configurations.
 * @param {object} policyConfig - { edges: Record<edgeId, { timeoutMs, retries, backoffMs, jitter, deadlineMs }> }
 * @param {object} graph - { nodes, edges }
 * @returns {Array<{ edgeId: string, severity: 'high'|'medium'|'low', code: string, message: string }>}
 */
function detectDangerousConfigs(policyConfig = {}, graph = {}) {
  const flags = [];
  const edges = graph.edges || [];
  const edgePolicies = policyConfig.edges || {};

  for (const edge of edges) {
    const edgeId = edge.id || `${edge.source}->${edge.target}`;
    const policy = edgePolicies[edgeId];
    if (!policy) continue;

    const timeoutMs = Number(policy.timeoutMs ?? 2000);
    const retries = Number(policy.retries ?? 0);
    const backoffMs = Number(policy.backoffMs ?? 0);
    const jitter = Number(policy.jitter ?? 0);
    const deadlineMs = Number(policy.deadlineMs ?? 5000);

    if (retries > 3) {
      flags.push({
        edgeId,
        severity: 'high',
        code: 'EXCESSIVE_RETRIES',
        message: `Edge ${edgeId} has ${retries} retries (>3), risking a retry storm.`,
      });
    }

    if (retries > 0 && jitter === 0) {
      flags.push({
        edgeId,
        severity: 'medium',
        code: 'NO_JITTER',
        message: `Edge ${edgeId} has retries enabled with jitter=0, risking synchronized thundering herds.`,
      });
    }

    const worstCaseMs = timeoutMs * (1 + retries) + backoffMs * retries;
    if (worstCaseMs > deadlineMs) {
      flags.push({
        edgeId,
        severity: 'high',
        code: 'DEADLINE_EXCEEDED',
        message: `Edge ${edgeId} worst-case latency (${worstCaseMs}ms) exceeds deadline (${deadlineMs}ms).`,
      });
    }
  }

  return flags;
}

module.exports = { detectDangerousConfigs };
