import express from 'express';
import {
  getAllUsers,
  updateUserApproval,
  updateUserRole,
  getAllHotels,
  updateHotelApproval,
  updateHotelFeatureStatus,
  getAdminDashboardStats,
  generateReports,
  getAnalyticsData,
  getAllReviews,
  deleteReview,
  getPendingApprovals
} from '../controller/adminController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';
import { authorize } from '../middleware/authorizeMiddleware';

const router = express.Router();

// User management
router.get('/users', authenticate, requireAuth, authorize(['admin']), getAllUsers);
router.put('/users/:id/approval', authenticate, requireAuth, authorize(['admin']), updateUserApproval);
router.put('/users/:id/role', authenticate, requireAuth, authorize(['admin']), updateUserRole);

// Hotel management
router.get('/hotels', authenticate, requireAuth, authorize(['admin']), getAllHotels);
router.put('/hotels/:id/approval', authenticate, requireAuth, authorize(['admin']), updateHotelApproval);
router.put('/hotels/:id/feature', authenticate, requireAuth, authorize(['admin']), updateHotelFeatureStatus);

// Review moderation
router.get('/reviews', authenticate, requireAuth, authorize(['admin']), getAllReviews);
router.delete('/reviews/:id', authenticate, requireAuth, authorize(['admin']), deleteReview);

// Approvals
router.get('/pending-approvals', authenticate, requireAuth, authorize(['admin']), getPendingApprovals);

// Dashboard and analytics
router.get('/dashboard', authenticate, requireAuth, authorize(['admin']), getAdminDashboardStats);
router.get('/reports', authenticate, requireAuth, authorize(['admin']), generateReports);
router.get('/analytics', authenticate, requireAuth, authorize(['admin']), getAnalyticsData);

export default router;