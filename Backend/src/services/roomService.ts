import prisma from '../connect/prisma';

interface CreateRoomData {
  room_type: string;
  price: number;
  hotel_id: number;
}

interface UpdateRoomData {
  room_type?: string;
  price?: number;
  availability?: boolean;
}

interface AvailabilityCheck {
  hotelId?: number;
  roomId?: number;
  checkIn: Date;
  checkOut: Date;
}

export const createRoomService = async (roomData: CreateRoomData) => {
  // Check if hotel exists
  const hotel = await prisma.hotel.findUnique({
    where: { hotel_id: roomData.hotel_id }
  });

  if (!hotel) {
    throw new Error('Hotel not found');
  }

  const room = await prisma.room.create({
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

export const getHotelRoomsService = async (hotelId: number) => {
  // Check if hotel exists
  const hotel = await prisma.hotel.findUnique({
    where: { hotel_id: hotelId }
  });

  if (!hotel) {
    throw new Error('Hotel not found');
  }

  const rooms = await prisma.room.findMany({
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

export const getRoomDetailsService = async (roomId: number) => {
  const room = await prisma.room.findUnique({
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

export const updateRoomService = async (roomId: number, updateData: UpdateRoomData) => {
  const room = await prisma.room.findUnique({
    where: { room_id: roomId }
  });

  if (!room) {
    throw new Error('Room not found');
  }

  const updatedRoom = await prisma.room.update({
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

export const deleteRoomService = async (roomId: number) => {
  const room = await prisma.room.findUnique({
    where: { room_id: roomId }
  });

  if (!room) {
    throw new Error('Room not found');
  }

  // Check if room has any bookings
  const activeBookings = await prisma.booking.count({
    where: {
      room_id: roomId,
      
    }
  });

  if (activeBookings > 0) {
    throw new Error('Cannot delete room with active bookings');
  }

  // Use transaction to delete related records
  await prisma.$transaction([
    // Delete bookings for this room
    prisma.booking.deleteMany({
      where: { room_id: roomId }
    }),
    // Delete room
    prisma.room.delete({
      where: { room_id: roomId }
    })
  ]);

  return {
    message: 'Room deleted successfully'
  };
};

export const checkRoomAvailabilityService = async (availabilityData: AvailabilityCheck) => {
  const { hotelId, roomId, checkIn, checkOut } = availabilityData;

  // Validate dates
  if (checkIn >= checkOut) {
    throw new Error('Check-out date must be after check-in date');
  }

  let whereClause: any = {};

  if (hotelId) {
    whereClause.hotel_id = hotelId;
  }

  if (roomId) {
    whereClause.room_id = roomId;
  }

  // Find available rooms
  const availableRooms = await prisma.room.findMany({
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