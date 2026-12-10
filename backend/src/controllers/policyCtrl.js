const Policy = require('../models/policyModel');
const Graph = require('../models/graphModel');
const { detectDangerousConfigs } = require('../utils/detectDangerousConfigs');

async function listPolicies(req, res, next) {
  try {
    const policies = await Policy.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    return res.json({ policies });
  } catch (err) {
    return next(err);
  }
}

async function createPolicy(req, res, next) {
  try {
    const { graphId, name, edges = {} } = req.body;
    if (!graphId || !name) {
      return res.status(400).json({ error: 'graphId and name are required.' });
    }
    const graph = await Graph.findOne({ _id: graphId, userId: req.user._id });
    if (!graph) return res.status(404).json({ error: 'Graph not found.' });

    const dangerousFlags = detectDangerousConfigs({ edges }, graph);
    const policy = await Policy.create({
      userId: req.user._id,
      graphId,
      name,
      edges,
      dangerousFlags,
    });
    return res.status(201).json({ policy, dangerousFlags });
  } catch (err) {
    return next(err);
  }
}

async function updatePolicy(req, res, next) {
  try {
    const { name, edges } = req.body;
    const existing = await Policy.findOne({ _id: req.params.id, userId: req.user._id });
    if (!existing) return res.status(404).json({ error: 'Policy not found.' });

    const graph = await Graph.findOne({ _id: existing.graphId, userId: req.user._id });
    const nextEdges = edges !== undefined ? edges : existing.edges;
    const dangerousFlags = detectDangerousConfigs({ edges: nextEdges }, graph || {});

    existing.name = name !== undefined ? name : existing.name;
    existing.edges = nextEdges;
    existing.dangerousFlags = dangerousFlags;
    await existing.save();

    return res.json({ policy: existing, dangerousFlags });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listPolicies, createPolicy, updatePolicy };
