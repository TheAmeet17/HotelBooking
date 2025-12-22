import React, { useState, useEffect } from 'react';
import { BookingCard } from '@/components/booking/BookingCard';
import { CancelBookingModal } from '@/components/booking/CancelBookingModal';
import { ModifyBookingModal } from '@/components/booking/ModifyBookingModal';
import { apiService } from '@/services/api';
import { Calendar, Filter, Search, Loader, AlertCircle, CheckCircle, Clock, XCircle, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils';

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
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400 animate-pulse">{t('bookings.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30 p-8">
            <div className="flex items-center mb-4 text-red-600 dark:text-red-400">
              <AlertCircle className="w-8 h-8 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold">{t('bookings.error')}</h3>
                <p className="text-slate-600 dark:text-slate-300 mt-1">{error}</p>
              </div>
            </div>
            <Button
              onClick={fetchBookings}
              variant="default"
              className="mt-4"
            >
              {t('bookings.try_again')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="relative rounded-3xl overflow-hidden mb-8 shadow-2xl animate-fade-in group">
           <div className="absolute inset-0">
             <img 
               src="https://images.unsplash.com/photo-1523539693393-268e0d5d7197?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
               alt="Nepali Architecture" 
               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-slate-900/40" />
           </div>
           
           <div className="relative z-10 p-8 md:p-12 flex flex-col justify-center min-h-[200px]">
              <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2 shadow-sm">
                {t('bookings.title')}
              </h1>
              <p className="text-slate-200 text-lg max-w-xl">
                {t('bookings.subtitle', 'Manage your journey through the Himalayas.')}
              </p>
           </div>
        </div>

        {/* Success Message Toast */}
        {successMessage && (
          <div className="fixed top-24 right-4 z-50 animate-slide-in-right">
             <div className="bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center backdrop-blur-md bg-opacity-90">
              <CheckCircle className="w-6 h-6 mr-3 flex-shrink-0" />
              <p className="font-medium text-lg">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card variant="glass" className="border-l-4 border-l-primary-500 hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '0ms' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('bookings.stats.total')}</p>
                <div className="p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg text-primary-600 dark:text-primary-400">
                   <FileText className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card variant="glass" className="border-l-4 border-l-green-500 hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '100ms' }}>
             <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('bookings.stats.upcoming')}</p>
                <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-600 dark:text-green-400">
                   <Clock className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.upcoming}</p>
            </CardContent>
          </Card>

          <Card variant="glass" className="border-l-4 border-l-slate-500 hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '200ms' }}>
             <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('bookings.stats.past')}</p>
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400">
                   <CheckCircle className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.past}</p>
            </CardContent>
          </Card>

          <Card variant="glass" className="border-l-4 border-l-red-500 hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '300ms' }}>
             <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t('bookings.stats.cancelled')}</p>
                <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-600 dark:text-red-400">
                   <XCircle className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.cancelled}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search Panel */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 mb-8 animate-slide-up animate-delay-200 sticky top-24 z-30 backdrop-blur-md bg-opacity-95 dark:bg-opacity-95">
          <div className="flex flex-col lg:flex-row md:items-center justify-between gap-6">
            {/* Search */}
            <div className="flex-1 max-w-md relative">
               <Input
                 leftIcon={<Search className="h-4 w-4" />}
                 placeholder={t('bookings.search_placeholder')}
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
               />
            </div>

            {/* Filter Buttons */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
              <Filter className="w-5 h-5 text-slate-400 flex-shrink-0" />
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
                    className={cn(
                      "px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                      filterStatus === filter.value
                        ? "bg-primary-600 text-white shadow-md shadow-primary-500/30"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    )}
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
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-16 text-center animate-fade-in">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
               <Search className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              {searchQuery || filterStatus !== 'all' 
                ? t('bookings.empty.search_title')
                : t('bookings.empty.title')}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md mx-auto">
              {searchQuery || filterStatus !== 'all'
                ? t('bookings.empty.search_desc')
                : t('bookings.empty.desc')}
            </p>
            {!searchQuery && filterStatus === 'all' && (
              <Button
                onClick={() => window.location.href = '/search'}
                className="rounded-full px-8 shadow-lg shadow-primary-500/20"
              >
                {t('bookings.browse_hotels')}
              </Button>
            )}
            {(searchQuery || filterStatus !== 'all') && (
               <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setFilterStatus('all');
                }}
                className="rounded-full px-8"
              >
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBookings.map((booking, index) => (
              <div key={booking.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                <BookingCard
                  booking={booking}
                  onCancel={handleCancelBooking}
                  onModify={handleModifyBooking}
                />
              </div>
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
