"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.modifyBooking = exports.cancelBooking = exports.updateBookingStatus = exports.getHotelBookings = exports.getUserBookings = exports.getBookingDetails = exports.getAllBookings = exports.createBooking = void 0;
const bookingService = __importStar(require("../services/bookingService"));
const emailService = __importStar(require("../services/emailService"));
const bookingModificationService = __importStar(require("../services/bookingModificationService"));
const appError_1 = __importDefault(require("../utils/appError"));
const createBooking = async (req, res, next) => {
    try {
        const bookingData = req.body;
        const result = await bookingService.createBookingService(bookingData);
        // Send confirmation email
        if (result.booking.email) {
            emailService.sendBookingConfirmation(result.booking.email, {
                userName: result.booking.user,
                hotelName: result.booking.hotel,
                roomType: result.booking.roomType,
                checkIn: result.booking.checkIn,
                checkOut: result.booking.checkOut,
                totalAmount: result.booking.totalAmount,
                paymentStatus: result.booking.paymentStatus
            }).catch(console.error);
        }
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to create booking', 500));
    }
};
exports.createBooking = createBooking;
const getAllBookings = async (req, res, next) => {
    try {
        const filters = req.query;
        const result = await bookingService.getAllBookingsService(filters);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch bookings', 500));
    }
};
exports.getAllBookings = getAllBookings;
const getBookingDetails = async (req, res, next) => {
    try {
        const bookingId = parseInt(req.params.id);
        const result = await bookingService.getBookingDetailsService(bookingId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch booking details', 500));
    }
};
exports.getBookingDetails = getBookingDetails;
const getUserBookings = async (req, res, next) => {
    try {
        const guestId = req.user.userId;
        const result = await bookingService.getUserBookingsService(guestId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch user bookings', 500));
    }
};
exports.getUserBookings = getUserBookings;
const getHotelBookings = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const filters = req.query;
        const result = await bookingService.getHotelBookingsService(hotelId, filters);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotel bookings', 500));
    }
};
exports.getHotelBookings = getHotelBookings;
const updateBookingStatus = async (req, res, next) => {
    try {
        const bookingId = parseInt(req.params.id);
        const { status } = req.body;
        const result = await bookingService.updateBookingStatusService(bookingId, { payment_status: status });
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update booking status', 500));
    }
};
exports.updateBookingStatus = updateBookingStatus;
const cancelBooking = async (req, res, next) => {
    try {
        const bookingId = parseInt(req.params.id);
        const result = await bookingService.cancelBookingService(bookingId);
        // Send cancellation email (need to fetch booking details first in service ideally, but assuming we have it)
        // For now we might skip detailed email or update service to return details.
        // Let's assume user gets notified.
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to cancel booking', 500));
    }
};
exports.cancelBooking = cancelBooking;
const modifyBooking = async (req, res, next) => {
    try {
        const bookingId = parseInt(req.params.id);
        const { start_date, end_date } = req.body;
        const result = await bookingModificationService.modifyBookingService({
            bookingId,
            newStartDate: new Date(start_date),
            newEndDate: new Date(end_date)
        });
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to modify booking', 500));
    }
};
exports.modifyBooking = modifyBooking;
