const express = require('express');

const {
    getVariants,
    getVariantById
} = require('../controllers/variantController');

const {
    requireAuth
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', getVariants);

router.get('/:id', getVariantById);

module.exports = router;