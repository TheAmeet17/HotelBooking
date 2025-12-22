"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const ownerRoutes_1 = __importDefault(require("./routes/ownerRoutes"));
const hotelroutes_1 = __importDefault(require("./routes/hotelroutes"));
const roomRoutes_1 = __importDefault(require("./routes/roomRoutes"));
const bookingroutes_1 = __importDefault(require("./routes/bookingroutes"));
const paymentroutes_1 = __importDefault(require("./routes/paymentroutes"));
const reviewRoutes_1 = __importDefault(require("./routes/reviewRoutes"));
const amenityroutes_1 = __importDefault(require("./routes/amenityroutes"));
const searchRoutes_1 = __importDefault(require("./routes/searchRoutes"));
const recommendationRoutes_1 = __importDefault(require("./routes/recommendationRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const notificationRoutes_1 = __importDefault(require("./routes/notificationRoutes"));
const systemRoutes_1 = __importDefault(require("./routes/systemRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// CORS middleware - must be before routes
const cors = require('cors');
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
// Middleware to parse JSON and URL-encoded data
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Routers with /api prefix
app.use('/api/auth', authRoutes_1.default);
app.use('/api/users', userRoutes_1.default);
app.use('/api/rooms', roomRoutes_1.default);
app.use('/api/owners', ownerRoutes_1.default);
app.use('/api/hotels', hotelroutes_1.default);
app.use('/api/bookings', bookingroutes_1.default);
app.use('/api/payments', paymentroutes_1.default);
app.use('/api/reviews', reviewRoutes_1.default);
app.use('/api/amenities', amenityroutes_1.default);
app.use('/api/search', searchRoutes_1.default);
app.use('/api/recommendations', recommendationRoutes_1.default);
app.use('/api/admin', adminRoutes_1.default);
app.use('/api/notifications', notificationRoutes_1.default);
app.use('/api/system', systemRoutes_1.default);
// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
exports.default = app;
