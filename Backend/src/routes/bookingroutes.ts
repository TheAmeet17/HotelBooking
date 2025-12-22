import express from 'express';
import {
  createBooking,
  getAllBookings,
  getBookingDetails,
  getUserBookings,
  getHotelBookings,
  updateBookingStatus,
  cancelBooking,
  modifyBooking
} from '../controller/bookingController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';
import { isAdmin } from '../middleware/adminMiddleware';
const router = express.Router();

// Public routes
router.get('/:id', getBookingDetails);

// Semi-protected routes (authenticate but allow if user exists)
router.post('/', authenticate, requireAuth, createBooking);

// Fully protected routes (require authentication)
router.get('/users/bookings', authenticate, requireAuth, getUserBookings);
router.get('/hotels/:hotelId/bookings', authenticate, requireAuth, getHotelBookings);
router.put('/:id/status', authenticate, requireAuth, updateBookingStatus);
router.put('/:id/modify', authenticate, requireAuth, modifyBooking);
router.delete('/:id', authenticate, requireAuth, cancelBooking);

// Admin only routes
router.get('/', authenticate, requireAuth, isAdmin, getAllBookings);

export default router;