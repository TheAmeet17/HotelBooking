import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import AppError from '../utils/appError';

export const registerUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.registerUserService(req.body);
        res.status(201).json(result);
    } catch (error: any) {
        next(new AppError(error.message || 'Registration failed', 400));
    }
};

export const loginUser = async (req: Request, res: Response, next: NextFunction) => {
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
    } catch (error: any) {
        next(new AppError(error.message || 'Login failed', 401));
    }
};

export const logoutUser = (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = authService.logoutUserService();
        
        // Clear the access token cookie
        res.clearCookie('access_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });
        
        res.status(200).json(result);
    } catch (error: any) {
        next(new AppError(error.message || 'Logout failed', 500));
    }
};

export const getCurrentUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // The user should be attached to req by the auth middleware
        const userId = (req as any).user?.userId;
        if (!userId) {
            throw new AppError('User not authenticated', 401);
        }
        
        const result = await authService.getCurrentUserService(userId);
        res.status(200).json(result);
    } catch (error: any) {
        next(new AppError(error.message || 'Failed to fetch user data', 500));
    }
};