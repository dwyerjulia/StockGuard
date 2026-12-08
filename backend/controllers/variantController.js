const db = require('../config/database');

const getVariants = async (req, res) => {
    try {
        const [variants] = await db.query(`
            SELECT
                v.variant_id,
                v.product_id,
                p.name,
                p.description,
                p.category,
                p.price,
                p.image_url,
                v.sku,
                v.size,
                v.colour,
                v.stock_quantity,
                v.low_stock_threshold,
                CASE
                    WHEN v.stock_quantity = 0
                        THEN 'Out of Stock'
                    WHEN v.stock_quantity <= v.low_stock_threshold
                        THEN 'Low Stock'
                    ELSE 'In Stock'
                END AS inventory_status
            FROM product_variants v
            INNER JOIN products p
                ON v.product_id = p.product_id
            WHERE p.is_active = TRUE
            ORDER BY p.name, v.variant_id
        `);

        res.status(200).json(variants);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve product variants'
        });
    }
};

const getVariantById = async (req, res) => {
    try {
        const { id } = req.params;

        const [variants] = await db.execute(`
            SELECT
                v.*,
                p.name,
                p.description,
                p.category,
                p.price,
                p.image_url
            FROM product_variants v
            INNER JOIN products p
                ON v.product_id = p.product_id
            WHERE v.variant_id = ?
            AND p.is_active = TRUE
        `, [id]);

        if (variants.length === 0) {
            return res.status(404).json({
                message: 'Product variant not found'
            });
        }

        res.status(200).json(variants[0]);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve product variant'
        });
    }
};

module.exports = {
    getVariants,
    getVariantById
};