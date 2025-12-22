import { Request, Response, NextFunction } from 'express';
import * as reviewService from '../services/reviewService';
import AppError from '../utils/appError';

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const { hotel_id, rating, comment } = req.body;
    
    const result = await reviewService.createReviewService({
      hotel_id,
      user_id: userId,
      rating,
      comment
    });
    
    res.status(201).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to create review', 500));
  }
};

export const getHotelReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const reviews = await reviewService.getHotelReviewsService(hotelId);
    
    res.status(200).json({ reviews });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotel reviews', 500));
  }
};

export const getUserReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const reviews = await reviewService.getUserReviewsService(userId);
    
    res.status(200).json({ reviews });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch user reviews', 500));
  }
};

export const updateReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const reviewId = parseInt(req.params.id);
    const { rating, comment } = req.body;
    
    const result = await reviewService.updateReviewService(reviewId, userId, {
      rating,
      comment
    });
    
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update review', 500));
  }
};

export const deleteReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const reviewId = parseInt(req.params.id);
    
    const result = await reviewService.deleteReviewService(reviewId, userId);
    
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to delete review', 500));
  }
};

export const getHotelRating = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const result = await reviewService.getHotelRatingService(hotelId);
    
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotel rating', 500));
  }
};

export const replyToReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const reviewId = parseInt(req.params.id);
    const { reply } = req.body;
    
    const result = await reviewService.replyToReviewService(reviewId, userId, reply);
    
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to reply to review', 500));
  }
};