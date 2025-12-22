"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserReviewsService = exports.getUserBookingsService = exports.updateUserProfileService = exports.getUserProfileService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_1 = __importDefault(require("../connect/prisma"));
const getUserProfileService = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { user_id: userId },
        select: {
            user_id: true,
            username: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            is_approved: true,
            created_at: true,
            _count: {
                select: {
                    bookings: true,
                    reviews: true
                }
            }
        }
    });
    if (!user) {
        throw new Error('User not found');
    }
    return {
        user: {
            id: user.user_id,
            username: user.username,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isApproved: user.is_approved,
            joinedDate: user.created_at
        },
        stats: {
            totalBookings: user._count.bookings,
            totalReviews: user._count.reviews
        }
    };
};
exports.getUserProfileService = getUserProfileService;
const updateUserProfileService = async (userId, updateData) => {
    const user = await prisma_1.default.user.findUnique({
        where: { user_id: userId }
    });
    if (!user) {
        throw new Error('User not found');
    }
    const updatePayload = {};
    // Update basic info
    if (updateData.name)
        updatePayload.name = updateData.name;
    if (updateData.phone !== undefined)
        updatePayload.phone = updateData.phone;
    // Handle password change
    if (updateData.newPassword) {
        if (!updateData.currentPassword) {
            throw new Error('Current password is required to set new password');
        }
        const isCurrentPasswordValid = await bcrypt_1.default.compare(updateData.currentPassword, user.password);
        if (!isCurrentPasswordValid) {
            throw new Error('Current password is incorrect');
        }
        updatePayload.password = await bcrypt_1.default.hash(updateData.newPassword, 12);
    }
    const updatedUser = await prisma_1.default.user.update({
        where: { user_id: userId },
        data: updatePayload,
        select: {
            user_id: true,
            username: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            is_approved: true
        }
    });
    return {
        message: 'Profile updated successfully',
        user: {
            id: updatedUser.user_id,
            username: updatedUser.username,
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            role: updatedUser.role,
            isApproved: updatedUser.is_approved
        }
    };
};
exports.updateUserProfileService = updateUserProfileService;
const getUserBookingsService = async (userId, page = 1, limit = 10, status) => {
    const skip = (page - 1) * limit;
    const whereClause = { user_id: userId };
    if (status) {
        whereClause.payment_status = status;
    }
    const [bookings, totalCount] = await Promise.all([
        prisma_1.default.booking.findMany({
            where: whereClause,
            include: {
                hotel: {
                    select: {
                        name: true,
                        location: true,
                        image_url: true
                    }
                },
                room: {
                    select: {
                        room_type: true,
                        price: true
                    }
                },
                payment: {
                    select: {
                        status: true,
                        amount: true
                    }
                }
            },
            orderBy: { created_at: 'desc' },
            skip,
            take: limit
        }),
        prisma_1.default.booking.count({ where: whereClause })
    ]);
    const formattedBookings = bookings.map(booking => ({
        id: booking.booking_id,
        hotel: {
            name: booking.hotel.name,
            location: booking.hotel.location,
            image: booking.hotel.image_url
        },
        room: {
            type: booking.room.room_type,
            price: booking.room.price
        },
        dates: {
            checkIn: booking.start_date,
            checkOut: booking.end_date
        },
        status: booking.payment_status,
        totalAmount: booking.total_amount,
        paymentStatus: booking.payment?.status || 'pending',
        bookedAt: booking.created_at
    }));
    return {
        bookings: formattedBookings,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
            totalBookings: totalCount,
            hasNext: page < Math.ceil(totalCount / limit),
            hasPrev: page > 1
        }
    };
};
exports.getUserBookingsService = getUserBookingsService;
const getUserReviewsService = async (userId, page = 1, limit = 10) => {
    const skip = (page - 1) * limit;
    const [reviews, totalCount] = await Promise.all([
        prisma_1.default.review.findMany({
            where: { user_id: userId },
            include: {
                hotel: {
                    select: {
                        name: true,
                        location: true
                    }
                }
            },
            orderBy: { created_at: 'desc' },
            skip,
            take: limit
        }),
        prisma_1.default.review.count({ where: { user_id: userId } })
    ]);
    const formattedReviews = reviews.map(review => ({
        id: review.review_id,
        hotel: {
            name: review.hotel.name,
            location: review.hotel.location
        },
        rating: review.rating,
        comment: review.comment,
        reviewedAt: review.created_at
    }));
    return {
        reviews: formattedReviews,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalCount / limit),
            totalReviews: totalCount,
            hasNext: page < Math.ceil(totalCount / limit),
            hasPrev: page > 1
        }
    };
};
exports.getUserReviewsService = getUserReviewsService;
