const express = require('express');
const cors = require('cors');
const session = require('express-session');

require('dotenv').config();

const db = require('./config/database');

const productRoutes = require('./routes/productRoutes');
const variantRoutes = require('./routes/variantRoutes');
const saleRoutes = require('./routes/saleRoutes');
const authRoutes = require('./routes/authRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

const PORT = process.env.PORT || 3000;

const FRONTEND_URL =
    process.env.FRONTEND_URL || 'http://localhost:5173';

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing from .env');
}

app.use(cors({
    origin: FRONTEND_URL,
    credentials: true
}));

app.use(express.json());

app.use(session({
    name: 'stockguard.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 8 * 60 * 60 * 1000
    }
}));

app.use((req, res, next) => {
    const protectedMethods = [
        'POST',
        'PUT',
        'PATCH',
        'DELETE'
    ];

    const origin = req.get('Origin');

    if (
        protectedMethods.includes(req.method) &&
        origin &&
        origin !== FRONTEND_URL
    ) {
        return res.status(403).json({
            message: 'Request origin is not allowed'
        });
    }

    next();
});

app.use('/api/products', productRoutes);
app.use('/api/variants', variantRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', inventoryRoutes);
app.use('/api/reports', reportRoutes);

app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the StockGuard POS API'
    });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'StockGuard backend is running'
    });
});

app.get('/api/health/database', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.status(200).json({
            status: 'success',
            message: 'Database connection successful'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: 'error',
            message: 'Database connection failed'
        });
    }
});

app.listen(PORT, () => {
    console.log(
        `StockGuard server running on http://localhost:${PORT}`
    );
});