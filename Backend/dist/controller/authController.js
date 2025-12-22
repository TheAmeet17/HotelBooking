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
exports.getCurrentUser = exports.logoutUser = exports.loginUser = exports.registerUser = void 0;
const authService = __importStar(require("../services/authService"));
const appError_1 = __importDefault(require("../utils/appError"));
const registerUser = async (req, res, next) => {
    try {
        const result = await authService.registerUserService(req.body);
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Registration failed', 400));
    }
};
exports.registerUser = registerUser;
const loginUser = async (req, res, next) => {
    try {
        const result = await authService.loginUserService(req.body);
        // Set token as HTTP-only cookie
        res.cookie('access_token', result.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Login failed', 401));
    }
};
exports.loginUser = loginUser;
const logoutUser = (req, res, next) => {
    try {
        const result = authService.logoutUserService();
        // Clear the access token cookie
        res.clearCookie('access_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Logout failed', 500));
    }
};
exports.logoutUser = logoutUser;
const getCurrentUser = async (req, res, next) => {
    try {
        // The user should be attached to req by the auth middleware
        const userId = req.user?.userId;
        if (!userId) {
            throw new appError_1.default('User not authenticated', 401);
        }
        const result = await authService.getCurrentUserService(userId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch user data', 500));
    }
};
exports.getCurrentUser = getCurrentUser;
