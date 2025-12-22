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
exports.getFeaturedHotels = exports.updateHotelStatus = exports.deleteHotel = exports.updateHotel = exports.getHotelDetails = exports.getHotels = exports.createHotel = void 0;
const hotelService = __importStar(require("../services/hotelService"));
const appError_1 = __importDefault(require("../utils/appError"));
const createHotel = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const hotelData = { ...req.body, owner_id: ownerId };
        const result = await hotelService.createHotelService(hotelData);
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to create hotel', 500));
    }
};
exports.createHotel = createHotel;
const getHotels = async (req, res, next) => {
    try {
        const filters = req.query;
        const result = await hotelService.getHotelsService(filters);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotels', 500));
    }
};
exports.getHotels = getHotels;
const getHotelDetails = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.id);
        const result = await hotelService.getHotelDetailsService(hotelId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotel details', 500));
    }
};
exports.getHotelDetails = getHotelDetails;
const updateHotel = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.id);
        const updateData = req.body;
        const result = await hotelService.updateHotelService(hotelId, updateData);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update hotel', 500));
    }
};
exports.updateHotel = updateHotel;
const deleteHotel = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.id);
        const result = await hotelService.deleteHotelService(hotelId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to delete hotel', 500));
    }
};
exports.deleteHotel = deleteHotel;
const updateHotelStatus = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.id);
        const { status } = req.body;
        const result = await hotelService.updateHotelStatusService(hotelId, status);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update hotel status', 500));
    }
};
exports.updateHotelStatus = updateHotelStatus;
const getFeaturedHotels = async (req, res, next) => {
    try {
        const result = await hotelService.getFeaturedHotelsService();
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch featured hotels', 500));
    }
};
exports.getFeaturedHotels = getFeaturedHotels;
