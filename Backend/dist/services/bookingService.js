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
exports.cancelBookingService = exports.updateBookingStatusService = exports.getHotelBookingsService = exports.getUserBookingsService = exports.getBookingDetailsService = exports.getAllBookingsService = exports.createBookingService = void 0;
const prisma_1 = __importDefault(require("../connect/prisma"));
const notificationService = __importStar(require("./notificationService"));
const createBookingService = async (bookingData) => {
    // Check if room exists and is available
    const room = await prisma_1.default.room.findUnique({
        where: { room_id: bookingData.room_id },
        include: {
            hotel: {
                include: {
                    owner: true
                }
            }
        }
    });
    if (!room) {
        throw new Error('Room not found');
    }
    if (!room.availability) {
        throw new Error('Room is not available for booking');
    }
    // Check for booking conflicts
    const conflictingBooking = await prisma_1.default.booking.findFirst({
        where: {
            room_id: bookingData.room_id,
            OR: [
                {
                    start_date: {
                        lt: bookingData.end_date,
                        gte: bookingData.start_date
                    }
                },
                {
                    end_date: {
                        gt: bookingData.start_date,
                        lte: bookingData.end_date
                    }
                },
                {
                    start_date: { lte: bookingData.start_date },
                    end_date: { gte: bookingData.end_date }
                }
            ]
        }
    });
    if (conflictingBooking) {
        throw new Error('Room is not available for the selected dates');
    }
    // Create booking
    const booking = await prisma_1.default.booking.create({
        data: {
            room_id: bookingData.room_id,
            user_id: bookingData.user_id,
            hotel_id: room.hotel.hotel_id,
            start_date: bookingData.start_date,
            end_date: bookingData.end_date,
            total_amount: bookingData.total_amount,
            payment_status: 'pending',
            guest_info: bookingData.guest_info || JSON.parse('[]') // Store guest info
        },
        include: {
            room: {
                select: {
                    room_type: true,
                    price: true
                }
            },
            hotel: {
                select: {
                    name: true,
                    location: true
                }
            },
            user: {
                select: {
                    name: true,
                    email: true,
                    phone: true
                }
            }
        }
    });
    // Notify User
    await notificationService.createNotificationService({
        userId: bookingData.user_id,
        title: 'Booking Pending',
        message: `Your stay at ${room.hotel.name} is awaiting payment/confirmation.`,
        type: 'booking'
    });
    // Notify Owner
    // Find owner user by name (since schema links via name)
    if (room.hotel.owner) {
        const ownerUser = await prisma_1.default.user.findFirst({
            where: { name: room.hotel.owner.name, role: 'owner' }
        });
        if (ownerUser) {
            await notificationService.createNotificationService({
                userId: ownerUser.user_id,
                title: 'New Booking',
                message: `New reservation at ${room.hotel.name} for ${new Date(bookingData.start_date).toLocaleDateString()}.`,
                type: 'booking'
            });
        }
    }
    return {
        message: 'Booking created successfully',
        booking: {
            id: booking.booking_id,
            roomType: booking.room.room_type,
            hotel: booking.hotel.name,
            location: booking.hotel.location,
            user: booking.user.name,
            checkIn: booking.start_date,
            checkOut: booking.end_date,
            totalAmount: booking.total_amount,
            paymentStatus: booking.payment_status,
            email: booking.user.email, // Return email for controller to use
            createdAt: booking.created_at
        }
    };
};
exports.createBookingService = createBookingService;
const getAllBookingsService = async (filters = {}) => {
    const whereClause = {};
    if (filters.payment_status) {
        whereClause.payment_status = filters.payment_status;
    }
    if (filters.userId) {
        whereClause.user_id = filters.userId;
    }
    if (filters.hotelId) {
        whereClause.hotel_id = filters.hotelId;
    }
    if (filters.dateFrom && filters.dateTo) {
        whereClause.OR = [
            {
                start_date: {
                    gte: filters.dateFrom,
                    lte: filters.dateTo
                }
            },
            {
                end_date: {
                    gte: filters.dateFrom,
                    lte: filters.dateTo
                }
            }
        ];
    }
    const bookings = await prisma_1.default.booking.findMany({
        where: whereClause,
        include: {
            room: {
                select: {
                    room_type: true,
                    price: true
                }
            },
            hotel: {
                select: {
                    name: true,
                    location: true
                }
            },
            user: {
                select: {
                    name: true,
                    email: true,
                    phone: true
                }
            }
        },
        orderBy: {
            created_at: 'desc'
        }
    });
    return bookings.map(booking => ({
        id: booking.booking_id,
        roomType: booking.room.room_type,
        hotel: booking.hotel.name,
        location: booking.hotel.location,
        user: booking.user.name,
        userEmail: booking.user.email,
        userPhone: booking.user.phone,
        checkIn: booking.start_date,
        checkOut: booking.end_date,
        totalAmount: booking.total_amount,
        paymentStatus: booking.payment_status,
        createdAt: booking.created_at
    }));
};
exports.getAllBookingsService = getAllBookingsService;
const getBookingDetailsService = async (bookingId) => {
    const booking = await prisma_1.default.booking.findUnique({
        where: { booking_id: bookingId },
        include: {
            room: {
                select: {
                    room_type: true,
                    price: true
                }
            },
            hotel: {
                select: {
                    name: true,
                    location: true
                }
            },
            user: {
                select: {
                    name: true,
                    email: true,
                    phone: true
                }
            }
        }
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    // Calculate nights
    const nights = Math.ceil((booking.end_date.getTime() - booking.start_date.getTime()) / (1000 * 60 * 60 * 24));
    return {
        id: booking.booking_id,
        room: {
            type: booking.room.room_type,
            price: booking.room.price
        },
        hotel: {
            name: booking.hotel.name,
            location: booking.hotel.location
        },
        user: {
            name: booking.user.name,
            email: booking.user.email,
            phone: booking.user.phone
        },
        checkIn: booking.start_date,
        checkOut: booking.end_date,
        nights,
        totalAmount: booking.total_amount,
        paymentStatus: booking.payment_status,
        createdAt: booking.created_at,
        updatedAt: booking.created_at
    };
};
exports.getBookingDetailsService = getBookingDetailsService;
const getUserBookingsService = async (userId) => {
    const bookings = await prisma_1.default.booking.findMany({
        where: { user_id: userId },
        include: {
            room: {
                select: {
                    room_type: true,
                    price: true
                }
            },
            hotel: {
                select: {
                    name: true,
                    location: true
                }
            }
        },
        orderBy: {
            created_at: 'desc'
        }
    });
    return bookings.map(booking => ({
        id: booking.booking_id,
        roomType: booking.room.room_type,
        hotel: booking.hotel.name,
        location: booking.hotel.location,
        checkIn: booking.start_date,
        checkOut: booking.end_date,
        totalAmount: booking.total_amount,
        paymentStatus: booking.payment_status,
        createdAt: booking.created_at
    }));
};
exports.getUserBookingsService = getUserBookingsService;
const getHotelBookingsService = async (hotelId, filters = {}) => {
    // Check if hotel exists
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId }
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    const whereClause = {
        hotel_id: hotelId
    };
    if (filters.payment_status) {
        whereClause.payment_status = filters.payment_status;
    }
    if (filters.dateFrom && filters.dateTo) {
        whereClause.OR = [
            {
                start_date: {
                    gte: filters.dateFrom,
                    lte: filters.dateTo
                }
            },
            {
                end_date: {
                    gte: filters.dateFrom,
                    lte: filters.dateTo
                }
            }
        ];
    }
    const bookings = await prisma_1.default.booking.findMany({
        where: whereClause,
        include: {
            room: {
                select: {
                    room_type: true,
                    price: true
                }
            },
            user: {
                select: {
                    name: true,
                    email: true,
                    phone: true
                }
            }
        },
        orderBy: {
            created_at: 'desc'
        }
    });
    return bookings.map(booking => ({
        id: booking.booking_id,
        roomType: booking.room.room_type,
        user: booking.user.name,
        userEmail: booking.user.email,
        userPhone: booking.user.phone,
        checkIn: booking.start_date,
        checkOut: booking.end_date,
        totalAmount: booking.total_amount,
        paymentStatus: booking.payment_status,
        createdAt: booking.created_at
    }));
};
exports.getHotelBookingsService = getHotelBookingsService;
const updateBookingStatusService = async (bookingId, statusData) => {
    if (!statusData.payment_status) {
        throw new Error('Invalid booking payment status');
    }
    const booking = await prisma_1.default.booking.findUnique({
        where: { booking_id: bookingId },
        include: {
            hotel: true
        }
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    const updatedBooking = await prisma_1.default.booking.update({
        where: { booking_id: bookingId },
        data: { payment_status: statusData.payment_status },
        include: {
            room: {
                select: {
                    room_type: true
                }
            },
            hotel: {
                select: {
                    name: true
                }
            },
            user: {
                select: {
                    name: true
                }
            }
        }
    });
    // Notify User
    await notificationService.createNotificationService({
        userId: booking.user_id,
        title: 'Booking Status Update',
        message: `Your booking at ${booking.hotel.name} is now ${statusData.payment_status}.`,
        type: statusData.payment_status === 'success' || statusData.payment_status === 'paid' ? 'success' : 'info'
    });
    return {
        message: `Booking payment status updated to ${statusData.payment_status}`,
        booking: {
            id: updatedBooking.booking_id,
            roomType: updatedBooking.room.room_type,
            hotel: updatedBooking.hotel.name,
            user: updatedBooking.user.name,
            paymentStatus: updatedBooking.payment_status,
            updatedAt: updatedBooking.created_at
        }
    };
};
exports.updateBookingStatusService = updateBookingStatusService;
const cancelBookingService = async (bookingId) => {
    const booking = await prisma_1.default.booking.findUnique({
        where: { booking_id: bookingId },
        include: {
            hotel: true
        }
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    // Use transaction to ensure data consistency
    await prisma_1.default.$transaction([
        // Update booking status
        prisma_1.default.booking.update({
            where: { booking_id: bookingId },
            data: { payment_status: 'cancelled' }
        })
    ]);
    // Notify User
    await notificationService.createNotificationService({
        userId: booking.user_id,
        title: 'Booking Cancelled',
        message: `Your booking at ${booking.hotel.name} has been cancelled.`,
        type: 'warning'
    });
    return {
        message: 'Booking cancelled successfully'
    };
};
exports.cancelBookingService = cancelBookingService;
