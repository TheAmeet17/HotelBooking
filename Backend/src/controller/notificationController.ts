import { Request, Response, NextFunction } from 'express';
import * as notificationService from '../services/notificationService';
import AppError from '../utils/appError';

export const getUserNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const result = await notificationService.getUserNotificationsService(userId, page, limit);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch notifications', 500));
  }
};

export const markNotificationAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const notificationId = parseInt(req.params.id);

    const result = await notificationService.markNotificationAsReadService(notificationId, userId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to mark notification as read', 500));
  }
};

export const markAllNotificationsAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;

    const result = await notificationService.markAllNotificationsAsReadService(userId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to mark all notifications as read', 500));
  }
};

export const createNotification = async (req: Request, res: Response, next: NextFunction) => {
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
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to create notification', 500));
  }
};

export const sendNotification = async (req: Request, res: Response, next: NextFunction) => {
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
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to send notification', 500));
  }
};

export const getUnreadNotificationsCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;

    const result = await notificationService.getUnreadNotificationsCountService(userId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get unread notifications count', 500));
  }
};