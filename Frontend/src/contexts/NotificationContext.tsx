import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Notification, NotificationContextType } from '@/types';
import { apiService } from '@/services/api';
import { useAuth } from './AuthContext';

// Notification state interface
interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

// Notification action types
type NotificationAction =
  | { type: 'NOTIFICATIONS_LOADING' }
  | { type: 'NOTIFICATIONS_SUCCESS'; payload: Notification[] }
  | { type: 'NOTIFICATIONS_ERROR'; payload: string }
  | { type: 'NOTIFICATION_ADD'; payload: Notification }
  | { type: 'NOTIFICATION_MARK_READ'; payload: string }
  | { type: 'NOTIFICATIONS_MARK_ALL_READ' }
  | { type: 'NOTIFICATION_REMOVE'; payload: string };

// Initial state
const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

// Notification reducer
const notificationReducer = (state: NotificationState, action: NotificationAction): NotificationState => {
  switch (action.type) {
    case 'NOTIFICATIONS_LOADING':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'NOTIFICATIONS_SUCCESS':
      const notificationsArray = Array.isArray(action.payload) ? action.payload : [];
      return {
        ...state,
        notifications: notificationsArray,
        unreadCount: notificationsArray.filter(n => !n.isRead).length,
        isLoading: false,
        error: null,
      };
    case 'NOTIFICATIONS_ERROR':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    case 'NOTIFICATION_ADD':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      };
    case 'NOTIFICATION_MARK_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload
            ? { ...notification, isRead: true }
            : notification
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      };
    case 'NOTIFICATIONS_MARK_ALL_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification => ({
          ...notification,
          isRead: true,
        })),
        unreadCount: 0,
      };
    case 'NOTIFICATION_REMOVE':
      return {
        ...state,
        notifications: state.notifications.filter(
          notification => notification.id !== action.payload
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      };
    default:
      return state;
  }
};

// Create context
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Notification provider component
interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);
  
  // Safe auth check - don't load notifications during initialization
  let isAuthenticated = false;
  try {
    const auth = useAuth();
    isAuthenticated = auth?.isAuthenticated || false;
  } catch (error) {
    // AuthContext not available yet
    isAuthenticated = false;
  }

  // Load notifications only after authentication is stable
  useEffect(() => {
    if (!isAuthenticated) {
      dispatch({ type: 'NOTIFICATIONS_SUCCESS', payload: [] });
      return;
    }

    // Delay loading to ensure auth is fully ready
    const timeoutId = setTimeout(() => {
      loadNotifications();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [isAuthenticated]);

  // Set up polling for new notifications
  useEffect(() => {
    if (!isAuthenticated) return;

    const pollInterval = setInterval(() => {
      loadNotifications();
    }, 60000); // Poll every 60 seconds

    return () => clearInterval(pollInterval);
  }, [isAuthenticated]);

  // Load notifications from API
  const loadNotifications = async (): Promise<void> => {
    try {
      dispatch({ type: 'NOTIFICATIONS_LOADING' });
      const notifications = await apiService.getNotifications();
      dispatch({ type: 'NOTIFICATIONS_SUCCESS', payload: notifications });
    } catch (error: any) {
      console.error('Failed to load notifications:', error);
      // Silently fail - don't break the app if notifications fail to load
      dispatch({ 
        type: 'NOTIFICATIONS_SUCCESS', 
        payload: [] 
      });
    }
  };

  // Add notification locally
  const addNotification = (notification: Omit<Notification, 'id' | 'userId' | 'createdAt'>): void => {
    const newNotification: Notification = {
      ...notification,
      id: `temp-${Date.now()}`,
      userId: '', // Will be set by the backend
      createdAt: new Date().toISOString(),
      isRead: notification.isRead !== undefined ? notification.isRead : false,
    };
    dispatch({ type: 'NOTIFICATION_ADD', payload: newNotification });
  };

  // Mark notification as read
  const markAsRead = async (notificationId: string): Promise<void> => {
    try {
      await apiService.markNotificationAsRead(notificationId);
      dispatch({ type: 'NOTIFICATION_MARK_READ', payload: notificationId });
    } catch (error: any) {
      console.error('Failed to mark notification as read:', error);
      // Still update local state for better UX
      dispatch({ type: 'NOTIFICATION_MARK_READ', payload: notificationId });
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async (): Promise<void> => {
    try {
      await apiService.markAllNotificationsAsRead();
      dispatch({ type: 'NOTIFICATIONS_MARK_ALL_READ' });
    } catch (error: any) {
      console.error('Failed to mark all notifications as read:', error);
      // Still update local state for better UX
      dispatch({ type: 'NOTIFICATIONS_MARK_ALL_READ' });
    }
  };

  // Remove notification
  const removeNotification = (notificationId: string): void => {
    dispatch({ type: 'NOTIFICATION_REMOVE', payload: notificationId });
  };

  // Context value
  const value: NotificationContextType = {
    notifications: state.notifications,
    unreadCount: state.unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook to use notification context
export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// Hook for showing toast notifications
export const useToast = () => {
  const { addNotification } = useNotifications();

  const showToast = (
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info'
  ) => {
    addNotification({
      title,
      message,
      type,
      isRead: false,
    });
  };

  const showSuccess = (message: string, title: string = 'Success') => {
    showToast(title, message, 'success');
  };

  const showError = (message: string, title: string = 'Error') => {
    showToast(title, message, 'error');
  };

  const showWarning = (message: string, title: string = 'Warning') => {
    showToast(title, message, 'warning');
  };

  const showInfo = (message: string, title: string = 'Info') => {
    showToast(title, message, 'info');
  };

  return {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};

export default NotificationContext;
