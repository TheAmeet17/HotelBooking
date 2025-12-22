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
exports.removeAmenityFromHotel = exports.getHotelAmenities = exports.addAmenityToHotel = exports.getAllAmenities = exports.createAmenity = void 0;
const amenityService = __importStar(require("../services/amenityService"));
const appError_1 = __importDefault(require("../utils/appError"));
const createAmenity = async (req, res, next) => {
    try {
        const { name, description, icon } = req.body;
        const result = await amenityService.createAmenityService({
            name,
            description,
            icon
        });
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to create amenity', 500));
    }
};
exports.createAmenity = createAmenity;
const getAllAmenities = async (req, res, next) => {
    try {
        const amenities = await amenityService.getAllAmenitiesService();
        res.status(200).json({ amenities });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch amenities', 500));
    }
};
exports.getAllAmenities = getAllAmenities;
const addAmenityToHotel = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const { amenityId } = req.body;
        const result = await amenityService.addAmenityToHotelService(hotelId, amenityId);
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to add amenity to hotel', 500));
    }
};
exports.addAmenityToHotel = addAmenityToHotel;
const getHotelAmenities = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const amenities = await amenityService.getHotelAmenitiesService(hotelId);
        res.status(200).json({ amenities });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotel amenities', 500));
    }
};
exports.getHotelAmenities = getHotelAmenities;
const removeAmenityFromHotel = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const amenityId = parseInt(req.params.amenityId);
        const result = await amenityService.removeAmenityFromHotelService(hotelId, amenityId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to remove amenity from hotel', 500));
    }
};
exports.removeAmenityFromHotel = removeAmenityFromHotel;
