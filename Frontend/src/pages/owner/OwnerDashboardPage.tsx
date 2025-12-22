import React, { useState, useEffect } from 'react';
import { Building2, DollarSign, Calendar, TrendingUp, Users, Percent, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AnalyticsChart } from '@/components/owner/AnalyticsChart';
import { cn } from '@/utils';

interface DashboardStats {
  totalHotels: number;
  totalRooms: number;
  totalBookings: number;
  totalRevenue: number;
  occupancyRate: number;
}

interface RecentBooking {
  id: number;
  hotelName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  paymentStatus: string;
  amount: number;
  user: string;
}

interface RevenueData {
  date: string;
  revenue: number;
}

interface HotelRevenueData {
  hotel: string;
  revenue: number;
}

export const OwnerDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalHotels: 0,
    totalRooms: 0,
    totalBookings: 0,
    totalRevenue: 0,
    occupancyRate: 0
  });
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [revenueChartData, setRevenueChartData] = useState<RevenueData[]>([]);
  const [hotelRevenueData, setHotelRevenueData] = useState<HotelRevenueData[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchDashboardData();
  }, [period]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch stats
      const dashboardRes = await axios.get(`/api/owner/dashboard?period=${period}`);
      setStats(dashboardRes.data.stats);
      setRecentBookings(dashboardRes.data.recentBookings || []);

      // Fetch chart data
      const revenueRes = await axios.get(`/api/owner/revenue?period=${period}`);
      setRevenueChartData(revenueRes.data.chartData || []);
      setHotelRevenueData(revenueRes.data.hotelWiseData || []);
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'NRP'
    }).format(amount).replace('NRP', 'NPR');
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('Owner Dashboard Report', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
    doc.text(`Period: ${period.charAt(0).toUpperCase() + period.slice(1)}`, 20, 36);

    // Summary Stats
    doc.setFontSize(14);
    doc.text('Summary Statistics', 20, 50);
    
    const statsData = [
      ['Total Hotels', stats.totalHotels],
      ['Total Rooms', stats.totalRooms],
      ['Total Bookings', stats.totalBookings],
      ['Total Revenue', formatCurrency(stats.totalRevenue)],
      ['Occupancy Rate', `${stats.occupancyRate}%`]
    ];

    autoTable(doc, {
      startY: 55,
      head: [['Metric', 'Value']],
      body: statsData as any,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }
    });

    // Recent Bookings
    const lastY = (doc as any).lastAutoTable.finalY + 20;
    doc.text('Recent Bookings', 20, lastY);

    const bookingsData = recentBookings.map(b => [
      b.hotelName,
      b.roomType,
      b.user,
      formatDate(b.checkIn),
      formatDate(b.checkOut),
      b.paymentStatus,
      formatCurrency(b.amount)
    ]);

    autoTable(doc, {
      startY: lastY + 5,
      head: [['Hotel', 'Room', 'Guest', 'Check-in', 'Check-out', 'Status', 'Amount']],
      body: bookingsData,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] },
      styles: { fontSize: 8 }
    });

    doc.save('dashboard-report.pdf');
  };

  const statCards = [
    {
      title: 'Total Hotels',
      value: stats.totalHotels,
      icon: Building2,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30'
    },
    {
      title: 'Total Rooms',
      value: stats.totalRooms,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/30'
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100 dark:bg-emerald-900/30'
    },
    {
      title: 'Occupancy Rate',
      value: `${stats.occupancyRate}%`,
      icon: Percent,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30'
    },
    {
      title: 'Growth',
      value: '+12.5%',
      icon: TrendingUp,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100 dark:bg-indigo-900/30'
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
        {/* Header */}
        {/* Hero Section */}
        <div className="relative rounded-3xl overflow-hidden mb-8 shadow-2xl animate-fade-in group">
           <div className="absolute inset-0">
             <img 
               src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
               alt="Business Growth" 
               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/90 via-indigo-900/70 to-slate-900/50" />
           </div>
           
           <div className="relative z-10 p-8 md:p-12 flex flex-col justify-center min-h-[200px]">
              <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                    <TrendingUp className="w-6 h-6 text-white" />
                 </div>
                 <span className="text-white/80 font-medium tracking-wide uppercase text-sm">Business Overview</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2 shadow-sm">
                Owner <span className="text-indigo-200">Dashboard</span>
              </h1>
              <p className="text-indigo-50 text-lg md:text-xl max-w-xl leading-relaxed">
                Track your property's performance and manage your hospitality business with ease.
              </p>
           </div>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 animate-slide-up">
           <div /> {/* Spacer for alignment */}
          <div className="flex items-center gap-4">
            <div className="flex bg-white dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-800 shadow-sm">
              {['day', 'week', 'month', 'year'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={cn(
                    "px-4 py-2 rounded-md text-sm font-medium transition-all capitalize",
                    period === p
                      ? "bg-primary-600 text-white shadow-md shadow-primary-500/20"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
            <Button onClick={generatePDF} variant="outline" className="flex items-center gap-2 rounded-lg">
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} variant="glass" className="hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.title}</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{stat.value}</p>
                    </div>
                    <div className={cn(stat.bgColor, "p-3 rounded-xl shadow-sm")}>
                      <Icon className={cn("h-6 w-6", stat.color)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 animate-slide-up animate-delay-200">
           <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
              <AnalyticsChart
                title="Revenue Trend"
                data={revenueChartData}
                dataKey="revenue"
                xAxisKey="date"
                type="area"
                color="#0ea5e9"
              />
           </div>
           
           <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
              <AnalyticsChart
                title="Revenue by Hotel"
                data={hotelRevenueData}
                dataKey="revenue"
                xAxisKey="hotel"
                type="bar"
                color="#6366f1"
              />
           </div>
        </div>

        {/* Recent Bookings */}
        <Card variant="glass" className="animate-slide-up animate-delay-300">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Hotel
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Room Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Guest
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Check-in
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Check-out
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                  {recentBookings.length > 0 ? (
                    recentBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                          {booking.hotelName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                          {booking.roomType}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                          {booking.user || 'Guest'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                          {formatDate(booking.checkIn)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                          {formatDate(booking.checkOut)}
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
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-white font-medium">
                          {formatCurrency(booking.amount)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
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
    </div>
  );
};
