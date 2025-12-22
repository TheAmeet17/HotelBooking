import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Users, Star, Filter, Grid, List, Building2, Heart } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { useSearchHotels, useAmenities } from '@/hooks/useQuery';
import { formatCurrency, getRatingColor } from '@/utils';
import { SearchFilters } from '@/types';
import { cn } from '@/utils';

export const HotelSearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<SearchFilters>({
    location: searchParams.get('location') || '',
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    guests: parseInt(searchParams.get('guests') || '1'),
    page: 1,
    limit: 12,
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data: searchResults, isLoading, error } = useSearchHotels(filters);
  const { data: amenitiesData } = useAmenities();
  const [selectedAmenities, setSelectedAmenities] = useState<number[]>([]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, page: 1 }));
    updateURL();
  };

  const updateURL = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    setSearchParams(params);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleAmenityToggle = (amenityId: number) => {
    const newSelected = selectedAmenities.includes(amenityId)
      ? selectedAmenities.filter(id => id !== amenityId)
      : [...selectedAmenities, amenityId];
    setSelectedAmenities(newSelected);
    setFilters(prev => ({ ...prev, amenities: newSelected.map(String), page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-12">
      {/* Page Header */}
      <div className="relative bg-slate-900 pb-32 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
            alt="Hotels Background" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/40 to-slate-900/90" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
           <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6 animate-slide-up">
              Find Your Perfect Stay
           </h1>
           <p className="text-xl text-slate-300 max-w-2xl animate-slide-up animate-delay-100">
              Browse our curated selection of top-rated hotels and resorts across Nepal.
           </p>
        </div>
      </div>

      {/* Search Header - Sticky */}
      <div className="sticky top-0 z-40 -mt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-12">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-white/20 dark:border-slate-800 rounded-2xl shadow-xl dark:shadow-black/50 p-4 transition-all duration-300">
           <form onSubmit={handleSearch}>
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-grow">
                <Input
                  leftIcon={<MapPin className="h-4 w-4 text-primary-500" />}
                  placeholder="Location"
                  value={filters.location || ''}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="h-12 text-base bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                />
                <Input
                  leftIcon={<Calendar className="h-4 w-4 text-primary-500" />}
                  type="date"
                  value={filters.checkIn || ''}
                  onChange={(e) => handleFilterChange('checkIn', e.target.value)}
                  className="h-12 text-base bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                />
                <Input
                  leftIcon={<Calendar className="h-4 w-4 text-primary-500" />}
                  type="date"
                  value={filters.checkOut || ''}
                  onChange={(e) => handleFilterChange('checkOut', e.target.value)}
                  className="h-12 text-base bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                />
                <Input
                  leftIcon={<Users className="h-4 w-4 text-primary-500" />}
                  type="number"
                  min="1"
                  max="10"
                  value={filters.guests || 1}
                  onChange={(e) => handleFilterChange('guests', parseInt(e.target.value) || 1)}
                  className="h-12 text-base bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                />
              </div>
              <div className="flex items-center gap-3">
                 <Button type="submit" className="flex-grow lg:flex-grow-0 h-12 px-8 font-semibold shadow-lg shadow-primary-500/20">
                  <Search className="h-5 w-5 mr-2" />
                  Search
                </Button>
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 h-12 items-center">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      "p-2.5 rounded-lg transition-all text-slate-500",
                      viewMode === 'grid' ? "bg-white dark:bg-slate-700 text-primary-600 shadow-sm" : "hover:text-primary-600"
                    )}
                  >
                    <Grid className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={cn(
                      "p-2.5 rounded-lg transition-all text-slate-500",
                      viewMode === 'list' ? "bg-white dark:bg-slate-700 text-primary-600 shadow-sm" : "hover:text-primary-600"
                    )}
                  >
                    <List className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            {searchResults ? (
               <span>Found <span className="text-primary-600 dark:text-primary-400">{searchResults.totalCount}</span> hotels</span>
            ) : 'Search Hotels'}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sticky top-36">
              <div className="flex items-center space-x-2 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                <Filter className="h-5 w-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Filters</h2>
              </div>

              {/* Amenities Filter */}
              {amenitiesData && amenitiesData.amenities.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 uppercase tracking-wider">Amenities</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
                    {amenitiesData.amenities.map((amenity) => (
                      <label
                        key={amenity.id}
                        className="flex items-center space-x-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-2 rounded-lg transition-colors group"
                      >
                        <div className="relative flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedAmenities.includes(amenity.id)}
                            onChange={() => handleAmenityToggle(amenity.id)}
                            className="peer h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 transition-all cursor-pointer"
                          />
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{amenity.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Clear Filters */}
              {selectedAmenities.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedAmenities([]);
                    setFilters(prev => ({ ...prev, amenities: [], page: 1 }));
                  }}
                  className="w-full mt-2"
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            {/* Loading State */}
            {isLoading && (
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                    <div className="h-48 bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
                    <CardContent className="p-6">
                      <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-3 w-3/4"></div>
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-4 w-1/2"></div>
                      <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-full"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-2xl p-8 text-center animate-shake">
                <h3 className="text-lg font-medium text-red-800 dark:text-red-400 mb-2">Error Loading Hotels</h3>
                <p className="text-red-600 dark:text-red-300 mb-6 max-w-md mx-auto">
                  {error.message || 'Failed to load hotels. Please check your connection and try again.'}
                </p>
                <Button onClick={() => window.location.reload()} variant="destructive">
                  Try Again
                </Button>
              </div>
            )}

            {/* No Results */}
            {!isLoading && !error && searchResults && searchResults.hotels.length === 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-12 text-center animate-fade-in">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="h-10 w-10 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No hotels found</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md mx-auto">
                  We couldn't find any hotels matching your criteria. Try adjusting your dates or filters.
                </p>
                <Button variant="outline" onClick={() => {
                  setFilters({ page: 1, limit: 12 });
                  setSelectedAmenities([]);
                }} className="rounded-full px-8">
                  Clear All Filters
                </Button>
              </div>
            )}

            {/* Results Grid/List */}
            {!isLoading && !error && searchResults && searchResults.hotels.length > 0 && (
              <>
                <div className={`grid gap-6 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {searchResults.hotels.map((hotel, index) => (
                    <Card 
                      key={hotel.id} 
                      variant="interactive"
                      className={cn(
                        "overflow-hidden group h-full border-slate-200 dark:border-slate-800 animate-slide-up bg-white dark:bg-slate-900",
                        viewMode === 'list' && "flex flex-col md:flex-row"
                      )}
                      onClick={() => navigate(`/hotels/${hotel.id}`)}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className={cn(
                        "relative overflow-hidden",
                        viewMode === 'grid' ? "aspect-[4/3]" : "md:w-72 md:h-full h-48 w-full shrink-0"
                      )}>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                        <img
                          src={hotel.images?.[0] || [
                            "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                            "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                            "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                            "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                          ][index % 4]}
                          alt={hotel.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute top-4 right-4 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center shadow-lg border border-white/20">
                          <Star className="h-3.5 w-3.5 text-yellow-500 fill-current" />
                          <span className="ml-1.5 text-xs font-bold text-slate-900 dark:text-white">
                            {hotel.averageRating?.toFixed(1) || 'New'}
                          </span>
                        </div>
                        <div className="absolute top-4 left-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm p-2 rounded-full shadow-lg hover:scale-110 transition-transform">
                               <Heart className="h-4 w-4 text-red-500" />
                             </div>
                         </div>
                       </div>
                       <CardContent className="p-5 flex flex-col flex-grow">
                         <div className="flex-grow">
                            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-2 line-clamp-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                             {hotel.name}
                           </h3>
                           <p className="text-slate-500 dark:text-slate-400 mb-3 flex items-center text-sm">
                             <MapPin className="h-4 w-4 mr-1.5 text-primary-500 flex-shrink-0" />
                             <span className="truncate">{hotel.city}, {hotel.country}</span>
                           </p>
                           <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 line-clamp-2 leading-relaxed">
                             {hotel.description}
                           </p>
                         </div>
                         
                         <div className="flex justify-between items-end pt-4 border-t border-slate-100 dark:border-slate-800 mt-auto">
                           {hotel.rooms?.[0]?.pricePerNight ? (
                             <div>
                               <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-0.5">Starting from</p>
                               <div className="flex items-baseline">
                                 <span className="text-xl font-bold text-primary-600 dark:text-primary-400">
                                   {formatCurrency(hotel.rooms[0].pricePerNight)}
                                 </span>
                                 <span className="text-xs text-slate-500 ml-1">/night</span>
                               </div>
                             </div>
                           ) : (
                             <div className="text-sm font-bold text-primary-600 dark:text-primary-400 mt-2">
                               Check Availability
                             </div>
                           )}
                          <Button size="sm" className="rounded-full px-5 shadow-md shadow-primary-500/10">
                            View
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {searchResults.totalPages > 1 && (
                  <div className="flex justify-center mt-12 pb-8">
                    <div className="flex space-x-2 bg-white dark:bg-slate-900 p-2 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={filters.page === 1}
                        onClick={() => handlePageChange((filters.page || 1) - 1)}
                        className="rounded-lg"
                      >
                        Previous
                      </Button>
                      {[...Array(searchResults.totalPages)].map((_, i) => (
                        <Button
                          key={i + 1}
                          variant={filters.page === i + 1 ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => handlePageChange(i + 1)}
                          className={`w-9 h-9 rounded-lg ${filters.page === i + 1 ? 'shadow-md shadow-primary-500/25' : ''}`}
                        >
                          {i + 1}
                        </Button>
                      ))}
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={filters.page === searchResults.totalPages}
                        onClick={() => handlePageChange((filters.page || 1) + 1)}
                        className="rounded-lg"
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};