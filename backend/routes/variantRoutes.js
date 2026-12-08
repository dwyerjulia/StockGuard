const express = require('express');
const router = express.Router();

const {
    getVariants,
    getVariantById
} = require('../controllers/variantController');

router.get('/', getVariants);

router.get('/:id', getVariantById);

module.exports = router;