"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaymentByBookingService = exports.getPaymentDetailsService = exports.bankWebhookService = exports.confirmPaymentService = exports.khaltiWebhookService = exports.verifyKhaltiPaymentService = exports.initiatePaymentService = void 0;
const prisma_1 = __importDefault(require("../connect/prisma"));
const axios_1 = __importDefault(require("axios"));
const initiatePaymentService = async (paymentData) => {
    // Check if booking exists
    const booking = await prisma_1.default.booking.findUnique({
        where: { booking_id: paymentData.booking_id },
        include: {
            user: true,
            hotel: true,
            room: true
        }
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    // Check if booking belongs to the user
    if (booking.user_id !== paymentData.user_id) {
        throw new Error('Unauthorized access to booking');
    }
    // Check if payment already exists
    const existingPayment = await prisma_1.default.payment.findFirst({
        where: {
            booking_id: paymentData.booking_id,
            status: { in: ['processing', 'completed'] }
        }
    });
    if (existingPayment) {
        throw new Error('Payment already exists for this booking');
    }
    // Validate amount
    const totalAmount = Number(booking.total_amount);
    if (paymentData.amount !== totalAmount) {
        throw new Error(`Payment amount must be exactly ${totalAmount}`);
    }
    // Calculate commission (10% platform fee)
    const commission = totalAmount * 0.10;
    // Create payment record
    const payment = await prisma_1.default.payment.create({
        data: {
            booking_id: paymentData.booking_id,
            amount: totalAmount,
            commission: commission,
            payout_method: 'khalti',
            status: 'processing'
        }
    });
    // Khalti API Integration
    try {
        const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || '1c313780b8a3447488887fe28d900553';
        const KHALTI_PAYMENT_URL = process.env.KHALTI_PAYMENT_URL || 'https://a.khalti.com/api/v2/epayment/initiate/';
        // Amount in paisa (Khalti uses paisa, 1 NPR = 100 paisa)
        const amountInPaisa = Math.round(totalAmount * 100);
        const khaltiRequest = {
            return_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/verify`,
            website_url: process.env.FRONTEND_URL || 'http://localhost:5173',
            amount: amountInPaisa,
            purchase_order_id: `BOOKING-${booking.booking_id}-${payment.payment_id}`,
            purchase_order_name: `${booking.hotel.name} - ${booking.room.room_type}`,
            customer_info: {
                name: booking.user.name,
                email: booking.user.email,
                phone: booking.user.phone || '9800000000'
            }
        };
        const response = await axios_1.default.post(KHALTI_PAYMENT_URL, khaltiRequest, {
            headers: {
                'Authorization': `Key ${KHALTI_SECRET_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        // Update payment with Khalti transaction details
        await prisma_1.default.payment.update({
            where: { payment_id: payment.payment_id },
            data: {
            // Store Khalti pidx in a metadata field if you have one, or create a new field
            }
        });
        return {
            message: 'Payment initiated successfully',
            payment: {
                id: payment.payment_id,
                bookingId: payment.booking_id,
                amount: payment.amount,
                commission: payment.commission,
                status: payment.status,
                paymentUrl: response.data.payment_url,
                pidx: response.data.pidx,
                createdAt: payment.created_at
            }
        };
    }
    catch (error) {
        // If Khalti fails, mark payment as failed
        await prisma_1.default.payment.update({
            where: { payment_id: payment.payment_id },
            data: { status: 'failed' }
        });
        throw new Error(`Khalti payment initiation failed: ${error.response?.data?.error_message || error.message}`);
    }
};
exports.initiatePaymentService = initiatePaymentService;
const verifyKhaltiPaymentService = async (pidx, bookingId) => {
    try {
        const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || '1c313780b8a3447488887fe28d900553';
        const KHALTI_VERIFICATION_URL = process.env.KHALTI_VERIFICATION_URL || 'https://a.khalti.com/api/v2/epayment/lookup/';
        // Verify payment with Khalti
        const response = await axios_1.default.post(KHALTI_VERIFICATION_URL, { pidx }, {
            headers: {
                'Authorization': `Key ${KHALTI_SECRET_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        const khaltiData = response.data;
        // Find the payment record
        const payment = await prisma_1.default.payment.findFirst({
            where: {
                booking_id: bookingId,
                status: 'processing'
            },
            include: {
                booking: {
                    include: {
                        user: true
                    }
                }
            }
        });
        if (!payment) {
            throw new Error('Payment record not found');
        }
        // Verify amount matches
        const expectedAmountInPaisa = Math.round(Number(payment.amount) * 100);
        if (khaltiData.total_amount !== expectedAmountInPaisa) {
            throw new Error('Payment amount mismatch');
        }
        // Update payment status based on Khalti response
        const paymentStatus = khaltiData.status === 'Completed' ? 'completed' : 'failed';
        const bookingStatus = khaltiData.status === 'Completed' ? 'success' : 'pending';
        const updatedPayment = await prisma_1.default.payment.update({
            where: { payment_id: payment.payment_id },
            data: {
                status: paymentStatus
            }
        });
        // Update booking status
        await prisma_1.default.booking.update({
            where: { booking_id: payment.booking_id },
            data: { payment_status: bookingStatus }
        });
        return {
            success: khaltiData.status === 'Completed',
            message: khaltiData.status === 'Completed' ? 'Payment verified successfully' : 'Payment verification failed',
            payment: {
                id: updatedPayment.payment_id,
                bookingId: updatedPayment.booking_id,
                amount: updatedPayment.amount,
                status: updatedPayment.status,
                userEmail: payment.booking.user.email,
                userName: payment.booking.user.name,
                transactionId: khaltiData.idx || khaltiData.pidx
            },
            khaltiData
        };
    }
    catch (error) {
        throw new Error(`Payment verification failed: ${error.response?.data?.error_message || error.message}`);
    }
};
exports.verifyKhaltiPaymentService = verifyKhaltiPaymentService;
const khaltiWebhookService = async (webhookData) => {
    // Verify Khalti signature (in real implementation)
    // const secret = process.env.KHALTI_SECRET;
    const { idx, amount, mobile, product_identity, token, status } = webhookData;
    // Find payment by booking ID (product_identity should be booking_id)
    const payment = await prisma_1.default.payment.findFirst({
        where: {
            booking_id: parseInt(product_identity),
            payout_method: 'khalti',
            status: 'processing'
        },
        include: {
            booking: true
        }
    });
    if (!payment) {
        throw new Error('Payment not found');
    }
    // Verify amount
    if (amount !== Number(payment.amount) * 100) { // Khalti uses paisa
        throw new Error('Amount mismatch');
    }
    // Update payment
    const updatedPayment = await prisma_1.default.payment.update({
        where: { payment_id: payment.payment_id },
        data: {
            status: status === 'Completed' ? 'completed' : 'failed'
        }
    });
    // Update booking status if payment successful
    if (status === 'Completed') {
        await prisma_1.default.booking.update({
            where: { booking_id: payment.booking_id },
            data: { payment_status: 'success' }
        });
    }
    return {
        success: true,
        message: `Webhook processed: ${status}`
    };
};
exports.khaltiWebhookService = khaltiWebhookService;
const confirmPaymentService = async (confirmData) => {
    const payment = await prisma_1.default.payment.findUnique({
        where: { payment_id: parseInt(confirmData.payment_id) },
        include: {
            booking: true
        }
    });
    if (!payment) {
        throw new Error('Payment not found');
    }
    // Update payment status
    const updatedPayment = await prisma_1.default.payment.update({
        where: { payment_id: payment.payment_id },
        data: {
            status: confirmData.status === 'success' ? 'completed' : 'failed'
        },
        include: {
            booking: {
                include: {
                    hotel: true,
                    room: true
                }
            },
        }
    });
    // If payment is successful, update booking status
    if (confirmData.status === 'success') {
        await prisma_1.default.booking.update({
            where: { booking_id: payment.booking_id },
            data: { payment_status: 'success' }
        });
    }
    return {
        message: `Payment ${confirmData.status}`,
        payment: {
            id: updatedPayment.payment_id,
            bookingId: updatedPayment.booking_id,
            amount: updatedPayment.amount,
            payout_method: updatedPayment.payout_method,
            status: updatedPayment.status,
            createdAt: updatedPayment.created_at
        }
    };
};
exports.confirmPaymentService = confirmPaymentService;
const bankWebhookService = async (webhookData) => {
    // Verify bank webhook signature (implementation depends on bank)
    const { amount, reference_number, status } = webhookData;
    // Find payment by reference number (should be payment_id)
    const payment = await prisma_1.default.payment.findUnique({
        where: { payment_id: parseInt(reference_number) },
        include: {
            booking: true
        }
    });
    if (!payment) {
        throw new Error('Payment not found');
    }
    // Verify amount
    if (amount !== Number(payment.amount)) {
        throw new Error('Amount mismatch');
    }
    // Update payment
    const updatedPayment = await prisma_1.default.payment.update({
        where: { payment_id: payment.payment_id },
        data: {
            status: status === 'success' ? 'completed' : 'failed'
        }
    });
    // Update booking status if payment successful
    if (status === 'success') {
        await prisma_1.default.booking.update({
            where: { booking_id: payment.booking_id },
            data: { payment_status: 'success' }
        });
    }
    return {
        success: true,
        message: `Bank webhook processed: ${status}`
    };
};
exports.bankWebhookService = bankWebhookService;
const getPaymentDetailsService = async (paymentId) => {
    const payment = await prisma_1.default.payment.findUnique({
        where: { payment_id: paymentId },
        include: {
            booking: {
                include: {
                    hotel: true,
                    room: true,
                    user: true
                }
            }
        }
    });
    if (!payment) {
        throw new Error('Payment not found');
    }
    return {
        id: payment.payment_id,
        booking: {
            id: payment.booking.booking_id,
            hotel: payment.booking.hotel.name,
            roomType: payment.booking.room.room_type,
            checkIn: payment.booking.start_date,
            checkOut: payment.booking.end_date,
            user: payment.booking.user.name
        },
        amount: payment.amount,
        payout_method: payment.payout_method,
        status: payment.status,
        createdAt: payment.created_at
    };
};
exports.getPaymentDetailsService = getPaymentDetailsService;
const getPaymentByBookingService = async (bookingId) => {
    const payments = await prisma_1.default.payment.findMany({
        where: { booking_id: bookingId },
        include: {
            booking: {
                include: {
                    hotel: true,
                    room: true
                }
            }
        },
        orderBy: {
            created_at: 'desc'
        }
    });
    if (payments.length === 0) {
        throw new Error('No payments found for this booking');
    }
    return payments.map((payment) => ({
        id: payment.payment_id,
        amount: payment.amount,
        payout_method: payment.payout_method,
        status: payment.status,
        createdAt: payment.created_at
    }));
};
exports.getPaymentByBookingService = getPaymentByBookingService;
