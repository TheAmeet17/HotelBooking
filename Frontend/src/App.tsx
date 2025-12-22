import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AuthProvider } from '@/contexts/AuthContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AdminRoute } from '@/components/layout/AdminRoute';
import { OwnerRoute } from '@/components/layout/OwnerRoute';

// Pages
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { HotelSearchPage } from '@/pages/hotel/HotelSearchPage';
import { HotelDetailPage } from '@/pages/hotel/HotelDetailPage';
import { UserDashboardPage } from '@/pages/user/UserDashboardPage';
import { UserBookingsPage } from '@/pages/user/UserBookingsPage';
import { UserProfilePage } from '@/pages/user/UserProfilePage';
import { OwnerDashboardPage } from '@/pages/owner/OwnerDashboardPage';
import { OwnerHotelsPage } from '@/pages/owner/OwnerHotelsPage';
import { OwnerBookingsPage } from '@/pages/owner/OwnerBookingsPage';
import { OwnerRevenuePage } from '@/pages/owner/OwnerRevenuePage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminHotelsPage } from '@/pages/admin/AdminHotelsPage';
import { PaymentVerifyPage } from '@/pages/payment/PaymentVerifyPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { NotificationsPage } from '@/pages/NotificationsPage';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: (failureCount, error: any) => {
        if (error?.response?.status === 401) {
          return false; // Don't retry on auth errors
        }
        return failureCount < 3;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <CurrencyProvider>
            <NotificationProvider>
              <div className="min-h-screen bg-gray-50">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="search" element={<HotelSearchPage />} />
                    <Route path="hotels/:id" element={<HotelDetailPage />} />
                    <Route path="login" element={<LoginPage />} />
                    <Route path="register" element={<RegisterPage />} />
                  </Route>
  
                  {/* Payment Verification Route (Public) */}
                  <Route path="/payment/verify" element={<PaymentVerifyPage />} />
  
                  {/* Protected User Routes */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="/user" element={<Layout />}>
                      <Route path="dashboard" element={<UserDashboardPage />} />
                      <Route path="bookings" element={<UserBookingsPage />} />
                      <Route path="profile" element={<UserProfilePage />} />
                    </Route>
                    {/* Notifications - accessible to all authenticated users */}
                    <Route path="/notifications" element={<Layout />}>
                      <Route index element={<NotificationsPage />} />
                    </Route>
                  </Route>
  
                  {/* Protected Owner Routes */}
                  <Route element={<OwnerRoute />}>
                    <Route path="/owner" element={<Layout />}>
                      <Route path="dashboard" element={<OwnerDashboardPage />} />
                      <Route path="hotels" element={<OwnerHotelsPage />} />
                      <Route path="bookings" element={<OwnerBookingsPage />} />
                      <Route path="revenue" element={<OwnerRevenuePage />} />
                    </Route>
                  </Route>
  
                  {/* Protected Admin Routes */}
                  <Route element={<AdminRoute />}>
                    <Route path="/admin" element={<Layout />}>
                      <Route path="dashboard" element={<AdminDashboardPage />} />
                      <Route path="users" element={<AdminUsersPage />} />
                      <Route path="hotels" element={<AdminHotelsPage />} />
                    </Route>
                  </Route>
  
                  {/* Redirects */}
                  <Route path="/dashboard" element={<Navigate to="/user/dashboard" replace />} />
                  <Route path="/profile" element={<Navigate to="/user/profile" replace />} />
                  <Route path="/bookings" element={<Navigate to="/user/bookings" replace />} />
  
                  {/* 404 Route */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </div>
            </NotificationProvider>
          </CurrencyProvider>
        </AuthProvider>
      </Router>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
