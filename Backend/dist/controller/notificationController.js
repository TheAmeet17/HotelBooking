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
exports.getUnreadNotificationsCount = exports.sendNotification = exports.createNotification = exports.markAllNotificationsAsRead = exports.markNotificationAsRead = exports.getUserNotifications = void 0;
const notificationService = __importStar(require("../services/notificationService"));
const appError_1 = __importDefault(require("../utils/appError"));
const getUserNotifications = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const result = await notificationService.getUserNotificationsService(userId, page, limit);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch notifications', 500));
    }
};
exports.getUserNotifications = getUserNotifications;
const markNotificationAsRead = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const notificationId = parseInt(req.params.id);
        const result = await notificationService.markNotificationAsReadService(notificationId, userId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to mark notification as read', 500));
    }
};
exports.markNotificationAsRead = markNotificationAsRead;
const markAllNotificationsAsRead = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const result = await notificationService.markAllNotificationsAsReadService(userId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to mark all notifications as read', 500));
    }
};
exports.markAllNotificationsAsRead = markAllNotificationsAsRead;
const createNotification = async (req, res, next) => {
    try {
        const { userId, title, message, type } = req.body;
        if (!userId || !title || !message) {
            throw new Error('userId, title, and message are required');
        }
        const result = await notificationService.createNotificationService({
            userId,
            title,
            message,
            type
        });
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to create notification', 500));
    }
};
exports.createNotification = createNotification;
const sendNotification = async (req, res, next) => {
    try {
        const { title, message, type, userIds, userRole } = req.body;
        if (!title || !message) {
            throw new Error('title and message are required');
        }
        const result = await notificationService.sendNotificationService({
            title,
            message,
            type,
            userIds,
            userRole
        });
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to send notification', 500));
    }
};
exports.sendNotification = sendNotification;
const getUnreadNotificationsCount = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const result = await notificationService.getUnreadNotificationsCountService(userId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to get unread notifications count', 500));
    }
};
exports.getUnreadNotificationsCount = getUnreadNotificationsCount;
