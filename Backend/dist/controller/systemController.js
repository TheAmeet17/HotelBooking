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
exports.clearCache = exports.getSystemStats = exports.getAvailableRoomTypes = exports.getAvailableAmenitiesList = exports.getAvailableLocations = exports.getSystemConfig = exports.getSystemHealth = void 0;
const systemService = __importStar(require("../services/systemService"));
const appError_1 = __importDefault(require("../utils/appError"));
const getSystemHealth = async (req, res, next) => {
    try {
        const health = await systemService.getSystemHealthService();
        res.status(health.status === 'healthy' ? 200 : 503).json(health);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get system health', 500));
    }
};
exports.getSystemHealth = getSystemHealth;
const getSystemConfig = async (req, res, next) => {
    try {
        const config = systemService.getSystemConfigService();
        res.status(200).json(config);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get system configuration', 500));
    }
};
exports.getSystemConfig = getSystemConfig;
const getAvailableLocations = async (req, res, next) => {
    try {
        const locations = await systemService.getAvailableLocationsService();
        res.status(200).json({ locations });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get available locations', 500));
    }
};
exports.getAvailableLocations = getAvailableLocations;
const getAvailableAmenitiesList = async (req, res, next) => {
    try {
        const amenities = await systemService.getAvailableAmenitiesListService();
        res.status(200).json({ amenities });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get available amenities', 500));
    }
};
exports.getAvailableAmenitiesList = getAvailableAmenitiesList;
const getAvailableRoomTypes = async (req, res, next) => {
    try {
        const roomTypes = await systemService.getAvailableRoomTypesService();
        res.status(200).json({ roomTypes });
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get available room types', 500));
    }
};
exports.getAvailableRoomTypes = getAvailableRoomTypes;
const getSystemStats = async (req, res, next) => {
    try {
        const stats = await systemService.getSystemStatsService();
        res.status(200).json(stats);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get system stats', 500));
    }
};
exports.getSystemStats = getSystemStats;
const clearCache = async (req, res, next) => {
    try {
        const { type } = req.query;
        const result = await systemService.clearCacheService(type);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to clear cache', 500));
    }
};
exports.clearCache = clearCache;
