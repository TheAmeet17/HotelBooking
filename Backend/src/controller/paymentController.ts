import { Request, Response, NextFunction } from 'express';
import * as paymentService from '../services/paymentService';
import * as emailService from '../services/emailService';
import AppError from '../utils/appError';

export const initiatePayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const { booking_id, amount } = req.body;
    const paymentData = { booking_id, amount, user_id: userId };
    const result = await paymentService.initiatePaymentService(paymentData);
    res.status(201).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to initiate payment', 500));
  }
};

export const verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { pidx, booking_id } = req.query;
    
    if (!pidx || !booking_id) {
      throw new Error('Missing required parameters: pidx and booking_id');
    }
    
    const result = await paymentService.verifyKhaltiPaymentService(
      pidx as string,
      parseInt(booking_id as string)
    );

    if (result.success && result.payment.userEmail) {
      emailService.sendPaymentSuccess(result.payment.userEmail, {
        userName: result.payment.userName,
        amount: result.payment.amount,
        transactionId: result.payment.transactionId,
        bookingId: result.payment.bookingId
      }).catch(console.error);
    }

    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to verify payment', 500));
  }
};

export const confirmPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const confirmData = req.body;
    const result = await paymentService.confirmPaymentService(confirmData);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to confirm payment', 500));
  }
};

export const khaltiWebhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const webhookData = req.body;
    const result = await paymentService.khaltiWebhookService(webhookData);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to process Khalti webhook', 500));
  }
};

export const bankWebhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const webhookData = req.body;
    const result = await paymentService.bankWebhookService(webhookData);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to process bank webhook', 500));
  }
};

export const getPaymentDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const paymentId = parseInt(req.params.id);
    const result = await paymentService.getPaymentDetailsService(paymentId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch payment details', 500));
  }
};

export const getPaymentByBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookingId = parseInt(req.params.bookingId);
    const result = await paymentService.getPaymentByBookingService(bookingId);
    res.status(200).json(result);
  } catch (error: any) {
    next(new AppError(error.message || 'Failed to fetch payment for booking', 500));
  }
};

// export const processPayout = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const payoutData = req.body;
//     const result = await paymentService.processPayoutService(payoutData);
//     res.status(200).json(result);
//   } catch (error: any) {
//     next(new AppError(error.message || 'Failed to process payout', 500));
//   }
// };

// export const getPayoutHistory = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const ownerId = (req as any).user.userId;
//     const result = await paymentService.getPayoutHistoryService(ownerId);
//     res.status(200).json(result);
//   } catch (error: any) {
//     next(new AppError(error.message || 'Failed to fetch payout history', 500));
//   }
// };