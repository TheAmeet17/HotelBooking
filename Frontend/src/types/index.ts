// User and Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'customer' | 'owner' | 'admin';
  isActive: boolean;
  isEmailVerified: boolean;
  profilePicture?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: 'customer' | 'owner';
}

// Hotel Types
export interface Hotel {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  starRating: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
  isApproved: boolean;
  ownerId: string;
  owner: User;
  rooms: Room[];
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
  createdAt: string;
  updatedAt: string;
}

export interface HotelCreateRequest {
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  starRating: number;
  amenities: string[];
}

export interface HotelUpdateRequest extends Partial<HotelCreateRequest> {
  isActive?: boolean;
}

// Room Types
export interface Room {
  id: string;
  hotelId: string;
  type: string;
  description: string;
  pricePerNight: number;
  maxOccupancy: number;
  bedType: string;
  roomSize: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoomCreateRequest {
  type: string;
  description: string;
  pricePerNight: number;
  maxOccupancy: number;
  bedType: string;
  roomSize: number;
  amenities: string[];
}

export interface RoomUpdateRequest extends Partial<RoomCreateRequest> {
  isActive?: boolean;
}

export interface RoomAvailability {
  roomId: string;
  date: string;
  isAvailable: boolean;
  price: number;
}

// Booking Types
export interface Booking {
  id: string;
  userId: string;
  hotelId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  specialRequests?: string;
  user: User;
  hotel: Hotel;
  room: Room;
  payment?: Payment;
  createdAt: string;
  updatedAt: string;
}

export interface BookingCreateRequest {
  hotelId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  specialRequests?: string;
}

export interface BookingUpdateRequest {
  status?: Booking['status'];
  specialRequests?: string;
}

// Payment Types
export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  method: 'khalti' | 'bank_transfer';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transactionId?: string;
  paymentDetails?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentInitiateRequest {
  bookingId: string;
  amount: number;
  method: 'khalti' | 'bank_transfer';
}

export interface PaymentConfirmRequest {
  paymentId: string;
  transactionId: string;
  paymentDetails: Record<string, any>;
}

// Review Types
export interface Review {
  id: string;
  userId: string;
  hotelId: string;
  bookingId: string;
  rating: number;
  comment: string;
  user: User;
  hotel: Hotel;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewCreateRequest {
  hotelId: string;
  bookingId: string;
  rating: number;
  comment: string;
}

export interface ReviewUpdateRequest {
  rating?: number;
  comment?: string;
}

// Amenity Types
export interface Amenity {
  id: number;
  name: string;
}

// Search and Filter Types
export interface SearchFilters {
  location?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  starRating?: number[];
  amenities?: string[];
  page?: number;
  limit?: number;
  sortBy?: 'price' | 'rating' | 'distance' | 'name';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchResult {
  hotels: Hotel[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AutocompleteResult {
  id: string;
  name: string;
  type: 'city' | 'hotel' | 'landmark';
  location: string;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  data?: Record<string, any>;
  createdAt: string;
}

// Dashboard and Analytics Types
export interface DashboardStats {
  totalBookings: number;
  totalRevenue: number;
  totalHotels: number;
  totalUsers: number;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
  }>;
  recentBookings: Booking[];
  topHotels: Array<{
    hotel: Hotel;
    bookings: number;
    revenue: number;
  }>;
}

export interface OwnerDashboardStats {
  totalHotels: number;
  totalBookings: number;
  totalRevenue: number;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
  }>;
  recentBookings: Booking[];
  hotelStats: Array<{
    hotel: Hotel;
    bookings: number;
    revenue: number;
  }>;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalHotels: number;
  totalBookings: number;
  totalRevenue: number;
  pendingApprovals: {
    users: number;
    hotels: number;
  };
  monthlyStats: Array<{
    month: string;
    users: number;
    hotels: number;
    bookings: number;
    revenue: number;
  }>;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form Types
export interface FormError {
  field: string;
  message: string;
}

export interface FormState<T> {
  data: T;
  errors: FormError[];
  isSubmitting: boolean;
  isValid: boolean;
}

// UI Component Types
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: any, item: T) => React.ReactNode;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showSizeChanger?: boolean;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
}

// Map Types
export interface MapLocation {
  lat: number;
  lng: number;
  address: string;
  name: string;
}

// File Upload Types
export interface UploadResponse {
  url: string;
  publicId: string;
  secureUrl: string;
}

// Error Types
export interface ApiError {
  message: string;
  status: number;
  code?: string;
  details?: Record<string, any>;
}

// Utility Types
export type UserRole = 'customer' | 'owner' | 'admin';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMethod = 'khalti' | 'bank_transfer';
export type NotificationType = 'info' | 'success' | 'warning' | 'error';
export type SortOrder = 'asc' | 'desc';
export type SortField = 'price' | 'rating' | 'distance' | 'name';

// Route Types
export interface RouteConfig {
  path: string;
  element: React.ComponentType;
  protected?: boolean;
  roles?: UserRole[];
  title?: string;
}

// Context Types
export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'userId' | 'createdAt'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  removeNotification: (notificationId: string) => void;
}
