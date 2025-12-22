"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAdmin = void 0;
const appError_1 = __importDefault(require("../utils/appError"));
const isAdmin = (req, res, next) => {
    try {
        const user = req.user;
        if (!user || user.role !== 'admin') {
            throw new appError_1.default('Access denied. Admin privileges required.', 403);
        }
        next();
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Admin authentication failed', 403));
    }
};
exports.isAdmin = isAdmin;
