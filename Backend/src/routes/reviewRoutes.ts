import express from 'express';
import {
  createReview,
  getHotelReviews,
  getUserReviews,
  updateReview,
  deleteReview,
  getHotelRating,
  replyToReview
} from '../controller/reviewController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes
router.get('/hotel/:hotelId', getHotelReviews);
router.get('/rating/:hotelId', getHotelRating);

// Protected routes
router.post('/', authenticate, requireAuth, createReview);
router.post('/:id/reply', authenticate, requireAuth, replyToReview); // Owner/Admin only logic inside service
router.get('/user', authenticate, requireAuth, getUserReviews);
router.put('/:id', authenticate, requireAuth, updateReview);
router.delete('/:id', authenticate, requireAuth, deleteReview);

export default router;