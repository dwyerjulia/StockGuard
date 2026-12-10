const express = require('express');

const {
    getInventory,
    createCorrectionRequest,
    getCorrectionRequests
} = require('../controllers/inventoryController');

const {
    requireAuth,
    requireManager
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get(
    '/inventory',
    requireManager,
    getInventory
);

router.post(
    '/corrections',
    createCorrectionRequest
);

router.get(
    '/corrections',
    requireManager,
    getCorrectionRequests
);

module.exports = router;