const express = require('express');

const {
    createSale,
    getSales,
    getSaleById
} = require('../controllers/saleController');

const {
    requireAuth,
    requireManager
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.post('/', createSale);

router.get('/', requireManager, getSales);

router.get('/:id', requireManager, getSaleById);

module.exports = router;