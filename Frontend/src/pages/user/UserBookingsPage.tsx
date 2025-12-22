import React, { useState, useEffect } from 'react';
import { BookingCard } from '@/components/booking/BookingCard';
import { CancelBookingModal } from '@/components/booking/CancelBookingModal';
import { ModifyBookingModal } from '@/components/booking/ModifyBookingModal';
import { apiService } from '@/services/api';
import { Calendar, Filter, Search, Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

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

export const UserBookingsPage: React.FC = () => {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<BookingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [modifyModalOpen, setModifyModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingData | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    filterAndSearchBookings();
  }, [bookings, filterStatus, searchQuery]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getUserBookings();
      setBookings(data as any);
    } catch (err: any) {
      console.error('Error fetching bookings:', err);
      setError(err.response?.data?.message || err.message || t('bookings.error_loading'));
    } finally {
      setLoading(false);
    }
  };

  const filterAndSearchBookings = () => {
    let filtered = [...bookings];

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter((booking) => {
        const status = booking.paymentStatus.toLowerCase();
        
        if (filterStatus === 'upcoming') {
          const checkIn = new Date(booking.checkIn);
          return checkIn > new Date() && status !== 'cancelled';
        } else if (filterStatus === 'past') {
          const checkOut = new Date(booking.checkOut);
          return checkOut < new Date() && status !== 'cancelled';
        } else {
          return status === filterStatus;
        }
      });
    }

    // Search by hotel name or location
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (booking) =>
          booking.hotel.toLowerCase().includes(query) ||
          booking.location.toLowerCase().includes(query) ||
          booking.roomType.toLowerCase().includes(query)
      );
    }

    setFilteredBookings(filtered);
  };

  const handleCancelBooking = (bookingId: number) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (booking) {
      setSelectedBooking(booking);
      setCancelModalOpen(true);
    }
  };

  const handleModifyBooking = (booking: BookingData) => {
    setSelectedBooking(booking);
    setModifyModalOpen(true);
  };

  const confirmCancelBooking = async () => {
    if (!selectedBooking) return;

    try {
      await apiService.cancelBooking(selectedBooking.id.toString());
      
      // Update local state
      setBookings((prev) =>
        prev.map((b) =>
          b.id === selectedBooking.id
            ? { ...b, paymentStatus: 'cancelled' }
            : b
        )
      );

      setSuccessMessage(t('bookings.cancel_success'));
      setTimeout(() => setSuccessMessage(null), 5000);
      
      setCancelModalOpen(false);
      setSelectedBooking(null);
    } catch (err: any) {
      throw new Error(err.response?.data?.message || err.message || 'Failed to cancel booking');
    }
  };

  const handleModificationSuccess = () => {
    fetchBookings();
    setSuccessMessage(t('bookings.modify_success'));
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const getBookingStats = () => {
    const upcoming = bookings.filter((b) => {
      const checkIn = new Date(b.checkIn);
      return checkIn > new Date() && b.paymentStatus.toLowerCase() !== 'cancelled';
    }).length;

    const past = bookings.filter((b) => {
      const checkOut = new Date(b.checkOut);
      return checkOut < new Date() && b.paymentStatus.toLowerCase() !== 'cancelled';
    }).length;

    const cancelled = bookings.filter(
      (b) => b.paymentStatus.toLowerCase() === 'cancelled'
    ).length;

    return { upcoming, past, cancelled, total: bookings.length };
  };

  const stats = getBookingStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center py-12">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-600">{t('bookings.loading')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-start mb-4">
              <AlertCircle className="w-6 h-6 text-red-500 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('bookings.error')}</h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={fetchBookings}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {t('bookings.try_again')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('bookings.title')}</h1>
          <p className="text-gray-600">{t('bookings.subtitle')}</p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
            <p className="text-green-800 font-medium">{successMessage}</p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <p className="text-sm text-gray-600 mb-1">{t('bookings.stats.total')}</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <p className="text-sm text-gray-600 mb-1">{t('bookings.stats.upcoming')}</p>
            <p className="text-2xl font-bold text-green-600">{stats.upcoming}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-gray-500">
            <p className="text-sm text-gray-600 mb-1">{t('bookings.stats.past')}</p>
            <p className="text-2xl font-bold text-gray-600">{stats.past}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <p className="text-sm text-gray-600 mb-1">{t('bookings.stats.cancelled')}</p>
            <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={t('bookings.search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-500" />
              <div className="flex space-x-2">
                {[
                  { value: 'all', label: t('bookings.filter.all') },
                  { value: 'upcoming', label: t('bookings.filter.upcoming') },
                  { value: 'past', label: t('bookings.filter.past') },
                  { value: 'pending', label: t('bookings.filter.pending') },
                  { value: 'cancelled', label: t('bookings.filter.cancelled') },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => setFilterStatus(filter.value)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      filterStatus === filter.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchQuery || filterStatus !== 'all' 
                ? t('bookings.empty.search_title')
                : t('bookings.empty.title')}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || filterStatus !== 'all'
                ? t('bookings.empty.search_desc')
                : t('bookings.empty.desc')}
            </p>
            {!searchQuery && filterStatus === 'all' && (
              <a
                href="/search"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                {t('bookings.browse_hotels')}
              </a>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onCancel={handleCancelBooking}
                onModify={handleModifyBooking}
              />
            ))}
          </div>
        )}
      </div>

      {/* Cancel Booking Modal */}
      <CancelBookingModal
        isOpen={cancelModalOpen}
        onClose={() => {
          setCancelModalOpen(false);
          setSelectedBooking(null);
        }}
        onConfirm={confirmCancelBooking}
        bookingDetails={
          selectedBooking
            ? {
                hotel: selectedBooking.hotel,
                checkIn: selectedBooking.checkIn,
                checkOut: selectedBooking.checkOut,
                totalAmount: selectedBooking.totalAmount,
              }
            : null
        }
      />

      {/* Modify Booking Modal */}
      <ModifyBookingModal 
        isOpen={modifyModalOpen}
        onClose={() => {
            setModifyModalOpen(false);
            setSelectedBooking(null);
        }}
        booking={selectedBooking}
        onModificationSuccess={handleModificationSuccess}
      />
    </div>
  );
};
