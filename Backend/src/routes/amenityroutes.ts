import express from 'express';
import {
  createAmenity,
  getAllAmenities,
  addAmenityToHotel,
  getHotelAmenities,
  removeAmenityFromHotel
} from '../controller/amenityController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';
import { authorize } from '../middleware/authorizeMiddleware';

const router = express.Router();

// Public routes
router.get('/', getAllAmenities);
router.get('/hotels/:hotelId/amenities', getHotelAmenities);

// Protected routes
router.post('/', authenticate, requireAuth, authorize(['admin']), createAmenity);
router.post('/hotels/:hotelId/amenities', authenticate, requireAuth, authorize(['owner', 'admin']), addAmenityToHotel);
router.delete('/hotels/:hotelId/amenities/:amenityId', authenticate, requireAuth, authorize(['owner', 'admin']), removeAmenityFromHotel);

export default router;