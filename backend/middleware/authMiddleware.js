const db = require('../config/database');

const requireAuth = async (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({
            message: 'You must be logged in'
        });
    }

    try {
        const [users] = await db.execute(`
            SELECT
                user_id,
                first_name,
                last_name,
                email,
                role
            FROM users
            WHERE user_id = ?
            AND is_active = TRUE
        `, [req.session.userId]);

        if (users.length === 0) {
            return res.status(401).json({
                message: 'User account is unavailable'
            });
        }

        req.user = users[0];

        next();

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Authentication failed'
        });
    }
};

const requireManager = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            message: 'You must be logged in'
        });
    }

    if (req.user.role !== 'manager') {
        return res.status(403).json({
            message: 'Manager access is required'
        });
    }

    next();
};

module.exports = {
    requireAuth,
    requireManager
};