const express = require('express');

const {
    getProducts,
    getProductById
} = require('../controllers/productController');

const {
    requireAuth
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', getProducts);

router.get('/:id', getProductById);

module.exports = router;