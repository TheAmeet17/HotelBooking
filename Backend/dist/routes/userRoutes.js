"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const userController_1 = require("../controller/userController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// All routes require authentication
router.get('/profile', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, userController_1.getUserProfile);
router.put('/profile', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, userController_1.updateUserProfile);
router.get('/bookings', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, userController_1.getUserBookings);
router.get('/reviews', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, userController_1.getUserReviews);
exports.default = router;
