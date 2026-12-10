const express = require('express');
const { simulate } = require('../controllers/experimentCtrl');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', requireAuth, simulate);

module.exports = router;
