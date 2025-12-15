import express from 'express';
import {
  createRoom,
  getHotelRooms,
  getRoomDetails,
  updateRoom,
  deleteRoom,
  checkRoomAvailability
} from '../controller/roomController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes
router.get('/availability', checkRoomAvailability);
router.get('/:id', getRoomDetails);

// Protected routes (require authentication)
router.post('/hotels/:hotelId/rooms', authenticate, requireAuth, createRoom);
router.get('/hotels/:hotelId/rooms', authenticate, requireAuth, getHotelRooms);
router.put('/:id', authenticate, requireAuth, updateRoom);
router.delete('/:id', authenticate, requireAuth, deleteRoom);

export default router;