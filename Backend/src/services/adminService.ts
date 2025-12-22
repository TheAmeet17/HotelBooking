import { Prisma } from '@prisma/client';
import prisma from '../connect/prisma';
import * as notificationService from './notificationService';

export const getAllUsersService = async (page: number = 1, limit: number = 10, search: string = '') => {
  const skip = (page - 1) * limit;

  const whereClause: Prisma.UserWhereInput = {};
  
  if (search) {
    whereClause.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { username: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [users, totalCount] = await Promise.all([
    prisma.user.findMany({
      where: whereClause,
      select: {
        user_id: true,
        username: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        is_approved: true,
        created_at: true,
        _count: {
          select: {
            bookings: true,
            reviews: true
          }
        }
      },
      orderBy: { created_at: 'desc' },
      skip,
      take: limit
    }),
    prisma.user.count({ where: whereClause })
  ]);

  const formattedUsers = users.map(user => ({
    id: user.user_id,
    username: user.username,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    isApproved: user.is_approved,
    bookingCount: user._count.bookings,
    reviewCount: user._count.reviews,
    joinedDate: user.created_at
  }));

  return {
    users: formattedUsers,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit)
    }
  };
};

export const updateUserApprovalService = async (userId: number, isApproved: boolean) => {
  const user = await prisma.user.findUnique({
    where: { user_id: userId }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const updatedUser = await prisma.user.update({
    where: { user_id: userId },
    data: { is_approved: isApproved },
    select: {
      user_id: true,
      username: true,
      name: true,
      email: true,
      role: true,
      is_approved: true
    }
  });

  // Notify User explicitly
  if (isApproved) {
     await notificationService.createNotificationService({
       userId: userId,
       title: 'Account Approved',
       message: 'Your account has been approved. You can now access all features.',
       type: 'success'
     });
  }

  return {
    message: `User ${isApproved ? 'approved' : 'rejected'} successfully`,
    user: {
      id: updatedUser.user_id,
      username: updatedUser.username,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isApproved: updatedUser.is_approved
    }
  };
};

export const updateUserRoleService = async (userId: number, role: string) => {
  const validRoles = ['customer', 'owner', 'admin'];
  
  if (!validRoles.includes(role)) {
    throw new Error('Invalid role. Must be one of: customer, owner, admin');
  }

  const user = await prisma.user.findUnique({
    where: { user_id: userId }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const updatedUser = await prisma.user.update({
    where: { user_id: userId },
    data: { role },
    select: {
      user_id: true,
      username: true,
      name: true,
      email: true,
      role: true,
      is_approved: true
    }
  });

  return {
    message: 'User role updated successfully',
    user: {
      id: updatedUser.user_id,
      username: updatedUser.username,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isApproved: updatedUser.is_approved
    }
  };
};

export const getAllHotelsService = async (page: number = 1, limit: number = 10, search: string = '') => {
  const skip = (page - 1) * limit;

  const whereClause: Prisma.HotelWhereInput = {};
  
  if (search) {
    whereClause.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [hotels, totalCount] = await Promise.all([
    prisma.hotel.findMany({
      where: whereClause,
      include: {
        owner: {
          select: {
            name: true,
            contact: true
          }
        },
        rooms: {
          select: {
            room_id: true,
            room_type: true,
            price: true,
            availability: true
          }
        },
        _count: {
          select: {
            bookings: true,
            reviews: true,
            rooms: true
          }
        }
      },
      orderBy: { created_at: 'desc' },
      skip,
      take: limit
    }),
    prisma.hotel.count({ where: whereClause })
  ]);

  const formattedHotels = hotels.map(hotel => ({
    id: hotel.hotel_id,
    name: hotel.name,
    location: hotel.location,
    description: hotel.description,
    rating: hotel.rating,
    imageUrl: hotel.image_url,
    owner: hotel.owner,
    isActive: hotel.is_active,
    isFeatured: hotel.is_featured,
    roomCount: hotel._count.rooms,
    bookingCount: hotel._count.bookings,
    reviewCount: hotel._count.reviews,
    rooms: hotel.rooms,
    createdAt: hotel.created_at,
    updatedAt: hotel.updated_at
  }));

  return {
    hotels: formattedHotels,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit)
    }
  };
};

export const updateHotelApprovalService = async (hotelId: number, isActive: boolean) => {
  const hotel = await prisma.hotel.findUnique({
    where: { hotel_id: hotelId },
    include: {
      owner: true
    }
  });

  if (!hotel) {
    throw new Error('Hotel not found');
  }

  const updatedHotel = await prisma.hotel.update({
    where: { hotel_id: hotelId },
    data: { is_active: isActive },
    include: {
      owner: {
        select: {
          name: true,
          contact: true
        }
      }
    }
  });

  // Notify Owner
  if (hotel.owner) {
     const ownerUser = await prisma.user.findFirst({
       where: { name: hotel.owner.name, role: 'owner' }
     });
     
     if (ownerUser) {
        await notificationService.createNotificationService({
          userId: ownerUser.user_id,
          title: 'Hotel Status Update',
          message: `Your hotel "${updatedHotel.name}" is now ${isActive ? 'Active' : 'Inactive'}.`,
          type: isActive ? 'success' : 'warning'
        });
     }
  }

  return {
    message: `Hotel ${isActive ? 'approved' : 'rejected'} successfully`,
    hotel: {
      id: updatedHotel.hotel_id,
      name: updatedHotel.name,
      location: updatedHotel.location,
      isActive: updatedHotel.is_active,
      owner: updatedHotel.owner
    }
  };
};

export const updateHotelFeatureStatusService = async (hotelId: number, isFeatured: boolean) => {
  const hotel = await prisma.hotel.findUnique({
    where: { hotel_id: hotelId }
  });

  if (!hotel) {
    throw new Error('Hotel not found');
  }

  const updatedHotel = await prisma.hotel.update({
    where: { hotel_id: hotelId },
    data: { is_featured: isFeatured },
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
    message: `Hotel ${isFeatured ? 'featured' : 'unfeatured'} successfully`,
    hotel: {
      id: updatedHotel.hotel_id,
      name: updatedHotel.name,
      location: updatedHotel.location,
      isFeatured: updatedHotel.is_featured,
      owner: updatedHotel.owner
    }
  };
};

export const getAdminDashboardStatsService = async () => {
  const [
    totalUsers,
    totalOwners,
    totalHotels,
    totalBookings,
    totalRevenue,
    pendingApprovals,
    recentBookings,
    topHotels
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'owner' } }),
    prisma.hotel.count(),
    prisma.booking.count(),
    prisma.booking.aggregate({
      _sum: { total_amount: true }
    }),
    prisma.user.count({ where: { is_approved: false } }),
    prisma.booking.findMany({
      include: {
        user: {
          select: { name: true, email: true }
        },
        hotel: {
          select: { name: true }
        }
      },
      orderBy: { created_at: 'desc' },
      take: 5
    }),
    prisma.hotel.findMany({
      include: {
        owner: {
          select: { name: true }
        },
        _count: {
          select: { bookings: true }
        }
      },
      orderBy: { created_at: 'desc' },
      take: 5
    })
  ]);

  return {
    stats: {
      totalUsers,
      totalOwners,
      totalHotels,
      totalBookings,
      totalRevenue: totalRevenue._sum.total_amount || 0,
      pendingApprovals
    },
    recentBookings: recentBookings.map(booking => ({
      id: booking.booking_id,
      userName: booking.user.name,
      userEmail: booking.user.email,
      hotelName: booking.hotel.name,
      totalAmount: booking.total_amount,
      paymentStatus: booking.payment_status,
      createdAt: booking.created_at
    })),
    topHotels: topHotels.map(hotel => ({
      id: hotel.hotel_id,
      name: hotel.name,
      location: hotel.location,
      rating: hotel.rating,
      bookingCount: hotel._count.bookings,
      owner: hotel.owner.name
    }))
  };
};

export const generateReportsService = async (startDate: Date, endDate: Date, reportType: string) => {
  const whereClause: Prisma.BookingWhereInput = {
    created_at: {
      gte: startDate,
      lte: endDate
    }
  };

  let reportData: any;

  switch (reportType) {
    case 'bookings':
      reportData = await prisma.booking.findMany({
        where: whereClause,
        include: {
          user: {
            select: { name: true, email: true }
          },
          hotel: {
            select: { name: true, location: true }
          }
        },
        orderBy: { created_at: 'desc' }
      });
      break;

    case 'revenue':
      const revenueData = await prisma.booking.aggregate({
        where: whereClause,
        _sum: { total_amount: true },
        _count: true
      });

      const dailyRevenue = await prisma.booking.groupBy({
        by: ['created_at'],
        where: whereClause,
        _sum: { total_amount: true },
        _count: true,
        orderBy: { created_at: 'asc' }
      });

      reportData = {
        totalRevenue: revenueData._sum.total_amount || 0,
        totalBookings: revenueData._count,
        dailyBreakdown: dailyRevenue.map(day => ({
          date: day.created_at,
          revenue: day._sum.total_amount || 0,
          bookings: day._count
        }))
      };
      break;

    case 'users':
      reportData = await prisma.user.findMany({
        where: {
          created_at: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          _count: {
            select: {
              bookings: true,
              reviews: true
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });
      break;

    default:
      throw new Error('Invalid report type. Must be one of: bookings, revenue, users');
  }

  return {
    reportType,
    startDate,
    endDate,
    generatedAt: new Date(),
    data: reportData
  };
};

export const getAnalyticsDataService = async (period: string = 'month') => {
  let dateRange: Date;
  const now = new Date();

  switch (period) {
    case 'day':
      dateRange = new Date(now.setDate(now.getDate() - 1));
      break;
    case 'week':
      dateRange = new Date(now.setDate(now.getDate() - 7));
      break;
    case 'month':
      dateRange = new Date(now.setMonth(now.getMonth() - 1));
      break;
    case 'year':
      dateRange = new Date(now.setFullYear(now.getFullYear() - 1));
      break;
    default:
      dateRange = new Date(now.setMonth(now.getMonth() - 1));
  }

  const [
    userRegistrations,
    bookingTrends,
    revenueAnalytics,
    popularLocations,
    hotelPerformance
  ] = await Promise.all([
    // User registration trends
    prisma.user.groupBy({
      by: ['created_at'],
      where: {
        created_at: { gte: dateRange }
      },
      _count: true,
      orderBy: { created_at: 'asc' }
    }),

    // Booking trends
    prisma.booking.groupBy({
      by: ['created_at'],
      where: {
        created_at: { gte: dateRange }
      },
      _count: true,
      _sum: { total_amount: true },
      orderBy: { created_at: 'asc' }
    }),

    // Revenue analytics
    prisma.booking.aggregate({
      where: {
        created_at: { gte: dateRange }
      },
      _sum: { total_amount: true },
      _avg: { total_amount: true },
      _count: true
    }),

    // Popular locations (approx via hotels count per location)
    prisma.hotel.groupBy({
      by: ['location'],
      _count: {
        location: true
      },
      orderBy: {
        _count: {
          location: 'desc'
        }
      },
      take: 10
    }),

    // Hotel performance
    prisma.hotel.findMany({
      include: {
        _count: {
          select: {
            bookings: true,
            reviews: true
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      },
      orderBy: {
        bookings: {
          _count: 'desc'
        }
      },
      take: 10
    })
  ]);

  return {
    period,
    userRegistrations: userRegistrations.map(day => ({
      date: day.created_at,
      count: day._count
    })),
    bookingTrends: bookingTrends.map(day => ({
      date: day.created_at,
      bookings: day._count,
      revenue: day._sum.total_amount || 0
    })),
    revenueAnalytics: {
      total: revenueAnalytics._sum.total_amount || 0,
      average: revenueAnalytics._avg.total_amount || 0,
      count: revenueAnalytics._count
    },
    popularLocations: popularLocations.map(location => ({
      location: location.location,
      hotelCount: (location as any)._count?.location || 0,
      bookingCount: 0
    })),
    topPerformingHotels: hotelPerformance.map(hotel => {
      const totalRating = hotel.reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
      const averageRating = hotel.reviews.length > 0 ? totalRating / hotel.reviews.length : 0;

      return {
        id: hotel.hotel_id,
        name: hotel.name,
        location: hotel.location,
        bookingCount: hotel._count.bookings,
        reviewCount: hotel._count.reviews,
        averageRating
      };
    })
  };
};

// Review Moderation Services
export const getAllReviewsService = async (page: number = 1, limit: number = 10, filters: any = {}) => {
  const skip = (page - 1) * limit;
  const { hotelId, userId, minRating, maxRating } = filters;

  const whereClause: Prisma.ReviewWhereInput = {};
  
  if (hotelId) whereClause.hotel_id = parseInt(hotelId);
  if (userId) whereClause.user_id = parseInt(userId);
  if (minRating || maxRating) {
    whereClause.rating = {};
    if (minRating) whereClause.rating.gte = parseInt(minRating);
    if (maxRating) whereClause.rating.lte = parseInt(maxRating);
  }

  const [reviews, totalCount] = await Promise.all([
    prisma.review.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        },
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
    prisma.review.count({ where: whereClause })
  ]);

  const formattedReviews = reviews.map(review => ({
    id: review.review_id,
    hotelId: review.hotel_id,
    hotelName: review.hotel.name,
    hotelLocation: review.hotel.location,
    userId: review.user_id,
    userName: review.user.name,
    userEmail: review.user.email,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.created_at,
    updatedAt: review.updated_at
  }));

  return {
    reviews: formattedReviews,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit)
    }
  };
};

export const deleteReviewService = async (reviewId: number) => {
  const review = await prisma.review.findUnique({
    where: { review_id: reviewId },
    include: {
      hotel: true,
      user: true
    }
  });

  if (!review) {
    throw new Error('Review not found');
  }

  await prisma.review.delete({
    where: { review_id: reviewId }
  });

  // Update hotel rating after deleting review
  const remainingReviews = await prisma.review.findMany({
    where: { hotel_id: review.hotel_id },
    select: { rating: true }
  });

  const newAverageRating = remainingReviews.length > 0
    ? remainingReviews.reduce((sum: number, r: any) => sum + Number(r.rating), 0) / remainingReviews.length
    : 0;

  await prisma.hotel.update({
    where: { hotel_id: review.hotel_id },
    data: { rating: newAverageRating }
  });

  return {
    message: 'Review deleted successfully',
    reviewId,
    hotelName: review.hotel.name
  };
};

export const getPendingApprovalsService = async () => {
  const [pendingUsers, inactiveHotels] = await Promise.all([
    prisma.user.findMany({
      where: { 
        is_approved: false,
        role: 'owner'
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        role: true,
        created_at: true
      },
      orderBy: { created_at: 'desc' }
    }),
    prisma.hotel.findMany({
      where: { is_active: false },
      include: {
        owner: {
          select: {
            name: true,
            contact: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    })
  ]);

  return {
    pendingUsers: pendingUsers.map(user => ({
      id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.created_at
    })),
    pendingHotels: inactiveHotels.map(hotel => ({
      id: hotel.hotel_id,
      name: hotel.name,
      location: hotel.location,
      ownerName: hotel.owner.name,
      ownerContact: hotel.owner.contact,
      createdAt: hotel.created_at
    })),
    counts: {
      users: pendingUsers.length,
      hotels: inactiveHotels.length,
      total: pendingUsers.length + inactiveHotels.length
    }
  };
};