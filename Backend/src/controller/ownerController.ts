import { Request, Response, NextFunction } from 'express';
import * as ownerService from '../services/ownerService';
import AppError from '../utils/appError';

export const getOwnerProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const result = await ownerService.getOwnerProfileService(ownerId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch owner profile', 500));
  }
};

export const updateOwnerProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const updateData = req.body;
    const result = await ownerService.updateOwnerProfileService(ownerId, updateData);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update owner profile', 500));
  }
};

export const updatePayoutMethod = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const { payout_method } = req.body;
    const result = await ownerService.updatePayoutMethodService(ownerId, payout_method);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update payout method', 500));
  }
};

export const getOwnerDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const { period = 'month' } = req.query;
    const result = await ownerService.getOwnerDashboardService(ownerId, period as string);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch dashboard data', 500));
  }
};

export const getOwnerHotels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const result = await ownerService.getOwnerHotelsService(ownerId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotels', 500));
  }
};

export const getOwnerBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const filters = req.query;
    const result = await ownerService.getOwnerBookingsService(ownerId, filters);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch bookings', 500));
  }
};

export const getOwnerRevenue = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const { period = 'month' } = req.query;
    const result = await ownerService.getOwnerRevenueService(ownerId, period as string);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch revenue data', 500));
  }
};

export const getOwnerPayouts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const result = await ownerService.getOwnerPayoutsService(ownerId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch payout history', 500));
  }
};