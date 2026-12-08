const db = require('../config/database');

const getProducts = async (req, res) => {
    try {
        const [products] = await db.query(`
            SELECT *
            FROM products
            WHERE is_active = TRUE
            ORDER BY name
        `);

        res.status(200).json(products);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve products'
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const [products] = await db.execute(`
            SELECT *
            FROM products
            WHERE product_id = ?
            AND is_active = TRUE
        `, [id]);

        if (products.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json(products[0]);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve product'
        });
    }
};

module.exports = {
    getProducts,
    getProductById
};