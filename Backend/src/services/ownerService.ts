import prisma from '../connect/prisma';

interface UpdateOwnerProfileData {
  name?: string;
  contact?: string;
}

// Helper function to get owner_id from user_id
async function getOwnerIdFromUserId(userId: number): Promise<number> {
  const user = await prisma.user.findUnique({
    where: { user_id: userId }
  });

  if (!user || user.role !== 'owner') {
    throw new Error('User is not an owner');
  }

  const owner = await prisma.owner.findFirst({
    where: { name: user.name }
  });

  if (!owner) {
    throw new Error('Owner profile not found. Please contact support.');
  }

  return owner.owner_id;
}

export const getOwnerProfileService = async (ownerId: number) => {
  const owner = await prisma.owner.findFirst({
    where: { owner_id: ownerId },
    include: {
      hotels: {
        select: {
          _count: {
            select: {
              bookings: true,
              rooms: true
            }
          }
        }
      }
    }
  });

  if (!owner) {
    throw new Error('Owner not found');
  }

  const totalHotels = owner.hotels.length;
  const totalBookings = owner.hotels.reduce((sum, hotel) => sum + hotel._count.bookings, 0);
  const totalRooms = owner.hotels.reduce((sum, hotel) => sum + hotel._count.rooms, 0);

  return {
    owner: {
      id: owner.owner_id,
      name: owner.name,
      contact: owner.contact,
      payoutMethod: owner.payout_method,
      joinedDate: owner.created_at
    },
    stats: {
      totalHotels,
      totalBookings,
      totalRooms
    }
  };
};

export const updateOwnerProfileService = async (ownerId: number, updateData: UpdateOwnerProfileData) => {
  const owner = await prisma.owner.findUnique({
    where: { owner_id: ownerId }
  });

  if (!owner) {
    throw new Error('Owner not found');
  }

  const updatedOwner = await prisma.owner.update({
    where: { owner_id: ownerId },
    data: updateData,
    select: {
      owner_id: true,
      name: true,
      contact: true,
      payout_method: true
    }
  });

  return {
    message: 'Owner profile updated successfully',
    owner: {
      id: updatedOwner.owner_id,
      name: updatedOwner.name,
      contact: updatedOwner.contact,
      payoutMethod: updatedOwner.payout_method
    }
  };
};

export const updatePayoutMethodService = async (ownerId: number, payout_method: string) => {
  if (!['Bank', 'Khalti'].includes(payout_method)) {
    throw new Error('Payout method must be either "Bank" or "Khalti"');
  }

  const owner = await prisma.owner.findUnique({
    where: { owner_id: ownerId }
  });

  if (!owner) {
    throw new Error('Owner not found');
  }

  const updatedOwner = await prisma.owner.update({
    where: { owner_id: ownerId },
    data: { payout_method },
    select: {
      owner_id: true,
      name: true,
      payout_method: true
    }
  });

  return {
    message: 'Payout method updated successfully',
    owner: {
      id: updatedOwner.owner_id,
      name: updatedOwner.name,
      payoutMethod: updatedOwner.payout_method
    }
  };
};

export const getOwnerDashboardService = async (userId: number, period: string = 'month') => {
  // Resolve owner_id from user_id
  const ownerId = await getOwnerIdFromUserId(userId);
  
  const owner = await prisma.owner.findUnique({
    where: { owner_id: ownerId },
    include: {
      hotels: {
        include: {
          bookings: {
            where: {
              start_date: {
                gte: getDateFromPeriod(period)
              }
            },
            include: {
              room: true
            }
          },
          rooms: true
        }
      }
    }
  });

  if (!owner) {
    throw new Error('Owner not found');
  }

  // Calculate dashboard stats
  const totalHotels = owner.hotels.length;
  const totalRooms = owner.hotels.reduce((sum, hotel) => sum + hotel.rooms.length, 0);
  const totalBookings = owner.hotels.reduce((sum, hotel) => sum + hotel.bookings.length, 0);
  const totalRevenue = owner.hotels.reduce((sum, hotel) => {
    return sum + hotel.bookings.reduce((bookingSum, booking) => bookingSum + Number(booking.total_amount || 0), 0);
  }, 0);

  // Occupancy rate calculation
  const availableRoomNights = totalRooms * getDaysInPeriod(period);
  const occupiedRoomNights = owner.hotels.reduce((sum, hotel) => {
    return sum + hotel.bookings.reduce((bookingSum, booking) => {
      const nights = Math.ceil((new Date(booking.end_date).getTime() - new Date(booking.start_date).getTime()) / (1000 * 60 * 60 * 24));
      return bookingSum + nights;
    }, 0);
  }, 0);
  
  const occupancyRate = availableRoomNights > 0 ? (occupiedRoomNights / availableRoomNights) * 100 : 0;

  // Recent bookings
  const recentBookings = owner.hotels.flatMap(hotel => 
    hotel.bookings.map(booking => ({
      id: booking.booking_id,
      hotelName: hotel.name,
      roomType: (booking.room as any)?.room_type || 'N/A',
      checkIn: booking.start_date,
      checkOut: booking.end_date,
      paymentStatus: booking.payment_status,
      amount: booking.total_amount
    }))
  ).sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime()).slice(0, 5);

  return {
    stats: {
      totalHotels,
      totalRooms,
      totalBookings,
      totalRevenue,
      occupancyRate: Math.round(occupancyRate * 100) / 100
    },
    recentBookings
  };
};

export const getOwnerHotelsService = async (userId: number) => {
  // First get the user to find their name/email
  const user = await prisma.user.findUnique({
    where: { user_id: userId }
  });

  if (!user || user.role !== 'owner') {
    throw new Error('Owner not found');
  }

  // Find owner by matching name
  const owner = await prisma.owner.findFirst({
    where: { 
      name: user.name
    }
  });

  if (!owner) {
    throw new Error('Owner profile not found. Please contact support.');
  }

  const hotels = await prisma.hotel.findMany({
    where: { owner_id: owner.owner_id },
    include: {
      _count: {
        select: {
          rooms: true,
          bookings: true
        }
      },
      rooms: {
        select: {
          room_id: true,
          room_type: true,
          price: true,
          availability: true
        }
      }
    },
    orderBy: {
      created_at: 'desc'
    }
  });

  return hotels.map(hotel => ({
    id: hotel.hotel_id,
    name: hotel.name,
    location: hotel.location,
    description: hotel.description,
    totalRooms: hotel._count.rooms,
    totalBookings: hotel._count.bookings,
    rooms: hotel.rooms,
    createdAt: hotel.created_at
  }));
};

export const getOwnerBookingsService = async (ownerId: number, filters: any = {}) => {
  const { status, dateFrom, dateTo, hotelId } = filters;
  
  const whereClause: any = {
    hotel: {
      owner_id: ownerId
    }
  };

  if (status) whereClause.payment_status = status;
  if (hotelId) whereClause.hotel_id = parseInt(hotelId);
  if (dateFrom && dateTo) {
    whereClause.OR = [
      {
        start_date: {
          gte: new Date(dateFrom),
          lte: new Date(dateTo)
        }
      },
      {
        end_date: {
          gte: new Date(dateFrom),
          lte: new Date(dateTo)
        }
      }
    ];
  }

  const bookings = await prisma.booking.findMany({
    where: whereClause,
    include: {
      hotel: {
        select: {
          name: true,
          location: true
        }
      },
      room: {
        select: {
          room_type: true,
          price: true
        }
      },
      user: {
        select: {
          name: true,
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
    hotel: booking.hotel.name,
    location: booking.hotel.location,
    roomType: booking.room.room_type,
    price: booking.room.price,
    user: booking.user.name,
    userPhone: booking.user.phone,
    checkIn: booking.start_date,
    checkOut: booking.end_date,
    paymentStatus: booking.payment_status,
    totalAmount: booking.total_amount,
    createdAt: booking.created_at
  }));
};

export const getOwnerRevenueService = async (ownerId: number, period: string = 'month') => {
  const dateFrom = getDateFromPeriod(period);
  
  const bookings = await prisma.booking.findMany({
    where: {
      hotel: {
        owner_id: ownerId
      },
      start_date: {
        gte: dateFrom
      },
      payment_status: 'success'
    },
    include: {
      hotel: {
        select: {
          name: true
        }
      },
      room: {
        select: {
          room_type: true
        }
      }
    },
    orderBy: {
      start_date: 'asc'
    }
  });

  // Group by date for chart data
  const revenueByDate: { [key: string]: number } = {};
  const hotelRevenue: { [key: string]: number } = {};
  
  bookings.forEach(booking => {
    const dateKey = booking.start_date.toISOString().split('T')[0];
    revenueByDate[dateKey] = (revenueByDate[dateKey] || 0) + Number(booking.total_amount || 0);
    
    const hotelName = booking.hotel.name;
    hotelRevenue[hotelName] = (hotelRevenue[hotelName] || 0) + Number(booking.total_amount || 0);
  });

  // Convert to arrays for frontend
  const chartData = Object.keys(revenueByDate).map(date => ({
    date,
    revenue: revenueByDate[date]
  }));

  const hotelWiseData = Object.keys(hotelRevenue).map(hotel => ({
    hotel,
    revenue: hotelRevenue[hotel]
  }));

  const totalRevenue = bookings.reduce((sum, booking) => sum + Number(booking.total_amount || 0), 0);

  return {
    totalRevenue,
    chartData,
    hotelWiseData,
    totalBookings: bookings.length
  };
};

// Helper functions
function getDateFromPeriod(period: string): Date {
  const now = new Date();
  const result = new Date();
  
  switch (period) {
    case 'day':
      result.setDate(now.getDate() - 1);
      break;
    case 'week':
      result.setDate(now.getDate() - 7);
      break;
    case 'month':
      result.setMonth(now.getMonth() - 1);
      break;
    case 'year':
      result.setFullYear(now.getFullYear() - 1);
      break;
    default:
      result.setMonth(now.getMonth() - 1);
  }
  
  return result;
}

function getDaysInPeriod(period: string): number {
  switch (period) {
    case 'day':
      return 1;
    case 'week':
      return 7;
    case 'month':
      return 30;
    case 'year':
      return 365;
    default:
      return 30;
  }
}