import { Request, Response, NextFunction } from 'express';
import * as recommendationService from '../services/recommendationService';
import AppError from '../utils/appError';

export const getPersonalizedRecommendations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.userId;
    const result = await recommendationService.getPersonalizedRecommendationsService(userId);
    res.status(200).json({ recommendations: result });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get personalized recommendations', 500));
  }
};

export const getLocationBasedRecommendations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const location = req.params.location;
    const result = await recommendationService.getLocationBasedRecommendationsService(location);
    res.status(200).json({ recommendations: result });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get location-based recommendations', 500));
  }
};

export const getPriceRangeRecommendations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { minPrice, maxPrice } = req.query;
    
    if (!minPrice || !maxPrice) {
      throw new Error('minPrice and maxPrice query parameters are required');
    }

    const min = Number(minPrice);
    const max = Number(maxPrice);

    if (isNaN(min) || isNaN(max)) {
      throw new Error('minPrice and maxPrice must be valid numbers');
    }

    const result = await recommendationService.getPriceRangeRecommendationsService(min, max);
    res.status(200).json({ recommendations: result });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get price-range recommendations', 500));
  }
};

export const getSimilarHotels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const result = await recommendationService.getSimilarHotelsService(hotelId);
    res.status(200).json({ recommendations: result });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get similar hotels', 500));
  }
};

export const getTrendingHotels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await recommendationService.getTrendingHotelsService();
    res.status(200).json({ recommendations: result });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get trending hotels', 500));
  }
};

export const getFeaturedHotels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await recommendationService.getFeaturedHotelsService();
    res.status(200).json({ recommendations: result });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get featured hotels', 500));
  }
};