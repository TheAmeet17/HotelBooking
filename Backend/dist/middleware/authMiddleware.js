"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const appError_1 = __importDefault(require("../utils/appError"));
const authenticate = (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        const token = authHeader?.replace('Bearer ', '');
        if (!token) {
            // Continue without user info if no token provided
            req.user = null;
            return next();
        }
        // Verify and decode token
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        req.user = {
            userId: decoded.userId,
            role: decoded.role
        };
        next();
    }
    catch (error) {
        // Continue without user info if token is invalid
        req.user = null;
        next();
    }
};
exports.authenticate = authenticate;
const requireAuth = (req, res, next) => {
    if (!req.user) {
        return next(new appError_1.default('Access denied. Authentication required.', 401));
    }
    next();
};
exports.requireAuth = requireAuth;
