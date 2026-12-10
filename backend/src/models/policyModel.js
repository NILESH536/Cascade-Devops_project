const mongoose = require('mongoose');

const policySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    graphId: { type: mongoose.Schema.Types.ObjectId, ref: 'Graph', required: true },
    name: { type: String, required: true, trim: true },
    edges: { type: mongoose.Schema.Types.Mixed, default: {} },
    dangerousFlags: { type: Array, default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Policy', policySchema);
