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
    <div className="fixed inset-0 z-[60] overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-slate-900/60 backdrop-blur-sm"
          onClick={onClose}
        ></div>

        {/* Modal panel */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div className="inline-block align-bottom bg-white dark:bg-slate-900 rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full border border-white/20 dark:border-slate-800">
          
          {/* Header */}
          <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10">
             <div>
               <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Book Your Stay</h3>
               <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Complete your reservation securely</p>
             </div>
             <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
             </button>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">
            {/* Hotel Info Card */}
            <div className="flex items-start p-4 bg-primary-50 dark:bg-primary-900/20 rounded-2xl border border-primary-100 dark:border-primary-900/30">
               <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm mr-4">
                  <DollarSign className="w-6 h-6 text-primary-600 dark:text-primary-400" />
               </div>
               <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-lg">{hotelName}</h4>
                  <p className="text-slate-600 dark:text-slate-300 font-medium">
                    {room?.room_type}
                  </p>
                  <p className="text-sm text-primary-600 dark:text-primary-400 mt-1 font-semibold">
                    ${typeof room?.price === 'string' ? parseFloat(room.price).toFixed(2) : room?.price?.toFixed(2)} <span className="text-slate-400 font-normal">/ night</span>
                  </p>
               </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-2xl flex items-start animate-shake">
                <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-300 font-medium">{error}</p>
              </div>
            )}

            {/* Date Selection */}
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                  Check-in
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                  </div>
                  <input
                    type="date"
                    required
                    min={today}
                    value={checkInDate}
                    onChange={handleCheckInChange}
                    className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-700 rounded-xl leading-5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                  Check-out
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                  </div>
                  <input
                    type="date"
                    required
                    min={checkInDate || today}
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-700 rounded-xl leading-5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Guests */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                Number of Guests
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={guests}
                  onChange={(e) => {
                    const count = parseInt(e.target.value) || 1;
                    setGuests(count);
                    setGuestNames(prev => {
                      const newNames = [...prev];
                      if (count > prev.length) {
                        return [...newNames, ...Array(count - prev.length).fill('')];
                      } else {
                        return newNames.slice(0, count);
                      }
                    });
                  }}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-slate-700 rounded-xl leading-5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                />
              </div>
            </div>

            {/* Guest Names Inputs */}
            {guests > 0 && (
              <div className="space-y-3 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Guest Details</label>
                <div className="space-y-3 max-h-40 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
                  {Array.from({ length: guests }).map((_, index) => (
                    <div key={index} className="relative">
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
                         className="block w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Special Requests */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                Special Requests
              </label>
              <textarea
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Any dietary restrictions, accessibility needs, or special occasions?"
                className="block w-full p-4 border border-slate-200 dark:border-slate-700 rounded-xl leading-relaxed bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none text-sm"
              />
            </div>

            {/* Price Summary Receipt */}
            {nights > 0 && (
              <div className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 space-y-3">
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 text-sm">
                  <span>${typeof room?.price === 'string' ? parseFloat(room.price).toFixed(2) : room?.price?.toFixed(2)} × {nights} nights</span>
                  <span className="font-medium text-slate-900 dark:text-slate-200">
                    ${(nights * (typeof room?.price === 'string' ? parseFloat(room.price) : room?.price || 0)).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 text-sm">
                  <span>Service Fee</span>
                  <span className="font-medium text-slate-900 dark:text-slate-200">$0.00</span>
                </div>
                
                <div className="border-t border-slate-200 dark:border-slate-700 pt-3 flex justify-between items-end mt-2">
                  <span className="text-base font-bold text-slate-900 dark:text-white">Total</span>
                  <div className="text-right">
                     <span className="text-2xl font-display font-bold text-primary-600 dark:text-primary-400">
                       ${totalAmount.toFixed(2)}
                     </span>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3.5 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !checkInDate || !checkOutDate}
                className="flex-[2] px-6 py-3.5 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white rounded-xl shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all transform hover:scale-[1.02] active:scale-[0.98] font-bold text-lg"
              >
                {loading ? (
                    <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                    </span>
                ) : 'Confirm Booking'}
              </button>
            </div>

            {!isAuthenticated && (
              <p className="text-sm text-center text-slate-500 dark:text-slate-400">
                You'll need to <span onClick={() => navigate('/login')} className="text-primary-600 dark:text-primary-400 hover:underline cursor-pointer font-semibold">sign in</span> to complete this booking.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );

};
