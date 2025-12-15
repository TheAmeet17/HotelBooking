import express from 'express';
import {
    getUserProfile,
    updateUserProfile,
    getUserBookings,
    getUserReviews
} from '../controller/userController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';

const router = express.Router();

// All routes require authentication
router.get('/profile', authenticate, requireAuth, getUserProfile);
router.put('/profile', authenticate, requireAuth, updateUserProfile);
router.get('/bookings', authenticate, requireAuth, getUserBookings);
router.get('/reviews', authenticate, requireAuth, getUserReviews);

export default router;