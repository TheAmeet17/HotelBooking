import prisma from '../connect/prisma';

interface CreateBookingData {
  room_id: number;
  user_id: number;
  start_date: Date;
  end_date: Date;
  total_amount: number;
}

interface UpdateBookingStatusData {
  payment_status: string;
}

interface BookingFilters {
  payment_status?: string;
  dateFrom?: Date;
  dateTo?: Date;
  hotelId?: number;
  userId?: number;
}

export const createBookingService = async (bookingData: CreateBookingData) => {
  // Check if room exists and is available
  const room = await prisma.room.findUnique({
    where: { room_id: bookingData.room_id },
    include: {
      hotel: true
    }
  });

  if (!room) {
    throw new Error('Room not found');
  }

  if (!room.availability) {
    throw new Error('Room is not available for booking');
  }

  // Check for booking conflicts
  const conflictingBooking = await prisma.booking.findFirst({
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
  const booking = await prisma.booking.create({
    data: {
      room_id: bookingData.room_id,
      user_id: bookingData.user_id,
      hotel_id: room.hotel.hotel_id,
      start_date: bookingData.start_date,
      end_date: bookingData.end_date,
      total_amount: bookingData.total_amount,
      payment_status: 'pending'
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
      createdAt: booking.created_at
    }
  };
};

export const getAllBookingsService = async (filters: BookingFilters = {}) => {
  const whereClause: any = {};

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

  const bookings = await prisma.booking.findMany({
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

export const getBookingDetailsService = async (bookingId: number) => {
  const booking = await prisma.booking.findUnique({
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

export const getUserBookingsService = async (userId: number) => {
  const bookings = await prisma.booking.findMany({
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

export const getHotelBookingsService = async (hotelId: number, filters: BookingFilters = {}) => {
  // Check if hotel exists
  const hotel = await prisma.hotel.findUnique({
    where: { hotel_id: hotelId }
  });

  if (!hotel) {
    throw new Error('Hotel not found');
  }

  const whereClause: any = {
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

  const bookings = await prisma.booking.findMany({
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

export const updateBookingStatusService = async (bookingId: number, statusData: UpdateBookingStatusData) => {
  if (!statusData.payment_status) {
    throw new Error('Invalid booking payment status');
  }

  const booking = await prisma.booking.findUnique({
    where: { booking_id: bookingId }
  });

  if (!booking) {
    throw new Error('Booking not found');
  }

  const updatedBooking = await prisma.booking.update({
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

export const cancelBookingService = async (bookingId: number) => {
  const booking = await prisma.booking.findUnique({
    where: { booking_id: bookingId }
  });

  if (!booking) {
    throw new Error('Booking not found');
  }

  // Use transaction to ensure data consistency
  await prisma.$transaction([
    // Update booking status
    prisma.booking.update({
      where: { booking_id: bookingId },
      data: { payment_status: 'cancelled' }
    })
  ]);

  return {
    message: 'Booking cancelled successfully'
  };
};