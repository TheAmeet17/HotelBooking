import { exec } from 'child_process';
import { promisify } from 'util';
import prisma from '../connect/prisma';
const execAsync = promisify(exec);

interface SystemHealth {
  status: string;
  timestamp: Date;
  uptime: number;
  database: {
    status: string;
    responseTime?: number;
  };
  memory: {
    total: number;
    free: number;
    used: number;
  };
  services: {
    database: boolean;
    api: boolean;
  };
}

interface SystemConfig {
  environment: string;
  version: string;
  features: {
    bookings: boolean;
    payments: boolean;
    reviews: boolean;
    notifications: boolean;
  };
  limits: {
    maxBookingsPerUser: number;
    maxRoomsPerHotel: number;
    maxImagesPerHotel: number;
  };
}

export const getSystemHealthService = async (): Promise<SystemHealth> => {
  const startTime = Date.now();
  
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    const dbResponseTime = Date.now() - startTime;

    // Get memory usage
    const memoryUsage = process.memoryUsage();
    const totalMemory = Math.round(memoryUsage.heapTotal / 1024 / 1024);
    const usedMemory = Math.round(memoryUsage.heapUsed / 1024 / 1024);
    const freeMemory = totalMemory - usedMemory;

    return {
      status: 'healthy',
      timestamp: new Date(),
      uptime: process.uptime(),
      database: {
        status: 'connected',
        responseTime: dbResponseTime
      },
      memory: {
        total: totalMemory,
        free: freeMemory,
        used: usedMemory
      },
      services: {
        database: true,
        api: true
      }
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      timestamp: new Date(),
      uptime: process.uptime(),
      database: {
        status: 'disconnected'
      },
      memory: {
        total: 0,
        free: 0,
        used: 0
      },
      services: {
        database: false,
        api: true
      }
    };
  }
};

export const getSystemConfigService = (): SystemConfig => {
  return {
    environment: process.env.NODE_ENV || 'development',
    version: process.env.APP_VERSION || '1.0.0',
    features: {
      bookings: true,
      payments: process.env.PAYMENT_ENABLED === 'true',
      reviews: true,
      notifications: true
    },
    limits: {
      maxBookingsPerUser: parseInt(process.env.MAX_BOOKINGS_PER_USER || '10'),
      maxRoomsPerHotel: parseInt(process.env.MAX_ROOMS_PER_HOTEL || '50'),
      maxImagesPerHotel: parseInt(process.env.MAX_IMAGES_PER_HOTEL || '20')
    }
  };
};

export const getAvailableLocationsService = async (): Promise<string[]> => {
  const locations = await prisma.hotel.findMany({
    where: {
      is_active: true
    },
    select: {
      location: true
    },
    distinct: ['location'],
    orderBy: {
      location: 'asc'
    }
  });

  return locations.map((loc: any) => loc.location).filter((loc: any) => loc && loc.trim() !== '');
};

export const getAvailableAmenitiesListService = async () => {
  const amenities = await prisma.amenity.findMany({
    select: {
      amenity_id: true,
      name: true,
      created_at: true
    },
    orderBy: {
      name: 'asc'
    }
  });

  return amenities.map((amenity: any) => ({
    id: amenity.amenity_id,
    name: amenity.name,
    createdAt: amenity.created_at
  }));
};

export const getAvailableRoomTypesService = async (): Promise<string[]> => {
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
    distinct: ['room_type'],
    orderBy: {
      room_type: 'asc'
    }
  });

  return roomTypes.map((rt: any) => rt.room_type).filter((rt: any) => rt && rt.trim() !== '');
};

export const getSystemStatsService = async () => {
  const [
    totalUsers,
    totalHotels,
    totalBookings,
    totalRevenue,
    activeBookings,
    pendingApprovals
  ] = await Promise.all([
    prisma.user.count(),
    prisma.hotel.count({ where: { is_active: true } }),
    prisma.booking.count(),
    prisma.booking.aggregate({
      _sum: { total_amount: true }
    }),
    prisma.booking.count({
      where: {
        start_date: { lte: new Date() },
        end_date: { gte: new Date() }
      }
    }),
    prisma.user.count({ where: { is_approved: false } })
  ]);

  return {
    users: totalUsers,
    hotels: totalHotels,
    bookings: totalBookings,
    revenue: totalRevenue._sum.total_amount || 0,
    activeBookings,
    pendingApprovals
  };
};

export const clearCacheService = async (cacheType: string = 'all') => {
  // This is a placeholder for actual cache clearing logic
  // In a real application, you might use Redis, memcached, or other caching solutions
  
  let clearedItems = 0;
  let message = '';

  switch (cacheType) {
    case 'locations':
      message = 'Locations cache cleared';
      clearedItems = 1;
      break;
    case 'amenities':
      message = 'Amenities cache cleared';
      clearedItems = 1;
      break;
    case 'room-types':
      message = 'Room types cache cleared';
      clearedItems = 1;
      break;
    case 'all':
      message = 'All cache cleared';
      clearedItems = 3;
      break;
    default:
      throw new Error('Invalid cache type. Use: locations, amenities, room-types, or all');
  }

  return {
    message,
    clearedItems,
    cacheType
  };
};
