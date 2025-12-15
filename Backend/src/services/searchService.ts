import { Prisma } from '@prisma/client';
import prisma from '../connect/prisma';

interface HotelSearchFilters {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  amenities?: number[];
  checkIn?: Date;
  checkOut?: Date;
  minRating?: number;
  roomType?: string;
  page?: number;
  limit?: number;
}

export const searchHotelsService = async (filters: HotelSearchFilters) => {
  const {
    location,
    minPrice,
    maxPrice,
    amenities,
    checkIn,
    checkOut,
    minRating,
    roomType,
    page = 1,
    limit = 10
  } = filters;

  const skip = (page - 1) * limit;

  // Build the where clause for hotels
  const hotelWhereConditions: Prisma.HotelWhereInput[] = [];

  if (location) {
    hotelWhereConditions.push({
      location: {
        contains: location,
        mode: 'insensitive'
      }
    });
  }

  if (minRating) {
    hotelWhereConditions.push({
      rating: {
        gte: new Prisma.Decimal(minRating)
      }
    });
  }

  // Handle amenities filter
  if (amenities && amenities.length > 0) {
    hotelWhereConditions.push({
      amenities: {
        some: {
          amenity_id: {
            in: amenities
          }
        }
      }
    });
  }

  const hotelWhere: Prisma.HotelWhereInput = {
    is_active: true,
    ...(hotelWhereConditions.length > 0 && { AND: hotelWhereConditions })
  };

  // Build the where clause for rooms
  const roomWhereConditions: Prisma.RoomWhereInput[] = [];

  if (minPrice) {
    roomWhereConditions.push({
      price: {
        gte: new Prisma.Decimal(minPrice)
      }
    });
  }

  if (maxPrice) {
    roomWhereConditions.push({
      price: {
        lte: new Prisma.Decimal(maxPrice)
      }
    });
  }

  if (roomType) {
    roomWhereConditions.push({
      room_type: {
        equals: roomType,
        mode: 'insensitive'
      }
    });
  }

  // Handle availability check
  if (checkIn && checkOut) {
    roomWhereConditions.push({
      NOT: {
        bookings: {
          some: {
            OR: [
              {
                start_date: { lt: checkOut },
                end_date: { gt: checkIn }
              }
            ]
          }
        }
      }
    });
  }

  const roomWhere: Prisma.RoomWhereInput = {
    availability: true,
    ...(roomWhereConditions.length > 0 && { AND: roomWhereConditions })
  };

  const hotels = await prisma.hotel.findMany({
    where: hotelWhere,
    include: {
      owner: {
        select: {
          name: true,
          contact: true
        }
      },
      rooms: {
        where: roomWhere,
        select: {
          room_id: true,
          room_type: true,
          price: true,
          availability: true,
          image_url: true
        },
        orderBy: {
          price: 'asc'
        }
      },
      reviews: {
        select: {
          rating: true
        }
      },
      _count: {
        select: {
          reviews: true
        }
      }
    },
    orderBy: {
      rating: 'desc'
    },
    skip,
    take: limit
  });

  const totalCount = await prisma.hotel.count({
    where: hotelWhere
  });

  // Format the response
  const formattedHotels = hotels.map(hotel => ({
    id: hotel.hotel_id,
    name: hotel.name,
    location: hotel.location,
    description: hotel.description,
    rating: hotel.rating,
    images: hotel.image_url ? [hotel.image_url] : [],
    owner: hotel.owner,
    amenities: [],
    rooms: hotel.rooms.map(room => ({
      id: room.room_id,
      type: room.room_type,
      price: room.price,
      availability: room.availability
    })),
    reviewCount: hotel._count.reviews,
    createdAt: hotel.created_at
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

export const getSearchSuggestionsService = async (query: string) => {
  if (!query || query.length < 2) {
    return {
      locations: [],
      hotels: []
    };
  }

  const [locations, hotels] = await Promise.all([
    // Get location suggestions
    prisma.hotel.findMany({
      where: {
        location: {
          contains: query,
          mode: 'insensitive'
        },
        is_active: true
      },
      select: {
        location: true
      },
      distinct: ['location'],
      take: 5
    }),

    // Get hotel name suggestions
    prisma.hotel.findMany({
      where: {
        name: {
          contains: query,
          mode: 'insensitive'
        },
        is_active: true
      },
      select: {
        hotel_id: true,
        name: true,
        location: true
      },
      take: 5
    })
  ]);

  return {
    locations: locations.map(l => l.location),
    hotels: hotels.map(h => ({
      id: h.hotel_id,
      name: h.name,
      location: h.location
    }))
  };
};

export const getLocationAutocompleteService = async (query: string) => {
  if (!query || query.length < 2) {
    return [];
  }

  const locations = await prisma.hotel.findMany({
    where: {
      location: {
        startsWith: query,
        mode: 'insensitive'
      },
      is_active: true
    },
    select: {
      location: true
    },
    distinct: ['location'],
    take: 10
  });

  return locations.map(l => l.location);
};

// Helper function to get available amenities for filtering
export const getAvailableAmenitiesService = async () => {
  const amenities = await prisma.amenity.findMany({
    orderBy: {
      name: 'asc'
    }
  });

  return amenities.map(amenity => ({
    id: amenity.amenity_id,
    name: amenity.name
  }));
};

// Helper function to get available room types for filtering
export const getAvailableRoomTypesService = async () => {
  const roomTypes = await prisma.room.findMany({
    where: {
      availability: true,
      hotel: {
        is_active: true
      }
    },
    select: {
      room_type: true
    },
    distinct: ['room_type']
  });

  return roomTypes.map(rt => rt.room_type);
};