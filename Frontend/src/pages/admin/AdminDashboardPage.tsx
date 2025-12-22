import React, { useState, useEffect } from 'react';
import { Users, Building2, Calendar, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { apiService } from '@/services/api';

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
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Total Owners',
      value: stats.totalOwners,
      icon: Building2,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Total Hotels',
      value: stats.totalHotels,
      icon: Building2,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: Calendar,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100'
    },
    {
      title: 'Pending Approvals',
      value: stats.pendingApprovals,
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage users, hotels, and monitor platform activity</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`${
                activeTab === 'overview'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('approvals')}
              className={`${
                activeTab === 'approvals'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
            >
              Pending Approvals
              {pendingApprovals.length > 0 && (
                <Badge variant="destructive">{pendingApprovals.length}</Badge>
              )}
            </button>
          </nav>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {statCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                          <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                        </div>
                        <div className={`${stat.bgColor} p-3 rounded-lg`}>
                          <Icon className={`h-6 w-6 ${stat.color}`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Recent Bookings */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Hotel
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {recentBookings.length > 0 ? (
                        recentBookings.map((booking) => (
                          <tr key={booking.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{booking.userName}</div>
                                <div className="text-sm text-gray-500">{booking.userEmail}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {booking.hotelName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {formatCurrency(booking.totalAmount)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                booking.paymentStatus === 'success'
                                  ? 'bg-green-100 text-green-800'
                                  : booking.paymentStatus === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {booking.paymentStatus}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {formatDate(booking.createdAt)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                            No recent bookings found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === 'approvals' && (
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingApprovals.length > 0 ? (
                <div className="space-y-4">
                  {pendingApprovals.map((item) => (
                    <div
                      key={`${item.type}-${item.id}`}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <Badge variant={item.type === 'user' ? 'default' : 'secondary'}>
                            {item.type === 'user' ? 'Owner' : 'Hotel'}
                          </Badge>
                          <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        </div>
                        <div className="mt-2 text-sm text-gray-600">
                          {item.type === 'user' ? (
                            <>
                              <p>Email: {item.email}</p>
                              <p>Role: {item.role}</p>
                            </>
                          ) : (
                            <>
                              <p>Location: {item.location}</p>
                              <p>Owner: {item.ownerName} ({item.ownerContact})</p>
                            </>
                          )}
                          <p className="mt-1">Requested: {formatDate(item.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => handleReject(item)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          Reject
                        </Button>
                        <Button
                          variant="default"
                          onClick={() => 
                            item.type === 'user' 
                              ? handleApproveUser(item.id) 
                              : handleApproveHotel(item.id)
                          }
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <p className="text-gray-600">No pending approvals</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
