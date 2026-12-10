const Graph = require('../models/graphModel');
const { computeDegree, validateCycle } = require('../engines/graphEngine');

async function listGraphs(req, res, next) {
  try {
    const graphs = await Graph.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    return res.json({ graphs });
  } catch (err) {
    return next(err);
  }
}

async function createGraph(req, res, next) {
  try {
    const { name, description, nodes = [], edges = [] } = req.body;
    if (!name) return res.status(400).json({ error: 'Graph name is required.' });
    const graph = await Graph.create({
      userId: req.user._id,
      name,
      description,
      nodes,
      edges,
    });
    return res.status(201).json({
      graph,
      analysis: {
        degrees: computeDegree(nodes, edges),
        cycle: validateCycle(nodes, edges),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateGraph(req, res, next) {
  try {
    const { name, description, nodes, edges } = req.body;
    const graph = await Graph.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { ...(name !== undefined && { name }), ...(description !== undefined && { description }), ...(nodes !== undefined && { nodes }), ...(edges !== undefined && { edges }) },
      { new: true }
    );
    if (!graph) return res.status(404).json({ error: 'Graph not found.' });
    return res.json({
      graph,
      analysis: {
        degrees: computeDegree(graph.nodes, graph.edges),
        cycle: validateCycle(graph.nodes, graph.edges),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteGraph(req, res, next) {
  try {
    const graph = await Graph.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!graph) return res.status(404).json({ error: 'Graph not found.' });
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listGraphs, createGraph, updateGraph, deleteGraph };
