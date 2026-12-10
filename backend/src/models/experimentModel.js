const mongoose = require('mongoose');

const experimentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    graphId: { type: mongoose.Schema.Types.ObjectId, ref: 'Graph', required: true },
    policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Policy' },
    name: { type: String, required: true, trim: true },
    seed: { type: Number, default: 42 },
    scenario: { type: mongoose.Schema.Types.Mixed, default: {} },
    results: { type: mongoose.Schema.Types.Mixed, default: null },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Experiment', experimentSchema);
