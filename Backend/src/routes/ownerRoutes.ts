import express from 'express';
import {
  getOwnerProfile,
  updateOwnerProfile,
  updatePayoutMethod,
  getOwnerDashboard,
  getOwnerHotels,
  getOwnerBookings,
  getOwnerRevenue,
  getOwnerPayouts
} from '../controller/ownerController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';

const router = express.Router();

// Owner Management Routes - all require authentication
router.get('/profile', authenticate, requireAuth, getOwnerProfile);
router.put('/profile', authenticate, requireAuth, updateOwnerProfile);
router.put('/payout-method', authenticate, requireAuth, updatePayoutMethod);
router.get('/dashboard', authenticate, requireAuth, getOwnerDashboard);
router.get('/hotels', authenticate, requireAuth, getOwnerHotels);
router.get('/bookings', authenticate, requireAuth, getOwnerBookings);
router.get('/revenue', authenticate, requireAuth, getOwnerRevenue);
router.get('/payouts', authenticate, requireAuth, getOwnerPayouts);

export default router;