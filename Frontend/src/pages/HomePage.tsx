import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Users, Star, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { useFeaturedHotels } from '@/hooks/useQuery';
import { formatCurrency } from '@/utils';
import { demoHotels } from '@/data/demo';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { data: featuredHotels } = useFeaturedHotels();
  const [searchForm, setSearchForm] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.location) params.append('location', searchForm.location);
    if (searchForm.checkIn) params.append('checkIn', searchForm.checkIn);
    if (searchForm.checkOut) params.append('checkOut', searchForm.checkOut);
    if (searchForm.guests) params.append('guests', searchForm.guests.toString());
    
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover Amazing Hotels
              <span className="block text-primary-200">in Nepal</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100 max-w-3xl mx-auto">
              Experience the beauty of Nepal with our carefully curated selection of hotels, 
              from luxury resorts to cozy mountain lodges.
            </p>
          </div>

          {/* Search Form */}
          <Card className="max-w-4xl mx-auto mt-12">
            <CardContent className="p-6">
              <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Where are you going?"
                    value={searchForm.location}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, location: e.target.value }))}
                    className="pl-10"
                  />
                </div>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="date"
                    value={searchForm.checkIn}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, checkIn: e.target.value }))}
                    className="pl-10"
                  />
                </div>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="date"
                    value={searchForm.checkOut}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, checkOut: e.target.value }))}
                    className="pl-10"
                  />
                </div>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    value={searchForm.guests}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, guests: parseInt(e.target.value) || 1 }))}
                    className="pl-10"
                  />
                </div>
                <Button type="submit" className="md:col-span-4">
                  <Search className="h-5 w-5 mr-2" />
                  Search Hotels
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Featured Hotels Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Featured Hotels
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Handpicked accommodations that offer exceptional experiences and outstanding service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(featuredHotels || demoHotels)?.slice(0, 6).map((hotel) => (
                <Card key={hotel.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => navigate(`/hotels/${hotel.id}`)}>
                  <div className="h-48 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 relative overflow-hidden">
                    {hotel.images?.[0] ? (
                      <img
                        src={hotel.images[0]}
                        alt={hotel.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-20 h-20 text-white opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute top-4 right-4 bg-white px-2 py-1 rounded-full flex items-center shadow-md">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="ml-1 text-sm font-medium">{hotel.averageRating?.toFixed(1) || 'New'}</span>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {hotel.name}
                    </h3>
                    <p className="text-gray-600 mb-2 flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {(hotel as any).location || `${hotel.city || ''}, ${hotel.country || 'Nepal'}`.trim().replace(/^,\s*/, '')}
                    </p>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                      {hotel.description}
                    </p>
                    <div className="flex justify-between items-center">
                      {hotel.rooms?.[0]?.pricePerNight ? (
                        <div className="text-2xl font-bold text-primary-600">
                          {formatCurrency(hotel.rooms[0].pricePerNight)}
                          <span className="text-sm font-normal text-gray-500">/night</span>
                        </div>
                      ) : (
                        <div className="text-sm font-medium text-gray-600">
                          Contact for pricing
                        </div>
                      )}
                      <Button size="sm">
                        View Details
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>

          <div className="text-center mt-12">
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/search')}
            >
              View All Hotels
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose NepStay?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We make your travel experience seamless with our comprehensive platform and exceptional service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Easy Search
              </h3>
              <p className="text-gray-600">
                Find the perfect hotel with our advanced search filters and location-based recommendations.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Quality Assured
              </h3>
              <p className="text-gray-600">
                All our hotels are carefully vetted to ensure they meet our high standards of quality and service.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                24/7 Support
              </h3>
              <p className="text-gray-600">
                Our dedicated support team is available around the clock to assist you with any queries or issues.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
