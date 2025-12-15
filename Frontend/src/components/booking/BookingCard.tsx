import React from 'react';
import { Calendar, MapPin, DollarSign, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface BookingData {
  id: number;
  roomType: string;
  hotel: string;
  location: string;
  checkIn: string | Date;
  checkOut: string | Date;
  totalAmount: string | number;
  paymentStatus: string;
  createdAt: string | Date;
}

interface BookingCardProps {
  booking: BookingData;
  onCancel: (bookingId: number) => void;
  onViewDetails?: (bookingId: number) => void;
}

export const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  onCancel,
  onViewDetails,
}) => {
  const formatDate = (date: string | Date): string => {
    try {
      const d = new Date(date);
      return d.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch {
      return 'N/A';
    }
  };

  const formatPrice = (price: string | number): string => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    return numPrice.toFixed(2);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { 
      bg: string; 
      text: string; 
      icon: React.ReactNode 
    }> = {
      pending: {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        icon: <Clock className="w-4 h-4" />,
      },
      confirmed: {
        bg: 'bg-green-100',
        text: 'text-green-800',
        icon: <CheckCircle className="w-4 h-4" />,
      },
      paid: {
        bg: 'bg-green-100',
        text: 'text-green-800',
        icon: <CheckCircle className="w-4 h-4" />,
      },
      cancelled: {
        bg: 'bg-red-100',
        text: 'text-red-800',
        icon: <XCircle className="w-4 h-4" />,
      },
      failed: {
        bg: 'bg-red-100',
        text: 'text-red-800',
        icon: <AlertCircle className="w-4 h-4" />,
      },
    };

    const config = statusConfig[status.toLowerCase()] || statusConfig.pending;

    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.icon}
        <span className="ml-1 capitalize">{status}</span>
      </span>
    );
  };

  const calculateNights = () => {
    try {
      const checkIn = new Date(booking.checkIn);
      const checkOut = new Date(booking.checkOut);
      const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    } catch {
      return 0;
    }
  };

  const isUpcoming = () => {
    try {
      const checkIn = new Date(booking.checkIn);
      return checkIn > new Date();
    } catch {
      return false;
    }
  };

  const isPast = () => {
    try {
      const checkOut = new Date(booking.checkOut);
      return checkOut < new Date();
    } catch {
      return false;
    }
  };

  const canCancel = () => {
    return booking.paymentStatus.toLowerCase() !== 'cancelled' && 
           booking.paymentStatus.toLowerCase() !== 'refunded' &&
           isUpcoming();
  };

  const nights = calculateNights();

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden border border-gray-200">
      {/* Status Banner */}
      {isPast() && booking.paymentStatus.toLowerCase() !== 'cancelled' && (
        <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
          <p className="text-sm text-gray-600 font-medium">✓ Completed</p>
        </div>
      )}
      {isUpcoming() && booking.paymentStatus.toLowerCase() !== 'cancelled' && (
        <div className="bg-blue-50 px-4 py-2 border-b border-blue-100">
          <p className="text-sm text-blue-700 font-medium">⟳ Upcoming Stay</p>
        </div>
      )}

      <div className="p-6">
        {/* Hotel Info */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-1">{booking.hotel}</h3>
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-1" />
            <span>{booking.location}</span>
          </div>
        </div>

        {/* Room Type */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">Room Type</p>
          <p className="text-base font-semibold text-gray-900">{booking.roomType}</p>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Check-in</p>
            <div className="flex items-center text-sm font-medium text-gray-900">
              <Calendar className="w-4 h-4 mr-2 text-blue-600" />
              {formatDate(booking.checkIn)}
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Check-out</p>
            <div className="flex items-center text-sm font-medium text-gray-900">
              <Calendar className="w-4 h-4 mr-2 text-blue-600" />
              {formatDate(booking.checkOut)}
            </div>
          </div>
        </div>

        {/* Stay Duration */}
        {nights > 0 && (
          <div className="mb-4 text-sm text-gray-600">
            <span className="font-medium">{nights}</span> {nights === 1 ? 'night' : 'nights'} stay
          </div>
        )}

        {/* Payment Info */}
        <div className="flex items-center justify-between mb-4 p-3 bg-green-50 rounded-lg">
          <div>
            <p className="text-xs text-gray-600 mb-1">Total Amount</p>
            <div className="flex items-center text-lg font-bold text-green-700">
              <DollarSign className="w-5 h-5 mr-1" />
              {formatPrice(booking.totalAmount)}
            </div>
          </div>
          <div>
            {getStatusBadge(booking.paymentStatus)}
          </div>
        </div>

        {/* Booking Date */}
        <div className="mb-4 text-xs text-gray-500">
          Booked on {formatDate(booking.createdAt)}
        </div>

        {/* Actions */}
        <div className="flex space-x-3 pt-4 border-t border-gray-200">
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(booking.id)}
              className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
            >
              View Details
            </button>
          )}
          {canCancel() && (
            <button
              onClick={() => onCancel(booking.id)}
              className="flex-1 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm border border-red-200"
            >
              Cancel Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
