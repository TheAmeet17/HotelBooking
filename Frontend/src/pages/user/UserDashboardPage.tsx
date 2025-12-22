import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useTranslation } from 'react-i18next';
import { 
  User, 
  Calendar, 
  CreditCard, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Search,
  ArrowRight,
  TrendingUp,
  MapPin,
  Loader
} from 'lucide-react';

export const UserDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    upcoming: 0,
    past: 0,
    cancelled: 0,
    totalSpent: 0
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const bookings = await apiService.getUserBookings();
      
      const now = new Date();
      
      const statsData = bookings.reduce((acc: any, booking: any) => {
        const checkIn = new Date(booking.checkIn);
        const checkOut = new Date(booking.checkOut);
        const isCancelled = booking.paymentStatus === 'cancelled';
        
        acc.total++;
        
        if (isCancelled) {
          acc.cancelled++;
        } else {
          acc.totalSpent += Number(booking.totalAmount); // Assuming strictly paid not tracked in detail here, simplifying for dashboard overview
          
          if (checkIn > now) {
            acc.upcoming++;
          } else if (checkOut < now) {
            acc.past++;
          }
        }
        return acc;
      }, { total: 0, upcoming: 0, past: 0, cancelled: 0, totalSpent: 0 });

      setStats(statsData);

      // Sort by creation date desc and take top 5
      const sorted = [...bookings].sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ).slice(0, 3);
      
      setRecentBookings(sorted);

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex justify-center">
        <Loader className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {getTimeOfDay()}, <span className="text-blue-600">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-gray-600 mt-2">{t('dashboard.welcome', 'Welcome back to your dashboard')}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Bookings */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                <div className="p-3 rounded-full bg-blue-50 text-blue-600 mr-4">
                    <Calendar className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-500">{t('bookings.stats.total') || 'Total Bookings'}</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
            </div>

            {/* Upcoming Stays */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                <div className="p-3 rounded-full bg-green-50 text-green-600 mr-4">
                    <Clock className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-500">{t('bookings.stats.upcoming') || 'Upcoming Stays'}</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.upcoming}</p>
                </div>
            </div>

             {/* Total Spent */}
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                <div className="p-3 rounded-full bg-purple-50 text-purple-600 mr-4">
                    <CreditCard className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-500">Total Spent</p>
                    <p className="text-2xl font-bold text-gray-900">{formatPrice(stats.totalSpent)}</p>
                </div>
            </div>

            {/* Cancelled */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                <div className="p-3 rounded-full bg-red-50 text-red-600 mr-4">
                    <XCircle className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-500">{t('bookings.stats.cancelled') || 'Cancelled'}</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.cancelled}</p>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Activity Column */}
            <div className="lg:col-span-2">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-gray-900">
                          {t('dashboard.recent_bookings') || 'Recent Bookings'}
                        </h2>
                        <Link to="/user/bookings" className="text-primary-600 text-sm hover:underline flex items-center">
                            View All <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                    </div>
                    
                    <div className="divide-y divide-gray-100">
                        {recentBookings.length > 0 ? (
                            recentBookings.map((booking) => (
                                <div key={booking.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex items-start gap-4">
                                            <div className="p-2 bg-blue-100 rounded-lg">
                                                <TrendingUp className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{booking.hotel}</h3>
                                                <div className="flex items-center text-sm text-gray-500 mt-1">
                                                    <MapPin className="w-3 h-3 mr-1" />
                                                    {booking.location}
                                                </div>
                                                <p className="text-xs text-gray-400 mt-2">
                                                    Booked on {new Date(booking.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="text-right flex flex-col items-end">
                                            <span className={`px-3 py-1 text-xs rounded-full capitalize font-medium mb-2 ${
                                                booking.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' :
                                                booking.paymentStatus === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {booking.paymentStatus}
                                            </span>
                                            <p className="font-bold text-gray-900">{formatPrice(booking.totalAmount)}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-12 text-center">
                                <p className="text-gray-500 mb-4">You haven't made any bookings yet.</p>
                                <Link to="/search" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                                    Find a Hotel
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions / Recommendations Column */}
            <div className="space-y-6">


                {/* Search Promo */}
                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-md p-6 text-white text-center">
                    <h3 className="text-xl font-bold mb-2">Ready for your next trip?</h3>
                    <p className="text-blue-100 mb-6 text-sm">Discover amazing hotels at the best prices.</p>
                    <Link to="/search" className="inline-block w-full bg-white text-blue-600 py-2 px-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        Search Hotels
                    </Link>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
