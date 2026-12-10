const db = require('../config/database');

const getInventory = async (req, res) => {
    try {
        const [inventory] = await db.execute(
            `SELECT
                v.variant_id,
                v.product_id,
                p.name,
                p.category,
                p.price,
                p.image_url,
                v.sku,
                v.size,
                v.colour,
                v.stock_quantity,
                v.low_stock_threshold,
                v.updated_at,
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
             ORDER BY p.name, v.variant_id`
        );

        res.status(200).json(inventory);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve inventory'
        });
    }
};

const createCorrectionRequest = async (req, res) => {
    const {
        variant_id,
        reported_quantity,
        reason
    } = req.body || {};

    if (
        !Number.isSafeInteger(variant_id) ||
        variant_id <= 0 ||
        variant_id > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid product variant'
        });
    }

    if (
        !Number.isSafeInteger(reported_quantity) ||
        reported_quantity < 0 ||
        reported_quantity > 2147483647
    ) {
        return res.status(400).json({
            message: 'Reported quantity must be a non-negative integer'
        });
    }

    if (
        typeof reason !== 'string' ||
        reason.trim().length === 0 ||
        reason.trim().length > 1000
    ) {
        return res.status(400).json({
            message: 'Please provide a valid reason'
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        const [variants] = await connection.execute(
            `SELECT
                v.variant_id,
                v.stock_quantity,
                v.sku,
                p.name
             FROM product_variants v
             INNER JOIN products p
                ON v.product_id = p.product_id
             WHERE v.variant_id = ?
                AND p.is_active = TRUE
             FOR UPDATE`,
            [variant_id]
        );

        if (variants.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(404).json({
                message: 'Product variant not found'
            });
        }

        const variant = variants[0];

        if (reported_quantity === variant.stock_quantity) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(400).json({
                message: 'Reported quantity matches current inventory'
            });
        }

        const [pendingRequests] = await connection.execute(
            `SELECT adjustment_id
             FROM inventory_adjustments
             WHERE variant_id = ?
                AND status = 'pending'`,
            [variant_id]
        );

        if (pendingRequests.length > 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(409).json({
                message: 'A pending correction request already exists for this product'
            });
        }

        const [result] = await connection.execute(
            `INSERT INTO inventory_adjustments
            (
                variant_id,
                requested_by,
                previous_quantity,
                reported_quantity,
                reason,
                status
            )
            VALUES (?, ?, ?, ?, ?, 'pending')`,
            [
                variant_id,
                req.user.user_id,
                variant.stock_quantity,
                reported_quantity,
                reason.trim()
            ]
        );

        await connection.commit();
        transactionStarted = false;

        res.status(201).json({
            status: 'success',
            message: 'Stock correction request submitted successfully',
            adjustment_id: result.insertId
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
            message: 'Failed to submit correction request'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const getCorrectionRequests = async (req, res) => {
    try {
        const { status } = req.query;

        const validStatuses = [
            'pending',
            'approved',
            'rejected'
        ];

        if (
            status !== undefined &&
            !validStatuses.includes(status)
        ) {
            return res.status(400).json({
                message: 'Invalid correction request status'
            });
        }

        let query = `
            SELECT
                ia.adjustment_id,
                ia.variant_id,
                p.name AS product_name,
                v.sku,
                v.size,
                v.colour,
                v.stock_quantity AS current_quantity,
                ia.previous_quantity,
                ia.reported_quantity,
                ia.approved_quantity,
                ia.reason,
                ia.review_notes,
                ia.status,
                ia.created_at,
                ia.reviewed_at,
                CONCAT(
                    requester.first_name,
                    ' ',
                    requester.last_name
                ) AS requested_by_name,
                CONCAT(
                    reviewer.first_name,
                    ' ',
                    reviewer.last_name
                ) AS reviewed_by_name
            FROM inventory_adjustments ia
            INNER JOIN product_variants v
                ON ia.variant_id = v.variant_id
            INNER JOIN products p
                ON v.product_id = p.product_id
            INNER JOIN users requester
                ON ia.requested_by = requester.user_id
            LEFT JOIN users reviewer
                ON ia.reviewed_by = reviewer.user_id
        `;

        const parameters = [];

        if (status) {
            query += ' WHERE ia.status = ?';
            parameters.push(status);
        }

        query += `
            ORDER BY
                ia.created_at DESC,
                ia.adjustment_id DESC
        `;

        const [requests] = await db.execute(
            query,
            parameters
        );

        res.status(200).json(requests);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve correction requests'
        });
    }
};

const approveCorrectionRequest = async (req, res) => {
    const adjustmentId = Number(req.params.id);

    const {
        approved_quantity,
        review_notes
    } = req.body || {};

    if (
        !Number.isSafeInteger(adjustmentId) ||
        adjustmentId <= 0 ||
        adjustmentId > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid correction request ID'
        });
    }

    if (
        !Number.isSafeInteger(approved_quantity) ||
        approved_quantity < 0 ||
        approved_quantity > 2147483647
    ) {
        return res.status(400).json({
            message: 'Approved quantity must be a non-negative integer'
        });
    }

    if (
        review_notes !== undefined &&
        (
            typeof review_notes !== 'string' ||
            review_notes.trim().length > 1000
        )
    ) {
        return res.status(400).json({
            message: 'Invalid review notes'
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        const [requestLookup] = await connection.execute(
            `SELECT variant_id
             FROM inventory_adjustments
             WHERE adjustment_id = ?`,
            [adjustmentId]
        );

        if (requestLookup.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(404).json({
                message: 'Correction request not found'
            });
        }

        const variantId = requestLookup[0].variant_id;

        const [variants] = await connection.execute(
            `SELECT
                v.variant_id,
                v.stock_quantity,
                p.is_active
             FROM product_variants v
             INNER JOIN products p
                ON v.product_id = p.product_id
             WHERE v.variant_id = ?
             FOR UPDATE`,
            [variantId]
        );

        if (
            variants.length === 0 ||
            !variants[0].is_active
        ) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(404).json({
                message: 'Active product variant not found'
            });
        }

        const [requests] = await connection.execute(
            `SELECT *
             FROM inventory_adjustments
             WHERE adjustment_id = ?
             FOR UPDATE`,
            [adjustmentId]
        );

        if (requests.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(404).json({
                message: 'Correction request not found'
            });
        }

        const request = requests[0];
        const variant = variants[0];

        if (request.status !== 'pending') {
            await connection.rollback();
            transactionStarted = false;

            return res.status(409).json({
                message: 'This request has already been reviewed'
            });
        }

        if (
            variant.stock_quantity !== request.previous_quantity
        ) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(409).json({
                message: 'Inventory has changed since this request was submitted. Reject this request and submit a new correction after verifying inventory.',
                previous_quantity: request.previous_quantity,
                current_quantity: variant.stock_quantity
            });
        }

        await connection.execute(
            `UPDATE product_variants
             SET stock_quantity = ?
             WHERE variant_id = ?`,
            [
                approved_quantity,
                request.variant_id
            ]
        );

        const [updateResult] = await connection.execute(
            `UPDATE inventory_adjustments
             SET
                approved_quantity = ?,
                reviewed_by = ?,
                review_notes = ?,
                status = 'approved',
                reviewed_at = CURRENT_TIMESTAMP
             WHERE adjustment_id = ?
                AND status = 'pending'`,
            [
                approved_quantity,
                req.user.user_id,
                review_notes?.trim() || null,
                adjustmentId
            ]
        );

        if (updateResult.affectedRows !== 1) {
            throw new Error('Correction request update failed');
        }

        await connection.commit();
        transactionStarted = false;

        res.status(200).json({
            status: 'success',
            message: 'Correction request approved successfully',
            adjustment_id: adjustmentId,
            variant_id: request.variant_id,
            previous_quantity: variant.stock_quantity,
            approved_quantity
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
            message: 'Failed to approve correction request'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const rejectCorrectionRequest = async (req, res) => {
    const adjustmentId = Number(req.params.id);

    const { review_notes } = req.body || {};

    if (
        !Number.isSafeInteger(adjustmentId) ||
        adjustmentId <= 0 ||
        adjustmentId > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid correction request ID'
        });
    }

    if (
        typeof review_notes !== 'string' ||
        review_notes.trim().length === 0 ||
        review_notes.trim().length > 1000
    ) {
        return res.status(400).json({
            message: 'Please provide a reason for rejecting the request'
        });
    }

    try {
        const [result] = await db.execute(
            `UPDATE inventory_adjustments
             SET
                reviewed_by = ?,
                review_notes = ?,
                approved_quantity = NULL,
                status = 'rejected',
                reviewed_at = CURRENT_TIMESTAMP
             WHERE adjustment_id = ?
                AND status = 'pending'`,
            [
                req.user.user_id,
                review_notes.trim(),
                adjustmentId
            ]
        );

        if (result.affectedRows === 0) {
            const [requests] = await db.execute(
                `SELECT adjustment_id, status
                 FROM inventory_adjustments
                 WHERE adjustment_id = ?`,
                [adjustmentId]
            );

            if (requests.length === 0) {
                return res.status(404).json({
                    message: 'Correction request not found'
                });
            }

            return res.status(409).json({
                message: 'This request has already been reviewed'
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Correction request rejected successfully',
            adjustment_id: adjustmentId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to reject correction request'
        });
    }
};

module.exports = {
    getInventory,
    createCorrectionRequest,
    getCorrectionRequests,
    approveCorrectionRequest,
    rejectCorrectionRequest
};