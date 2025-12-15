import express from 'express';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  createNotification,
  sendNotification,
  getUnreadNotificationsCount
} from '../controller/notificationController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';
import { authorize } from '../middleware/authorizeMiddleware';

const router = express.Router();

// User notification routes
router.get('/', authenticate, requireAuth, getUserNotifications);
router.put('/:id/read', authenticate, requireAuth, markNotificationAsRead);
router.put('/read-all', authenticate, requireAuth, markAllNotificationsAsRead);
router.get('/unread-count', authenticate, requireAuth, getUnreadNotificationsCount);

// Admin-only notification routes
router.post('/', authenticate, requireAuth, authorize(['admin']), createNotification);
router.post('/send', authenticate, requireAuth, authorize(['admin']), sendNotification);

export default router;