import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { Button } from '@/components/ui/Button';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { CurrencySwitcher } from '@/components/common/CurrencySwitcher';
import { 
  Search, 
  Bell, 
  User, 
  LogOut, 
  Settings, 
  Home,
  Building2,
  Shield,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/utils';

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsUserMenuOpen(false);
  };

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Search Hotels', href: '/search', icon: Search },
  ];

  const userNavigation = user?.role === 'customer' ? [
    { name: 'Dashboard', href: '/user/dashboard', icon: User },
  ] : user?.role === 'owner' ? [
    { name: 'Dashboard', href: '/owner/dashboard', icon: User },
    { name: 'My Hotels', href: '/owner/hotels', icon: Building2 },
    { name: 'Bookings', href: '/owner/bookings', icon: Building2 },
    { name: 'Revenue', href: '/owner/revenue', icon: Settings },
  ] : user?.role === 'admin' ? [
    { name: 'Dashboard', href: '/admin/dashboard', icon: Shield },
    { name: 'Users', href: '/admin/users', icon: User },
    { name: 'Hotels', href: '/admin/hotels', icon: Building2 },
  ] : [];

  const isHeroPage = ['/', '/login', '/register', '/search'].includes(location.pathname);
  const isTransparent = isHeroPage && !scrolled;

  const textColorClass = isTransparent 
    ? "text-white drop-shadow-md" 
    : "text-slate-600 dark:text-slate-300";

  const hoverColorClass = isTransparent
    ? "hover:bg-white/10 hover:text-white"
    : "hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-primary-600";

  return (
    <header 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
        scrolled 
          ? "bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-slate-200 dark:border-slate-800 shadow-sm" 
          : "bg-transparent border-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center group">
              <div className="h-10 w-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:scale-105 transition-transform duration-200">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <span className={cn(
                "ml-3 text-2xl font-display font-bold bg-clip-text transition-colors",
                isTransparent ? "text-white drop-shadow-md" : "text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300"
              )}>
                NepStay
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                      : cn(textColorClass, hoverColorClass)
                  )}
                >
                  <item.icon className={cn("h-4 w-4 mr-2", isActive && "fill-current")} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Global Switchers (Desktop) */}
            <div className={`hidden md:flex items-center space-x-2 mr-2 ${isTransparent ? 'text-white' : ''}`}>
              <CurrencySwitcher />
              <LanguageSwitcher />
            </div>

            {/* Search Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/search')}
              className={cn("hidden sm:flex rounded-full", hoverColorClass)}
            >
              <Search className={cn("h-5 w-5", textColorClass)} />
            </Button>

            {/* Notifications */}
            {isAuthenticated && (
              <Button
                variant="ghost"
                size="icon"
                className={cn("relative rounded-full", hoverColorClass)}
                onClick={() => navigate('/notifications')}
              >
                <Bell className={cn("h-5 w-5", textColorClass)} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse" />
                )}
              </Button>
            )}

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="relative ml-2">
                <Button
                  variant="ghost"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className={cn(
                    "flex items-center space-x-2 pl-2 pr-4 py-1.5 rounded-full border transition-all",
                    isTransparent 
                      ? "bg-white/10 border-white/20 hover:bg-white/20 text-white backdrop-blur-sm"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700"
                  )}
                >
                  <div className="h-7 w-7 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                  </div>
                  <span className={cn(
                    "text-sm font-medium max-w-[100px] truncate",
                    isTransparent ? "text-white" : "text-slate-700 dark:text-slate-200"
                  )}>
                    {user?.name?.split(' ')[0]}
                  </span>
                </Button>

                {/* User Dropdown */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl z-50 border border-slate-100 dark:border-slate-800 animate-scale-in overflow-hidden">
                    <div className="px-6 py-4 bg-gradient-to-br from-primary-50 to-indigo-50 dark:from-primary-900/20 dark:to-indigo-900/20 border-b border-primary-100 dark:border-primary-900/30">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {user?.name}
                      </p>
                      <p className="text-xs text-primary-600 dark:text-primary-400 capitalize mt-0.5 font-medium">
                        {user?.role}
                      </p>
                    </div>
                    <div className="py-2">
                      {userNavigation.map((item) => (
                        <Link
                          key={item.name}
                          to={item.href}
                          className="flex items-center px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <item.icon className="h-4 w-4 mr-3" />
                          {item.name}
                        </Link>
                      ))}
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Button
                  variant="ghost"
                  onClick={() => navigate('/login')}
                  className={cn("hidden sm:inline-flex", isTransparent ? "text-white hover:bg-white/10" : "")}
                >
                  Sign in
                </Button>
                <Button
                  onClick={() => navigate('/register')}
                  className="rounded-full shadow-lg shadow-primary-500/25"
                >
                  Sign up
                </Button>
              </div>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className={cn("md:hidden ml-2", hoverColorClass)}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className={cn("h-6 w-6", textColorClass)} />
              ) : (
                <Menu className={cn("h-6 w-6", textColorClass)} />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 py-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-b-2xl shadow-lg absolute left-0 right-0 animate-slide-down">
            <div className="flex items-center justify-between px-4 mb-4">
                <CurrencySwitcher />
                <LanguageSwitcher />
            </div>
            <div className="space-y-1 px-2">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      'flex items-center px-4 py-3 rounded-xl text-base font-medium transition-all',
                      isActive
                        ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/20'
                        : 'text-slate-700 dark:text-slate-300 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    {item.name}
                  </Link>
                );
              })}
              
              {isAuthenticated && (
                <>
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-4 px-2">
                    <p className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Account
                    </p>
                    {userNavigation.map((item) => (
                      <Link
                        key={item.name}
                        to={item.href}
                        className="flex items-center px-4 py-3 rounded-xl text-base font-medium text-slate-700 dark:text-slate-300 hover:text-primary-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <item.icon className="h-5 w-5 mr-3" />
                        {item.name}
                      </Link>
                    ))}
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-3 rounded-xl text-base font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 mt-2"
                    >
                      <LogOut className="h-5 w-5 mr-3" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
