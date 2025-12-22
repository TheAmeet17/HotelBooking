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
  Loader,
  Building2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils';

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
          acc.totalSpent += Number(booking.totalAmount); // Assuming strictly paid not tracked in detail here
          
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
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400 animate-pulse">Loading dashboard...</p>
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
               src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
               alt="Himalayas" 
               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-transparent" />
           </div>
           
           <div className="relative z-10 p-8 md:p-12 flex flex-col justify-center min-h-[250px]">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 w-fit mb-4">
                 <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                 <span className="text-xs font-medium text-white/90">System Operational</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2 shadow-sm">
                {getTimeOfDay()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-200">{user?.name?.split(' ')[0]}</span>
              </h1>
              <p className="text-slate-200 text-lg md:text-xl max-w-xl leading-relaxed">
                {t('dashboard.welcome', 'Welcome back to your dashboard. Ready to explore the majestic beauty of Nepal?')}
              </p>
           </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Bookings */}
            <Card variant="glass" className="hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '0ms' }}>
              <CardContent className="p-6 flex items-center">
                <div className="p-3 rounded-2xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 mr-4 shadow-sm">
                    <Calendar className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('bookings.stats.total') || 'Total Bookings'}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Stays */}
            <Card variant="glass" className="hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '100ms' }}>
              <CardContent className="p-6 flex items-center">
                <div className="p-3 rounded-2xl bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 mr-4 shadow-sm">
                    <Clock className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('bookings.stats.upcoming') || 'Upcoming Stays'}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.upcoming}</p>
                </div>
              </CardContent>
            </Card>

             {/* Total Spent */}
             <Card variant="glass" className="hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '200ms' }}>
              <CardContent className="p-6 flex items-center">
                <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 mr-4 shadow-sm">
                    <CreditCard className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Spent</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatPrice(stats.totalSpent)}</p>
                </div>
              </CardContent>
            </Card>

            {/* Cancelled */}
            <Card variant="glass" className="hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '300ms' }}>
              <CardContent className="p-6 flex items-center">
                <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 mr-4 shadow-sm">
                    <XCircle className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('bookings.stats.cancelled') || 'Cancelled'}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.cancelled}</p>
                </div>
              </CardContent>
            </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Activity Column */}
            <div className="lg:col-span-2 animate-slide-up animate-delay-200">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                        <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white flex items-center">
                          <TrendingUp className="w-5 h-5 mr-2 text-primary-500" />
                          {t('dashboard.recent_bookings') || 'Recent Bookings'}
                        </h2>
                        <Link to="/user/bookings">
                          <Button variant="ghost" size="sm" className="text-primary-600 hover:text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20">
                            View All <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                        </Link>
                    </div>
                    
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentBookings.length > 0 ? (
                            recentBookings.map((booking) => (
                                <div key={booking.id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer" onClick={() => navigate(`/user/bookings`)}>
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex items-start gap-4">
                                            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl">
                                                <Building2 className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900 dark:text-white text-lg">{booking.hotel}</h3>
                                                <div className="flex items-center text-sm text-slate-500 dark:text-slate-400 mt-1">
                                                    <MapPin className="w-3.5 h-3.5 mr-1 text-primary-500" />
                                                    {booking.location}
                                                </div>
                                                <p className="text-xs text-slate-400 mt-2">
                                                    Booked on {new Date(booking.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="text-right flex flex-col items-end">
                                            <span className={cn(
                                              "px-3 py-1 text-xs rounded-full font-bold uppercase tracking-wider mb-2",
                                              booking.paymentStatus === 'paid' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                              booking.paymentStatus === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                              'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                            )}>
                                                {booking.paymentStatus}
                                            </span>
                                            <p className="font-bold text-xl text-slate-900 dark:text-white">{formatPrice(booking.totalAmount)}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-12 text-center">
                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                  <Calendar className="w-8 h-8 text-slate-400" />
                                </div>
                                <h3 className="text-slate-900 dark:text-white font-medium mb-1">No bookings yet</h3>
                                <p className="text-slate-500 dark:text-slate-400 mb-6">You haven't made any bookings yet.</p>
                                <Button onClick={() => navigate('/search')} className="rounded-full shadow-lg shadow-primary-500/20">
                                    Find a Hotel
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions / Recommendations Column */}
            <div className="space-y-6 animate-slide-up animate-delay-300">
                {/* Search Promo */}
                <div className="relative overflow-hidden rounded-2xl shadow-lg group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-800 z-10" />
                    <img 
                      src="https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                      alt="Luxury Hotel" 
                      className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="relative z-20 p-8 text-center text-white">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4">
                          <Search className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="text-2xl font-display font-bold mb-2">Ready for your next trip?</h3>
                        <p className="text-primary-100 mb-8 max-w-xs mx-auto">Discover amazing hotels at the best prices for your next getaway.</p>
                        <Button 
                          onClick={() => navigate('/search')}
                          className="w-full bg-white text-primary-600 hover:bg-primary-50 border-none shadow-xl"
                        >
                            Search Hotels
                        </Button>
                    </div>
                </div>
                
                {/* Profile Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center mb-4">
                       <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-800/50 rounded-full flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-lg mr-4">
                          {user?.name ? user.name.charAt(0).toUpperCase() : <User />}
                       </div>
                       <div>
                          <h3 className="font-bold text-slate-900 dark:text-white">{user?.name}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                       </div>
                    </div>
                    <Button variant="outline" className="w-full justify-between group" onClick={() => navigate('/user/profile')}>
                       Manage Profile 
                       <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
