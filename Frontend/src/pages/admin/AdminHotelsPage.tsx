import React, { useState, useEffect } from 'react';
import { apiService } from '@/services/api';
import { 
  Search, 
  Loader, 
  Building2,
  MapPin,
  Star,
  AlertTriangle 
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils';
import { Card, CardContent } from '@/components/ui/Card';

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
  owner_id?: number; 
}

export const AdminHotelsPage: React.FC = () => {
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

  const filteredHotels = React.useMemo(() => {
    return hotels.filter(hotel => 
      hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hotel.location.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [hotels, searchTerm]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 dark:text-slate-400 animate-pulse">Loading hotels...</p>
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
               src="https://images.unsplash.com/photo-1628062164408-0176377708c9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
               alt="Nepali Heritage" 
               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-green-900/90 via-green-900/70 to-slate-900/50" />
           </div>
           
           <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-6 min-h-[200px]">
              <div>
                 <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                       <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-white/80 font-medium tracking-wide uppercase text-sm">Property Management</span>
                 </div>
                 <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2 shadow-sm">
                   Hotel <span className="text-green-200">Listings</span>
                 </h1>
                 <p className="text-green-50 text-lg max-w-xl">
                    Curate the finest selection of stays, from heritage homes to luxury resorts.
                 </p>
              </div>
              
              <div className="w-full md:w-80 relative z-20">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      className="block w-full pl-10 pr-3 py-3 border-none rounded-xl leading-5 bg-white/10 backdrop-blur-md text-white placeholder-white/60 focus:outline-none focus:bg-white/20 focus:ring-0 sm:text-sm shadow-xl"
                      placeholder="Search hotels..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
              </div>
           </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-xl flex items-center text-red-700 dark:text-red-400 animate-shake">
            <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden animate-slide-up animate-delay-100">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-900/50">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Hotel
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Owner
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Location
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                {filteredHotels.length > 0 ? (
                  filteredHotels.map((hotel) => (
                    <tr key={hotel.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-16 w-24 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                            {hotel.images && hotel.images[0] ? (
                                <img className="h-full w-full object-cover" src={hotel.images[0]} alt="" />
                            ) : (
                                <div className="h-full w-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                    <Building2 className="w-8 h-8" />
                                </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-bold text-slate-900 dark:text-white">{hotel.name}</div>
                            <div className="flex items-center text-xs text-yellow-500 mt-1 font-medium">
                                <Star className="w-3 h-3 fill-current mr-1" />
                                {Number(hotel.rating).toFixed(1)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                         <div className="text-sm font-medium text-slate-900 dark:text-white">{hotel.owner?.name || 'N/A'}</div>
                         <div className="text-xs text-slate-500 dark:text-slate-400">Owner</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                            <MapPin className="w-4 h-4 mr-1 text-slate-400" />
                            {hotel.location}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={cn(
                          "px-2.5 py-0.5 inline-flex text-xs leading-5 font-bold rounded-full uppercase tracking-wide",
                          hotel.isActive 
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800" 
                            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800"
                        )}>
                          {hotel.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button
                            size="sm"
                            variant={hotel.isActive ? "ghost" : "default"}
                            onClick={() => handleToggleStatus(hotel)}
                            disabled={actionLoading === hotel.id.toString()}
                            className={cn(
                                hotel.isActive 
                                ? "text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20" 
                                : "bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20"
                            )}
                        >
                            {actionLoading === hotel.id.toString() ? (
                              <Loader className="h-3 w-3 animate-spin" />
                            ) : (
                              hotel.isActive ? 'Deactivate' : 'Activate'
                            )}
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                      <div className="flex flex-col items-center justify-center">
                         <Building2 className="h-12 w-12 text-slate-300 mb-3" />
                         <p>No hotels found matching your search.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
             <span className="text-sm text-slate-500 dark:text-slate-400">Showing {filteredHotels.length} hotels</span>
          </div>
        </div>
      </div>
    </div>
  );
};
