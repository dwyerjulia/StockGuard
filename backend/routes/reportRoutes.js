const express = require('express');

const {
    getReportSummary,
    getBlockedSales,
    getAdjustmentReport,
    getDailyReport
} = require('../controllers/reportController');

const {
    requireAuth,
    requireManager
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.use(requireManager);

router.get('/summary', getReportSummary);

router.get('/blocked-sales', getBlockedSales);

router.get('/adjustments', getAdjustmentReport);

router.get('/daily', getDailyReport);

module.exports = router;