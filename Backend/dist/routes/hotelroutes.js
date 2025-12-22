"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const hotelController_1 = require("../controller/hotelController");
const roomController_1 = require("../controller/roomController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// Public routes
router.get('/', hotelController_1.getHotels);
router.get('/featured', hotelController_1.getFeaturedHotels);
router.get('/:hotelId/rooms', roomController_1.getHotelRooms);
router.get('/:id', hotelController_1.getHotelDetails);
// Protected routes (require authentication)
router.post('/', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, hotelController_1.createHotel);
router.put('/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, hotelController_1.updateHotel);
router.delete('/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, hotelController_1.deleteHotel);
router.patch('/:id/status', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, hotelController_1.updateHotelStatus);
exports.default = router;
