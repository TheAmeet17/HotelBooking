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
exports.getOwnerPayouts = exports.getOwnerRevenue = exports.getOwnerBookings = exports.getOwnerHotels = exports.getOwnerDashboard = exports.updatePayoutMethod = exports.updateOwnerProfile = exports.getOwnerProfile = void 0;
const ownerService = __importStar(require("../services/ownerService"));
const appError_1 = __importDefault(require("../utils/appError"));
const getOwnerProfile = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const result = await ownerService.getOwnerProfileService(ownerId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch owner profile', 500));
    }
};
exports.getOwnerProfile = getOwnerProfile;
const updateOwnerProfile = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const updateData = req.body;
        const result = await ownerService.updateOwnerProfileService(ownerId, updateData);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update owner profile', 500));
    }
};
exports.updateOwnerProfile = updateOwnerProfile;
const updatePayoutMethod = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const { payout_method } = req.body;
        const result = await ownerService.updatePayoutMethodService(ownerId, payout_method);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update payout method', 500));
    }
};
exports.updatePayoutMethod = updatePayoutMethod;
const getOwnerDashboard = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const { period = 'month' } = req.query;
        const result = await ownerService.getOwnerDashboardService(ownerId, period);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch dashboard data', 500));
    }
};
exports.getOwnerDashboard = getOwnerDashboard;
const getOwnerHotels = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const result = await ownerService.getOwnerHotelsService(ownerId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotels', 500));
    }
};
exports.getOwnerHotels = getOwnerHotels;
const getOwnerBookings = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const filters = req.query;
        const result = await ownerService.getOwnerBookingsService(ownerId, filters);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch bookings', 500));
    }
};
exports.getOwnerBookings = getOwnerBookings;
const getOwnerRevenue = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const { period = 'month' } = req.query;
        const result = await ownerService.getOwnerRevenueService(ownerId, period);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch revenue data', 500));
    }
};
exports.getOwnerRevenue = getOwnerRevenue;
const getOwnerPayouts = async (req, res, next) => {
    try {
        const ownerId = req.user.userId;
        const result = await ownerService.getOwnerPayoutsService(ownerId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch payout history', 500));
    }
};
exports.getOwnerPayouts = getOwnerPayouts;
