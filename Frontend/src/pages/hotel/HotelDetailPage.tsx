import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api';
import { BookingModal } from '@/components/booking/BookingModal';
import { CheckCircle, MapPin, Building2, Star, Share2, Heart, ArrowLeft, Calendar, User, Info, DollarSign } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn, formatCurrency } from '@/utils';
import { Card, CardContent } from '@/components/ui/Card';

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

export const HotelDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  
  // Reply State
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleReplySubmit = async (reviewId: number) => {
    try {
      if (!replyText.trim()) return;
      await apiService.replyToReview(reviewId, replyText);
      
      // Update local state to show reply immediately
      setHotel((prev: any) => ({
        ...prev,
        reviews: prev.reviews.map((r: any) => 
          r.id === reviewId ? { ...r, reply: replyText } : r
        )
      }));
      
      setReplyingTo(null);
      setReplyText('');
    } catch (err) {
      console.error('Failed to submit reply:', err);
      alert(t('common.error'));
    }
  };

  useEffect(() => {
    const fetchHotelDetails = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        const hotelData = await apiService.getHotelById(id);
        setHotel(hotelData);
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || err.message || t('common.error'));
      } finally {
        setLoading(false);
      }
    };

    fetchHotelDetails();
  }, [id, t]);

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
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center">
           <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
           <p className="text-slate-500 animate-pulse">Loading hotel details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 text-center border border-red-100 dark:border-red-900/30">
            <div className="text-red-500 mb-4 bg-red-50 dark:bg-red-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
              <Info className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{t('common.error')}</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
            <Button
              onClick={() => navigate('/')}
              variant="default"
              className="rounded-full px-8"
            >
              {t('common.back_home')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 text-center">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Hotel Not Found</h3>
            <Button onClick={() => navigate('/')} variant="default" className="rounded-full">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-12">
      {/* Success Message Toast */}
      {bookingSuccess && (
        <div className="fixed top-24 right-4 z-50 animate-slide-in-right">
          <div className="bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center backdrop-blur-md bg-opacity-90">
            <CheckCircle className="w-6 h-6 mr-3 flex-shrink-0" />
            <p className="font-medium text-lg">{t('common.success')}</p>
          </div>
        </div>
      )}

      {/* Hero Section & Gallery */}
      {/* Hero Section & Gallery */}
      <div className="relative h-[60vh] w-full bg-slate-900 group overflow-hidden">
        {hotel.images && hotel.images.length > 0 ? (
          <div className="h-full w-full">
            {/* Adaptive Grid based on image count */}
            {hotel.images.length === 1 && (
               <div className="w-full h-full relative">
                 <img src={hotel.images[0]} alt={hotel.name} className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-black/20" />
               </div>
            )}

            {hotel.images.length === 2 && (
              <div className="grid grid-cols-2 gap-1 h-full">
                 {hotel.images.map((img: string, i: number) => (
                   <div key={i} className="relative h-full overflow-hidden">
                      <img src={img} alt={`${hotel.name} ${i}`} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                   </div>
                 ))}
              </div>
            )}

            {hotel.images.length === 3 && (
               <div className="grid grid-cols-3 gap-1 h-full">
                  <div className="col-span-2 relative h-full overflow-hidden">
                     <img src={hotel.images[0]} alt={hotel.name} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                  </div>
                  <div className="col-span-1 grid grid-rows-2 gap-1 h-full">
                     {hotel.images.slice(1, 3).map((img: string, i: number) => (
                       <div key={i} className="relative h-full overflow-hidden">
                          <img src={img} alt={`${hotel.name} ${i+1}`} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                       </div>
                     ))}
                  </div>
               </div>
            )}

             {hotel.images.length === 4 && (
               <div className="grid grid-cols-2 md:grid-cols-4 gap-1 h-full">
                  <div className="col-span-2 md:col-span-2 relative h-full overflow-hidden">
                     <img src={hotel.images[0]} alt={hotel.name} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                  </div>
                  <div className="col-span-2 md:col-span-2 grid grid-cols-2 gap-1 h-full">
                     <div className="col-span-2 row-span-1 relative h-1/2 overflow-hidden">
                         <img src={hotel.images[1]} alt={hotel.name} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                     </div>
                     <div className="col-span-1 relative h-1/2 overflow-hidden">
                         <img src={hotel.images[2]} alt={hotel.name} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                     </div>
                      <div className="col-span-1 relative h-1/2 overflow-hidden">
                         <img src={hotel.images[3]} alt={hotel.name} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                     </div>
                  </div>
               </div>
            )}

            {hotel.images.length >= 5 && (
              <div className="grid grid-cols-4 grid-rows-2 gap-2 h-full p-2">
                <div className="col-span-2 row-span-2 relative overflow-hidden rounded-2xl cursor-pointer">
                  <img src={hotel.images[0]} alt={hotel.name} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60" />
                </div>
                {hotel.images.slice(1, 5).map((img: string, idx: number) => (
                  <div key={idx} className="col-span-1 row-span-1 relative overflow-hidden rounded-2xl cursor-pointer hidden md:block">
                    <img src={img} alt={`${hotel.name} - ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
                    <div className="absolute inset-0 bg-black/20 hover:bg-transparent transition-colors duration-300" />
                  </div>
                ))}
              </div>
            )}
            
             <div className="absolute bottom-6 right-6 z-20">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="rounded-full shadow-lg backdrop-blur-md bg-white/90 hover:bg-white text-slate-900"
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  View All Photos ({hotel.images.length})
                </Button>
             </div>
          </div>
        ) : (
          <div className="w-full h-full bg-slate-800 flex items-center justify-center">
            <Building2 className="w-32 h-32 text-slate-700" />
          </div>
        )}
        
        {/* Navigation & Actions */}
        <div className="absolute top-6 left-0 right-0 px-6 flex justify-between items-start z-30">
          <Button 
             variant="ghost" 
             size="sm" 
             onClick={() => navigate(-1)}
             className="rounded-full backdrop-blur-md bg-black/20 hover:bg-black/40 text-white border border-white/20 transition-all hover:pl-2"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="rounded-full backdrop-blur-md bg-black/20 hover:bg-black/40 text-white border border-white/20">
              <Share2 className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full backdrop-blur-md bg-black/20 hover:bg-black/40 text-white border border-white/20">
              <Heart className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Hotel Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 z-20 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent pointer-events-none">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-end">
             <div className="animate-slide-up">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <Badge className="bg-primary-500 hover:bg-primary-600 text-white border-none px-3 py-1">
                     Recommended
                  </Badge>
                   <div className="flex items-center bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="ml-1.5 text-white font-bold text-sm">
                       {hotel.reviews && hotel.reviews.length > 0
                        ? (hotel.reviews.reduce((acc: any, rev: any) => acc + rev.rating, 0) / hotel.reviews.length).toFixed(1)
                        : 'New'}
                    </span>
                    <span className="text-slate-300 text-xs ml-1.5 border-l border-white/20 pl-1.5">
                      {hotel.reviews?.length || 0} reviews
                    </span>
                  </div>
                </div>
                <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2 shadow-sm leading-tight">
                  {hotel.name}
                </h1>
                <div className="flex items-center text-slate-300 text-lg font-light">
                  <MapPin className="w-5 h-5 mr-2 text-primary-400" />
                  {hotel.location || 'Location not specified'}
                </div>
             </div>
             
             <div className="pointer-events-auto mt-6 md:mt-0">
                 {hotel.is_active && hotel.rooms && hotel.rooms.length > 0 && (
                  <Button 
                    size="lg" 
                    className="rounded-full text-lg px-8 h-14 shadow-xl shadow-primary-500/30 hover:shadow-primary-500/50 bg-white text-slate-900 hover:bg-slate-100 transition-all duration-300 hover:scale-105"
                    onClick={() => {
                      const element = document.getElementById('available-rooms');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Check Availability
                  </Button>
                )}
             </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-8 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column (Details) */}
          <div className="lg:col-span-2 space-y-8 animate-slide-up animate-delay-200">
            
            {/* About Section */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
              <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                <Info className="w-6 h-6 mr-3 text-primary-500" />
                About this hotel
              </h2>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                {hotel.description || 'No description available for this hotel.'}
              </p>
            </div>

            {/* Rooms Section */}
            <div id="available-rooms" className="space-y-6">
              <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4 flex items-center px-2">
                <Building2 className="w-6 h-6 mr-3 text-primary-500" />
                Available Rooms
              </h2>
              
              {hotel.rooms && Array.isArray(hotel.rooms) && hotel.rooms.length > 0 ? (
                <div className="space-y-6">
                  {hotel.rooms.map((room: any, index: number) => {
                     // Fallback images if no room image exists
                     const FALLBACK_ROOM_IMAGES = [
                       "https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                       "https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                       "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                       "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                       "https://images.unsplash.com/photo-1566665797739-1674de7a421a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                     ];
                     const roomImage = room.image_url || (room.images && room.images[0]) || FALLBACK_ROOM_IMAGES[index % FALLBACK_ROOM_IMAGES.length];

                     return (
                    <Card key={room.room_id} variant="interactive" className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white dark:bg-slate-900 group" style={{ animationDelay: `${index * 100}ms` }}>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                        {/* Room Image - Takes up 5 cols */}
                        <div className="md:col-span-5 relative h-64 md:h-auto overflow-hidden">
                              <img 
                                src={roomImage} 
                                alt={room.room_type}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            <div className="absolute top-4 left-4">
                               {room.availability ? (
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/90 text-white backdrop-blur-md shadow-sm">Available</span>
                                  ) : (
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/90 text-white backdrop-blur-md shadow-sm">Booked</span>
                                  )}
                            </div>
                        </div>
                        
                        {/* Room Details - Takes up 7 cols */}
                        <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-3">
                               <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 transition-colors">
                                 {room.room_type}
                               </h3>
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 leading-relaxed line-clamp-2">
                              {room.description || 'Experience comfort and luxury in our well-appointed rooms designed for your relaxation.'}
                            </p>
                            
                            {/* Amenities placeholders */}
                            <div className="flex gap-4 text-xs text-slate-500 dark:text-slate-400 mb-6">
                               <div className="flex items-center"><div className="w-1 h-1 bg-slate-400 rounded-full mr-2"></div>Free Wifi</div>
                               <div className="flex items-center"><div className="w-1 h-1 bg-slate-400 rounded-full mr-2"></div>King Bed</div>
                               <div className="flex items-center"><div className="w-1 h-1 bg-slate-400 rounded-full mr-2"></div>City View</div>
                            </div>
                          </div>
                          
                          <div className="flex items-end justify-between mt-auto">
                            <div>
                              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Per Night</p>
                              <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                                  {formatPrice(room.price)}
                                </span>
                                <span className="text-sm text-slate-400 line-through decoration-slate-400/50">
                                   {formatPrice(room.price * 1.2)}
                                </span>
                              </div>
                            </div>
                            {room.availability && (
                              <Button 
                                onClick={() => handleBookRoom(room)}
                                className="rounded-xl px-8 h-12 font-bold shadow-lg shadow-primary-500/20 hover:shadow-primary-500/40 transform hover:-translate-y-0.5 transition-all"
                              >
                                Book Now
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  )})}
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-12 text-center border dashed border-slate-300 dark:border-slate-700">
                  <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4 opacity-50" />
                  <p className="text-slate-500 dark:text-slate-400 font-medium">No rooms available at the moment.</p>
                </div>
              )}
            </div>

            {/* Reviews Section */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
              <div className="flex justify-between items-center mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
                <div>
                  <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center">
                    Guest Reviews
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                    What people are saying about their stay
                  </p>
                </div>
                <div className="flex flex-col items-end">
                   <div className="flex items-center">
                    <span className="text-3xl font-bold text-slate-900 dark:text-white mr-2">
                      {hotel.reviews && hotel.reviews.length > 0
                        ? (hotel.reviews.reduce((acc: any, rev: any) => acc + rev.rating, 0) / hotel.reviews.length).toFixed(1)
                        : 'New'}
                    </span>
                    <div className="flex text-yellow-500">
                       <Star className="w-6 h-6 fill-current" />
                    </div>
                   </div>
                   <span className="text-sm text-slate-500 dark:text-slate-400">
                     Based on {hotel.reviews ? hotel.reviews.length : 0} reviews
                   </span>
                </div>
              </div>

              <div className="space-y-8">
                {hotel.reviews && hotel.reviews.length > 0 ? (
                  hotel.reviews.map((review: any) => (
                    <div key={review.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 pb-8 last:pb-0 animate-fade-in">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-800/50 rounded-full flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-lg mr-4 shadow-sm">
                            {review.userName ? review.userName.charAt(0).toUpperCase() : 'G'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-lg">{review.userName || 'Guest'}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{formatDate(review.createdAt)}</p>
                          </div>
                        </div>
                        <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-900/30 px-3 py-1 rounded-full flex items-center">
                          <span className="font-bold text-yellow-700 dark:text-yellow-500 mr-1">{review.rating}</span>
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                        </div>
                      </div>
                      
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4 pl-16">
                        "{review.comment}"
                      </p>

                      {/* Owner Reply */}
                      {review.reply && (
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl ml-16 border border-slate-200 dark:border-slate-800 relative">
                          <div className="absolute -top-3 left-6 w-6 h-6 bg-slate-50 dark:bg-slate-800/50 border-t border-l border-slate-200 dark:border-slate-800 transform rotate-45"></div>
                          <div className="flex items-center mb-2">
                             <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center mr-2">
                               <Building2 className="w-3 h-3 text-slate-500" />
                             </div>
                             <p className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Response from Owner</p>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 text-sm">{review.reply}</p>
                        </div>
                      )}

                      {/* Reply Input (Owner Only) */}
                      {!review.reply && (currentUser?.role === 'admin' || (currentUser?.role === 'owner' && hotel.owner?.name === currentUser?.name)) && (
                        <div className="ml-16 mt-4">
                          {replyingTo === review.id ? (
                            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 animate-slide-down">
                              <textarea
                                className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm mb-3 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none"
                                placeholder="Write your reply..."
                                rows={3}
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                              />
                              <div className="flex justify-end gap-3">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setReplyingTo(null);
                                    setReplyText('');
                                  }}
                                >
                                  {t('common.cancel')}
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleReplySubmit(review.id)}
                                >
                                  Post Reply
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setReplyingTo(review.id)}
                              className="text-primary-600 hover:text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                            >
                              Reply to review
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                       <Star className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">No reviews yet. Be the first to share your experience!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column (Sidebar) */}
          <div className="space-y-8 lg:sticky lg:top-24 h-fit animate-slide-up animate-delay-300">
            {/* Owner Info */}
            {hotel.owner && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2 text-primary-500" />
                  Host
                </h2>
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-500 font-bold text-lg mr-3">
                    {hotel.owner.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{hotel.owner.name}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-wide">Property Owner</p>
                  </div>
                </div>
                {hotel.owner.contact && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl flex items-center text-sm text-slate-600 dark:text-slate-400">
                    <Info className="w-4 h-4 mr-2 text-slate-400" />
                    {hotel.owner.contact}
                  </div>
                )}
              </div>
            )}

            {/* Stats */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 text-sm">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Property Stats</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400 flex items-center">
                    <Building2 className="w-4 h-4 mr-2" /> Total Rooms
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">{hotel.totalRooms || 0}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400 flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" /> Total Bookings
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">{hotel.totalBookings || 0}</span>
                </div>
                {(hotel.createdAt || hotel.updatedAt) && (
                  <div className="pt-2 text-xs text-slate-400 space-y-1">
                    {hotel.createdAt && (
                      <p>Listed since: {formatDate(hotel.createdAt)}</p>
                    )}
                    {hotel.updatedAt && (
                      <p>Last updated: {formatDate(hotel.updatedAt)}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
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
