import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Clock } from 'lucide-react';

export const OwnerBookingsPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="relative rounded-3xl overflow-hidden mb-8 shadow-2xl animate-fade-in group">
           <div className="absolute inset-0">
             <img 
               src="https://images.unsplash.com/photo-1566665797739-1674de7a421a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
               alt="Guest Experience" 
               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-purple-900/90 via-purple-900/70 to-slate-900/50" />
           </div>
           
           <div className="relative z-10 p-8 md:p-12 flex flex-col justify-center min-h-[200px]">
              <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                    <Calendar className="w-6 h-6 text-white" />
                 </div>
                 <span className="text-white/80 font-medium tracking-wide uppercase text-sm">Reservations</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2 shadow-sm">
                Hotel <span className="text-purple-200">Bookings</span>
              </h1>
              <p className="text-purple-50 text-lg md:text-xl max-w-xl leading-relaxed">
                Manage upcoming stays and ensure a seamless experience for your guests.
              </p>
           </div>
        </div>
        
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-16 text-center animate-fade-in text-slate-500 dark:text-slate-400">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <Calendar className="h-10 w-10 text-primary-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Bookings Management</h2>
          <p className="max-w-md mx-auto mb-6">Comprehensive booking management for hotel owners is coming soon. You can currently view recent bookings on your dashboard.</p>
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-sm font-medium">
            <Clock className="w-4 h-4 mr-2" />
            Coming Soon
          </div>
        </div>
      </div>
    </div>
  );
};
