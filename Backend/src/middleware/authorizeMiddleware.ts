import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/appError';

export const authorize = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = (req as any).user?.role;
    
    if (!userRole || !allowedRoles.includes(userRole)) {
      return next(new AppError('Access denied. Insufficient permissions.', 403));
    }
    
    next();
  };
};