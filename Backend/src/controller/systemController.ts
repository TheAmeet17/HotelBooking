import { Request, Response, NextFunction } from 'express';
import * as systemService from '../services/systemService';
import AppError from '../utils/appError';

export const getSystemHealth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const health = await systemService.getSystemHealthService();
    res.status(health.status === 'healthy' ? 200 : 503).json(health);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get system health', 500));
  }
};

export const getSystemConfig = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const config = systemService.getSystemConfigService();
    res.status(200).json(config);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get system configuration', 500));
  }
};

export const getAvailableLocations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const locations = await systemService.getAvailableLocationsService();
    res.status(200).json({ locations });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get available locations', 500));
  }
};

export const getAvailableAmenitiesList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const amenities = await systemService.getAvailableAmenitiesListService();
    res.status(200).json({ amenities });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get available amenities', 500));
  }
};

export const getAvailableRoomTypes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roomTypes = await systemService.getAvailableRoomTypesService();
    res.status(200).json({ roomTypes });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get available room types', 500));
  }
};

export const getSystemStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await systemService.getSystemStatsService();
    res.status(200).json(stats);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get system stats', 500));
  }
};

export const clearCache = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type } = req.query;
    const result = await systemService.clearCacheService(type as string);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to clear cache', 500));
  }
};