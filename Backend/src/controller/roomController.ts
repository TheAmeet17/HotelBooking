import { Request, Response, NextFunction } from 'express';
import * as roomService from '../services/roomService';
import AppError from '../utils/appError';

export const createRoom = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const roomData = { ...req.body, hotel_id: hotelId };
    const result = await roomService.createRoomService(roomData);
    res.status(201).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to create room', 500));
  }
};

export const getHotelRooms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hotelId = parseInt(req.params.hotelId);
    const result = await roomService.getHotelRoomsService(hotelId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch hotel rooms', 500));
  }
};

export const getRoomDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roomId = parseInt(req.params.id);
    const result = await roomService.getRoomDetailsService(roomId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch room details', 500));
  }
};

export const updateRoom = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roomId = parseInt(req.params.id);
    const updateData = req.body;
    const result = await roomService.updateRoomService(roomId, updateData);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to update room', 500));
  }
};

export const deleteRoom = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roomId = parseInt(req.params.id);
    const result = await roomService.deleteRoomService(roomId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to delete room', 500));
  }
};

export const checkRoomAvailability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { hotelId, roomId, checkIn, checkOut, guests } = req.query;
    
    const availabilityData: any = {
      checkIn: new Date(checkIn as string),
      checkOut: new Date(checkOut as string)
    };

    if (hotelId) availabilityData.hotelId = parseInt(hotelId as string);
    if (roomId) availabilityData.roomId = parseInt(roomId as string);
    if (guests) availabilityData.guests = parseInt(guests as string);

    const result = await roomService.checkRoomAvailabilityService(availabilityData);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to check room availability', 500));
  }
};