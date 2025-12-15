import express from 'express';
import {
  createHotel,
  getHotels,
  getHotelDetails,
  updateHotel,
  deleteHotel,
  updateHotelStatus,
  getFeaturedHotels
} from '../controller/hotelController';
import { getHotelRooms } from '../controller/roomController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes
router.get('/', getHotels);
router.get('/featured', getFeaturedHotels);
router.get('/:hotelId/rooms', getHotelRooms);
router.get('/:id', getHotelDetails);

// Protected routes (require authentication)
router.post('/', authenticate, requireAuth, createHotel);
router.put('/:id', authenticate, requireAuth, updateHotel);
router.delete('/:id', authenticate, requireAuth, deleteHotel);
router.patch('/:id/status', authenticate, requireAuth, updateHotelStatus);

export default router;