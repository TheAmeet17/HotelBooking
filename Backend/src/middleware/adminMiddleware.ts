import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/appError';

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    
    if (!user || user.role !== 'admin') {
      throw new AppError('Access denied. Admin privileges required.', 403);
    }
    
    next();
  } catch (error: any) {
    next(new AppError(error.message || 'Admin authentication failed', 403));
  }
};