"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const reviewController_1 = require("../controller/reviewController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// Public routes
router.get('/hotel/:hotelId', reviewController_1.getHotelReviews);
router.get('/rating/:hotelId', reviewController_1.getHotelRating);
// Protected routes
router.post('/', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, reviewController_1.createReview);
router.post('/:id/reply', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, reviewController_1.replyToReview); // Owner/Admin only logic inside service
router.get('/user', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, reviewController_1.getUserReviews);
router.put('/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, reviewController_1.updateReview);
router.delete('/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, reviewController_1.deleteReview);
exports.default = router;
