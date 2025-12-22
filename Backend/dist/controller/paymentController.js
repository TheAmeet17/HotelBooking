"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaymentByBooking = exports.getPaymentDetails = exports.bankWebhook = exports.khaltiWebhook = exports.confirmPayment = exports.verifyPayment = exports.initiatePayment = void 0;
const paymentService = __importStar(require("../services/paymentService"));
const emailService = __importStar(require("../services/emailService"));
const appError_1 = __importDefault(require("../utils/appError"));
const initiatePayment = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { booking_id, amount } = req.body;
        const paymentData = { booking_id, amount, user_id: userId };
        const result = await paymentService.initiatePaymentService(paymentData);
        res.status(201).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to initiate payment', 500));
    }
};
exports.initiatePayment = initiatePayment;
const verifyPayment = async (req, res, next) => {
    try {
        const { pidx, booking_id } = req.query;
        if (!pidx || !booking_id) {
            throw new Error('Missing required parameters: pidx and booking_id');
        }
        const result = await paymentService.verifyKhaltiPaymentService(pidx, parseInt(booking_id));
        if (result.success && result.payment.userEmail) {
            emailService.sendPaymentSuccess(result.payment.userEmail, {
                userName: result.payment.userName,
                amount: result.payment.amount,
                transactionId: result.payment.transactionId,
                bookingId: result.payment.bookingId
            }).catch(console.error);
        }
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to verify payment', 500));
    }
};
exports.verifyPayment = verifyPayment;
const confirmPayment = async (req, res, next) => {
    try {
        const confirmData = req.body;
        const result = await paymentService.confirmPaymentService(confirmData);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to confirm payment', 500));
    }
};
exports.confirmPayment = confirmPayment;
const khaltiWebhook = async (req, res, next) => {
    try {
        const webhookData = req.body;
        const result = await paymentService.khaltiWebhookService(webhookData);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to process Khalti webhook', 500));
    }
};
exports.khaltiWebhook = khaltiWebhook;
const bankWebhook = async (req, res, next) => {
    try {
        const webhookData = req.body;
        const result = await paymentService.bankWebhookService(webhookData);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to process bank webhook', 500));
    }
};
exports.bankWebhook = bankWebhook;
const getPaymentDetails = async (req, res, next) => {
    try {
        const paymentId = parseInt(req.params.id);
        const result = await paymentService.getPaymentDetailsService(paymentId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch payment details', 500));
    }
};
exports.getPaymentDetails = getPaymentDetails;
const getPaymentByBooking = async (req, res, next) => {
    try {
        const bookingId = parseInt(req.params.bookingId);
        const result = await paymentService.getPaymentByBookingService(bookingId);
        res.status(200).json(result);
    }
    catch (error) {
        next(new appError_1.default(error.message || 'Failed to fetch payment for booking', 500));
    }
};
exports.getPaymentByBooking = getPaymentByBooking;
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
