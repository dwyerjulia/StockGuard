const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));

app.use(express.json());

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

app.listen(PORT, () => {
    console.log(`StockGuard server running on http://localhost:${PORT}`);
});