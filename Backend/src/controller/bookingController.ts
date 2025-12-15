import { Request, Response, NextFunction } from 'express';
import * as bookingService from '../services/bookingService';
import AppError from '../utils/appError';

export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookingData = req.body;
    const result = await bookingService.createBookingService(bookingData);
    res.status(201).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to create booking', 500));
  }
};

export const getAllBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const filters = req.query;
    const result = await bookingService.getAllBookingsService(filters);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch bookings', 500));
  }
};

export const getBookingDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookingId = parseInt(req.params.id);
    const result = await bookingService.getBookingDetailsService(bookingId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch booking details', 500));
  }
};

export const getUserBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const guestId = (req as any).user.userId;
    const result = await bookingService.getUserBookingsService(guestId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch user bookings', 500));
  }
};

export const getHotelBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const filters = req.query;
    const result = await bookingService.getHotelBookingsService(hotelId, filters);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotel bookings', 500));
  }
};

export const updateBookingStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookingId = parseInt(req.params.id);
    const { status } = req.body;
    const result = await bookingService.updateBookingStatusService(bookingId, { status });
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update booking status', 500));
  }
};

export const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookingId = parseInt(req.params.id);
    const result = await bookingService.cancelBookingService(bookingId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to cancel booking', 500));
  }
};