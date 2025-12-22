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
exports.checkRoomAvailability = exports.deleteRoom = exports.updateRoom = exports.getRoomDetails = exports.getHotelRooms = exports.createRoom = void 0;
const roomService = __importStar(require("../services/roomService"));
const appError_1 = __importDefault(require("../utils/appError"));
const createRoom = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const roomData = { ...req.body, hotel_id: hotelId };
        const result = await roomService.createRoomService(roomData);
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to create room', 500));
    }
};
exports.createRoom = createRoom;
const getHotelRooms = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const result = await roomService.getHotelRoomsService(hotelId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotel rooms', 500));
    }
};
exports.getHotelRooms = getHotelRooms;
const getRoomDetails = async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.id);
        const result = await roomService.getRoomDetailsService(roomId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch room details', 500));
    }
};
exports.getRoomDetails = getRoomDetails;
const updateRoom = async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.id);
        const updateData = req.body;
        const result = await roomService.updateRoomService(roomId, updateData);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update room', 500));
    }
};
exports.updateRoom = updateRoom;
const deleteRoom = async (req, res, next) => {
    try {
        const roomId = parseInt(req.params.id);
        const result = await roomService.deleteRoomService(roomId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to delete room', 500));
    }
};
exports.deleteRoom = deleteRoom;
const checkRoomAvailability = async (req, res, next) => {
    try {
        const { hotelId, roomId, checkIn, checkOut, guests } = req.query;
        const availabilityData = {
            checkIn: new Date(checkIn),
            checkOut: new Date(checkOut)
        };
        if (hotelId)
            availabilityData.hotelId = parseInt(hotelId);
        if (roomId)
            availabilityData.roomId = parseInt(roomId);
        if (guests)
            availabilityData.guests = parseInt(guests);
        const result = await roomService.checkRoomAvailabilityService(availabilityData);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to check room availability', 500));
    }
};
exports.checkRoomAvailability = checkRoomAvailability;
