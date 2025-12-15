import { Request, Response, NextFunction } from 'express';
import * as hotelService from '../services/hotelService';
import AppError from '../utils/appError';

export const createHotel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerId = (req as any).user.userId;
    const hotelData = { ...req.body, owner_id: ownerId };
    const result = await hotelService.createHotelService(hotelData);
    res.status(201).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to create hotel', 500));
  }
};

export const getHotels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const filters = req.query;
    const result = await hotelService.getHotelsService(filters);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotels', 500));
  }
};

export const getHotelDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.id);
    const result = await hotelService.getHotelDetailsService(hotelId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotel details', 500));
  }
};

export const updateHotel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.id);
    const updateData = req.body;
    const result = await hotelService.updateHotelService(hotelId, updateData);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update hotel', 500));
  }
};

export const deleteHotel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.id);
    const result = await hotelService.deleteHotelService(hotelId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to delete hotel', 500));
  }
};

export const updateHotelStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.id);
    const { status } = req.body;
    const result = await hotelService.updateHotelStatusService(hotelId, status);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update hotel status', 500));
  }
};

export const getFeaturedHotels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await hotelService.getFeaturedHotelsService();
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch featured hotels', 500));
  }
};