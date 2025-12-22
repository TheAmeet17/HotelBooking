"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAvailableRoomTypes = exports.getAvailableAmenities = exports.getLocationAutocomplete = exports.getSearchSuggestions = exports.searchHotels = void 0;
const searchService = __importStar(require("../services/searchService"));
const appError_1 = __importDefault(require("../utils/appError"));
const searchHotels = async (req, res, next) => {
    try {
        const { location, minPrice, maxPrice, amenities, checkIn, checkOut, rating, roomType, page, limit } = req.query;
        // Parse amenities as array of numbers
        let amenitiesArray = [];
        if (amenities) {
            if (typeof amenities === 'string') {
                amenitiesArray = amenities.split(',').map(Number).filter(n => !isNaN(n));
            }
            else if (Array.isArray(amenities)) {
                amenitiesArray = amenities.map(a => Number(a)).filter(n => !isNaN(n));
            }
        }
        const filters = {
            location: location,
            minPrice: minPrice ? Number(minPrice) : undefined,
            maxPrice: maxPrice ? Number(maxPrice) : undefined,
            amenities: amenitiesArray.length > 0 ? amenitiesArray : undefined,
            checkIn: checkIn ? new Date(checkIn) : undefined,
            checkOut: checkOut ? new Date(checkOut) : undefined,
            minRating: rating ? Number(rating) : undefined,
            roomType: roomType,
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined
        };
        const result = await searchService.searchHotelsService(filters);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to search hotels', 500));
    }
};
exports.searchHotels = searchHotels;
const getSearchSuggestions = async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q || typeof q !== 'string') {
            return res.status(200).json({ locations: [], hotels: [] });
        }
        const result = await searchService.getSearchSuggestionsService(q);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get search suggestions', 500));
    }
};
exports.getSearchSuggestions = getSearchSuggestions;
const getLocationAutocomplete = async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q || typeof q !== 'string') {
            return res.status(200).json([]);
        }
        const result = await searchService.getLocationAutocompleteService(q);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get location autocomplete', 500));
    }
};
exports.getLocationAutocomplete = getLocationAutocomplete;
const getAvailableAmenities = async (req, res, next) => {
    try {
        const result = await searchService.getAvailableAmenitiesService();
        res.status(200).json({ amenities: result });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get available amenities', 500));
    }
};
exports.getAvailableAmenities = getAvailableAmenities;
const getAvailableRoomTypes = async (req, res, next) => {
    try {
        const result = await searchService.getAvailableRoomTypesService();
        res.status(200).json({ roomTypes: result });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get available room types', 500));
    }
};
exports.getAvailableRoomTypes = getAvailableRoomTypes;
