const db = require('../config/database');

const getReportSummary = async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT
                (
                    SELECT COALESCE(SUM(total_amount), 0)
                    FROM sales
                ) AS total_revenue,

                (
                    SELECT COUNT(*)
                    FROM sales
                ) AS successful_sales,

                (
                    SELECT COALESCE(SUM(quantity), 0)
                    FROM sale_items
                ) AS units_sold,

                (
                    SELECT COUNT(*)
                    FROM overselling_attempts
                ) AS blocked_items,

                (
                    SELECT COUNT(*)
                    FROM inventory_adjustments
                    WHERE status = 'approved'
                ) AS approved_corrections,

                (
                    SELECT COUNT(*)
                    FROM inventory_adjustments
                    WHERE status = 'rejected'
                ) AS rejected_corrections,

                (
                    SELECT COUNT(*)
                    FROM inventory_adjustments
                    WHERE status = 'pending'
                ) AS pending_corrections,

                (
                    SELECT COUNT(*)
                    FROM product_variants
                    WHERE stock_quantity < 0
                ) AS negative_inventory_records`
        );

        const summary = rows[0];

        res.status(200).json({
            total_revenue: Number(
                summary.total_revenue
            ).toFixed(2),

            successful_sales: Number(
                summary.successful_sales
            ),

            units_sold: Number(
                summary.units_sold
            ),

            blocked_items: Number(
                summary.blocked_items
            ),

            approved_corrections: Number(
                summary.approved_corrections
            ),

            rejected_corrections: Number(
                summary.rejected_corrections
            ),

            pending_corrections: Number(
                summary.pending_corrections
            ),

            negative_inventory_records: Number(
                summary.negative_inventory_records
            )
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve report summary'
        });
    }
};

const getBlockedSales = async (req, res) => {
    try {
        const [attempts] = await db.execute(
            `SELECT
                oa.attempt_id,
                oa.variant_id,
                oa.user_id,
                p.name AS product_name,
                p.category,
                v.sku,
                v.size,
                v.colour,

                CONCAT(
                    u.first_name,
                    ' ',
                    u.last_name
                ) AS employee_name,

                oa.requested_quantity,
                oa.available_quantity,

                oa.requested_quantity -
                    oa.available_quantity AS excess_quantity,

                oa.created_at

             FROM overselling_attempts oa

             INNER JOIN product_variants v
                ON oa.variant_id = v.variant_id

             INNER JOIN products p
                ON v.product_id = p.product_id

             INNER JOIN users u
                ON oa.user_id = u.user_id

             ORDER BY
                oa.created_at DESC,
                oa.attempt_id DESC`
        );

        res.status(200).json(attempts);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve blocked checkout items'
        });
    }
};

const getAdjustmentReport = async (req, res) => {
    try {
        const [adjustments] = await db.execute(
            `SELECT
                ia.adjustment_id,
                ia.variant_id,
                p.name AS product_name,
                v.sku,
                v.size,
                v.colour,

                ia.previous_quantity,
                ia.reported_quantity,
                ia.approved_quantity,

                CASE
                    WHEN ia.status = 'approved'
                    THEN ia.approved_quantity -
                        ia.previous_quantity
                    ELSE 0
                END AS quantity_change,

                ia.reason,
                ia.review_notes,
                ia.status,

                CONCAT(
                    requester.first_name,
                    ' ',
                    requester.last_name
                ) AS requested_by_name,

                CONCAT(
                    reviewer.first_name,
                    ' ',
                    reviewer.last_name
                ) AS reviewed_by_name,

                ia.created_at,
                ia.reviewed_at

             FROM inventory_adjustments ia

             INNER JOIN product_variants v
                ON ia.variant_id = v.variant_id

             INNER JOIN products p
                ON v.product_id = p.product_id

             INNER JOIN users requester
                ON ia.requested_by = requester.user_id

             LEFT JOIN users reviewer
                ON ia.reviewed_by = reviewer.user_id

             ORDER BY
                ia.created_at DESC,
                ia.adjustment_id DESC`
        );

        res.status(200).json(adjustments);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve adjustment report'
        });
    }
};

const getDailyReport = async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT
                DATE_FORMAT(
                    report_date,
                    '%Y-%m-%d'
                ) AS report_date,

                SUM(successful_sales) AS successful_sales,
                SUM(blocked_items) AS blocked_items,
                SUM(revenue) AS revenue

             FROM (
                SELECT
                    DATE(created_at) AS report_date,
                    COUNT(*) AS successful_sales,
                    0 AS blocked_items,
                    SUM(total_amount) AS revenue

                FROM sales

                WHERE created_at >=
                    CURRENT_DATE - INTERVAL 6 DAY
                    AND created_at <
                    CURRENT_DATE + INTERVAL 1 DAY

                GROUP BY DATE(created_at)

                UNION ALL

                SELECT
                    DATE(created_at) AS report_date,
                    0 AS successful_sales,
                    COUNT(*) AS blocked_items,
                    0 AS revenue

                FROM overselling_attempts

                WHERE created_at >=
                    CURRENT_DATE - INTERVAL 6 DAY
                    AND created_at <
                    CURRENT_DATE + INTERVAL 1 DAY

                GROUP BY DATE(created_at)
             ) AS daily_activity

             GROUP BY report_date
             ORDER BY report_date`
        );

        const [dateRows] = await db.execute(
            `SELECT
                DATE_FORMAT(
                    CURRENT_DATE,
                    '%Y-%m-%d'
                ) AS today`
        );

        const today = new Date(
            `${dateRows[0].today}T00:00:00Z`
        );

        const activityMap = new Map(
            rows.map(row => [
                row.report_date,
                row
            ])
        );

        const dailyReport = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);

            date.setUTCDate(
                date.getUTCDate() - i
            );

            const dateString =
                date.toISOString().split('T')[0];

            const activity =
                activityMap.get(dateString);

            dailyReport.push({
                report_date: dateString,

                successful_sales: Number(
                    activity?.successful_sales ?? 0
                ),

                blocked_items: Number(
                    activity?.blocked_items ?? 0
                ),

                revenue: Number(
                    activity?.revenue ?? 0
                ).toFixed(2)
            });
        }

        res.status(200).json(dailyReport);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve daily report'
        });
    }
};

module.exports = {
    getReportSummary,
    getBlockedSales,
    getAdjustmentReport,
    getDailyReport
};