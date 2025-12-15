import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const PaymentVerifyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');
  const [message, setMessage] = useState('Verifying your payment...');
  const [bookingId, setBookingId] = useState<string | null>(null);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      const pidx = searchParams.get('pidx');
      const txnId = searchParams.get('transaction_id');
      const amount = searchParams.get('amount');
      const mobile = searchParams.get('mobile');
      
      const savedBookingId = sessionStorage.getItem('pendingBookingId');

      if (!pidx || !savedBookingId) {
        setStatus('failed');
        setMessage('Invalid payment verification parameters');
        return;
      }

      setBookingId(savedBookingId);

      // Verify payment with backend
      const response = await fetch(
        `http://localhost:5000/api/payments/verify?pidx=${pidx}&booking_id=${savedBookingId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus('success');
        setMessage('Payment successful! Your booking is confirmed.');
        
        // Clear session storage
        sessionStorage.removeItem('pendingBookingId');
        sessionStorage.removeItem('pendingBookingAmount');
      } else {
        setStatus('failed');
        setMessage(data.message || 'Payment verification failed');
      }
    } catch (error: any) {
      console.error('Payment verification error:', error);
      setStatus('failed');
      setMessage('Failed to verify payment. Please contact support.');
    }
  };

  const handleViewBookings = () => {
    navigate('/user/bookings');
  };

  const handleTryAgain = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Status Icon */}
          <div className="flex justify-center mb-6">
            {status === 'verifying' && (
              <div className="animate-spin">
                <Loader className="h-16 w-16 text-primary-600" />
              </div>
            )}
            {status === 'success' && (
              <CheckCircle className="h-16 w-16 text-green-500" />
            )}
            {status === 'failed' && (
              <XCircle className="h-16 w-16 text-red-500" />
            )}
          </div>

          {/* Title */}
          <h2 className="text-center text-2xl font-bold text-gray-900 mb-4">
            {status === 'verifying' && 'Verifying Payment'}
            {status === 'success' && 'Payment Successful!'}
            {status === 'failed' && 'Payment Failed'}
          </h2>

          {/* Message */}
          <p className="text-center text-gray-600 mb-6">
            {message}
          </p>

          {/* Payment Details */}
          {bookingId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Booking ID:</span>
                <span className="font-semibold text-gray-900">{bookingId}</span>
              </div>
              {searchParams.get('amount') && (
                <div className="flex justify-between items-center text-sm mt-2">
                  <span className="text-gray-600">Amount Paid:</span>
                  <span className="font-semibold text-gray-900">
                    NPR {(parseInt(searchParams.get('amount') || '0') / 100).toFixed(2)}
                  </span>
                </div>
              )}
              {searchParams.get('transaction_id') && (
                <div className="flex justify-between items-center text-sm mt-2">
                  <span className="text-gray-600">Transaction ID:</span>
                  <span className="font-mono text-xs text-gray-900">
                    {searchParams.get('transaction_id')}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          {status === 'success' && (
            <div className="space-y-3">
              <Button
                variant="default"
                className="w-full"
                onClick={handleViewBookings}
              >
                View My Bookings
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/')}
              >
                Return to Home
              </Button>
            </div>
          )}

          {status === 'failed' && (
            <div className="space-y-3">
              <Button
                variant="default"
                className="w-full"
                onClick={handleTryAgain}
              >
                Try Again
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/user/bookings')}
              >
                View My Bookings
              </Button>
            </div>
          )}

          {status === 'verifying' && (
            <div className="text-center text-sm text-gray-500">
              Please wait while we verify your payment...
            </div>
          )}
        </div>

        {/* Help Text */}
        {status === 'failed' && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              If money was deducted from your account, it will be refunded within 5-7 business days.
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Need help? Contact support at{' '}
              <a href="mailto:support@hotelbooking.com" className="text-primary-600 hover:underline">
                support@hotelbooking.com
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
