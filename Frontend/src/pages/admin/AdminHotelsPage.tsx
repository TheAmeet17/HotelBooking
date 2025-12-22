import React, { useState, useEffect } from 'react';
import { apiService } from '@/services/api';
import { Hotel } from '@/types';
import { useTranslation } from 'react-i18next';
import { 
  Search, 
  Loader, 
  CheckCircle, 
  XCircle, 
  Building2,
  MapPin,
  Star,
  AlertTriangle 
} from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';

interface AdminHotel {
  id: number;
  name: string;
  location: string;
  isActive: boolean;
  owner: {
    name: string;
    contact: string;
  };
  rating: number;
  images?: string[];
  owner_id?: number; // In case older logic used it, but owner object is better
}

export const AdminHotelsPage: React.FC = () => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
  const [hotels, setHotels] = useState<AdminHotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const response: any = await apiService.getAdminHotels();
      setHotels(response.hotels || []);
    } catch (err: any) {
      console.error('Error fetching hotels:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load hotels');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (hotel: AdminHotel) => {
    if (actionLoading) return;
    
    if (!window.confirm(`Are you sure you want to ${hotel.isActive ? 'deactivate' : 'activate'} ${hotel.name}?`)) {
        return;
    }

    try {
      setActionLoading(hotel.id.toString());
      const updatedHotel = await apiService.updateHotelApproval(hotel.id.toString(), !hotel.isActive);
      
      setHotels(prev => prev.map(h => 
        h.id === hotel.id ? { ...h, isActive: updatedHotel.isActive } : h
      ));
    } catch (err: any) {
      console.error('Error updating hotel status:', err);
      alert(err.response?.data?.message || 'Failed to update hotel status');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredHotels = hotels.filter(hotel => 
    hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hotel.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Hotel Management</h1>
            <p className="text-gray-600 mt-1">Approve hotels, manage listings, and monitor properties.</p>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search hotels..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64"
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
            <AlertTriangle className="w-5 h-5 mr-3" />
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hotel
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Owner
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredHotels.length > 0 ? (
                  filteredHotels.map((hotel) => (
                    <tr key={hotel.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-16 w-24">
                            {hotel.images && hotel.images[0] ? (
                                <img className="h-16 w-24 rounded object-cover" src={hotel.images[0]} alt="" />
                            ) : (
                                <div className="h-16 w-24 rounded bg-gray-100 flex items-center justify-center text-gray-400">
                                    <Building2 className="w-8 h-8" />
                                </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{hotel.name}</div>
                            <div className="flex items-center text-xs text-yellow-500 mt-1">
                                <Star className="w-3 h-3 fill-current mr-1" />
                                {Number(hotel.rating).toFixed(1)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                         <div className="text-sm text-gray-900">{hotel.owner?.name || 'N/A'}</div>
                         <div className="text-xs text-gray-500">Owner</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-500">
                            <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                            {hotel.location}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          hotel.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {hotel.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                            onClick={() => handleToggleStatus(hotel)}
                            disabled={actionLoading === hotel.id.toString()}
                            className={`text-sm font-medium ${
                                hotel.isActive 
                                ? 'text-red-600 hover:text-red-900' 
                                : 'text-green-600 hover:text-green-900'
                            }`}
                        >
                            {actionLoading === hotel.id.toString() ? 'Processing...' : (hotel.isActive ? 'Deactivate' : 'Activate')}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                      No hotels found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
             <span className="text-sm text-gray-500">Showing {filteredHotels.length} hotels</span>
          </div>
        </div>
      </div>
    </div>
  );
};
