"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const paymentController_1 = require("../controller/paymentController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// Public webhook routes (no authentication required for webhooks)
router.post('/webhook/khalti', paymentController_1.khaltiWebhook);
router.post('/webhook/bank', paymentController_1.bankWebhook);
// Public verification route (for Khalti callback)
router.get('/verify', paymentController_1.verifyPayment);
// Protected routes (require authentication)
router.post('/initiate', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, paymentController_1.initiatePayment);
router.post('/confirm', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, paymentController_1.confirmPayment);
router.get('/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, paymentController_1.getPaymentDetails);
router.get('/booking/:bookingId', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, paymentController_1.getPaymentByBooking);
// router.get('/payouts/history', authenticate, requireAuth, getPayoutHistory);
// Admin only routes
// router.post('/payouts/process', authenticate, requireAuth, isAdmin, processPayout);
exports.default = router;
