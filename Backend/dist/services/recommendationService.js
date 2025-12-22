"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFeaturedHotelsService = exports.getTrendingHotelsService = exports.getSimilarHotelsService = exports.getPriceRangeRecommendationsService = exports.getLocationBasedRecommendationsService = exports.getPersonalizedRecommendationsService = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../connect/prisma"));
const getPersonalizedRecommendationsService = async (userId) => {
    let recommendations = [];
    // If user is logged in, get personalized recommendations
    if (userId) {
        // Get user's booking history to understand preferences
        const userBookings = await prisma_1.default.booking.findMany({
            where: { user_id: userId },
            include: {
                hotel: {
                    include: {
                        amenities: {
                            include: {
                                amenity: true
                            }
                        }
                    }
                }
            },
            take: 5,
            orderBy: {
                created_at: 'desc'
            }
        });
        if (userBookings.length > 0) {
            // Extract preferred location and price range from bookings
            const locations = [...new Set(userBookings.map((booking) => booking.hotel.location))];
            const avgPrice = userBookings.reduce((sum, booking) => sum + Number(booking.total_amount), 0) / userBookings.length;
            const priceRange = {
                min: avgPrice * 0.7,
                max: avgPrice * 1.3
            };
            // Get recommendations based on user preferences
            recommendations = await prisma_1.default.hotel.findMany({
                where: {
                    is_active: true,
                    OR: [
                        {
                            location: {
                                in: locations
                            }
                        },
                        {
                            rooms: {
                                some: {
                                    price: {
                                        gte: new client_1.Prisma.Decimal(priceRange.min),
                                        lte: new client_1.Prisma.Decimal(priceRange.max)
                                    }
                                }
                            }
                        }
                    ]
                },
                include: {
                    owner: {
                        select: {
                            name: true,
                            contact: true
                        }
                    },
                    rooms: {
                        where: {
                            availability: true
                        },
                        orderBy: {
                            price: 'asc'
                        },
                        take: 1
                    },
                    amenities: {
                        include: {
                            amenity: true
                        }
                    },
                    reviews: {
                        select: {
                            rating: true
                        }
                    },
                    _count: {
                        select: {
                            reviews: true,
                            bookings: true
                        }
                    }
                },
                orderBy: {
                    rating: 'desc'
                },
                take: 10
            });
        }
    }
    // If no personalized recommendations or user not logged in, get trending hotels
    if (recommendations.length === 0) {
        recommendations = await (0, exports.getTrendingHotelsService)();
    }
    return formatHotelsResponse(recommendations);
};
exports.getPersonalizedRecommendationsService = getPersonalizedRecommendationsService;
const getLocationBasedRecommendationsService = async (location) => {
    const hotels = await prisma_1.default.hotel.findMany({
        where: {
            location: {
                contains: location,
                mode: 'insensitive'
            },
            is_active: true
        },
        include: {
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            },
            rooms: {
                where: {
                    availability: true
                },
                orderBy: {
                    price: 'asc'
                },
                take: 1
            },
            amenities: {
                include: {
                    amenity: true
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
        take: 10
    });
    return formatHotelsResponse(hotels);
};
exports.getLocationBasedRecommendationsService = getLocationBasedRecommendationsService;
const getPriceRangeRecommendationsService = async (minPrice, maxPrice) => {
    const hotels = await prisma_1.default.hotel.findMany({
        where: {
            is_active: true,
            rooms: {
                some: {
                    price: {
                        gte: new client_1.Prisma.Decimal(minPrice),
                        lte: new client_1.Prisma.Decimal(maxPrice)
                    },
                    availability: true
                }
            }
        },
        include: {
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            },
            rooms: {
                where: {
                    availability: true,
                    price: {
                        gte: new client_1.Prisma.Decimal(minPrice),
                        lte: new client_1.Prisma.Decimal(maxPrice)
                    }
                },
                orderBy: {
                    price: 'asc'
                },
                take: 1
            },
            amenities: {
                include: {
                    amenity: true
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
        take: 10
    });
    return formatHotelsResponse(hotels);
};
exports.getPriceRangeRecommendationsService = getPriceRangeRecommendationsService;
const getSimilarHotelsService = async (hotelId) => {
    // Get the target hotel details
    const targetHotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId },
        include: {
            amenities: {
                include: {
                    amenity: true
                }
            },
            rooms: {
                where: {
                    availability: true
                },
                orderBy: {
                    price: 'asc'
                },
                take: 1
            }
        }
    });
    if (!targetHotel) {
        throw new Error('Hotel not found');
    }
    // Calculate average room price for the target hotel
    const targetRooms = await prisma_1.default.room.findMany({
        where: { hotel_id: hotelId, availability: true }
    });
    const avgPrice = targetRooms.reduce((sum, room) => sum + Number(room.price), 0) / targetRooms.length;
    const priceRange = {
        min: avgPrice * 0.7,
        max: avgPrice * 1.3
    };
    // Get similar hotels (same location, similar price range)
    const similarHotels = await prisma_1.default.hotel.findMany({
        where: {
            hotel_id: { not: hotelId },
            location: targetHotel.location,
            is_active: true,
            rooms: {
                some: {
                    price: {
                        gte: new client_1.Prisma.Decimal(priceRange.min),
                        lte: new client_1.Prisma.Decimal(priceRange.max)
                    },
                    availability: true
                }
            }
        },
        include: {
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            },
            rooms: {
                where: {
                    availability: true
                },
                orderBy: {
                    price: 'asc'
                },
                take: 1
            },
            amenities: {
                include: {
                    amenity: true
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
        take: 8
    });
    return formatHotelsResponse(similarHotels);
};
exports.getSimilarHotelsService = getSimilarHotelsService;
const getTrendingHotelsService = async () => {
    // Get hotels with most bookings in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const trendingHotels = await prisma_1.default.hotel.findMany({
        where: {
            is_active: true,
            bookings: {
                some: {
                    created_at: {
                        gte: thirtyDaysAgo
                    }
                }
            }
        },
        include: {
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            },
            rooms: {
                where: {
                    availability: true
                },
                orderBy: {
                    price: 'asc'
                },
                take: 1
            },
            amenities: {
                include: {
                    amenity: true
                }
            },
            reviews: {
                select: {
                    rating: true
                }
            },
            _count: {
                select: {
                    reviews: true,
                    bookings: {
                        where: {
                            created_at: {
                                gte: thirtyDaysAgo
                            }
                        }
                    }
                }
            }
        },
        orderBy: {
            bookings: {
                _count: 'desc'
            }
        },
        take: 10
    });
    return formatHotelsResponse(trendingHotels);
};
exports.getTrendingHotelsService = getTrendingHotelsService;
const getFeaturedHotelsService = async () => {
    const featuredHotels = await prisma_1.default.hotel.findMany({
        where: {
            is_active: true,
            is_featured: true
        },
        include: {
            owner: {
                select: {
                    name: true,
                    contact: true
                }
            },
            rooms: {
                where: {
                    availability: true
                },
                orderBy: {
                    price: 'asc'
                },
                take: 1
            },
            amenities: {
                include: {
                    amenity: true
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
        take: 10
    });
    return formatHotelsResponse(featuredHotels);
};
exports.getFeaturedHotelsService = getFeaturedHotelsService;
// Helper function to format hotels response
const formatHotelsResponse = (hotels) => {
    return hotels.map(hotel => ({
        id: hotel.hotel_id,
        name: hotel.name,
        location: hotel.location,
        description: hotel.description,
        rating: hotel.rating,
        imageUrl: hotel.image_url,
        owner: hotel.owner,
        amenities: hotel.amenities.map((ha) => ({
            id: ha.amenity.amenity_id,
            name: ha.amenity.name
        })),
        minPrice: hotel.rooms.length > 0 ? hotel.rooms[0].price : null,
        roomType: hotel.rooms.length > 0 ? hotel.rooms[0].room_type : null,
        reviewCount: hotel._count?.reviews || 0,
        bookingCount: hotel._count?.bookings || 0,
        isFeatured: hotel.is_featured,
        createdAt: hotel.created_at
    }));
};
