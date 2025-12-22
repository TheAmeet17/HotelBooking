"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const notificationController_1 = require("../controller/notificationController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const authorizeMiddleware_1 = require("../middleware/authorizeMiddleware");
const router = express_1.default.Router();
// User notification routes
router.get('/', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, notificationController_1.getUserNotifications);
router.put('/:id/read', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, notificationController_1.markNotificationAsRead);
router.put('/read-all', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, notificationController_1.markAllNotificationsAsRead);
router.get('/unread-count', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, notificationController_1.getUnreadNotificationsCount);
// Admin-only notification routes
router.post('/', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), notificationController_1.createNotification);
router.post('/send', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), notificationController_1.sendNotification);
exports.default = router;
