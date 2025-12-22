"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const adminController_1 = require("../controller/adminController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const authorizeMiddleware_1 = require("../middleware/authorizeMiddleware");
const router = express_1.default.Router();
// User management
router.get('/users', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.getAllUsers);
router.put('/users/:id/approval', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.updateUserApproval);
router.put('/users/:id/role', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.updateUserRole);
// Hotel management
router.get('/hotels', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.getAllHotels);
router.put('/hotels/:id/approval', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.updateHotelApproval);
router.put('/hotels/:id/feature', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.updateHotelFeatureStatus);
// Review moderation
router.get('/reviews', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.getAllReviews);
router.delete('/reviews/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.deleteReview);
// Approvals
router.get('/pending-approvals', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.getPendingApprovals);
// Dashboard and analytics
router.get('/dashboard', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.getAdminDashboardStats);
router.get('/reports', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.generateReports);
router.get('/analytics', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), adminController_1.getAnalyticsData);
exports.default = router;
