"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const recommendationController_1 = require("../controller/recommendationController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// Public routes
router.get('/location/:location', recommendationController_1.getLocationBasedRecommendations);
router.get('/price-range', recommendationController_1.getPriceRangeRecommendations);
router.get('/similar/:hotelId', recommendationController_1.getSimilarHotels);
router.get('/trending', recommendationController_1.getTrendingHotels);
router.get('/featured', recommendationController_1.getFeaturedHotels);
// Protected routes (require auth)
router.get('/', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, recommendationController_1.getPersonalizedRecommendations);
exports.default = router;
