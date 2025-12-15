import express from 'express';
import {
  getSystemHealth,
  getSystemConfig,
  getAvailableLocations,
  getAvailableAmenitiesList,
  getAvailableRoomTypes,
  getSystemStats,
  clearCache
} from '../controller/systemController';
import { authenticate } from '../middleware/authMiddleware';
import { authorize } from '../middleware/authorizeMiddleware';

const router = express.Router();

// Public routes
router.get('/health', getSystemHealth);
router.get('/config', getSystemConfig);
router.get('/locations', getAvailableLocations);
router.get('/amenities-list', getAvailableAmenitiesList);
router.get('/room-types', getAvailableRoomTypes);

// Protected routes (admin only)
router.get('/stats', authenticate, authorize(['admin']), getSystemStats);
router.delete('/cache', authenticate, authorize(['admin']), clearCache);

export default router;