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
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils';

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
               src="https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
               alt="Luxury Hospitality" 
               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-transparent" />
           </div>
           
           <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-6 min-h-[200px]">
              <div>
                 <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                       <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-white/80 font-medium tracking-wide uppercase text-sm">Property Portfolio</span>
                 </div>
                 <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2 shadow-sm">
                   My <span className="text-primary-200">Hotels</span>
                 </h1>
                 <p className="text-slate-200 text-lg max-w-xl">
                    Showcase the best of Nepali hospitality to the world.
                 </p>
              </div>
              
              <Link to="/owner/hotels/new">
                <Button size="lg" className="shadow-xl shadow-primary-500/20 bg-white text-primary-600 hover:bg-slate-50 border-none">
                  <Plus className="w-5 h-5 mr-2" />
                  Add New Hotel
                </Button>
              </Link>
           </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-xl flex items-center text-red-700 dark:text-red-400 animate-shake">
            <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0" />
            {error}
          </div>
        )}

        {hotels.length === 0 && !error ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 animate-fade-in">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
               <Building2 className="h-10 w-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No hotels added</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm mx-auto">Get started by creating a new hotel listing to reach potential guests.</p>
            <Link to="/owner/hotels/new">
              <Button size="lg" className="rounded-full shadow-lg shadow-primary-500/20">
                <Plus className="mr-2 h-5 w-5" aria-hidden="true" />
                Add Hotel
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel, index) => (
              <Card key={hotel.id} variant="interactive" className="overflow-hidden group animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="relative h-56 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                  {hotel.images && hotel.images.length > 0 ? (
                    <img 
                      src={hotel.images[0]} 
                      alt={hotel.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400">
                      <Building2 className="w-16 h-16 opacity-50" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-slate-700 dark:text-slate-200 border border-white/20 shadow-sm">
                    ID: {hotel.id}
                  </div>
                  <div className="absolute bottom-4 left-4 z-20 text-white">
                      <h3 className="text-xl font-display font-bold mb-1 shadow-sm">{hotel.name}</h3>
                      <div className="flex items-center text-slate-200 text-sm font-medium">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-primary-400" />
                        <span className="truncate max-w-[200px]">{hotel.location}</span>
                      </div>
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 dark:bg-blue-900/10 p-3 rounded-xl border border-blue-100 dark:border-blue-900/20">
                      <div className="flex items-center text-blue-700 dark:text-blue-400 mb-1">
                        <BedDouble className="w-4 h-4 mr-2" />
                        <span className="text-xs font-bold uppercase tracking-wider">Rooms</span>
                      </div>
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">{hotel.totalRooms}</span>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/10 p-3 rounded-xl border border-green-100 dark:border-green-900/20">
                      <div className="flex items-center text-green-700 dark:text-green-400 mb-1">
                        <CalendarCheck className="w-4 h-4 mr-2" />
                        <span className="text-xs font-bold uppercase tracking-wider">Bookings</span>
                      </div>
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">{hotel.totalBookings}</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Link to={`/owner/hotels/${hotel.id}/edit`} className="flex-1">
                      <Button variant="outline" className="w-full justify-center group-hover:border-primary-200 dark:group-hover:border-primary-800 transition-colors">
                        <Edit className="w-4 h-4 mr-2 text-slate-500 group-hover:text-primary-600 dark:text-slate-400 dark:group-hover:text-primary-400" />
                        Edit
                      </Button>
                    </Link>
                    <Link to={`/owner/hotels/${hotel.id}/rooms`} className="flex-1">
                      <Button className="w-full justify-center shadow-md shadow-primary-500/10">
                        Manage Rooms
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
