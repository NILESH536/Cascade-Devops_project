const express = require('express');
const cors = require('cors');
const passport = require('passport');
const { configurePassport } = require('./config/passportConfig');
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const graphRoutes = require('./routes/graphRoutes');
const policyRoutes = require('./routes/policyRoutes');
const experimentRoutes = require('./routes/experimentRoutes');
const simulateRoutes = require('./routes/simulateRoutes');

const app = express();
app.use(cors());
app.use(express.json());

configurePassport(passport);
app.use(passport.initialize());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'cascadeguard-api', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/graph', graphRoutes);
app.use('/api/policy', policyRoutes);
app.use('/api/experiment', experimentRoutes);
app.use('/api/simulate', simulateRoutes);

app.use(errorHandler);

module.exports = app;
