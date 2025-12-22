import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendBookingConfirmation = async (to: string, bookingDetails: any) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: 'Booking Confirmation - Hotel Booking System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563EB;">Booking Confirmed! 🎉</h2>
          <p>Dear ${bookingDetails.userName},</p>
          <p>Thank you for booking with us. Your room has been reserved.</p>
          
          <div style="background-color: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Booking Details</h3>
            <p><strong>Hotel:</strong> ${bookingDetails.hotelName}</p>
            <p><strong>Room Type:</strong> ${bookingDetails.roomType}</p>
            <p><strong>Check-in:</strong> ${new Date(bookingDetails.checkIn).toLocaleDateString()}</p>
            <p><strong>Check-out:</strong> ${new Date(bookingDetails.checkOut).toLocaleDateString()}</p>
            <p><strong>Total Amount:</strong> NPR ${bookingDetails.totalAmount}</p>
            <p><strong>Status:</strong> ${bookingDetails.paymentStatus}</p>
          </div>

          <p>We look forward to hosting you!</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Booking confirmation email sent to ${to}`);
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
  }
};

export const sendBookingCancellation = async (to: string, bookingDetails: any) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: 'Booking Cancelled - Hotel Booking System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #DC2626;">Booking Cancelled</h2>
          <p>Dear ${bookingDetails.userName},</p>
          <p>This email is to confirm that your booking has been cancelled as requested.</p>
          
          <div style="background-color: #FEF2F2; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Hotel:</strong> ${bookingDetails.hotelName}</p>
            <p><strong>Check-in:</strong> ${new Date(bookingDetails.checkIn).toLocaleDateString()}</p>
            <p><strong>Amount:</strong> NPR ${bookingDetails.totalAmount}</p>
          </div>

          <p>If you have any questions, please contact support.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Booking cancellation email sent to ${to}`);
  } catch (error) {
    console.error('Error sending booking cancellation email:', error);
  }
};

export const sendPaymentSuccess = async (to: string, paymentDetails: any) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: 'Payment Successful - Hotel Booking System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #059669;">Payment Received ✅</h2>
          <p>Dear ${paymentDetails.userName},</p>
          <p>We have received your payment of <strong>NPR ${paymentDetails.amount}</strong>.</p>
          
          <div style="background-color: #ECFDF5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Transaction ID:</strong> ${paymentDetails.transactionId}</p>
            <p><strong>Booking ID:</strong> ${paymentDetails.bookingId}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>

          <p>Your booking is strictly confirmed.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Payment success email sent to ${to}`);
  } catch (error) {
    console.error('Error sending payment success email:', error);
  }
};
