"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRoomAvailabilityService = exports.deleteRoomService = exports.updateRoomService = exports.getRoomDetailsService = exports.getHotelRoomsService = exports.createRoomService = void 0;
const prisma_1 = __importDefault(require("../connect/prisma"));
const createRoomService = async (roomData) => {
    // Check if hotel exists
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: roomData.hotel_id }
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    const room = await prisma_1.default.room.create({
        data: {
            room_type: roomData.room_type,
            price: roomData.price,
            hotel_id: roomData.hotel_id,
            availability: true
        },
        include: {
            hotel: {
                select: {
                    name: true,
                    location: true
                }
            }
        }
    });
    return {
        message: 'Room created successfully',
        room: {
            id: room.room_id,
            room_type: room.room_type,
            price: room.price,
            availability: room.availability,
            hotel: room.hotel
        }
    };
};
exports.createRoomService = createRoomService;
const getHotelRoomsService = async (hotelId) => {
    // Check if hotel exists
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId }
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    const rooms = await prisma_1.default.room.findMany({
        where: { hotel_id: hotelId },
        include: {
            _count: {
                select: {
                    bookings: true
                }
            },
            hotel: {
                select: {
                    name: true,
                    location: true
                }
            }
        }
    });
    return rooms.map(room => ({
        id: room.room_id,
        room_type: room.room_type,
        price: room.price,
        availability: room.availability
    }));
};
exports.getHotelRoomsService = getHotelRoomsService;
const getRoomDetailsService = async (roomId) => {
    const room = await prisma_1.default.room.findUnique({
        where: { room_id: roomId },
        include: {
            _count: {
                select: {
                    bookings: true
                }
            },
            hotel: {
                select: {
                    hotel_id: true,
                    name: true,
                    location: true,
                    image_url: true
                }
            },
            bookings: {
                take: 5,
                orderBy: {
                    created_at: 'desc'
                },
                include: {
                    user: {
                        select: {
                            name: true,
                            phone: true
                        }
                    }
                }
            }
        }
    });
    if (!room) {
        throw new Error('Room not found');
    }
    return {
        id: room.room_id,
        room_type: room.room_type,
        price: room.price,
        availability: room.availability,
        totalBookings: room._count.bookings,
        hotel: room.hotel,
        recentBookings: room.bookings.map(booking => ({
            id: booking.booking_id,
            user: booking.user.name,
            userPhone: booking.user.phone,
            checkIn: booking.start_date,
            checkOut: booking.end_date,
            paymentStatus: booking.payment_status,
            totalAmount: booking.total_amount
        })),
    };
};
exports.getRoomDetailsService = getRoomDetailsService;
const updateRoomService = async (roomId, updateData) => {
    const room = await prisma_1.default.room.findUnique({
        where: { room_id: roomId }
    });
    if (!room) {
        throw new Error('Room not found');
    }
    const updatedRoom = await prisma_1.default.room.update({
        where: { room_id: roomId },
        data: updateData,
        include: {
            hotel: {
                select: {
                    name: true,
                    location: true
                }
            }
        }
    });
    return {
        message: 'Room updated successfully',
        room: {
            id: updatedRoom.room_id,
            room_type: updatedRoom.room_type,
            price: updatedRoom.price,
            availability: updatedRoom.availability,
            hotel: updatedRoom.hotel
        }
    };
};
exports.updateRoomService = updateRoomService;
const deleteRoomService = async (roomId) => {
    const room = await prisma_1.default.room.findUnique({
        where: { room_id: roomId }
    });
    if (!room) {
        throw new Error('Room not found');
    }
    // Check if room has any bookings
    const activeBookings = await prisma_1.default.booking.count({
        where: {
            room_id: roomId,
        }
    });
    if (activeBookings > 0) {
        throw new Error('Cannot delete room with active bookings');
    }
    // Use transaction to delete related records
    await prisma_1.default.$transaction([
        // Delete bookings for this room
        prisma_1.default.booking.deleteMany({
            where: { room_id: roomId }
        }),
        // Delete room
        prisma_1.default.room.delete({
            where: { room_id: roomId }
        })
    ]);
    return {
        message: 'Room deleted successfully'
    };
};
exports.deleteRoomService = deleteRoomService;
const checkRoomAvailabilityService = async (availabilityData) => {
    const { hotelId, roomId, checkIn, checkOut } = availabilityData;
    // Validate dates
    if (checkIn >= checkOut) {
        throw new Error('Check-out date must be after check-in date');
    }
    let whereClause = {};
    if (hotelId) {
        whereClause.hotel_id = hotelId;
    }
    if (roomId) {
        whereClause.room_id = roomId;
    }
    // Find available rooms
    const availableRooms = await prisma_1.default.room.findMany({
        where: {
            ...whereClause,
            availability: true,
            // Check for booking conflicts
            bookings: {
                none: {
                    OR: [
                        // Existing booking starts during requested period
                        {
                            start_date: {
                                lt: checkOut,
                                gte: checkIn
                            }
                        },
                        // Existing booking ends during requested period
                        {
                            end_date: {
                                gt: checkIn,
                                lte: checkOut
                            }
                        },
                        // Existing booking encompasses requested period
                        {
                            start_date: { lte: checkIn },
                            end_date: { gte: checkOut }
                        }
                    ]
                }
            }
        },
        include: {
            hotel: {
                select: {
                    name: true,
                    location: true,
                    image_url: true
                }
            },
            _count: {
                select: {
                    bookings: true
                }
            }
        },
        orderBy: {
            price: 'asc'
        }
    });
    // Calculate total nights
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    return availableRooms.map(room => ({
        id: room.room_id,
        room_type: room.room_type,
        price: room.price,
        totalPrice: Number(room.price) * nights,
        nights,
        hotel: room.hotel,
        totalBookings: room._count.bookings
    }));
};
exports.checkRoomAvailabilityService = checkRoomAvailabilityService;
