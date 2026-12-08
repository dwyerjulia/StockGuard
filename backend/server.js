const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/database');

const productRoutes = require('./routes/productRoutes');
const variantRoutes = require('./routes/variantRoutes');
const saleRoutes = require('./routes/saleRoutes');

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));

app.use(express.json());

app.use('/api/products', productRoutes);
app.use('/api/variants', variantRoutes);
app.use('/api/sales', saleRoutes);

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
    console.log(`StockGuard server running on http://localhost:${PORT}`);
});