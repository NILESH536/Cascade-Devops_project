const express = require('express');
const { listGraphs, createGraph, updateGraph, deleteGraph } = require('../controllers/graphCtrl');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.get('/', listGraphs);
router.post('/', createGraph);
router.put('/:id', updateGraph);
router.delete('/:id', deleteGraph);

module.exports = router;
