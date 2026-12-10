/**
 * Pure graph operations for CascadeGuard Dependency Graph Engine.
 */

/**
 * Compute in-degree and out-degree for every node in the graph.
 * @param {Array<{id: string}>} nodes
 * @param {Array<{source: string, target: string}>} edges
 * @returns {Record<string, {inDegree: number, outDegree: number}>}
 */
function computeDegree(nodes = [], edges = []) {
  const degrees = {};
  for (const node of nodes) {
    degrees[node.id] = { inDegree: 0, outDegree: 0 };
  }
  for (const edge of edges) {
    if (degrees[edge.source]) degrees[edge.source].outDegree += 1;
    if (degrees[edge.target]) degrees[edge.target].inDegree += 1;
  }
  return degrees;
}

/**
 * Find all simple paths between sourceId and targetId using DFS.
 * @param {Array<{id: string}>} nodes
 * @param {Array<{source: string, target: string}>} edges
 * @param {string} sourceId
 * @param {string} targetId
 * @returns {Array<Array<string>>}
 */
function computePath(nodes = [], edges = [], sourceId, targetId) {
  const adj = new Map();
  for (const node of nodes) adj.set(node.id, []);
  for (const edge of edges) {
    if (adj.has(edge.source)) adj.get(edge.source).push(edge.target);
  }

  const paths = [];
  function dfs(current, visited, path) {
    if (current === targetId) {
      paths.push([...path]);
      return;
    }
    const neighbors = adj.get(current) || [];
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        path.push(next);
        dfs(next, visited, path);
        path.pop();
        visited.delete(next);
      }
    }
  }

  if (adj.has(sourceId)) {
    dfs(sourceId, new Set([sourceId]), [sourceId]);
  }
  return paths;
}

/**
 * Detect whether the directed graph contains any cycles.
 * @param {Array<{id: string}>} nodes
 * @param {Array<{source: string, target: string}>} edges
 * @returns {{hasCycle: boolean, cycleNodes: Array<string>}}
 */
function validateCycle(nodes = [], edges = []) {
  const adj = new Map();
  for (const node of nodes) adj.set(node.id, []);
  for (const edge of edges) {
    if (adj.has(edge.source)) adj.get(edge.source).push(edge.target);
  }

  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map();
  for (const node of nodes) color.set(node.id, WHITE);

  const cycleNodes = [];

  function dfs(u) {
    color.set(u, GRAY);
    for (const v of adj.get(u) || []) {
      if (color.get(v) === GRAY) {
        cycleNodes.push(v);
        return true;
      }
      if (color.get(v) === WHITE && dfs(v)) {
        return true;
      }
    }
    color.set(u, BLACK);
    return false;
  }

  for (const node of nodes) {
    if (color.get(node.id) === WHITE) {
      if (dfs(node.id)) {
        return { hasCycle: true, cycleNodes };
      }
    }
  }
  return { hasCycle: false, cycleNodes: [] };
}

module.exports = {
  computeDegree,
  computePath,
  validateCycle,
};
