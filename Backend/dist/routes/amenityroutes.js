"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const amenityController_1 = require("../controller/amenityController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const authorizeMiddleware_1 = require("../middleware/authorizeMiddleware");
const router = express_1.default.Router();
// Public routes
router.get('/', amenityController_1.getAllAmenities);
router.get('/hotels/:hotelId/amenities', amenityController_1.getHotelAmenities);
// Protected routes
router.post('/', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['admin']), amenityController_1.createAmenity);
router.post('/hotels/:hotelId/amenities', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['owner', 'admin']), amenityController_1.addAmenityToHotel);
router.delete('/hotels/:hotelId/amenities/:amenityId', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, (0, authorizeMiddleware_1.authorize)(['owner', 'admin']), amenityController_1.removeAmenityFromHotel);
exports.default = router;
