const bcrypt = require('bcrypt');
const db = require('../config/database');

const login = async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email.trim() ||
        !password ||
        email.length > 255 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            message: 'A valid email and password are required'
        });
    }

    try {
        const [users] = await db.execute(`
            SELECT
                user_id,
                first_name,
                last_name,
                email,
                password_hash,
                role
            FROM users
            WHERE email = ?
            AND is_active = TRUE
        `, [email.trim().toLowerCase()]);

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                console.error(error);

                return res.status(500).json({
                    message: 'Unable to create session'
                });
            }

            req.session.userId = user.user_id;

            req.session.save((error) => {
                if (error) {
                    console.error(error);

                    return res.status(500).json({
                        message: 'Unable to save session'
                    });
                }

                res.status(200).json({
                    status: 'success',
                    message: 'Login successful',
                    user: {
                        user_id: user.user_id,
                        first_name: user.first_name,
                        last_name: user.last_name,
                        email: user.email,
                        role: user.role
                    }
                });
            });
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to log in'
        });
    }
};

const logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error(error);

            return res.status(500).json({
                message: 'Unable to log out'
            });
        }

        res.clearCookie('stockguard.sid', {
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure: false
        });

        res.status(200).json({
            status: 'success',
            message: 'Logout successful'
        });
    });
};

const getCurrentUser = (req, res) => {
    res.status(200).json({
        status: 'success',
        user: req.user
    });
};

module.exports = {
    login,
    logout,
    getCurrentUser
};