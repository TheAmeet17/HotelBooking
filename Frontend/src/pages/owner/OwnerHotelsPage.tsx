import React, { useState, useEffect } from 'react';
import { apiService } from '@/services/api';
import { useTranslation } from 'react-i18next';
import { 
  Building2, 
  MapPin, 
  Plus, 
  Edit, 
  BedDouble, 
  CalendarCheck,
  Loader,
  AlertTriangle
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface OwnerHotel {
  id: number;
  name: string;
  location: string;
  description: string;
  totalRooms: number;
  totalBookings: number;
  rooms: any[];
  images?: string[];
  createdAt: string;
}

export const OwnerHotelsPage: React.FC = () => {
  const { t } = useTranslation();
  const [hotels, setHotels] = useState<OwnerHotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const data: any = await apiService.getOwnerHotels();
      // Ensure we're setting an array, handling potential wrapped responses
      setHotels(Array.isArray(data) ? data : (data.hotels || []));
    } catch (err: any) {
      console.error('Error fetching hotels:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load hotels');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex justify-center">
        <Loader className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Hotels</h1>
            <p className="text-gray-600 mt-1">Manage your properties and room availability</p>
          </div>
          <Link
            to="/owner/hotels/new"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New Hotel
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
            <AlertTriangle className="w-5 h-5 mr-3" />
            {error}
          </div>
        )}

        {hotels.length === 0 && !error ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <Building2 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hotels added</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new hotel listing.</p>
            <div className="mt-6">
              <Link
                to="/owner/hotels/new"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                Add Hotel
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <div key={hotel.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative h-48 bg-gray-200">
                  {hotel.images && hotel.images.length > 0 ? (
                    <img 
                      src={hotel.images[0]} 
                      alt={hotel.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                      <Building2 className="w-12 h-12" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-semibold text-gray-700">
                    ID: {hotel.id}
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{hotel.name}</h3>
                  
                  <div className="flex items-center text-gray-500 text-sm mb-4">
                    <MapPin className="w-4 h-4 mr-1 stroke-[2.5]" />
                    <span className="truncate">{hotel.location}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="flex items-center text-blue-700 mb-1">
                        <BedDouble className="w-4 h-4 mr-2" />
                        <span className="text-xs font-semibold uppercase">Rooms</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900">{hotel.totalRooms}</span>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="flex items-center text-green-700 mb-1">
                        <CalendarCheck className="w-4 h-4 mr-2" />
                        <span className="text-xs font-semibold uppercase">Bookings</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900">{hotel.totalBookings}</span>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <Link
                      to={`/owner/hotels/${hotel.id}/edit`}
                      className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Link>
                    <Link
                      to={`/owner/hotels/${hotel.id}/rooms`}
                      className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Manage Rooms
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
