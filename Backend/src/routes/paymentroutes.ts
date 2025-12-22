import express from 'express';
import {
  initiatePayment,
  verifyPayment,
  confirmPayment,
  khaltiWebhook,
  bankWebhook,
  getPaymentDetails,
  getPaymentByBooking,
//   processPayout,
//   getPayoutHistory
} from '../controller/paymentController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';
import { isAdmin } from '../middleware/adminMiddleware';

const router = express.Router();

// Public webhook routes (no authentication required for webhooks)
router.post('/webhook/khalti', khaltiWebhook);
router.post('/webhook/bank', bankWebhook);

// Public verification route (for Khalti callback)
router.get('/verify', verifyPayment);

// Protected routes (require authentication)
router.post('/initiate', authenticate, requireAuth, initiatePayment);
router.post('/confirm', authenticate, requireAuth, confirmPayment);
router.get('/:id', authenticate, requireAuth, getPaymentDetails);
router.get('/booking/:bookingId', authenticate, requireAuth, getPaymentByBooking);
// router.get('/payouts/history', authenticate, requireAuth, getPayoutHistory);

// Admin only routes
// router.post('/payouts/process', authenticate, requireAuth, isAdmin, processPayout);

export default router;