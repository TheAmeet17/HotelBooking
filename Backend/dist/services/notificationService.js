"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUnreadNotificationsCountService = exports.sendNotificationService = exports.createNotificationService = exports.markAllNotificationsAsReadService = exports.markNotificationAsReadService = exports.getUserNotificationsService = void 0;
const prisma_1 = __importDefault(require("../connect/prisma"));
const getUserNotificationsService = async (userId, page = 1, limit = 20) => {
    const skip = (page - 1) * limit;
    const [notifications, totalCount, unreadCount] = await Promise.all([
        prisma_1.default.notification.findMany({
            where: { user_id: userId },
            select: {
                notification_id: true,
                title: true,
                message: true,
                type: true,
                is_read: true,
                created_at: true
            },
            orderBy: { created_at: 'desc' },
            skip,
            take: limit
        }),
        prisma_1.default.notification.count({ where: { user_id: userId } }),
        prisma_1.default.notification.count({ where: { user_id: userId, is_read: false } })
    ]);
    const formattedNotifications = notifications.map(notification => ({
        id: notification.notification_id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        isRead: notification.is_read,
        createdAt: notification.created_at
    }));
    return {
        notifications: formattedNotifications,
        pagination: {
            page,
            limit,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit)
        },
        unreadCount
    };
};
exports.getUserNotificationsService = getUserNotificationsService;
const markNotificationAsReadService = async (notificationId, userId) => {
    const notification = await prisma_1.default.notification.findFirst({
        where: {
            notification_id: notificationId,
            user_id: userId
        }
    });
    if (!notification) {
        throw new Error('Notification not found or access denied');
    }
    const updatedNotification = await prisma_1.default.notification.update({
        where: { notification_id: notificationId },
        data: { is_read: true },
        select: {
            notification_id: true,
            title: true,
            message: true,
            type: true,
            is_read: true,
            created_at: true
        }
    });
    return {
        message: 'Notification marked as read',
        notification: {
            id: updatedNotification.notification_id,
            title: updatedNotification.title,
            message: updatedNotification.message,
            type: updatedNotification.type,
            isRead: updatedNotification.is_read,
            createdAt: updatedNotification.created_at
        }
    };
};
exports.markNotificationAsReadService = markNotificationAsReadService;
const markAllNotificationsAsReadService = async (userId) => {
    const result = await prisma_1.default.notification.updateMany({
        where: {
            user_id: userId,
            is_read: false
        },
        data: {
            is_read: true
        }
    });
    return {
        message: 'All notifications marked as read',
        updatedCount: result.count
    };
};
exports.markAllNotificationsAsReadService = markAllNotificationsAsReadService;
const createNotificationService = async (notificationData) => {
    const { userId, title, message, type = 'info' } = notificationData;
    const validTypes = ['info', 'warning', 'success', 'booking', 'system'];
    if (!validTypes.includes(type)) {
        throw new Error('Invalid notification type');
    }
    const notification = await prisma_1.default.notification.create({
        data: {
            user_id: userId,
            title,
            message,
            type
        },
        select: {
            notification_id: true,
            user_id: true,
            title: true,
            message: true,
            type: true,
            is_read: true,
            created_at: true
        }
    });
    return {
        message: 'Notification created successfully',
        notification: {
            id: notification.notification_id,
            userId: notification.user_id,
            title: notification.title,
            message: notification.message,
            type: notification.type,
            isRead: notification.is_read,
            createdAt: notification.created_at
        }
    };
};
exports.createNotificationService = createNotificationService;
const sendNotificationService = async (notificationData) => {
    const { title, message, type = 'info', userIds, userRole } = notificationData;
    if (!userIds && !userRole) {
        throw new Error('Either userIds or userRole must be provided');
    }
    const validTypes = ['info', 'warning', 'success', 'booking', 'system'];
    if (!validTypes.includes(type)) {
        throw new Error('Invalid notification type');
    }
    // Build where clause for users
    const userWhere = {};
    if (userIds && userIds.length > 0) {
        userWhere.user_id = { in: userIds };
    }
    if (userRole) {
        userWhere.role = userRole;
    }
    // Get target users
    const targetUsers = await prisma_1.default.user.findMany({
        where: userWhere,
        select: { user_id: true }
    });
    if (targetUsers.length === 0) {
        throw new Error('No users found matching the criteria');
    }
    // Prepare notifications data
    const notificationsData = targetUsers.map(user => ({
        user_id: user.user_id,
        title,
        message,
        type
    }));
    // Create notifications in bulk
    const result = await prisma_1.default.notification.createMany({
        data: notificationsData
    });
    return {
        message: `Notification sent to ${result.count} users`,
        sentCount: result.count,
        targetUserCount: targetUsers.length
    };
};
exports.sendNotificationService = sendNotificationService;
const getUnreadNotificationsCountService = async (userId) => {
    const count = await prisma_1.default.notification.count({
        where: {
            user_id: userId,
            is_read: false
        }
    });
    return { unreadCount: count };
};
exports.getUnreadNotificationsCountService = getUnreadNotificationsCountService;
