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
exports.getFeaturedHotels = exports.getTrendingHotels = exports.getSimilarHotels = exports.getPriceRangeRecommendations = exports.getLocationBasedRecommendations = exports.getPersonalizedRecommendations = void 0;
const recommendationService = __importStar(require("../services/recommendationService"));
const appError_1 = __importDefault(require("../utils/appError"));
const getPersonalizedRecommendations = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        const result = await recommendationService.getPersonalizedRecommendationsService(userId);
        res.status(200).json({ recommendations: result });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get personalized recommendations', 500));
    }
};
exports.getPersonalizedRecommendations = getPersonalizedRecommendations;
const getLocationBasedRecommendations = async (req, res, next) => {
    try {
        const location = req.params.location;
        const result = await recommendationService.getLocationBasedRecommendationsService(location);
        res.status(200).json({ recommendations: result });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get location-based recommendations', 500));
    }
};
exports.getLocationBasedRecommendations = getLocationBasedRecommendations;
const getPriceRangeRecommendations = async (req, res, next) => {
    try {
        const { minPrice, maxPrice } = req.query;
        if (!minPrice || !maxPrice) {
            throw new Error('minPrice and maxPrice query parameters are required');
        }
        const min = Number(minPrice);
        const max = Number(maxPrice);
        if (isNaN(min) || isNaN(max)) {
            throw new Error('minPrice and maxPrice must be valid numbers');
        }
        const result = await recommendationService.getPriceRangeRecommendationsService(min, max);
        res.status(200).json({ recommendations: result });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get price-range recommendations', 500));
    }
};
exports.getPriceRangeRecommendations = getPriceRangeRecommendations;
const getSimilarHotels = async (req, res, next) => {
    try {
        const hotelId = parseInt(req.params.hotelId);
        const result = await recommendationService.getSimilarHotelsService(hotelId);
        res.status(200).json({ recommendations: result });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get similar hotels', 500));
    }
};
exports.getSimilarHotels = getSimilarHotels;
const getTrendingHotels = async (req, res, next) => {
    try {
        const result = await recommendationService.getTrendingHotelsService();
        res.status(200).json({ recommendations: result });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get trending hotels', 500));
    }
};
exports.getTrendingHotels = getTrendingHotels;
const getFeaturedHotels = async (req, res, next) => {
    try {
        const result = await recommendationService.getFeaturedHotelsService();
        res.status(200).json({ recommendations: result });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get featured hotels', 500));
    }
};
exports.getFeaturedHotels = getFeaturedHotels;
