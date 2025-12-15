import { Request, Response, NextFunction } from 'express';
import * as amenityService from '../services/amenityService';
import AppError from '../utils/appError';

export const createAmenity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, description, icon } = req.body;
    
    const result = await amenityService.createAmenityService({
      name,
      description,
      icon
    });
    
    res.status(201).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to create amenity', 500));
  }
};

export const getAllAmenities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const amenities = await amenityService.getAllAmenitiesService();
    
    res.status(200).json({ amenities });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch amenities', 500));
  }
};

export const addAmenityToHotel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const { amenityId } = req.body;
    
    const result = await amenityService.addAmenityToHotelService(hotelId, amenityId);
    
    res.status(201).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to add amenity to hotel', 500));
  }
};

export const getHotelAmenities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const amenities = await amenityService.getHotelAmenitiesService(hotelId);
    
    res.status(200).json({ amenities });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotel amenities', 500));
  }
};

export const removeAmenityFromHotel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const amenityId = parseInt(req.params.amenityId);
    
    const result = await amenityService.removeAmenityFromHotelService(hotelId, amenityId);
    
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to remove amenity from hotel', 500));
  }
};