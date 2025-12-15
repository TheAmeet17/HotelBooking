import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import AppError from '../utils/appError';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.header('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      // Continue without user info if no token provided
      (req as any).user = null;
      return next();
    }
    
    // Verify and decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as any;
    (req as any).user = {
      userId: decoded.userId,
      role: decoded.role
    };
    next();
  } catch (error: any) {
    // Continue without user info if token is invalid
    (req as any).user = null;
    next();
  }
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!(req as any).user) {
    return next(new AppError('Access denied. Authentication required.', 401));
  }
  next();
};