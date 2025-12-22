import React, { useState, useEffect } from 'react';
import { apiService } from '@/services/api';
import { useTranslation } from 'react-i18next';
import { useCurrency } from '@/contexts/CurrencyContext';
import { 
  DollarSign, 
  TrendingUp, 
  CreditCard,
  AlertTriangle
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils';

interface RevenueData {
  totalRevenue: number;
  totalBookings: number;
  chartData: Array<{ date: string; revenue: number }>;
  hotelWiseData: Array<{ hotel: string; revenue: number }>;
}

export const OwnerRevenuePage: React.FC = () => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchRevenue();
  }, [period]);

  const fetchRevenue = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.getOwnerRevenue();
      setData(response);
    } catch (err: any) {
      console.error('Error fetching revenue:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load revenue data');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400 animate-pulse">Loading revenue data...</p>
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
               src="https://images.unsplash.com/photo-1563841930606-67e26ce48b43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
               alt="Business Success" 
               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/90 via-emerald-900/70 to-slate-900/50" />
           </div>
           
           <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-6 min-h-[200px]">
              <div>
                 <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                       <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-white/80 font-medium tracking-wide uppercase text-sm">Financial Performance</span>
                 </div>
                 <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2 shadow-sm">
                   Revenue & <span className="text-emerald-200">Analytics</span>
                 </h1>
                 <p className="text-emerald-50 text-lg max-w-xl">
                    Gain insights into your business growth and financial success.
                 </p>
              </div>
              
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-2 border border-white/20">
                 <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="bg-transparent border-none focus:ring-0 text-sm font-medium text-white appearance-none cursor-pointer pl-4 pr-10 py-2 focus:outline-none"
                  style={{ backgroundImage: 'none' }} 
                 >
                   <option value="week" className="text-slate-900">Last 7 Days</option>
                   <option value="month" className="text-slate-900">Last 30 Days</option>
                   <option value="year" className="text-slate-900">Last Year</option>
                </select>
                {/* Custom chevron if desired, or rely on browser default but styled */}
              </div>
           </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-xl flex items-center text-red-700 dark:text-red-400 animate-shake">
            <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0" />
            {error}
          </div>
        )}

        {data && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
              <Card variant="glass" className="hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '0ms' }}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="bg-green-100 dark:bg-green-900/30 rounded-xl p-3">
                        <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate">Total Revenue</dt>
                        <dd className="text-2xl font-bold text-slate-900 dark:text-white">{formatPrice(data.totalRevenue)}</dd>
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card variant="glass" className="hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '100ms' }}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="bg-blue-100 dark:bg-blue-900/30 rounded-xl p-3">
                        <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate">Total Bookings</dt>
                        <dd className="text-2xl font-bold text-slate-900 dark:text-white">{data.totalBookings}</dd>
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>

               <Card variant="glass" className="hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: '200ms' }}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="bg-purple-100 dark:bg-purple-900/30 rounded-xl p-3">
                        <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate">Avg. Revenue / Booking</dt>
                        <dd className="text-2xl font-bold text-slate-900 dark:text-white">
                            {data.totalBookings > 0 ? formatPrice(data.totalRevenue / data.totalBookings) : formatPrice(0)}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 animate-slide-up animate-delay-200">
                {/* Revenue Trend Chart */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Revenue Trend</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.chartData}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="dark:stroke-slate-700" />
                                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => value.toLocaleString()} />
                                <Tooltip 
                                    contentStyle={{ 
                                      borderRadius: '12px', 
                                      border: 'none', 
                                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    }}
                                    formatter={(value: number) => [formatPrice(value || 0), 'Revenue']}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Hotel Performance Chart */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Revenue by Hotel</h3>
                     <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.hotelWiseData} layout="vertical" margin={{ left: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" className="dark:stroke-slate-700" />
                                <XAxis type="number" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis dataKey="hotel" type="category" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} width={100} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                                    contentStyle={{ 
                                      borderRadius: '12px', 
                                      border: 'none', 
                                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    }}
                                    formatter={(value: number) => [formatPrice(value || 0), 'Revenue']}
                                />
                                <Bar dataKey="revenue" fill="#10B981" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
