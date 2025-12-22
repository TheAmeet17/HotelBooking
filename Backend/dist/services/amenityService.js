"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeAmenityFromHotelService = exports.getHotelAmenitiesService = exports.addAmenityToHotelService = exports.getAllAmenitiesService = exports.createAmenityService = void 0;
const prisma_1 = __importDefault(require("../connect/prisma"));
const createAmenityService = async (amenityData) => {
    const { name } = amenityData;
    // Check if amenity with this name exists (case-insensitive)
    const existingAmenity = await prisma_1.default.amenity.findFirst({
        where: {
            name: {
                equals: name,
                mode: 'insensitive',
            },
        },
    });
    if (existingAmenity) {
        throw new Error('Amenity with this name already exists');
    }
    const amenity = await prisma_1.default.amenity.create({
        data: { name },
    });
    return amenity;
};
exports.createAmenityService = createAmenityService;
const getAllAmenitiesService = async () => {
    // Get all amenities from Amenity table
    const amenities = await prisma_1.default.amenity.findMany({
        orderBy: { name: 'asc' },
    });
    return amenities;
};
exports.getAllAmenitiesService = getAllAmenitiesService;
const addAmenityToHotelService = async (hotelId, amenityName) => {
    // Check if hotel exists
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId },
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    // Find amenity by name
    const amenity = await prisma_1.default.amenity.findFirst({
        where: {
            name: {
                equals: amenityName,
                mode: 'insensitive',
            },
        },
    });
    if (!amenity) {
        throw new Error('Amenity not found');
    }
    // Check if amenity is already added to hotel
    const existingHotelAmenity = await prisma_1.default.hotelAmenity.findFirst({
        where: {
            hotel_id: hotelId,
            amenity_id: amenity.amenity_id,
        },
    });
    if (existingHotelAmenity) {
        throw new Error('Amenity is already added to this hotel');
    }
    // Add amenity to hotel
    const hotelAmenity = await prisma_1.default.hotelAmenity.create({
        data: {
            hotel_id: hotelId,
            amenity_id: amenity.amenity_id,
        },
        include: {
            amenity: true,
        },
    });
    return {
        message: 'Amenity added to hotel successfully',
        hotelAmenity: {
            id: hotelAmenity.hotel_amenity_id,
            hotelId: hotelAmenity.hotel_id,
            amenityId: hotelAmenity.amenity_id,
            name: hotelAmenity.amenity.name,
            addedAt: hotelAmenity.created_at,
        },
    };
};
exports.addAmenityToHotelService = addAmenityToHotelService;
const getHotelAmenitiesService = async (hotelId) => {
    // Check if hotel exists
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId },
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    const hotelAmenities = await prisma_1.default.hotelAmenity.findMany({
        where: { hotel_id: hotelId },
        include: { amenity: true },
        orderBy: {
            created_at: 'asc',
        },
    });
    return hotelAmenities.map((ha) => ({
        id: ha.hotel_amenity_id,
        amenityId: ha.amenity_id,
        name: ha.amenity.name,
        addedAt: ha.created_at,
    }));
};
exports.getHotelAmenitiesService = getHotelAmenitiesService;
const removeAmenityFromHotelService = async (hotelId, amenityId) => {
    // Check if hotel exists
    const hotel = await prisma_1.default.hotel.findUnique({
        where: { hotel_id: hotelId },
    });
    if (!hotel) {
        throw new Error('Hotel not found');
    }
    // Check if amenity is added to hotel
    const hotelAmenity = await prisma_1.default.hotelAmenity.findFirst({
        where: {
            hotel_id: hotelId,
            amenity_id: amenityId,
        },
    });
    if (!hotelAmenity) {
        throw new Error('Amenity is not added to this hotel');
    }
    // Remove amenity from hotel
    await prisma_1.default.hotelAmenity.delete({
        where: { hotel_amenity_id: hotelAmenity.hotel_amenity_id },
    });
    return {
        message: 'Amenity removed from hotel successfully',
    };
};
exports.removeAmenityFromHotelService = removeAmenityFromHotelService;
