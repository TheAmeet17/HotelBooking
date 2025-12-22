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
exports.getPendingApprovals = exports.deleteReview = exports.getAllReviews = exports.getAnalyticsData = exports.generateReports = exports.getAdminDashboardStats = exports.updateHotelFeatureStatus = exports.updateHotelApproval = exports.getAllHotels = exports.updateUserRole = exports.updateUserApproval = exports.getAllUsers = void 0;
const adminService = __importStar(require("../services/adminService"));
const appError_1 = __importDefault(require("../utils/appError"));
const getAllUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const result = await adminService.getAllUsersService(page, limit, search);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch users', 500));
    }
};
exports.getAllUsers = getAllUsers;
const updateUserApproval = async (req, res, next) => {
    try {
        const userId = parseInt(req.params.id);
        const { isApproved } = req.body;
        if (typeof isApproved !== 'boolean') {
            throw new Error('isApproved must be a boolean value');
        }
        const result = await adminService.updateUserApprovalService(userId, isApproved);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update user approval', 500));
    }
};
exports.updateUserApproval = updateUserApproval;
const updateUserRole = async (req, res, next) => {
    try {
        const userId = parseInt(req.params.id);
        const { role } = req.body;
        if (!role || typeof role !== 'string') {
            throw new Error('Role is required');
        }
        const result = await adminService.updateUserRoleService(userId, role);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update user role', 500));
    }
};
exports.updateUserRole = updateUserRole;
const getAllHotels = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const result = await adminService.getAllHotelsService(page, limit, search);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotels', 500));
    }
};
exports.getAllHotels = getAllHotels;
const updateHotelApproval = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.id);
        const { isActive } = req.body;
        if (typeof isActive !== 'boolean') {
            throw new Error('isActive must be a boolean value');
        }
        const result = await adminService.updateHotelApprovalService(hotelId, isActive);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update hotel approval', 500));
    }
};
exports.updateHotelApproval = updateHotelApproval;
const updateHotelFeatureStatus = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.id);
        const { isFeatured } = req.body;
        if (typeof isFeatured !== 'boolean') {
            throw new Error('isFeatured must be a boolean value');
        }
        const result = await adminService.updateHotelFeatureStatusService(hotelId, isFeatured);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update hotel feature status', 500));
    }
};
exports.updateHotelFeatureStatus = updateHotelFeatureStatus;
const getAdminDashboardStats = async (req, res, next) => {
    try {
        const result = await adminService.getAdminDashboardStatsService();
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch dashboard stats', 500));
    }
};
exports.getAdminDashboardStats = getAdminDashboardStats;
const generateReports = async (req, res, next) => {
    try {
        const { startDate, endDate, reportType } = req.query;
        if (!startDate || !endDate || !reportType) {
            throw new Error('startDate, endDate, and reportType are required');
        }
        const start = new Date(startDate);
        const end = new Date(endDate);
        const type = reportType;
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            throw new Error('Invalid date format');
        }
        const result = await adminService.generateReportsService(start, end, type);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to generate report', 500));
    }
};
exports.generateReports = generateReports;
const getAnalyticsData = async (req, res, next) => {
    try {
        const period = req.query.period || 'month';
        const result = await adminService.getAnalyticsDataService(period);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch analytics data', 500));
    }
};
exports.getAnalyticsData = getAnalyticsData;
const getAllReviews = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const filters = req.query;
        const result = await adminService.getAllReviewsService(page, limit, filters);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch reviews', 500));
    }
};
exports.getAllReviews = getAllReviews;
const deleteReview = async (req, res, next) => {
    try {
        const reviewId = parseInt(req.params.id);
        const result = await adminService.deleteReviewService(reviewId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to delete review', 500));
    }
};
exports.deleteReview = deleteReview;
const getPendingApprovals = async (req, res, next) => {
    try {
        const result = await adminService.getPendingApprovalsService();
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch pending approvals', 500));
    }
};
exports.getPendingApprovals = getPendingApprovals;
