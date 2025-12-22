import React, { useState, useEffect } from 'react';
import { X, Calendar, Users, DollarSign, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface Room {
  room_id: number;
  room_type: string;
  price: string | number;
  availability: boolean;
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room | null;
  hotelName: string;
  onBookingSuccess: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  room,
  hotelName,
  onBookingSuccess,
}) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nights, setNights] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [guestNames, setGuestNames] = useState<string[]>(['']); // Array to store guest names

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (checkInDate && checkOutDate) {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);
      const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setNights(diffDays);

      if (room) {
        const price = typeof room.price === 'string' ? parseFloat(room.price) : room.price;
        setTotalAmount(diffDays * price);
      }
    }
  }, [checkInDate, checkOutDate, room]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }

    if (!room) {
      setError('Room information is missing');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // Step 1: Create booking
      const bookingResponse = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          room_id: room.room_id,
          user_id: user?.id,
          start_date: new Date(checkInDate).toISOString(),
          end_date: new Date(checkOutDate).toISOString(),
          total_amount: totalAmount,
          guest_info: guestNames.map(name => ({ name })), // Send guest info
        }),
      });

      const bookingData = await bookingResponse.json();

      if (!bookingResponse.ok) {
        throw new Error(bookingData.message || 'Failed to create booking');
      }

      const bookingId = bookingData.booking?.id || bookingData.booking?.booking_id;

      // Step 2: Initiate payment with Khalti
      const paymentResponse = await fetch('http://localhost:5000/api/payments/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          booking_id: bookingId,
          amount: totalAmount,
        }),
      });

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(paymentData.message || 'Failed to initiate payment');
      }

      // Step 3: Store booking ID in sessionStorage for verification later
      sessionStorage.setItem('pendingBookingId', bookingId.toString());
      sessionStorage.setItem('pendingBookingAmount', totalAmount.toString());

      // Step 4: Redirect to Khalti payment page
      window.location.href = paymentData.payment.paymentUrl;
      
    } catch (err: any) {
      setError(err.message || 'Failed to process booking. Please try again.');
      setLoading(false);
    }
  };

  const handleCheckInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newCheckIn = e.target.value;
    setCheckInDate(newCheckIn);
    
    // Auto-adjust checkout if it's before or same as check-in
    if (checkOutDate && newCheckIn >= checkOutDate) {
      const nextDay = new Date(newCheckIn);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOutDate(nextDay.toISOString().split('T')[0]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        ></div>

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white">Book Your Stay</h3>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="px-6 py-6">
            {/* Hotel and Room Info */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-1">{hotelName}</h4>
              <p className="text-sm text-gray-600">
                {room?.room_type} - ${typeof room?.price === 'string' ? parseFloat(room.price).toFixed(2) : room?.price?.toFixed(2)} per night
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start">
                <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Date Selection */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check-in Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    required
                    min={today}
                    value={checkInDate}
                    onChange={handleCheckInChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check-out Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    required
                    min={checkInDate || today}
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Guests */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Guests
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={guests}
                  onChange={(e) => {
                    const count = parseInt(e.target.value) || 1;
                    setGuests(count);
                    // Resize guestNames array while preserving existing names
                    setGuestNames(prev => {
                      const newNames = [...prev];
                      if (count > prev.length) {
                        // Add empty strings for new guests
                        return [...newNames, ...Array(count - prev.length).fill('')];
                      } else {
                        // Trim array if count decreased
                        return newNames.slice(0, count);
                      }
                    });
                  }}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Guest Names Inputs */}
            {guests > 0 && (
              <div className="mb-4 space-y-3">
                <label className="block text-sm font-medium text-gray-700">Guest Details</label>
                {Array.from({ length: guests }).map((_, index) => (
                  <div key={index}>
                    <input
                      type="text"
                      required
                      placeholder={`Guest ${index + 1} Name`}
                      value={guestNames[index] || ''}
                      onChange={(e) => {
                        const newNames = [...guestNames];
                        newNames[index] = e.target.value;
                        setGuestNames(newNames);
                      }}
                       className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                ))}
            </div>
            )}

            {/* Special Requests */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Special Requests (Optional)
              </label>
              <textarea
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Any special requirements or preferences..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>

            {/* Price Summary */}
            {nights > 0 && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">
                    ${typeof room?.price === 'string' ? parseFloat(room.price).toFixed(2) : room?.price?.toFixed(2)} x {nights} {nights === 1 ? 'night' : 'nights'}
                  </span>
                  <span className="text-sm text-gray-900">
                    ${(nights * (typeof room?.price === 'string' ? parseFloat(room.price) : room?.price || 0)).toFixed(2)}
                  </span>
                </div>
                <div className="border-t pt-2 flex justify-between items-center">
                  <span className="text-base font-semibold text-gray-900">Total Amount</span>
                  <div className="flex items-center">
                    <DollarSign className="w-5 h-5 text-green-600 mr-1" />
                    <span className="text-lg font-bold text-green-600">
                      ${totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !checkInDate || !checkOutDate}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-sm"
              >
                {loading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>

            {!isAuthenticated && (
              <p className="mt-4 text-sm text-center text-gray-600">
                Please <button onClick={() => navigate('/login')} className="text-blue-600 hover:underline font-medium">login</button> to complete your booking
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
