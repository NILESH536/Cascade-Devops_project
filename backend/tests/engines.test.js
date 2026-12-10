const test = require('node:test');
const assert = require('node:assert/strict');

const { computeDegree, computePath, validateCycle } = require('../src/engines/graphEngine');
const { computeAmplification, computeDeadlineBudget, computeCapacity, runSimulation } = require('../src/engines/simulationEngine');
const { detectDangerousConfigs } = require('../src/utils/detectDangerousConfigs');

test('graphEngine: computeDegree, computePath, validateCycle', () => {
  const nodes = [{ id: 'A' }, { id: 'B' }, { id: 'C' }];
  const edges = [
    { id: 'A->B', source: 'A', target: 'B' },
    { id: 'B->C', source: 'B', target: 'C' },
  ];

  const deg = computeDegree(nodes, edges);
  assert.equal(deg.A.outDegree, 1);
  assert.equal(deg.B.inDegree, 1);
  assert.equal(deg.C.outDegree, 0);

  const paths = computePath(nodes, edges, 'A', 'C');
  assert.deepEqual(paths, [['A', 'B', 'C']]);

  assert.equal(validateCycle(nodes, edges).hasCycle, false);

  const cyclicEdges = [...edges, { id: 'C->A', source: 'C', target: 'A' }];
  assert.equal(validateCycle(nodes, cyclicEdges).hasCycle, true);
});

test('simulationEngine: 2-service cascade with 2 retries yields amplification 3', () => {
  const graph = {
    nodes: [{ id: 'gateway', capacityRps: 500 }, { id: 'orders', capacityRps: 200 }],
    edges: [{ id: 'e1', source: 'gateway', target: 'orders' }],
  };
  const policyConfig = {
    edges: {
      e1: { timeoutMs: 1000, retries: 2, backoffMs: 100, jitter: 0.1, deadlineMs: 5000 },
    },
  };
  const scenario = { entryServiceId: 'gateway', baseRps: 100, failureRate: 1.0, globalDeadlineMs: 5000 };

  const amp = computeAmplification(graph, policyConfig, scenario);
  assert.equal(amp.perEdgeAttempts.e1, 3);
  assert.equal(amp.amplificationFactor, 3);

  const deadline = computeDeadlineBudget(graph, policyConfig, scenario);
  assert.equal(deadline.violations.length, 0);

  const cap = computeCapacity(graph, policyConfig, scenario);
  assert.equal(cap.utilizationPerService.orders, 150);
  assert.equal(cap.bottlenecks.length, 1);
});

test('simulationEngine: seeded runSimulation is deterministic', () => {
  const graph = {
    nodes: [{ id: 'A' }, { id: 'B' }],
    edges: [{ id: 'A->B', source: 'A', target: 'B' }],
  };
  const run1 = runSimulation(graph, {}, { entryServiceId: 'A' }, 12345);
  const run2 = runSimulation(graph, {}, { entryServiceId: 'A' }, 12345);
  assert.equal(run1.jitterSample, run2.jitterSample);
  assert.equal(run1.amplificationFactor, run2.amplificationFactor);
});

test('detectDangerousConfigs: flags excessive retries, zero jitter, and deadline exceeded', () => {
  const graph = {
    nodes: [{ id: 'A' }, { id: 'B' }],
    edges: [{ id: 'e1', source: 'A', target: 'B' }],
  };
  const policyConfig = {
    edges: {
      e1: { timeoutMs: 2000, retries: 5, backoffMs: 200, jitter: 0, deadlineMs: 3000 },
    },
  };
  const flags = detectDangerousConfigs(policyConfig, graph);
  const codes = flags.map((f) => f.code);
  assert.ok(codes.includes('EXCESSIVE_RETRIES'));
  assert.ok(codes.includes('NO_JITTER'));
  assert.ok(codes.includes('DEADLINE_EXCEEDED'));
});
