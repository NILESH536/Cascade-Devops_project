const mongoose = require('mongoose');

const graphSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    nodes: { type: Array, default: [] },
    edges: { type: Array, default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Graph', graphSchema);
