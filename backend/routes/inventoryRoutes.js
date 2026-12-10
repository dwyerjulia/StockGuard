const express = require('express');

const {
    getInventory,
    createCorrectionRequest,
    getCorrectionRequests,
    approveCorrectionRequest,
    rejectCorrectionRequest
} = require('../controllers/inventoryController');

const {
    requireAuth,
    requireManager
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get(
    '/inventory',
    requireAuth,
    requireManager,
    getInventory
);

router.post(
    '/corrections',
    requireAuth,
    createCorrectionRequest
);

router.get(
    '/corrections',
    requireAuth,
    requireManager,
    getCorrectionRequests
);

router.patch(
    '/corrections/:id/approve',
    requireAuth,
    requireManager,
    approveCorrectionRequest
);

router.patch(
    '/corrections/:id/reject',
    requireAuth,
    requireManager,
    rejectCorrectionRequest
);

module.exports = router;