"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const roomController_1 = require("../controller/roomController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// Public routes
router.get('/availability', roomController_1.checkRoomAvailability);
router.get('/:id', roomController_1.getRoomDetails);
// Protected routes (require authentication)
router.post('/hotels/:hotelId/rooms', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, roomController_1.createRoom);
router.get('/hotels/:hotelId/rooms', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, roomController_1.getHotelRooms);
router.put('/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, roomController_1.updateRoom);
router.delete('/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, roomController_1.deleteRoom);
exports.default = router;
