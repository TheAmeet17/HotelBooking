import { Request, Response, NextFunction } from 'express';
import * as searchService from '../services/searchService';
import AppError from '../utils/appError';

export const searchHotels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      location,
      minPrice,
      maxPrice,
      amenities,
      checkIn,
      checkOut,
      rating,
      roomType,
      page,
      limit
    } = req.query;

    // Parse amenities as array of numbers
    let amenitiesArray: number[] = [];
    if (amenities) {
      if (typeof amenities === 'string') {
        amenitiesArray = amenities.split(',').map(Number).filter(n => !isNaN(n));
      } else if (Array.isArray(amenities)) {
        amenitiesArray = amenities.map(a => Number(a)).filter(n => !isNaN(n));
      }
    }

    const filters = {
      location: location as string,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      amenities: amenitiesArray.length > 0 ? amenitiesArray : undefined,
      checkIn: checkIn ? new Date(checkIn as string) : undefined,
      checkOut: checkOut ? new Date(checkOut as string) : undefined,
      minRating: rating ? Number(rating) : undefined,
      roomType: roomType as string,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined
    };

    const result = await searchService.searchHotelsService(filters);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to search hotels', 500));
  }
};

export const getSearchSuggestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(200).json({ locations: [], hotels: [] });
    }

    const result = await searchService.getSearchSuggestionsService(q);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get search suggestions', 500));
  }
};

export const getLocationAutocomplete = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(200).json([]);
    }

    const result = await searchService.getLocationAutocompleteService(q);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get location autocomplete', 500));
  }
};

export const getAvailableAmenities = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await searchService.getAvailableAmenitiesService();
    res.status(200).json({ amenities: result });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get available amenities', 500));
  }
};

export const getAvailableRoomTypes = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await searchService.getAvailableRoomTypesService();
    res.status(200).json({ roomTypes: result });
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to get available room types', 500));
  }
}; 