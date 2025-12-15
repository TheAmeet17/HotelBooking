import { useQuery as useReactQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/NotificationContext';
import { 
  Hotel, 
  Room, 
  Booking, 
  Review, 
  SearchResult, 
  SearchFilters,
  User,
  Notification,
  DashboardStats,
  OwnerDashboardStats,
  AdminDashboardStats
} from '@/types';

// Query keys
export const queryKeys = {
  // Auth
  userProfile: ['user', 'profile'] as const,
  
  // Hotels
  featuredHotels: ['hotels', 'featured'] as const,
  hotel: (id: string) => ['hotels', id] as const,
  hotelRooms: (hotelId: string) => ['hotels', hotelId, 'rooms'] as const,
  hotelReviews: (hotelId: string) => ['hotels', hotelId, 'reviews'] as const,
  searchHotels: (filters: SearchFilters) => ['hotels', 'search', filters] as const,
  searchAutocomplete: (query: string) => ['search', 'autocomplete', query] as const,
  
  // Owner hotels
  ownerHotels: ['owner', 'hotels'] as const,
  ownerDashboard: ['owner', 'dashboard'] as const,
  ownerBookings: ['owner', 'bookings'] as const,
  ownerRevenue: ['owner', 'revenue'] as const,
  ownerPayouts: ['owner', 'payouts'] as const,
  
  // Admin
  adminDashboard: ['admin', 'dashboard'] as const,
  adminUsers: ['admin', 'users'] as const,
  adminHotels: ['admin', 'hotels'] as const,
  
  // User data
  userBookings: ['user', 'bookings'] as const,
  userReviews: ['user', 'reviews'] as const,
  
  // Notifications
  notifications: ['notifications'] as const,
};

// Custom useQuery hook with error handling
export const useQuery = <TData, TError = Error>(
  options: UseQueryOptions<TData, TError>
) => {
  const { showError } = useToast();
  
  return useReactQuery({
    ...options,
    onError: (error: TError) => {
      console.error('Query error:', error);
      showError('Failed to load data. Please try again.');
      options.onError?.(error);
    },
  });
};

// Custom useMutation hook with error handling
export const useMutationWithToast = <TData = unknown, TError = Error, TVariables = void>(
  options: UseMutationOptions<TData, TError, TVariables>
) => {
  const { showSuccess, showError } = useToast();
  
  return useMutation({
    ...options,
    onSuccess: (data, variables, context) => {
      showSuccess('Operation completed successfully');
      options.onSuccess?.(data, variables, context);
    },
    onError: (error: TError, variables, context) => {
      console.error('Mutation error:', error);
      showError('Operation failed. Please try again.');
      options.onError?.(error, variables, context);
    },
  });
};

// Auth hooks
export const useUserProfile = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.userProfile,
    queryFn: () => apiService.getUserProfile(),
    enabled: isAuthenticated,
  });
};

// Hotel hooks
export const useFeaturedHotels = () => {
  return useQuery({
    queryKey: queryKeys.featuredHotels,
    queryFn: () => apiService.getFeaturedHotels(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useHotel = (id: string) => {
  return useQuery({
    queryKey: queryKeys.hotel(id),
    queryFn: () => apiService.getHotelById(id),
    enabled: !!id,
  });
};

export const useHotelRooms = (hotelId: string) => {
  return useQuery({
    queryKey: queryKeys.hotelRooms(hotelId),
    queryFn: () => apiService.getHotelRooms(hotelId),
    enabled: !!hotelId,
  });
};

export const useHotelReviews = (hotelId: string) => {
  return useQuery({
    queryKey: queryKeys.hotelReviews(hotelId),
    queryFn: () => apiService.getHotelReviews(hotelId),
    enabled: !!hotelId,
  });
};

export const useSearchHotels = (filters: SearchFilters) => {
  return useQuery({
    queryKey: queryKeys.searchHotels(filters),
    queryFn: () => apiService.searchHotels(filters),
    enabled: Object.keys(filters).length > 0,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useSearchAutocomplete = (query: string) => {
  return useQuery({
    queryKey: queryKeys.searchAutocomplete(query),
    queryFn: () => apiService.getSearchAutocomplete(query),
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useAmenities = () => {
  return useQuery({
    queryKey: ['amenities'] as const,
    queryFn: () => apiService.getAmenities(),
    staleTime: 10 * 60 * 1000, // 10 minutes - amenities don't change often
  });
};

// Owner hooks
export const useOwnerHotels = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.ownerHotels,
    queryFn: () => apiService.getOwnerHotels(),
    enabled: isAuthenticated,
  });
};

export const useOwnerDashboard = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.ownerDashboard,
    queryFn: () => apiService.getOwnerDashboard(),
    enabled: isAuthenticated,
  });
};

export const useOwnerBookings = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.ownerBookings,
    queryFn: () => apiService.getOwnerBookings(),
    enabled: isAuthenticated,
  });
};

export const useOwnerRevenue = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.ownerRevenue,
    queryFn: () => apiService.getOwnerRevenue(),
    enabled: isAuthenticated,
  });
};

export const useOwnerPayouts = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.ownerPayouts,
    queryFn: () => apiService.getOwnerPayouts(),
    enabled: isAuthenticated,
  });
};

// Admin hooks
export const useAdminDashboard = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.adminDashboard,
    queryFn: () => apiService.getAdminDashboard(),
    enabled: isAuthenticated,
  });
};

export const useAdminUsers = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.adminUsers,
    queryFn: () => apiService.getAdminUsers(),
    enabled: isAuthenticated,
  });
};

export const useAdminHotels = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.adminHotels,
    queryFn: () => apiService.getAdminHotels(),
    enabled: isAuthenticated,
  });
};

// User data hooks
export const useUserBookings = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.userBookings,
    queryFn: () => apiService.getUserBookings(),
    enabled: isAuthenticated,
  });
};

export const useUserReviews = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.userReviews,
    queryFn: () => apiService.getUserReviews(),
    enabled: isAuthenticated,
  });
};

// Notification hooks
export const useNotifications = () => {
  const { isAuthenticated } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => apiService.getNotifications(),
    enabled: isAuthenticated,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};

// Mutation hooks
export const useCreateHotel = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: (data: any) => apiService.createHotel(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ownerHotels });
      queryClient.invalidateQueries({ queryKey: queryKeys.featuredHotels });
    },
  });
};

export const useUpdateHotel = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiService.updateHotel(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hotel(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.ownerHotels });
      queryClient.invalidateQueries({ queryKey: queryKeys.featuredHotels });
    },
  });
};

export const useDeleteHotel = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: (id: string) => apiService.deleteHotel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ownerHotels });
      queryClient.invalidateQueries({ queryKey: queryKeys.featuredHotels });
    },
  });
};

export const useCreateRoom = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: ({ hotelId, data }: { hotelId: string; data: any }) => 
      apiService.createRoom(hotelId, data),
    onSuccess: (_, { hotelId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hotelRooms(hotelId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.hotel(hotelId) });
    },
  });
};

export const useUpdateRoom = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: ({ hotelId, roomId, data }: { hotelId: string; roomId: string; data: any }) => 
      apiService.updateRoom(hotelId, roomId, data),
    onSuccess: (_, { hotelId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hotelRooms(hotelId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.hotel(hotelId) });
    },
  });
};

export const useDeleteRoom = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: ({ hotelId, roomId }: { hotelId: string; roomId: string }) => 
      apiService.deleteRoom(hotelId, roomId),
    onSuccess: (_, { hotelId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hotelRooms(hotelId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.hotel(hotelId) });
    },
  });
};

export const useCreateBooking = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: (data: any) => apiService.createBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userBookings });
      queryClient.invalidateQueries({ queryKey: queryKeys.ownerBookings });
    },
  });
};

export const useCancelBooking = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: (id: string) => apiService.cancelBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userBookings });
      queryClient.invalidateQueries({ queryKey: queryKeys.ownerBookings });
    },
  });
};

export const useCreateReview = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: (data: any) => apiService.createReview(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hotelReviews(variables.hotelId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.userReviews });
    },
  });
};

export const useUpdateReview = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiService.updateReview(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userReviews });
    },
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: (id: string) => apiService.deleteReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userReviews });
    },
  });
};

export const useUpdateUserProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutationWithToast({
    mutationFn: (data: any) => apiService.updateUserProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile });
    },
  });
};
