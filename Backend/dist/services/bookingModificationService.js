"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.modifyBookingService = void 0;
const prisma_1 = __importDefault(require("../connect/prisma"));
const emailService_1 = require("./emailService");
const modifyBookingService = async (data) => {
    const { bookingId, newStartDate, newEndDate } = data;
    // 1. Fetch existing booking
    const booking = await prisma_1.default.booking.findUnique({
        where: { booking_id: bookingId },
        include: { room: true, user: true, hotel: true, payment: true }
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    if (booking.payment_status === 'cancelled') {
        throw new Error('Cannot modify a cancelled booking');
    }
    // 2. Check availability for new dates (excluding current booking)
    const conflictingBooking = await prisma_1.default.booking.findFirst({
        where: {
            room_id: booking.room_id,
            booking_id: { not: bookingId }, // Exclude self
            OR: [
                {
                    start_date: { lt: newEndDate, gte: newStartDate }
                },
                {
                    end_date: { gt: newStartDate, lte: newEndDate }
                },
                {
                    start_date: { lte: newStartDate },
                    end_date: { gte: newEndDate }
                }
            ]
        }
    });
    if (conflictingBooking) {
        throw new Error('Room is not available for the new selected dates');
    }
    // 3. Calculate new price
    const oneDay = 24 * 60 * 60 * 1000;
    const oldNights = Math.round(Math.abs((booking.end_date.getTime() - booking.start_date.getTime()) / oneDay));
    const newNights = Math.round(Math.abs((newEndDate.getTime() - newStartDate.getTime()) / oneDay));
    const pricePerNight = Number(booking.room.price);
    const oldTotal = Number(booking.total_amount);
    const newTotal = newNights * pricePerNight;
    const difference = newTotal - oldTotal;
    // 4. Handle Payment Difference
    let userMessage = '';
    // Stub for refund logic
    if (difference < 0) {
        // Refund needed
        if (booking.payment) {
            await prisma_1.default.payment.update({
                where: { payment_id: booking.payment.payment_id },
                data: { refund_status: 'requested' }
            });
            userMessage = `Refund of NPR ${Math.abs(difference)} has been requested.`;
        }
    }
    else if (difference > 0) {
        // Additional payment needed (For now, we just update the total and assume pay on arrival or separate flow)
        userMessage = `Additional payment of NPR ${difference} is required.`;
    }
    else {
        userMessage = 'No price change.';
    }
    // 5. Update Booking
    const updatedBooking = await prisma_1.default.booking.update({
        where: { booking_id: bookingId },
        data: {
            start_date: newStartDate,
            end_date: newEndDate,
            total_amount: newTotal
        },
        include: { room: true, hotel: true, user: true }
    });
    // 6. Send Email Notification
    if (updatedBooking.user.email) {
        // Re-use confirmation email template for modification
        await (0, emailService_1.sendBookingConfirmation)(updatedBooking.user.email, {
            userName: updatedBooking.user.name,
            hotelName: updatedBooking.hotel.name,
            roomType: updatedBooking.room.room_type,
            checkIn: updatedBooking.start_date,
            checkOut: updatedBooking.end_date,
            totalAmount: updatedBooking.total_amount,
            paymentStatus: updatedBooking.payment_status + ' (Modified)'
        }).catch(console.error);
    }
    return {
        success: true,
        message: `Booking modified successfully. ${userMessage}`,
        booking: updatedBooking
    };
};
exports.modifyBookingService = modifyBookingService;
