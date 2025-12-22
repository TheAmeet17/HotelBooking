"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = void 0;
const appError_1 = __importDefault(require("../utils/appError"));
const authorize = (allowedRoles) => {
    return (req, res, next) => {
        const userRole = req.user?.role;
        if (!userRole || !allowedRoles.includes(userRole)) {
            return next(new appError_1.default('Access denied. Insufficient permissions.', 403));
        }
        next();
    };
};
exports.authorize = authorize;
