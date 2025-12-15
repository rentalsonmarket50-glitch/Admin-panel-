import { useEffect, useState } from 'react';
import { Bell, MessageSquare, Home, Check, CheckCheck, Trash2, Eye } from 'lucide-react';
import { notificationsApi, getRelativeTime } from '../../utils/notificationApi';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { Link } from 'react-router-dom';

export function Notifications() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'property_query' | 'general_query'>('all');

  useEffect(() => {
    loadNotifications();
    // Auto-delete old notifications on component mount
    notificationsApi.autoDeleteOld();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const result = await notificationsApi.getAll();
      setNotifications(result.data);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    await notificationsApi.markAsRead(id);
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  const handleMarkAllAsRead = async () => {
    await notificationsApi.markAllAsRead();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleDelete = async (id: string) => {
    await notificationsApi.delete(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const filteredNotifications = filter === 'all'
    ? notifications
    : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <h1>Notifications</h1>
        <SkeletonLoader type="card" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-gray-900">Notifications</h1>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-600 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:scale-105 transition-all duration-200"
          >
            <CheckCheck className="w-5 h-5" />
            Mark All as Read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-2">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              filter === 'all'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            All Notifications
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              filter === 'all' ? 'bg-white/20' : 'bg-gray-200'
            }`}>
              {notifications.length}
            </span>
          </button>
          <button
            onClick={() => setFilter('property_query')}
            className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              filter === 'property_query'
                ? 'bg-gradient-to-r from-green-600 to-green-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Property Queries
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              filter === 'property_query' ? 'bg-white/20' : 'bg-gray-200'
            }`}>
              {notifications.filter(n => n.type === 'property_query').length}
            </span>
          </button>
          <button
            onClick={() => setFilter('general_query')}
            className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              filter === 'general_query'
                ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            General Queries
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              filter === 'general_query' ? 'bg-white/20' : 'bg-gray-200'
            }`}>
              {notifications.filter(n => n.type === 'general_query').length}
            </span>
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Notifications</h3>
            <p className="text-gray-500">You don't have any notifications yet</p>
          </div>
        ) : (
          filteredNotifications.map((notification, index) => (
            <div
              key={notification.id}
              className={`bg-white rounded-2xl border-2 transition-all duration-200 hover:shadow-lg group ${
                notification.isRead
                  ? 'border-gray-200'
                  : 'border-indigo-200 bg-indigo-50/30 shadow-md'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="p-5">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                    notification.type === 'property_query'
                      ? 'bg-gradient-to-br from-green-500 to-emerald-500'
                      : 'bg-gradient-to-br from-orange-500 to-amber-500'
                  } shadow-lg`}>
                    {notification.type === 'property_query' ? (
                      <Home className="w-6 h-6 text-white" />
                    ) : (
                      <MessageSquare className="w-6 h-6 text-white" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">
                          {notification.title}
                        </h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {notification.message}
                        </p>
                      </div>
                      {!notification.isRead && (
                        <div className="w-3 h-3 bg-indigo-600 rounded-full flex-shrink-0 mt-1.5 animate-pulse"></div>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                      <span>{notification.date}</span>
                      <span>{notification.time}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-indigo-600 font-medium">{getRelativeTime(notification.date)}</span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Link
                        to={notification.type === 'property_query' ? '/property-queries' : '/general-queries'}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 font-medium text-sm transition-all duration-200 hover:scale-105"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </Link>
                      {!notification.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 font-medium text-sm transition-all duration-200 hover:scale-105"
                        >
                          <Check className="w-4 h-4" />
                          Mark as Read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notification.id)}
                        className="ml-auto p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 p-4">
        <div className="flex items-center gap-3">
          <Bell className="w-5 h-5 text-blue-600" />
          <p className="text-sm text-blue-900">
            <span className="font-semibold">Auto-cleanup enabled:</span> Notifications older than 30 days are automatically removed to keep your inbox clean.
          </p>
        </div>
      </div>
    </div>
  );
}