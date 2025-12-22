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
exports.getUserReviews = exports.getUserBookings = exports.updateUserProfile = exports.getUserProfile = void 0;
const userService = __importStar(require("../services/userService"));
const appError_1 = __importDefault(require("../utils/appError"));
const getUserProfile = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const result = await userService.getUserProfileService(userId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch user profile', 500));
    }
};
exports.getUserProfile = getUserProfile;
const updateUserProfile = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const updateData = req.body;
        const result = await userService.updateUserProfileService(userId, updateData);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update profile', 500));
    }
};
exports.updateUserProfile = updateUserProfile;
const getUserBookings = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { page = 1, limit = 10, status } = req.query;
        const result = await userService.getUserBookingsService(userId, parseInt(page), parseInt(limit), status);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch bookings', 500));
    }
};
exports.getUserBookings = getUserBookings;
const getUserReviews = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { page = 1, limit = 10 } = req.query;
        const result = await userService.getUserReviewsService(userId, parseInt(page), parseInt(limit));
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch reviews', 500));
    }
};
exports.getUserReviews = getUserReviews;
