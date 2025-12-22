import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { 
  AuthResponse, 
  LoginRequest, 
  RegisterRequest, 
  User, 
  Hotel, 
  HotelCreateRequest, 
  HotelUpdateRequest,
  Room,
  RoomCreateRequest,
  RoomUpdateRequest,
  Booking,
  BookingCreateRequest,
  BookingUpdateRequest,
  Payment,
  PaymentInitiateRequest,
  PaymentConfirmRequest,
  Review,
  ReviewCreateRequest,
  ReviewUpdateRequest,
  SearchFilters,
  SearchResult,
  AutocompleteResult,
  Amenity,
  Notification,
  DashboardStats,
  OwnerDashboardStats,
  AdminDashboardStats,
  UploadResponse,
  ApiResponse,
  PaginatedResponse
} from '@/types';

import { config } from '@/config/env';

// API Configuration
const API_BASE_URL = config.apiBaseUrl;

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const tokenItem = localStorage.getItem('token');
        if (tokenItem) {
          try {
            // Parse JSON-stringified token (from storage utility)
            const token = JSON.parse(tokenItem);
            config.headers.Authorization = `Bearer ${token}`;
          } catch {
            // If not JSON, use as-is
            config.headers.Authorization = `Bearer ${tokenItem}`;
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic request methods
  private async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.get(url, config);
    return response.data;
  }

  private async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.post(url, data, config);
    return response.data;
  }

  private async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.put(url, data, config);
    return response.data;
  }

  private async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.delete(url, config);
    return response.data;
  }

  // Authentication APIs
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return this.post<AuthResponse>('/auth/login', credentials);
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    return this.post<AuthResponse>('/auth/register', userData);
  }

  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.post<AuthResponse>('/auth/refresh', { refreshToken });
  }

  async logout(): Promise<void> {
    return this.post<void>('/auth/logout');
  }

  async forgotPassword(email: string): Promise<void> {
    return this.post<void>('/auth/forgot-password', { email });
  }

  async resetPassword(token: string, password: string): Promise<void> {
    return this.post<void>('/auth/reset-password', { token, password });
  }

  // User APIs
  async getUserProfile(): Promise<User> {
    return this.get<User>('/users/profile');
  }

  async updateUserProfile(userData: Partial<User>): Promise<User> {
    return this.put<User>('/users/profile', userData);
  }

  async getUserBookings(): Promise<Booking[]> {
    return this.get<Booking[]>('/bookings/users/bookings');
  }

  async getUserReviews(): Promise<Review[]> {
    return this.get<Review[]>('/users/reviews');
  }

  // Hotel APIs
  async getFeaturedHotels(): Promise<Hotel[]> {
    return this.get<Hotel[]>('/hotels/featured');
  }

  async getHotelById(id: string): Promise<Hotel> {
    return this.get<Hotel>(`/hotels/${id}`);
  }

  async searchHotels(filters: SearchFilters): Promise<SearchResult> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v.toString()));
        } else {
          params.append(key, value.toString());
        }
      }
    });
    return this.get<SearchResult>(`/search/hotels?${params.toString()}`);
  }

  async getSearchAutocomplete(query: string): Promise<AutocompleteResult[]> {
    return this.get<AutocompleteResult[]>(`/search/autocomplete?q=${encodeURIComponent(query)}`);
  }

  async getAmenities(): Promise<{ amenities: Amenity[] }> {
    return this.get<{ amenities: Amenity[] }>('/search/amenities');
  }

  // Owner Hotel Management APIs
  async getOwnerHotels(): Promise<Hotel[]> {
    return this.get<Hotel[]>('/owners/hotels');
  }

  async createHotel(hotelData: HotelCreateRequest): Promise<Hotel> {
    return this.post<Hotel>('/hotels', hotelData);
  }

  async updateHotel(id: string, hotelData: HotelUpdateRequest): Promise<Hotel> {
    return this.put<Hotel>(`/hotels/${id}`, hotelData);
  }

  async deleteHotel(id: string): Promise<void> {
    return this.delete<void>(`/hotels/${id}`);
  }

  // Room Management APIs
  async getHotelRooms(hotelId: string): Promise<Room[]> {
    return this.get<Room[]>(`/hotels/${hotelId}/rooms`);
  }

  async createRoom(hotelId: string, roomData: RoomCreateRequest): Promise<Room> {
    return this.post<Room>(`/hotels/${hotelId}/rooms`, roomData);
  }

  async updateRoom(hotelId: string, roomId: string, roomData: RoomUpdateRequest): Promise<Room> {
    return this.put<Room>(`/hotels/${hotelId}/rooms/${roomId}`, roomData);
  }

  async deleteRoom(hotelId: string, roomId: string): Promise<void> {
    return this.delete<void>(`/hotels/${hotelId}/rooms/${roomId}`);
  }

  async checkRoomAvailability(roomId: string, checkIn: string, checkOut: string): Promise<boolean> {
    const response = await this.get<{ available: boolean }>(`/rooms/availability`, {
      params: { roomId, checkIn, checkOut }
    });
    return response.available;
  }

  // Booking APIs
  async createBooking(bookingData: BookingCreateRequest): Promise<Booking> {
    return this.post<Booking>('/bookings', bookingData);
  }

  async getBookingById(id: string): Promise<Booking> {
    return this.get<Booking>(`/bookings/${id}`);
  }

  async updateBooking(id: string, bookingData: BookingUpdateRequest): Promise<Booking> {
    return this.put<Booking>(`/bookings/${id}`, bookingData);
  }

  async modifyBooking(id: string | number, modificationData: { start_date: string; end_date: string }): Promise<any> {
    return this.put<any>(`/bookings/${id}/modify`, modificationData);
  }

  async cancelBooking(id: string): Promise<any> {
    return this.delete<any>(`/bookings/${id}`);
  }

  // Owner Booking Management APIs
  async getOwnerBookings(): Promise<Booking[]> {
    return this.get<Booking[]>('/owners/bookings');
  }

  async updateBookingStatus(id: string, status: Booking['status']): Promise<Booking> {
    return this.put<Booking>(`/owners/bookings/${id}/status`, { status });
  }

  // Payment APIs
  async initiatePayment(paymentData: PaymentInitiateRequest): Promise<Payment> {
    return this.post<Payment>('/payments/initiate', paymentData);
  }

  async confirmPayment(paymentData: PaymentConfirmRequest): Promise<Payment> {
    return this.post<Payment>('/payments/confirm', paymentData);
  }

  async getPaymentById(id: string): Promise<Payment> {
    return this.get<Payment>(`/payments/${id}`);
  }

  // Review APIs
  async getHotelReviews(hotelId: string): Promise<Review[]> {
    return this.get<Review[]>(`/reviews/hotel/${hotelId}`);
  }

  async createReview(reviewData: ReviewCreateRequest): Promise<Review> {
    return this.post<Review>('/reviews', reviewData);
  }

  async updateReview(id: string, reviewData: ReviewUpdateRequest): Promise<Review> {
    return this.put<Review>(`/reviews/${id}`, reviewData);
  }

  async deleteReview(id: string): Promise<void> {
    return this.delete<void>(`/reviews/${id}`);
  }

  async replyToReview(id: string | number, reply: string): Promise<Review> {
    return this.post<Review>(`/reviews/${id}/reply`, { reply });
  }

  // Notification APIs
  async getNotifications(): Promise<Notification[]> {
    return this.get<Notification[]>('/notifications');
  }

  async markNotificationAsRead(id: string): Promise<void> {
    return this.put<void>(`/notifications/${id}/read`);
  }

  async markAllNotificationsAsRead(): Promise<void> {
    return this.put<void>('/notifications/read-all');
  }

  // Dashboard APIs
  async getOwnerDashboard(): Promise<OwnerDashboardStats> {
    return this.get<OwnerDashboardStats>('/owners/dashboard');
  }

  async getOwnerRevenue(): Promise<any> {
    return this.get<any>('/owners/revenue');
  }

  async getOwnerPayouts(): Promise<any> {
    return this.get<any>('/owners/payouts');
  }

  // Admin APIs
  async getAdminDashboard(): Promise<AdminDashboardStats> {
    return this.get<AdminDashboardStats>('/admin/dashboard');
  }

  async getAdminUsers(): Promise<User[]> {
    return this.get<User[]>('/admin/users');
  }

  async updateUserApproval(id: string, isApproved: boolean): Promise<User> {
    return this.put<User>(`/admin/users/${id}/approval`, { isApproved });
  }

  async getAdminHotels(): Promise<Hotel[]> {
    return this.get<Hotel[]>('/admin/hotels');
  }

  async updateHotelApproval(id: string, isActive: boolean): Promise<Hotel> {
    return this.put<Hotel>(`/admin/hotels/${id}/approval`, { isActive });
  }

  async getAdminPendingApprovals(): Promise<any> {
    return this.get<any>('/admin/pending-approvals');
  }

  // File Upload APIs
  async uploadHotelImage(hotelId: string, file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('image', file);
    return this.post<UploadResponse>(`/upload/hotel/${hotelId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  async uploadRoomImage(hotelId: string, roomId: string, file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('image', file);
    return this.post<UploadResponse>(`/upload/hotel/${hotelId}/room/${roomId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  // Utility methods
  setAuthToken(token: string) {
    localStorage.setItem('token', token);
  }

  removeAuthToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('token');
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
