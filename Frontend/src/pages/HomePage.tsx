import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Users, Star, ArrowRight, Sparkles, ShieldCheck, Heart, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { useFeaturedHotels } from '@/hooks/useQuery';
import { formatCurrency, cn } from '@/utils';
import { demoHotels } from '@/data/demo';

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80", // Luxury Resort
  "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80", // Himalayas
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80", // Hotel Pool
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"  // Luxury Room
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { data: featuredHotels } = useFeaturedHotels();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [searchForm, setSearchForm] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
  });

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Hero Background with Slideshow */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/30 z-10" />
          {HERO_IMAGES.map((img, index) => (
            <img 
              key={img}
              src={img} 
              alt="Hero Background" 
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                index === currentImageIndex ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
              }`}
            />
          ))}
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center">
          {/* Animated Text Content */}
          <div className="text-center mb-12 max-w-5xl">
            <div className="inline-flex items-center px-6 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-sm font-semibold mb-8 animate-slide-up shadow-lg">
              <Sparkles className="h-4 w-4 mr-2 text-yellow-400 animate-pulse" />
              <span className="tracking-wider uppercase">The Ultimate Luxury Escape</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-display font-bold mb-6 text-white tracking-tight leading-none animate-slide-up animate-delay-100 drop-shadow-xl text-shadow-lg">
              Find Your <span className="text-cyan-200">Perfect Stay</span>
            </h1>
            
            <p className="text-xl md:text-2xl mb-12 text-white/90 max-w-3xl mx-auto font-light leading-relaxed animate-slide-up animate-delay-200 drop-shadow-md">
              Discover extraordinary hotels, resorts, and vacation rentals in Nepal's most breathtaking locations.
            </p>
          </div>

          {/* Premium Search Bar - Cleaner Pill Design */}
          <div className="w-full max-w-5xl animate-slide-up animate-delay-300">
            <div className="bg-white rounded-full shadow-2xl shadow-black/20 p-2 pl-8 flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-slate-100">
              
              {/* Location */}
              <div className="flex-1 w-full md:w-auto py-3 md:py-0 pr-4 group cursor-pointer relative">
                 <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-0.5 ml-1">Location</label>
                 <input 
                   className="w-full bg-transparent border-none p-0 text-slate-600 font-medium text-base placeholder-slate-400 focus:ring-0 focus:outline-none ml-1 cursor-pointer"
                   placeholder="Where are you going?"
                   value={searchForm.location}
                   onChange={(e) => setSearchForm(prev => ({ ...prev, location: e.target.value }))}
                 />
              </div>

              {/* Check In */}
              <div className="flex-1 w-full md:w-auto py-3 md:py-0 px-6 group cursor-pointer relative">
                 <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-0.5">Check In</label>
                 <div className="relative">
                   <input 
                      type="date"
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      onChange={(e) => setSearchForm(prev => ({ ...prev, checkIn: e.target.value }))}
                   />
                   <div className={`text-base font-medium ${searchForm.checkIn ? 'text-slate-600' : 'text-slate-400'}`}>
                      {searchForm.checkIn ? new Date(searchForm.checkIn).toLocaleDateString() : 'Add Dates'}
                   </div>
                 </div>
              </div>

               {/* Check Out */}
              <div className="flex-1 w-full md:w-auto py-3 md:py-0 px-6 group cursor-pointer relative">
                 <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-0.5">Check Out</label>
                 <div className="relative">
                   <input 
                      type="date"
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      onChange={(e) => setSearchForm(prev => ({ ...prev, checkOut: e.target.value }))}
                   />
                   <div className={`text-base font-medium ${searchForm.checkOut ? 'text-slate-600' : 'text-slate-400'}`}>
                      {searchForm.checkOut ? new Date(searchForm.checkOut).toLocaleDateString() : 'Add Dates'}
                   </div>
                 </div>
              </div>

              {/* Guests */}
              <div className="flex-0.5 w-full md:w-32 py-3 md:py-0 px-6 group cursor-pointer relative border-r-0">
                 <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-0.5">Guests</label>
                 <input 
                    type="number"
                    min="1"
                    max="20"
                    className="w-full bg-transparent border-none p-0 text-slate-600 font-medium text-base focus:ring-0 focus:outline-none cursor-pointer"
                    value={searchForm.guests}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, guests: parseInt(e.target.value) || 1 }))}
                 />
              </div>

              {/* Search Button */}
              <div className="p-1 pl-4">
                <Button 
                    onClick={handleSearch}
                    className="rounded-full w-14 h-14 p-0 flex items-center justify-center bg-primary-500 hover:bg-primary-600 text-white shadow-lg shadow-primary-500/30 transition-all hover:scale-105"
                  >
                    <Search className="h-6 w-6" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce cursor-pointer group">
            <div className="flex flex-col items-center gap-2">
                 <span className="text-white/80 text-xs font-medium tracking-widest uppercase group-hover:text-white transition-colors text-shadow-sm">Scroll to explore</span>
                 <div className="w-[30px] h-[50px] rounded-full border-2 border-white/50 flex items-start justify-center p-2 group-hover:border-white transition-colors shadow-sm">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-scroll-indicator" />
                </div>
            </div>
        </div>
      </section>

      {/* Featured Hotels Section */}
      <section className="py-24 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div>
              <div className="flex items-center gap-2 mb-2 text-primary-600 font-semibold tracking-wide uppercase text-sm">
                 <span className="w-8 h-0.5 bg-primary-600 rounded-full"></span>
                 Exclusive Offers
              </div>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 dark:text-white mb-4">
                Featured Destinations
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 max-w-xl">
                Curated selection of the most stunning hotels and resorts for your next unforgettable journey.
              </p>
            </div>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/search')}
              className="hidden md:flex rounded-full px-8 hover:bg-slate-50 dark:hover:bg-slate-800 border-2"
            >
              View All Hotels
              <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {(featuredHotels || demoHotels)?.slice(0, 6).map((hotel, index) => (
                <div 
                  key={hotel.id} 
                  className="group cursor-pointer"
                  onClick={() => navigate(`/hotels/${hotel.id}`)}
                >
                  <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden mb-6 shadow-2xl shadow-slate-200/50 dark:shadow-black/50">
                    {/* Image Section with Fallback */}
                    <div className="absolute inset-0">
                       <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-60 group-hover:opacity-40 transition-opacity" />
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
                    </div>
                    
                    {/* Floating Badges */}
                    <div className="absolute top-4 left-4 z-20 flex gap-2">
                       <div className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-900 shadow-lg">
                          Hot Deal
                       </div>
                    </div>

                    <div className="absolute top-4 right-4 z-20">
                       <button className="bg-white/20 backdrop-blur-md p-3 rounded-full hover:bg-white text-white hover:text-red-500 transition-all shadow-lg group/heart">
                          <Heart className="h-5 w-5 group-hover/heart:fill-current" />
                       </button>
                    </div>

                    <div className="absolute bottom-6 left-6 z-20 text-white">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="h-4 w-4 text-primary-400" />
                          <span className="text-sm font-medium shadow-black/50 text-shadow-sm">
                             {(hotel as any).location || `${hotel.city || ''}, ${hotel.country || 'Nepal'}`.trim().replace(/^,\s*/, '')}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="flex items-center gap-1 bg-yellow-400/90 text-slate-900 px-2 py-0.5 rounded-md font-bold text-sm">
                              <Star className="h-3 w-3 fill-current" />
                              {hotel.averageRating?.toFixed(1) || 'New'}
                           </div>
                           <span className="text-sm text-slate-200">{hotel.reviews?.length || 0} reviews</span>
                        </div>
                    </div>
                  </div>
                  
                  <div className="px-2">
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors">
                        {hotel.name}
                      </h3>
                      <div className="text-right">
                         <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Starting from</p>
                         <p className="text-xl font-bold text-primary-600 dark:text-primary-400">
                            {hotel.rooms?.[0]?.pricePerNight ? (
                              <>
                                {formatCurrency(hotel.rooms[0].pricePerNight)}
                                <span className="text-sm text-slate-400 font-normal ml-1">/night</span>
                              </>
                            ) : (
                              <span className="text-sm font-bold text-primary-600 dark:text-primary-400">Check Availability</span>
                            )}
                         </p>
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {hotel.description}
                    </p>
                  </div>
                </div>
              ))}
          </div>

          <div className="text-center mt-16 md:hidden">
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/search')}
              className="rounded-full px-8 w-full"
            >
              View All Hotels
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-4">
              Why Choose NepStay?
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              We make your travel experience seamless with our comprehensive platform and exceptional service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Search,
                title: "Easy Search",
                desc: "Find the perfect hotel with our advanced search filters and location-based recommendations.",
                color: "text-blue-500",
                bg: "bg-blue-500/10",
                border: "group-hover:border-blue-500/50"
              },
              {
                icon: ShieldCheck,
                title: "Quality Assured",
                desc: "All our hotels are carefully vetted to ensure they meet our high standards of quality and service.",
                color: "text-green-500",
                bg: "bg-green-500/10",
                border: "group-hover:border-green-500/50"
              },
              {
                icon: Users,
                title: "24/7 Support",
                desc: "Our dedicated support team is available around the clock to assist you with any queries or issues.",
                color: "text-purple-500",
                bg: "bg-purple-500/10",
                border: "group-hover:border-purple-500/50"
              }
            ].map((feature, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "group relative p-8 rounded-[2rem] bg-white border border-slate-100 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-slate-200/50 dark:bg-slate-900 dark:border-slate-800 dark:hover:shadow-slate-900/50 overflow-hidden",
                  feature.border
                )}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-mesh opacity-0 group-hover:opacity-20 transition-opacity duration-500 rounded-bl-[4rem]" />
                
                <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transform transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 backdrop-blur-sm", feature.bg)}>
                  <feature.icon className={cn("h-10 w-10", feature.color)} />
                </div>
                
                <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4">
                  {feature.title}
                </h3>
                
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed relative z-10">
                  {feature.desc}
                </p>
                
                <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                  <ArrowRight className={cn("h-6 w-6", feature.color)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
