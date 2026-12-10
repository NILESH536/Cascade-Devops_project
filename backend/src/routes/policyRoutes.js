const express = require('express');
const { listPolicies, createPolicy, updatePolicy } = require('../controllers/policyCtrl');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.get('/', listPolicies);
router.post('/', createPolicy);
router.put('/:id', updatePolicy);

module.exports = router;
