const express = require('express');
const { listExperiments, createExperiment } = require('../controllers/experimentCtrl');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.get('/', listExperiments);
router.post('/', createExperiment);

module.exports = router;
