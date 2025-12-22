import React, { useState, useEffect } from 'react';
import { Users, Building2, Calendar, DollarSign, AlertCircle, CheckCircle, Search, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { apiService } from '@/services/api';
import { cn } from '@/utils';

interface DashboardStats {
  totalUsers: number;
  totalOwners: number;
  totalHotels: number;
  totalBookings: number;
  totalRevenue: number;
  pendingApprovals: number;
}

interface PendingApproval {
  id: number;
  name: string;
  email?: string;
  role?: string;
  location?: string;
  ownerName?: string;
  ownerContact?: string;
  createdAt: string;
  type: 'user' | 'hotel';
}

interface RecentBooking {
  id: number;
  userName: string;
  userEmail: string;
  hotelName: string;
  totalAmount: number;
  paymentStatus: string;
  createdAt: string;
}

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalOwners: 0,
    totalHotels: 0,
    totalBookings: 0,
    totalRevenue: 0,
    pendingApprovals: 0
  });
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'approvals'>('overview');

  useEffect(() => {
    fetchDashboardData();
    fetchPendingApprovals();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAdminDashboard();
      const statsData: any = (response as any).stats || response;
      const recent = (response as any).recentBookings || [];
      setStats({
        totalUsers: statsData.totalUsers,
        totalOwners: statsData.totalOwners ?? 0,
        totalHotels: statsData.totalHotels,
        totalBookings: statsData.totalBookings,
        totalRevenue: statsData.totalRevenue,
        pendingApprovals: typeof statsData.pendingApprovals === 'number'
          ? statsData.pendingApprovals
          : (statsData.pendingApprovals?.users ?? 0) + (statsData.pendingApprovals?.hotels ?? 0),
      });
      setRecentBookings(recent);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingApprovals = async () => {
    try {
      const response: any = await apiService.getAdminPendingApprovals();
      const { pendingUsers = [], pendingHotels = [] } = response;

      const combined: PendingApproval[] = [
        ...pendingUsers.map((u: any) => ({ ...u, type: 'user' as const })),
        ...pendingHotels.map((h: any) => ({ ...h, type: 'hotel' as const })),
      ];

      setPendingApprovals(combined);
    } catch (error) {
      console.error('Failed to fetch pending approvals:', error);
    }
  };

  const handleApproveUser = async (userId: number) => {
    try {
      await apiService.updateUserApproval(String(userId), true);
      fetchPendingApprovals();
      fetchDashboardData();
    } catch (error) {
      console.error('Failed to approve user:', error);
    }
  };

  const handleApproveHotel = async (hotelId: number) => {
    try {
      await apiService.updateHotelApproval(String(hotelId), true);
      fetchPendingApprovals();
      fetchDashboardData();
    } catch (error) {
      console.error('Failed to approve hotel:', error);
    }
  };

  const handleReject = async (item: PendingApproval) => {
    try {
      if (item.type === 'user') {
        await apiService.updateUserApproval(String(item.id), false);
      } else {
        await apiService.updateHotelApproval(String(item.id), false);
      }
      fetchPendingApprovals();
      fetchDashboardData();
    } catch (error) {
      console.error('Failed to reject:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: 'Total Owners',
      value: stats.totalOwners,
      icon: Building2,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      title: 'Total Hotels',
      value: stats.totalHotels,
      icon: Building2,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: Calendar,
      color: 'text-indigo-600 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-900/20'
    },
    {
      title: 'Pending Approvals',
      value: stats.pendingApprovals,
      icon: AlertCircle,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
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
               src="https://images.unsplash.com/photo-1542144612-1b3641ec3459?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
               alt="Durbar Square" 
               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-red-900/90 via-red-900/70 to-slate-900/50" />
           </div>
           
           <div className="relative z-10 p-8 md:p-12 flex flex-col justify-center min-h-[200px]">
              <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                    <Building2 className="w-6 h-6 text-white" />
                 </div>
                 <span className="text-white/80 font-medium tracking-wide uppercase text-sm">Platform Administration</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2 shadow-sm">
                Admin <span className="text-red-200">Dashboard</span>
              </h1>
              <p className="text-red-50 text-lg md:text-xl max-w-xl leading-relaxed">
                Oversee the growth of tourism in Nepal. Manage users, hotels, and platform activity from one central hub.
              </p>
           </div>
        </div>

        {/* Tabs */}
        <div className="mb-8 border-b border-slate-200 dark:border-slate-800 animate-slide-up animate-delay-100">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={cn(
                "whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors",
                activeTab === 'overview'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('approvals')}
              className={cn(
                "whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2",
                activeTab === 'approvals'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              Pending Approvals
              {pendingApprovals.length > 0 && (
                <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold leading-none text-white bg-red-500 rounded-full">
                   {pendingApprovals.length}
                </span>
              )}
            </button>
          </nav>
        </div>

        {activeTab === 'overview' && (
          <div className="animate-slide-up animate-delay-200">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {statCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index} variant="glass" className="hover:shadow-lg transition-all border-l-4 border-l-primary-500/50" style={{ animationDelay: `${index * 50}ms` }}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.title}</p>
                          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{stat.value}</p>
                        </div>
                        <div className={cn(stat.bgColor, "p-3 rounded-xl")}>
                          <Icon className={cn("h-6 w-6", stat.color)} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Recent Bookings */}
            <Card variant="glass" className="overflow-hidden">
              <CardHeader>
                 <CardTitle className="flex items-center text-xl font-bold text-slate-900 dark:text-white">
                    <Calendar className="w-5 h-5 mr-2 text-primary-500" />
                    Recent Bookings
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                    <thead className="bg-slate-50 dark:bg-slate-900/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Hotel
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                      {recentBookings.length > 0 ? (
                        recentBookings.map((booking) => (
                          <tr key={booking.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white">{booking.userName}</div>
                                <div className="text-sm text-slate-500 dark:text-slate-400">{booking.userEmail}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                              {booking.hotelName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900 dark:text-white">
                              {formatCurrency(booking.totalAmount)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={cn(
                                "px-2.5 py-0.5 inline-flex text-xs leading-5 font-bold rounded-full uppercase tracking-wide",
                                booking.paymentStatus === 'success' || booking.paymentStatus === 'paid'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800'
                                  : booking.paymentStatus === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800'
                                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800'
                              )}>
                                {booking.paymentStatus}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                              {formatDate(booking.createdAt)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                            No recent bookings found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'approvals' && (
          <div className="animate-slide-up animate-delay-200">
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-warning-500" />
                    Pending Approvals
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingApprovals.length > 0 ? (
                  <div className="space-y-4">
                    {pendingApprovals.map((item) => (
                      <div
                        key={`${item.type}-${item.id}`}
                        className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl hover:shadow-md transition-shadow gap-4"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                             <span className={cn(
                                "px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide rounded-full",
                                item.type === 'user' 
                                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
                                  : "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-800"
                             )}>
                                {item.type === 'user' ? 'Owner Request' : 'Hotel Listing'}
                             </span>
                            <h3 className="font-bold text-slate-900 dark:text-white text-lg">{item.name}</h3>
                          </div>
                          <div className="text-sm text-slate-600 dark:text-slate-400 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
                            {item.type === 'user' ? (
                              <>
                                <p><span className="font-medium text-slate-700 dark:text-slate-300">Email:</span> {item.email}</p>
                                <p><span className="font-medium text-slate-700 dark:text-slate-300">Role:</span> {item.role}</p>
                              </>
                            ) : (
                              <>
                                <p><span className="font-medium text-slate-700 dark:text-slate-300">Location:</span> {item.location}</p>
                                <p><span className="font-medium text-slate-700 dark:text-slate-300">Owner:</span> {item.ownerName} ({item.ownerContact})</p>
                              </>
                            )}
                            <p className="col-span-2 text-xs text-slate-400 mt-1">Requested: {formatDate(item.createdAt)}</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <Button
                            variant="outline"
                            onClick={() => handleReject(item)}
                            className="bg-white dark:bg-transparent border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            Reject
                          </Button>
                          <Button
                            onClick={() => 
                              item.type === 'user' 
                                ? handleApproveUser(item.id) 
                                : handleApproveHotel(item.id)
                            }
                            className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                       <CheckCircle className="h-10 w-10 text-green-500" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">All Caught Up!</h3>
                    <p className="text-slate-500 dark:text-slate-400">There are no pending approvals at the moment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
