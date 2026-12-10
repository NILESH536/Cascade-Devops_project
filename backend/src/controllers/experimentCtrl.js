const Experiment = require('../models/experimentModel');
const Graph = require('../models/graphModel');
const { runSimulation } = require('../engines/simulationEngine');

async function listExperiments(req, res, next) {
  try {
    const experiments = await Experiment.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ experiments });
  } catch (err) {
    return next(err);
  }
}

async function createExperiment(req, res, next) {
  try {
    const { graphId, policyId, name, seed = 42, scenario = {} } = req.body;
    if (!graphId || !name) {
      return res.status(400).json({ error: 'graphId and name are required.' });
    }
    const experiment = await Experiment.create({
      userId: req.user._id,
      graphId,
      policyId,
      name,
      seed,
      scenario,
      status: 'pending',
    });
    return res.status(201).json({ experiment });
  } catch (err) {
    return next(err);
  }
}

async function simulate(req, res, next) {
  try {
    const { graphId, policyConfig = {}, scenario = {}, seed = 42, experimentId } = req.body;
    const graph = await Graph.findOne({ _id: graphId, userId: req.user._id });
    if (!graph) return res.status(404).json({ error: 'Graph not found.' });

    const results = runSimulation(graph, policyConfig, scenario, seed);

    if (experimentId) {
      await Experiment.findOneAndUpdate(
        { _id: experimentId, userId: req.user._id },
        { results, status: 'completed', seed, scenario }
      );
    }

    return res.json({ results });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listExperiments, createExperiment, simulate };
