import express from 'express';
import {
  getPersonalizedRecommendations,
  getLocationBasedRecommendations,
  getPriceRangeRecommendations,
  getSimilarHotels,
  getTrendingHotels,
  getFeaturedHotels
} from '../controller/recommendationController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes
router.get('/location/:location', getLocationBasedRecommendations);
router.get('/price-range', getPriceRangeRecommendations);
router.get('/similar/:hotelId', getSimilarHotels);
router.get('/trending', getTrendingHotels);
router.get('/featured', getFeaturedHotels);

// Protected routes (require auth)
router.get('/', authenticate, requireAuth, getPersonalizedRecommendations);

export default router;