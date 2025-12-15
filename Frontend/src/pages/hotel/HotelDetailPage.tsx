import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api';
import { BookingModal } from '@/components/booking/BookingModal';
import { CheckCircle } from 'lucide-react';

// Safe date formatter
const formatDate = (date: any): string => {
  try {
    if (!date) return 'N/A';
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Invalid date';
    return d.toLocaleDateString();
  } catch (error) {
    console.error('Date formatting error:', error);
    return 'N/A';
  }
};

// Safe price formatter
const formatPrice = (price: any): string => {
  try {
    if (price === null || price === undefined) return '0.00';
    const numPrice = typeof price === 'number' ? price : parseFloat(price.toString());
    if (isNaN(numPrice)) return '0.00';
    return numPrice.toFixed(2);
  } catch (error) {
    console.error('Price formatting error:', error);
    return '0.00';
  }
};

export const HotelDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState<any>(null);
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const fetchHotelDetails = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching hotel details for ID:', id);
        const [hotelData, roomsData] = await Promise.all([
          apiService.getHotelById(id),
          apiService.getHotelRooms(id)
        ]);
        
        console.log('Received hotel data:', hotelData);
        console.log('Received rooms data:', roomsData);
        
        setHotel(hotelData);
        setRooms(roomsData);
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load hotel details');
      } finally {
        setLoading(false);
        setLoadingRooms(false);
      }
    };

    fetchHotelDetails();
  }, [id]);

  const handleBookRoom = (room: any) => {
    setSelectedRoom(room);
    setBookingModalOpen(true);
  };

  const handleBookingSuccess = () => {
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      navigate('/user/bookings');
    }, 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-64 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-red-600 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Hotel</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600">Hotel not found</p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  console.log('Rendering hotel details for:', hotel);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Message */}
        {bookingSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
            <p className="text-green-800 font-medium">Booking created successfully! Redirecting to your bookings...</p>
          </div>
        )}
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center text-blue-600 hover:text-blue-800"
        >
          <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back
        </button>

        {/* Available Rooms Section */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6 p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Available Rooms</h2>
          
          {loadingRooms ? (
            <div className="animate-pulse space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border rounded-lg p-4">
                  <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="h-48 bg-gray-200 rounded"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                    <div className="flex flex-col justify-between">
                      <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-10 bg-gray-200 rounded w-full mt-4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : rooms.length > 0 ? (
            <div className="space-y-6">
              {rooms.map((room) => (
                <div key={room.room_id} className="border rounded-lg overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6">
                    {/* Room Image */}
                    <div className="h-48 md:h-full">
                      <img
                        src={room.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}
                        alt={room.room_type}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                    
                    {/* Room Details */}
                    <div className="flex flex-col justify-between">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-800">{room.room_type}</h3>
                        <p className="text-gray-600 mt-2">
                          {room.description || 'Comfortable room with modern amenities'}
                        </p>
                        <div className="mt-3 space-y-1">
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Max Guests:</span> {room.max_guests || 'N/A'}
                          </p>
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Beds:</span> {room.bed_type || 'N/A'}
                          </p>
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Room Size:</span> {room.room_size ? `${room.room_size} sq.ft` : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Price and Booking */}
                    <div className="flex flex-col justify-between">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">
                          ${room.price_per_night?.toFixed(2) || '0.00'}
                          <span className="text-sm font-normal text-gray-500"> / night</span>
                        </p>
                        <p className="text-sm text-green-600 mt-1">
                          {room.availability ? 'Available' : 'Not Available'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleBookRoom(room)}
                        disabled={!room.availability}
                        className={`w-full py-2 px-4 rounded-lg font-medium ${
                          room.availability
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {room.availability ? 'Book Now' : 'Not Available'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No rooms available for this hotel.</p>
            </div>
          )}
        </div>

        {/* Hotel Header with Image */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          {/* Hotel Image Banner */}
          <div className="h-64 md:h-96 bg-gradient-to-br from-blue-400 to-blue-600 relative overflow-hidden">
            {hotel.images && hotel.images[0] ? (
              <img 
                src={hotel.images[0]} 
                alt={hotel.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-32 h-32 text-white opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            )}
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
            
            {/* Hotel name on image */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <h1 className="text-4xl font-bold mb-2 drop-shadow-lg">{hotel.name}</h1>
              <div className="flex items-center text-white/90 mb-2">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="drop-shadow">{hotel.location || 'Location not specified'}</span>
              </div>
            </div>
            
            {/* Status Badge */}
            <div className="absolute top-4 right-4">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold shadow-lg ${hotel.is_active ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                {hotel.is_active ? '✓ Active' : '✗ Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Hotel Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About this hotel</h2>
              <p className="text-gray-700 leading-relaxed">
                {hotel.description || 'No description available'}
              </p>
            </div>

            {/* Rooms */}
            {hotel.rooms && Array.isArray(hotel.rooms) && hotel.rooms.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Rooms</h2>
                <div className="space-y-4">
                  {hotel.rooms.map((room: any) => (
                    <div key={room.room_id} className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Room Image */}
                        <div className="md:col-span-1">
                          <div className="h-48 md:h-full bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center relative overflow-hidden">
                            {(room.image_url || (room.images && room.images[0])) ? (
                              <img 
                                src={room.image_url || room.images[0]} 
                                alt={room.room_type}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="text-center p-4">
                                <svg className="w-16 h-16 mx-auto text-blue-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                                <p className="text-sm text-blue-400 font-medium">{room.room_type}</p>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Room Details */}
                        <div className="md:col-span-2 p-4 flex flex-col justify-between">
                          <div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">{room.room_type}</h3>
                            {room.description && (
                              <p className="text-sm text-gray-600 mb-3">{room.description}</p>
                            )}
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 text-xs rounded-full ${room.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {room.availability ? 'Available' : 'Not Available'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-end mt-4">
                            <div>
                              <p className="text-2xl font-bold text-blue-600">NPR {formatPrice(room.price)}</p>
                              <p className="text-sm text-gray-500">/night</p>
                            </div>
                            {room.availability && (
                              <button 
                                onClick={() => handleBookRoom(room)}
                                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                              >
                                Book Room
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Bookings */}
            {hotel.recentBookings && Array.isArray(hotel.recentBookings) && hotel.recentBookings.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Bookings</h2>
                <div className="space-y-3">
                  {hotel.recentBookings.map((booking: any) => (
                    <div key={booking.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{booking.user}</p>
                        <p className="text-sm text-gray-500">
                          {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                        </p>
                      </div>
                      <span className={`px-3 py-1 text-xs rounded-full ${
                        booking.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 
                        booking.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-red-100 text-red-800'
                      }`}>
                        {booking.paymentStatus}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Owner Info */}
            {hotel.owner && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Hotel Owner</h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium text-gray-900">{hotel.owner.name}</p>
                  </div>
                  {hotel.owner.contact && (
                    <div>
                      <p className="text-sm text-gray-500">Contact</p>
                      <p className="font-medium text-gray-900">{hotel.owner.contact}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Statistics</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Rooms</span>
                  <span className="font-semibold text-gray-900">{hotel.totalRooms || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Bookings</span>
                  <span className="font-semibold text-gray-900">{hotel.totalBookings || 0}</span>
                </div>
                {(hotel.createdAt || hotel.updatedAt) && (
                  <div className="pt-4 border-t border-gray-200">
                    {hotel.createdAt && (
                      <p className="text-xs text-gray-500">
                        Created: {formatDate(hotel.createdAt)}
                      </p>
                    )}
                    {hotel.updatedAt && (
                      <p className="text-xs text-gray-500 mt-1">
                        Updated: {formatDate(hotel.updatedAt)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Book Now Button */}
            {hotel.is_active && hotel.rooms && hotel.rooms.length > 0 && (
              <button
                onClick={() => handleBookRoom(hotel.rooms[0])}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
              >
                Book Now
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => {
          setBookingModalOpen(false);
          setSelectedRoom(null);
        }}
        room={selectedRoom}
        hotelName={hotel?.name || ''}
        onBookingSuccess={handleBookingSuccess}
      />
    </div>
  );
};
