"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const bookingController_1 = require("../controller/bookingController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const adminMiddleware_1 = require("../middleware/adminMiddleware");
const router = express_1.default.Router();
// Public routes
router.get('/:id', bookingController_1.getBookingDetails);
// Semi-protected routes (authenticate but allow if user exists)
router.post('/', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, bookingController_1.createBooking);
// Fully protected routes (require authentication)
router.get('/users/bookings', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, bookingController_1.getUserBookings);
router.get('/hotels/:hotelId/bookings', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, bookingController_1.getHotelBookings);
router.put('/:id/status', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, bookingController_1.updateBookingStatus);
router.put('/:id/modify', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, bookingController_1.modifyBooking);
router.delete('/:id', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, bookingController_1.cancelBooking);
// Admin only routes
router.get('/', authMiddleware_1.authenticate, authMiddleware_1.requireAuth, adminMiddleware_1.isAdmin, bookingController_1.getAllBookings);
exports.default = router;
