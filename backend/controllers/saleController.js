const db = require('../config/database');

const createSale = async (req, res) => {
    const { items } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: 'The shopping cart is empty'
        });
    }

    const cart = new Map();

    for (const item of items) {
        if (
            !item ||
            !Number.isSafeInteger(item.variant_id) ||
            item.variant_id <= 0 ||
            !Number.isSafeInteger(item.quantity) ||
            item.quantity <= 0 ||
            item.quantity > 2147483647
        ) {
            return res.status(400).json({
                message: 'Invalid product or quantity'
            });
        }

        const currentQuantity = cart.get(item.variant_id) || 0;
        const newQuantity = currentQuantity + item.quantity;

        if (newQuantity > 2147483647) {
            return res.status(400).json({
                message: 'Invalid total quantity'
            });
        }

        cart.set(item.variant_id, newQuantity);
    }

    const cartItems = Array.from(cart, ([variant_id, quantity]) => ({
        variant_id,
        quantity
    })).sort((a, b) => a.variant_id - b.variant_id);

    let connection;
    let transactionStarted = false;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        const [users] = await connection.execute(`
            SELECT user_id
            FROM users
            WHERE email = ?
            AND is_active = TRUE
            AND role = 'employee'
        `, ['employee@stockguard.com']);

        if (users.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(400).json({
                message: 'Demo employee account not found'
            });
        }

        const userId = users[0].user_id;

        let totalCents = 0;

        const saleItems = [];
        const blockedItems = [];

        for (const item of cartItems) {
            const [variants] = await connection.execute(`
                SELECT
                    v.variant_id,
                    v.sku,
                    v.stock_quantity,
                    p.name,
                    p.price
                FROM product_variants v
                INNER JOIN products p
                    ON v.product_id = p.product_id
                WHERE v.variant_id = ?
                AND p.is_active = TRUE
                FOR UPDATE
            `, [item.variant_id]);

            if (variants.length === 0) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(404).json({
                    message: 'Product variant not found',
                    variant_id: item.variant_id
                });
            }

            const variant = variants[0];

            if (item.quantity > variant.stock_quantity) {
                blockedItems.push({
                    variant_id: variant.variant_id,
                    name: variant.name,
                    sku: variant.sku,
                    requested_quantity: item.quantity,
                    available_quantity: variant.stock_quantity
                });

                continue;
            }

            const priceCents = Math.round(
                Number(variant.price) * 100
            );

            totalCents += priceCents * item.quantity;

            saleItems.push({
                variant_id: variant.variant_id,
                quantity: item.quantity,
                unit_price: variant.price
            });
        }

        if (blockedItems.length > 0) {
            await connection.rollback();
            transactionStarted = false;

            for (const item of blockedItems) {
                await connection.execute(`
                    INSERT INTO overselling_attempts
                        (
                            variant_id,
                            user_id,
                            requested_quantity,
                            available_quantity
                        )
                    VALUES (?, ?, ?, ?)
                `, [
                    item.variant_id,
                    userId,
                    item.requested_quantity,
                    item.available_quantity
                ]);
            }

            return res.status(409).json({
                status: 'blocked',
                message: 'Checkout blocked due to insufficient inventory',
                blocked_items: blockedItems
            });
        }

        if (
            !Number.isSafeInteger(totalCents) ||
            totalCents > 9999999999
        ) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(400).json({
                message: 'Sale total exceeds the supported amount'
            });
        }

        const totalAmount = (totalCents / 100).toFixed(2);

        const [saleResult] = await connection.execute(`
            INSERT INTO sales
                (user_id, total_amount)
            VALUES (?, ?)
        `, [userId, totalAmount]);

        const saleId = saleResult.insertId;

        for (const item of saleItems) {
            const [updateResult] = await connection.execute(`
                UPDATE product_variants
                SET stock_quantity = stock_quantity - ?
                WHERE variant_id = ?
                AND stock_quantity >= ?
            `, [
                item.quantity,
                item.variant_id,
                item.quantity
            ]);

            if (updateResult.affectedRows !== 1) {
                throw new Error('Inventory update failed');
            }

            await connection.execute(`
                INSERT INTO sale_items
                    (
                        sale_id,
                        variant_id,
                        quantity,
                        unit_price
                    )
                VALUES (?, ?, ?, ?)
            `, [
                saleId,
                item.variant_id,
                item.quantity,
                item.unit_price
            ]);
        }

        await connection.commit();
        transactionStarted = false;

        res.status(201).json({
            status: 'success',
            message: 'Sale completed successfully',
            sale_id: saleId,
            total_amount: totalAmount,
            items: saleItems
        });

    } catch (error) {
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(rollbackError);
            }
        }

        console.error(error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to complete sale'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const getSales = async (req, res) => {
    try {
        const [sales] = await db.query(`
            SELECT
                s.sale_id,
                s.total_amount,
                s.created_at,
                CONCAT(
                    u.first_name, ' ', u.last_name
                ) AS employee_name
            FROM sales s
            INNER JOIN users u
                ON s.user_id = u.user_id
            ORDER BY s.created_at DESC, s.sale_id DESC
        `);

        res.status(200).json(sales);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve sales'
        });
    }
};

const getSaleById = async (req, res) => {
    try {
        const { id } = req.params;

        const [sales] = await db.execute(`
            SELECT
                s.*,
                CONCAT(
                    u.first_name, ' ', u.last_name
                ) AS employee_name
            FROM sales s
            INNER JOIN users u
                ON s.user_id = u.user_id
            WHERE s.sale_id = ?
        `, [id]);

        if (sales.length === 0) {
            return res.status(404).json({
                message: 'Sale not found'
            });
        }

        const [items] = await db.execute(`
            SELECT
                si.*,
                p.name,
                v.sku,
                v.size,
                v.colour
            FROM sale_items si
            INNER JOIN product_variants v
                ON si.variant_id = v.variant_id
            INNER JOIN products p
                ON v.product_id = p.product_id
            WHERE si.sale_id = ?
        `, [id]);

        res.status(200).json({
            ...sales[0],
            items
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve sale'
        });
    }
};

module.exports = {
    createSale,
    getSales,
    getSaleById
};