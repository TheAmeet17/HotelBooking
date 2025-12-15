import { Request, Response, NextFunction } from 'express';
import * as userService from '../services/userService';
import AppError from '../utils/appError';

export const getUserProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = (req as any).user.userId;
        const result = await userService.getUserProfileService(userId);
        res.status(200).json(result);
    } catch (error: any) {
        next(new AppError(error.message || 'Failed to fetch user profile', 500));
    }
};

export const updateUserProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = (req as any).user.userId;
        const updateData = req.body;
        const result = await userService.updateUserProfileService(userId, updateData);
        res.status(200).json(result);
    } catch (error: any) {
        next(new AppError(error.message || 'Failed to update profile', 500));
    }
};

export const getUserBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = (req as any).user.userId;
        const { page = 1, limit = 10, status } = req.query;
        
        const result = await userService.getUserBookingsService(
            userId, 
            parseInt(page as string), 
            parseInt(limit as string),
            status as string
        );
        res.status(200).json(result);
    } catch (error: any) {
        next(new AppError(error.message || 'Failed to fetch bookings', 500));
    }
};

export const getUserReviews = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = (req as any).user.userId;
        const { page = 1, limit = 10 } = req.query;
        
        const result = await userService.getUserReviewsService(
            userId, 
            parseInt(page as string), 
            parseInt(limit as string)
        );
        res.status(200).json(result);
    } catch (error: any) {
        next(new AppError(error.message || 'Failed to fetch reviews', 500));
    }
};