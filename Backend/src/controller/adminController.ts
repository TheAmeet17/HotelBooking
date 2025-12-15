import { Request, Response, NextFunction } from 'express';
import * as adminService from '../services/adminService';
import AppError from '../utils/appError';

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string || '';

    const result = await adminService.getAllUsersService(page, limit, search);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch users', 500));
  }
};

export const updateUserApproval = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = parseInt(req.params.id);
    const { isApproved } = req.body;

    if (typeof isApproved !== 'boolean') {
      throw new Error('isApproved must be a boolean value');
    }

    const result = await adminService.updateUserApprovalService(userId, isApproved);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update user approval', 500));
  }
};

export const updateUserRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = parseInt(req.params.id);
    const { role } = req.body;

    if (!role || typeof role !== 'string') {
      throw new Error('Role is required');
    }

    const result = await adminService.updateUserRoleService(userId, role);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update user role', 500));
  }
};

export const getAllHotels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string || '';

    const result = await adminService.getAllHotelsService(page, limit, search);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotels', 500));
  }
};

export const updateHotelApproval = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.id);
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      throw new Error('isActive must be a boolean value');
    }

    const result = await adminService.updateHotelApprovalService(hotelId, isActive);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update hotel approval', 500));
  }
};

export const updateHotelFeatureStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.id);
    const { isFeatured } = req.body;

    if (typeof isFeatured !== 'boolean') {
      throw new Error('isFeatured must be a boolean value');
    }

    const result = await adminService.updateHotelFeatureStatusService(hotelId, isFeatured);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update hotel feature status', 500));
  }
};

export const getAdminDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await adminService.getAdminDashboardStatsService();
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch dashboard stats', 500));
  }
};

export const generateReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate, reportType } = req.query;

    if (!startDate || !endDate || !reportType) {
      throw new Error('startDate, endDate, and reportType are required');
    }

    const start = new Date(startDate as string);
    const end = new Date(endDate as string);
    const type = reportType as string;

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new Error('Invalid date format');
    }

    const result = await adminService.generateReportsService(start, end, type);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to generate report', 500));
  }
};

export const getAnalyticsData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const period = req.query.period as string || 'month';
    const result = await adminService.getAnalyticsDataService(period);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch analytics data', 500));
  }
};

export const getAllReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const filters = req.query;
    
    const result = await adminService.getAllReviewsService(page, limit, filters);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch reviews', 500));
  }
};

export const deleteReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reviewId = parseInt(req.params.id);
    const result = await adminService.deleteReviewService(reviewId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to delete review', 500));
  }
};

export const getPendingApprovals = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await adminService.getPendingApprovalsService();
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch pending approvals', 500));
  }
};