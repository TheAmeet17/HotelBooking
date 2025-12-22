"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFeaturedHotelsService = exports.updateHotelStatusService = exports.deleteHotelService = exports.updateHotelService = exports.getHotelDetailsService = exports.getHotelsService = exports.createHotelService = void 0;
const prisma_1 = __importDefault(require("../connect/prisma"));
const createHotelService = async (hotelData) => {
    const hotel = await prisma_1.default.hotel.create({
        data: {
            name: hotelData.name,
            location: hotelData.location,
            description: hotelData.description || null,
            owner_id: hotelData.owner_id,
            is_active: false
        },
        include: {
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            }
        }
    });
    return {
        message: 'Hotel created successfully',
        hotel: {
            id: hotel.hotel_id,
            name: hotel.name,
            location: hotel.location,
            description: hotel.description,
            is_active: hotel.is_active,
            owner: hotel.owner,
            createdAt: hotel.created_at
        }
    };
};
exports.createHotelService = createHotelService;
const getHotelsService = async (filters = {}) => {
    const whereClause = {};
    if (filters.location) {
        whereClause.location = {
            contains: filters.location,
            mode: 'insensitive'
        };
    }
    if (filters.is_active !== undefined) {
        whereClause.is_active = filters.is_active;
    }
    if (filters.is_featured !== undefined) {
        whereClause.is_featured = filters.is_featured;
    }
    if (filters.owner_id) {
        whereClause.owner_id = filters.owner_id;
    }
    // Amenities are managed via HotelAmenity relation in this schema; filter not applied here
    const hotels = await prisma_1.default.hotel.findMany({
        where: whereClause,
        include: {
            _count: {
                select: {
                    rooms: true,
                    bookings: true
                }
            },
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            }
        },
        orderBy: {
            created_at: 'desc'
        }
    });
    // Apply room count filters after fetching
    let filteredHotels = hotels;
    if (filters.minRooms) {
        filteredHotels = filteredHotels.filter(hotel => hotel._count.rooms >= filters.minRooms);
    }
    if (filters.maxRooms) {
        filteredHotels = filteredHotels.filter(hotel => hotel._count.rooms <= filters.maxRooms);
    }
    return filteredHotels.map(hotel => ({
        id: hotel.hotel_id,
        name: hotel.name,
        location: hotel.location,
        description: hotel.description,
        is_active: hotel.is_active,
        totalRooms: hotel._count.rooms,
        totalBookings: hotel._count.bookings,
        owner: hotel.owner,
        images: hotel.image_url ? [hotel.image_url] : [],
        createdAt: hotel.created_at,
        updatedAt: hotel.updated_at
    }));
};
exports.getHotelsService = getHotelsService;
const getHotelDetailsService = async (hotelId) => {
    const hotelInclude = {
        _count: {
            select: {
                rooms: true,
                bookings: true
            }
        },
        owner: {
            select: {
                owner_id: true,
                name: true,
                contact: true
            }
        },
        rooms: {
            select: {
                room_id: true,
                room_type: true,
                price: true,
                availability: true,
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
                        name: true
                    }
                }
            }
        },
        reviews: {
            take: 10,
            orderBy: {
                created_at: 'desc'
            },
            include: {
                user: {
                    select: {
                        name: true
                    }
                }
            }
        }
    };
    let hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId },
        include: hotelInclude
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    // If the hotel has no rooms yet, auto-create default room types
    if (hotel.rooms.length === 0) {
        await prisma_1.default.room.createMany({
            data: [
                {
                    hotel_id: hotelId,
                    room_type: 'Family Villa',
                    price: 150
                },
                {
                    hotel_id: hotelId,
                    room_type: 'Standard Villa',
                    price: 85
                },
                {
                    hotel_id: hotelId,
                    room_type: 'Deluxe Villa',
                    price: 110
                }
            ]
        });
        hotel = await prisma_1.default.hotel.findUnique({
            where: { hotel_id: hotelId },
            include: hotelInclude
        });
        if (!hotel) {
            throw new Error('Hotel not found');
        }
    }
    return {
        id: hotel.hotel_id,
        name: hotel.name,
        location: hotel.location,
        description: hotel.description,
        is_active: hotel.is_active,
        totalRooms: hotel._count.rooms,
        totalBookings: hotel._count.bookings,
        owner: hotel.owner,
        rooms: hotel.rooms,
        recentBookings: hotel.bookings.map(booking => ({
            id: booking.booking_id,
            user: booking.user.name,
            checkIn: booking.start_date,
            checkOut: booking.end_date,
            paymentStatus: booking.payment_status
        })),
        reviews: hotel.reviews.map(review => ({
            id: review.review_id,
            userId: review.user_id,
            userName: review.user.name,
            rating: review.rating,
            comment: review.comment,
            reply: review.reply,
            createdAt: review.created_at
        })),
        images: hotel.image_url ? [hotel.image_url] : [],
        createdAt: hotel.created_at,
        updatedAt: hotel.updated_at
    };
};
exports.getHotelDetailsService = getHotelDetailsService;
const updateHotelService = async (hotelId, updateData) => {
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId }
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    const updatedHotel = await prisma_1.default.hotel.update({
        where: { hotel_id: hotelId },
        data: updateData,
        include: {
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            }
        }
    });
    return {
        message: 'Hotel updated successfully',
        hotel: {
            id: updatedHotel.hotel_id,
            name: updatedHotel.name,
            location: updatedHotel.location,
            description: updatedHotel.description,
            is_active: updatedHotel.is_active,
            owner: updatedHotel.owner,
            images: updatedHotel.image_url ? [updatedHotel.image_url] : [],
            updatedAt: updatedHotel.updated_at
        }
    };
};
exports.updateHotelService = updateHotelService;
const deleteHotelService = async (hotelId) => {
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId }
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    // Check if hotel has any bookings
    const activeBookings = await prisma_1.default.booking.count({
        where: {
            hotel_id: hotelId
        }
    });
    if (activeBookings > 0) {
        throw new Error('Cannot delete hotel with active bookings');
    }
    // Use transaction to delete related records
    await prisma_1.default.$transaction([
        // Delete bookings
        prisma_1.default.booking.deleteMany({
            where: { hotel_id: hotelId }
        }),
        // Delete rooms
        prisma_1.default.room.deleteMany({
            where: { hotel_id: hotelId }
        }),
        // Delete hotel
        prisma_1.default.hotel.delete({
            where: { hotel_id: hotelId }
        })
    ]);
    return {
        message: 'Hotel deleted successfully'
    };
};
exports.deleteHotelService = deleteHotelService;
const updateHotelStatusService = async (hotelId, status) => {
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId }
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    const updatedHotel = await prisma_1.default.hotel.update({
        where: { hotel_id: hotelId },
        data: { is_active: status === 'active' },
        include: {
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            }
        }
    });
    return {
        message: `Hotel status updated to ${status}`,
        hotel: {
            id: updatedHotel.hotel_id,
            name: updatedHotel.name,
            is_active: updatedHotel.is_active,
            owner: updatedHotel.owner,
            images: updatedHotel.image_url ? [updatedHotel.image_url] : []
        }
    };
};
exports.updateHotelStatusService = updateHotelStatusService;
const getFeaturedHotelsService = async () => {
    const hotels = await prisma_1.default.hotel.findMany({
        where: {
            is_active: true
        },
        include: {
            _count: {
                select: {
                    bookings: true,
                    rooms: true
                }
            },
            owner: {
                select: {
                    name: true
                }
            }
        },
        orderBy: {
            created_at: 'desc'
        },
        take: 10
    });
    return hotels.map(hotel => ({
        id: hotel.hotel_id,
        name: hotel.name,
        location: hotel.location,
        description: hotel.description,
        totalBookings: hotel._count.bookings,
        totalRooms: hotel._count.rooms,
        owner: hotel.owner,
        images: hotel.image_url ? [hotel.image_url] : [],
        createdAt: hotel.created_at
    }));
};
exports.getFeaturedHotelsService = getFeaturedHotelsService;
