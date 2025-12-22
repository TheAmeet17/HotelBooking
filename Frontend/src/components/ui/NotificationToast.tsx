import React, { useEffect, useState } from 'react';
import { useNotifications } from '@/contexts/NotificationContext';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/utils';

export const NotificationToast: React.FC = () => {
  const { notifications, removeNotification } = useNotifications();
  const [visibleNotifications, setVisibleNotifications] = useState<string[]>([]);

  useEffect(() => {
    // Show new notifications
    const newNotifications = notifications
      .filter(n => !visibleNotifications.includes(n.id))
      .map(n => n.id);
    
    if (newNotifications.length > 0) {
      setVisibleNotifications(prev => [...prev, ...newNotifications]);
      
      // Auto-remove notifications after 5 seconds
      newNotifications.forEach(id => {
        setTimeout(() => {
          removeNotification(id);
          setVisibleNotifications(prev => prev.filter(nId => nId !== id));
        }, 5000);
      });
    }
  }, [notifications, visibleNotifications, removeNotification]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-success-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-warning-500" />;
      default:
        return <Info className="h-5 w-5 text-primary-500" />;
    }
  };

  const getStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-success-50/90 border-success-200 dark:bg-success-900/20 dark:border-success-900/50';
      case 'error':
        return 'bg-red-50/90 border-red-200 dark:bg-red-900/20 dark:border-red-900/50';
      case 'warning':
        return 'bg-warning-50/90 border-warning-200 dark:bg-warning-900/20 dark:border-warning-900/50';
      default:
        return 'bg-primary-50/90 border-primary-200 dark:bg-primary-900/20 dark:border-primary-900/50';
    }
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-[60] space-y-3 pointer-events-none">
      {notifications
        .filter(n => visibleNotifications.includes(n.id))
        .map((notification) => (
          <div
            key={notification.id}
            className={cn(
              'max-w-sm w-full backdrop-blur-md shadow-lg rounded-xl pointer-events-auto border transition-all duration-300 animate-slide-in-right transform hover:scale-[1.02]',
              getStyles(notification.type)
            )}
            role="alert"
          >
            <div className="p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5">
                  {getIcon(notification.type)}
                </div>
                <div className="ml-3 w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {notification.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {notification.message}
                  </p>
                </div>
                <div className="ml-4 flex-shrink-0 flex">
                  <button
                    className="rounded-lg inline-flex text-slate-400 hover:text-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 bg-transparent hover:bg-black/5 dark:hover:bg-white/10 p-1 transition-colors"
                    onClick={() => {
                      removeNotification(notification.id);
                      setVisibleNotifications(prev => 
                        prev.filter(id => id !== notification.id)
                      );
                    }}
                  >
                    <span className="sr-only">Close</span>
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
            {/* Progress bar animation could go here if implemented in global styles */}
          </div>
        ))}
    </div>
  );
};
