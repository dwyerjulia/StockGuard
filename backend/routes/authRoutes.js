const express = require('express');

const {
    login,
    logout,
    getCurrentUser
} = require('../controllers/authController');

const {
    requireAuth,
    requireManager
} = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);

router.post('/logout', requireAuth, logout);

router.get('/me', requireAuth, getCurrentUser);

router.get(
    '/manager-check',
    requireAuth,
    requireManager,
    (req, res) => {
        res.status(200).json({
            message: 'Manager access granted'
        });
    }
);

module.exports = router;