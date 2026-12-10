const mongoose = require('mongoose');
const app = require('./app');

async function startServer() {
  const port = Number(process.env.PORT || 5000);
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cascadeguard';

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.warn('MongoDB connection failed (running in degraded mode):', err.message);
  }

  return app.listen(port, () => {
    console.log(`CascadeGuard API listening on port ${port}`);
  });
}

module.exports = { startServer };
