// Notification API - Handles query notifications with 30-day auto-delete
import { supabase } from './supabase-client';

// Helper function to get relative time
export const getRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
  return `${Math.floor(diffInSeconds / 2592000)} months ago`;
};

export const notificationsApi = {
  // Get all notifications (automatically filters last 30 days)
  getAll: async () => {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Get property query notifications
      const { data: propertyQueryNotifs } = await supabase
        .from('property_queries')
        .select('id, customer_name, property_type, location, created_at, is_read')
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: false });

      // Get general query notifications
      const { data: generalQueryNotifs } = await supabase
        .from('general_queries')
        .select('id, name, subject, created_at, is_read')
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: false });

      // Format property query notifications
      const formattedPropertyQueries = (propertyQueryNotifs || []).map((query: any) => ({
        id: `pq_${query.id}`,
        type: 'property_query',
        title: 'New Property Query',
        message: `${query.customer_name || 'A customer'} is looking for ${query.property_type || 'property'} in ${query.location || 'location'}`,
        queryId: query.id,
        date: new Date(query.created_at).toISOString().split('T')[0],
        time: new Date(query.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        isRead: query.is_read || false,
        createdAt: query.created_at,
      }));

      // Format general query notifications
      const formattedGeneralQueries = (generalQueryNotifs || []).map((query: any) => ({
        id: `gq_${query.id}`,
        type: 'general_query',
        title: 'New General Query',
        message: `${query.name || 'A customer'} submitted a general inquiry${query.subject ? ` about ${query.subject}` : ''}`,
        queryId: query.id,
        date: new Date(query.created_at).toISOString().split('T')[0],
        time: new Date(query.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        isRead: query.is_read || false,
        createdAt: query.created_at,
      }));

      // Combine and sort all notifications
      const allNotifications = [...formattedPropertyQueries, ...formattedGeneralQueries]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return {
        data: allNotifications,
        total: allNotifications.length,
        unreadCount: allNotifications.filter(n => !n.isRead).length,
      };
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return {
        data: [],
        total: 0,
        unreadCount: 0,
      };
    }
  },
  
  // Get unread count
  getUnreadCount: async () => {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Get unread property queries count
      const { count: propertyQueriesUnread } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thirtyDaysAgo.toISOString())
        .eq('is_read', false);

      // Get unread general queries count
      const { count: generalQueriesUnread } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thirtyDaysAgo.toISOString())
        .eq('is_read', false);

      return (propertyQueriesUnread || 0) + (generalQueriesUnread || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
      return 0;
    }
  },
  
  // Get recent notifications (for dropdown)
  getRecent: async (limit: number = 5) => {
    try {
      const result = await notificationsApi.getAll();
      return {
        data: result.data.slice(0, limit),
        unreadCount: result.unreadCount,
      };
    } catch (error) {
      console.error('Error fetching recent notifications:', error);
      return {
        data: [],
        unreadCount: 0,
      };
    }
  },
  
  // Mark as read
  markAsRead: async (id: string) => {
    try {
      const [type, queryId] = id.split('_');
      const table = type === 'pq' ? 'property_queries' : 'general_queries';

      const { error } = await supabase
        .from(table)
        .update({ is_read: true })
        .eq('id', parseInt(queryId));

      if (error) throw error;

      console.log(`Marked notification ${id} as read`);
      return { success: true };
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return { success: false };
    }
  },
  
  // Mark all as read
  markAllAsRead: async () => {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Mark all property queries as read
      await supabase
        .from('property_queries')
        .update({ is_read: true })
        .gte('created_at', thirtyDaysAgo.toISOString())
        .eq('is_read', false);

      // Mark all general queries as read
      await supabase
        .from('general_queries')
        .update({ is_read: true })
        .gte('created_at', thirtyDaysAgo.toISOString())
        .eq('is_read', false);

      console.log('Marked all notifications as read');
      return { success: true };
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return { success: false };
    }
  },
  
  // Delete notification
  delete: async (id: string) => {
    try {
      // We don't actually delete queries, just mark them as read or archived
      // For now, we'll just mark as read
      await notificationsApi.markAsRead(id);
      console.log(`Deleted notification ${id}`);
      return { success: true };
    } catch (error) {
      console.error('Error deleting notification:', error);
      return { success: false };
    }
  },
  
  // Auto-delete old notifications (> 30 days)
  // This is handled by database triggers/events, but we keep the API for compatibility
  autoDeleteOld: async () => {
    try {
      // The database has auto-cleanup events configured in schema.sql
      // This is just a placeholder for manual trigger if needed
      console.log('Auto-delete is handled by database events');
      return { success: true, deletedCount: 0 };
    } catch (error) {
      console.error('Error in auto-delete:', error);
      return { success: false, deletedCount: 0 };
    }
  },
};
