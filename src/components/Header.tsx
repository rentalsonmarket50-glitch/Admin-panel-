import { Link } from 'react-router-dom';
import { Menu, Bell, User, Search, Settings, Home, MessageSquare, Eye } from 'lucide-react';
import { useEffect, useState } from 'react';
import { notificationsApi, getRelativeTime } from '../utils/notificationApi';

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadNotifications();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const result = await notificationsApi.getRecent(5);
      setNotifications(result.data);
      setUnreadCount(result.unreadCount);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    await notificationsApi.markAsRead(id);
    loadNotifications();
  };

  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-200/80 shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          {/* Search Bar */}
          <div className="hidden md:flex items-center flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search properties, queries, brokers..."
                className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 rounded-xl hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-all duration-200 group"
            >
              <Bell className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
              {unreadCount > 0 && (
                <>
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="absolute top-1.5 right-1.5 w-3 h-3 bg-red-400 rounded-full animate-ping" />
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs flex items-center justify-center rounded-full font-semibold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                </>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <>
                <div 
                  className="fixed inset-0 z-20"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-2xl border border-gray-200 shadow-2xl z-30 animate-scaleIn overflow-hidden">
                  {/* Header */}
                  <div className="px-5 py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Notifications</h3>
                      {unreadCount > 0 && (
                        <span className="px-2.5 py-0.5 bg-white/20 rounded-full text-xs font-semibold">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Notifications List */}
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 text-sm">No notifications</p>
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((notification) => (
                        <div
                          key={notification.id}
                          className={`px-5 py-4 border-b border-gray-100 hover:bg-indigo-50 transition-colors cursor-pointer ${
                            !notification.isRead ? 'bg-indigo-50/50' : ''
                          }`}
                          onClick={() => handleMarkAsRead(notification.id)}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                              notification.type === 'property_query'
                                ? 'bg-green-100'
                                : 'bg-orange-100'
                            }`}>
                              {notification.type === 'property_query' ? (
                                <Home className="w-5 h-5 text-green-600" />
                              ) : (
                                <MessageSquare className="w-5 h-5 text-orange-600" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 mb-1">
                                {notification.title}
                              </p>
                              <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                                {notification.message}
                              </p>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-indigo-600 font-medium">
                                  {getRelativeTime(notification.date)}
                                </span>
                                {!notification.isRead && (
                                  <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Footer */}
                  {notifications.length > 0 && (
                    <Link
                      to="/notifications"
                      onClick={() => setShowNotifications(false)}
                      className="block px-5 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-center font-semibold text-white hover:from-indigo-700 hover:to-indigo-600 transition-all duration-200 shadow-inner"
                    >
                      View All Notifications
                      {notifications.length > 5 && (
                        <span className="ml-2 px-2 py-0.5 bg-white/20 rounded-full text-xs">
                          +{notifications.length - 5} more
                        </span>
                      )}
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
          
          {/* Settings */}
          <button className="p-2.5 rounded-xl hover:bg-gray-100 text-gray-600 hover:text-gray-900 transition-all duration-200 group hidden md:block">
            <Settings className="w-5 h-5 transition-transform duration-200 group-hover:rotate-90" />
          </button>
          
          {/* Divider */}
          <div className="h-8 w-px bg-gray-200" />
          
          {/* Profile */}
          <Link 
            to="/profile"
            className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-all duration-200 group"
          >
            <div className="relative">
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/30 transition-all duration-200 group-hover:scale-105">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
            </div>
            <div className="hidden md:block">
              <div className="text-sm font-medium text-gray-900">Admin User</div>
              <div className="text-xs text-gray-500">admin@property.com</div>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}