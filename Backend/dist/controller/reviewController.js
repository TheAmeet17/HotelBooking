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
exports.replyToReview = exports.getHotelRating = exports.deleteReview = exports.updateReview = exports.getUserReviews = exports.getHotelReviews = exports.createReview = void 0;
const reviewService = __importStar(require("../services/reviewService"));
const appError_1 = __importDefault(require("../utils/appError"));
const createReview = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { hotel_id, rating, comment } = req.body;
        const result = await reviewService.createReviewService({
            hotel_id,
            user_id: userId,
            rating,
            comment
        });
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to create review', 500));
    }
};
exports.createReview = createReview;
const getHotelReviews = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const reviews = await reviewService.getHotelReviewsService(hotelId);
        res.status(200).json({ reviews });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotel reviews', 500));
    }
};
exports.getHotelReviews = getHotelReviews;
const getUserReviews = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const reviews = await reviewService.getUserReviewsService(userId);
        res.status(200).json({ reviews });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch user reviews', 500));
    }
};
exports.getUserReviews = getUserReviews;
const updateReview = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const reviewId = parseInt(req.params.id);
        const { rating, comment } = req.body;
        const result = await reviewService.updateReviewService(reviewId, userId, {
            rating,
            comment
        });
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to update review', 500));
    }
};
exports.updateReview = updateReview;
const deleteReview = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const reviewId = parseInt(req.params.id);
        const result = await reviewService.deleteReviewService(reviewId, userId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to delete review', 500));
    }
};
exports.deleteReview = deleteReview;
const getHotelRating = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const result = await reviewService.getHotelRatingService(hotelId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch hotel rating', 500));
    }
};
exports.getHotelRating = getHotelRating;
const replyToReview = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const reviewId = parseInt(req.params.id);
        const { reply } = req.body;
        const result = await reviewService.replyToReviewService(reviewId, userId, reply);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to reply to review', 500));
    }
};
exports.replyToReview = replyToReview;
