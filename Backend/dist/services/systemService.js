"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearCacheService = exports.getSystemStatsService = exports.getAvailableRoomTypesService = exports.getAvailableAmenitiesListService = exports.getAvailableLocationsService = exports.getSystemConfigService = exports.getSystemHealthService = void 0;
const child_process_1 = require("child_process");
const util_1 = require("util");
const prisma_1 = __importDefault(require("../connect/prisma"));
const execAsync = (0, util_1.promisify)(child_process_1.exec);
const getSystemHealthService = async () => {
    const startTime = Date.now();
    try {
        // Check database connection
        await prisma_1.default.$queryRaw `SELECT 1`;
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
    }
    catch (error) {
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
exports.getSystemHealthService = getSystemHealthService;
const getSystemConfigService = () => {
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
exports.getSystemConfigService = getSystemConfigService;
const getAvailableLocationsService = async () => {
    const locations = await prisma_1.default.hotel.findMany({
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
    return locations.map((loc) => loc.location).filter((loc) => loc && loc.trim() !== '');
};
exports.getAvailableLocationsService = getAvailableLocationsService;
const getAvailableAmenitiesListService = async () => {
    const amenities = await prisma_1.default.amenity.findMany({
        select: {
            amenity_id: true,
            name: true,
            created_at: true
        },
        orderBy: {
            name: 'asc'
        }
    });
    return amenities.map((amenity) => ({
        id: amenity.amenity_id,
        name: amenity.name,
        createdAt: amenity.created_at
    }));
};
exports.getAvailableAmenitiesListService = getAvailableAmenitiesListService;
const getAvailableRoomTypesService = async () => {
    const roomTypes = await prisma_1.default.room.findMany({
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
    return roomTypes.map((rt) => rt.room_type).filter((rt) => rt && rt.trim() !== '');
};
exports.getAvailableRoomTypesService = getAvailableRoomTypesService;
const getSystemStatsService = async () => {
    const [totalUsers, totalHotels, totalBookings, totalRevenue, activeBookings, pendingApprovals] = await Promise.all([
        prisma_1.default.user.count(),
        prisma_1.default.hotel.count({ where: { is_active: true } }),
        prisma_1.default.booking.count(),
        prisma_1.default.booking.aggregate({
            _sum: { total_amount: true }
        }),
        prisma_1.default.booking.count({
            where: {
                start_date: { lte: new Date() },
                end_date: { gte: new Date() }
            }
        }),
        prisma_1.default.user.count({ where: { is_approved: false } })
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
exports.getSystemStatsService = getSystemStatsService;
const clearCacheService = async (cacheType = 'all') => {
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
exports.clearCacheService = clearCacheService;
