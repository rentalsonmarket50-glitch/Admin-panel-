// Dashboard Statistics API with Real Database Integration
import { supabase } from './supabase-client';

// Helper function to get date ranges
const getDateRange = (filter: 'last30days' | 'thismonth' | 'thisyear') => {
  const now = new Date();
  let startDate = new Date();
  
  switch (filter) {
    case 'last30days':
      startDate.setDate(now.getDate() - 30);
      break;
    case 'thismonth':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'thisyear':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
  }
  
  return { 
    startDate: startDate.toISOString(), 
    endDate: now.toISOString() 
  };
};

// Format date for SQL
const formatDateForSQL = (date: Date) => {
  return date.toISOString().split('T')[0];
};

export const dashboardApi = {
  // Property Statistics
  getPropertyStats: async () => {
    try {
      // Get total properties count
      const { count: totalAdded } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true });

      // Get published properties count (Active status)
      const { count: published } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Active');

      // Get unpublished properties count (Inactive status)
      const { count: unpublished } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Inactive');

      // Get this month's count
      const thisMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const { count: thisMonth } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thisMonthStart.toISOString());

      // Get last month's count
      const lastMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
      const lastMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0);
      const { count: lastMonth } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', lastMonthStart.toISOString())
        .lte('created_at', lastMonthEnd.toISOString());

      const growth = lastMonth && lastMonth > 0 
        ? ((((thisMonth || 0) - lastMonth) / lastMonth) * 100).toFixed(1)
        : '0';

      return {
        totalAdded: totalAdded || 0,
        published: published || 0,
        unpublished: unpublished || 0,
        thisMonth: thisMonth || 0,
        lastMonth: lastMonth || 0,
        growth,
      };
    } catch (error) {
      console.error('Error fetching property stats:', error);
      return {
        totalAdded: 0,
        published: 0,
        unpublished: 0,
        thisMonth: 0,
        lastMonth: 0,
        growth: '0',
      };
    }
  },

  // Property Queries Statistics
  getPropertyQueriesStats: async (filter: 'last30days' | 'thismonth' | 'thisyear' = 'thismonth') => {
    try {
      const { startDate, endDate } = getDateRange(filter);

      // Get total count in date range
      const { count: total } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      // Get count by status
      const { count: newCount } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'new')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      const { count: inProgress } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'in_progress')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      const { count: contacted } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'contacted')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      const { count: converted } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'converted')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      const { count: closed } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'closed')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      // Get this month and last month for growth calculation
      const thisMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const { count: thisMonth } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thisMonthStart.toISOString());

      const lastMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
      const lastMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0);
      const { count: lastMonth } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', lastMonthStart.toISOString())
        .lte('created_at', lastMonthEnd.toISOString());

      const growth = lastMonth && lastMonth > 0 
        ? ((((thisMonth || 0) - lastMonth) / lastMonth) * 100).toFixed(1)
        : '0';

      return {
        total: total || 0,
        new: newCount || 0,
        inProgress: inProgress || 0,
        contacted: contacted || 0,
        converted: converted || 0,
        closed: closed || 0,
        thisMonth: thisMonth || 0,
        lastMonth: lastMonth || 0,
        growth,
      };
    } catch (error) {
      console.error('Error fetching property queries stats:', error);
      return {
        total: 0,
        new: 0,
        inProgress: 0,
        contacted: 0,
        converted: 0,
        closed: 0,
        thisMonth: 0,
        lastMonth: 0,
        growth: '0',
      };
    }
  },

  // General Queries Statistics
  getGeneralQueriesStats: async (filter: 'last30days' | 'thismonth' | 'thisyear' = 'thismonth') => {
    try {
      const { startDate, endDate } = getDateRange(filter);

      // Get total count in date range
      const { count: total } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      // Get count by status
      const { count: newCount } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'new')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      const { count: inProgress } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'in_progress')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      const { count: resolved } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'resolved')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      const { count: closed } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'closed')
        .gte('created_at', startDate)
        .lte('created_at', endDate);

      // Get this month and last month for growth calculation
      const thisMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const { count: thisMonth } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thisMonthStart.toISOString());

      const lastMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
      const lastMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0);
      const { count: lastMonth } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', lastMonthStart.toISOString())
        .lte('created_at', lastMonthEnd.toISOString());

      const growth = lastMonth && lastMonth > 0 
        ? ((((thisMonth || 0) - lastMonth) / lastMonth) * 100).toFixed(1)
        : '0';

      return {
        total: total || 0,
        new: newCount || 0,
        inProgress: inProgress || 0,
        resolved: resolved || 0,
        closed: closed || 0,
        thisMonth: thisMonth || 0,
        lastMonth: lastMonth || 0,
        growth,
      };
    } catch (error) {
      console.error('Error fetching general queries stats:', error);
      return {
        total: 0,
        new: 0,
        inProgress: 0,
        resolved: 0,
        closed: 0,
        thisMonth: 0,
        lastMonth: 0,
        growth: '0',
      };
    }
  },

  // Trend Data - Combined Properties, Property Queries, and General Queries
  getTrendData: async (filter: 'last30days' | 'thismonth' | 'thisyear' = 'thismonth') => {
    try {
      const { startDate } = getDateRange(filter);
      const now = new Date();
      
      // For yearly view, we need monthly aggregation
      if (filter === 'thisyear') {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        const monthlyData: any[] = [];

        for (let month = 0; month < 12; month++) {
          const monthStart = new Date(now.getFullYear(), month, 1);
          const monthEnd = new Date(now.getFullYear(), month + 1, 0, 23, 59, 59);
          
          // Get properties count for this month
          const { count: properties } = await supabase
            .from('properties')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', monthStart.toISOString())
            .lte('created_at', monthEnd.toISOString());

          // Get property queries count for this month
          const { count: propertyQueries } = await supabase
            .from('property_queries')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', monthStart.toISOString())
            .lte('created_at', monthEnd.toISOString());

          // Get general queries count for this month
          const { count: generalQueries } = await supabase
            .from('general_queries')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', monthStart.toISOString())
            .lte('created_at', monthEnd.toISOString());

          monthlyData.push({
            date: monthStart.toLocaleString('default', { month: 'short' }),
            properties: properties || 0,
            propertyQueries: propertyQueries || 0,
            generalQueries: generalQueries || 0,
          });
        }

        return monthlyData;
      }

      // For daily view (last 30 days or this month)
      const days = filter === 'thismonth' ? now.getDate() : 30;
      const dailyData: any[] = [];

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        // Get properties count for this day
        const { count: properties } = await supabase
          .from('properties')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', date.toISOString())
          .lt('created_at', nextDate.toISOString());

        // Get property queries count for this day
        const { count: propertyQueries } = await supabase
          .from('property_queries')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', date.toISOString())
          .lt('created_at', nextDate.toISOString());

        // Get general queries count for this day
        const { count: generalQueries } = await supabase
          .from('general_queries')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', date.toISOString())
          .lt('created_at', nextDate.toISOString());

        dailyData.push({
          date: formatDateForSQL(date),
          properties: properties || 0,
          propertyQueries: propertyQueries || 0,
          generalQueries: generalQueries || 0,
        });
      }

      return dailyData;
    } catch (error) {
      console.error('Error fetching trend data:', error);
      return [];
    }
  },

  // Overview Stats
  getOverviewStats: async () => {
    try {
      // Get total properties
      const { count: totalProperties } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true });

      // Get active listings (published)
      const { count: activeListings } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'published');

      // Get total queries (property + general)
      const { count: propertyQueriesCount } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true });

      const { count: generalQueriesCount } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true });

      const totalQueries = (propertyQueriesCount || 0) + (generalQueriesCount || 0);

      // Get total brokers
      const { count: totalBrokers } = await supabase
        .from('brokers')
        .select('*', { count: 'exact', head: true });

      // Calculate growth rates (this month vs last month)
      const thisMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const lastMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
      const lastMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0);

      // Properties growth
      const { count: thisMonthProperties } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thisMonthStart.toISOString());

      const { count: lastMonthProperties } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', lastMonthStart.toISOString())
        .lte('created_at', lastMonthEnd.toISOString());

      const propertyGrowth = lastMonthProperties && lastMonthProperties > 0
        ? parseFloat(((((thisMonthProperties || 0) - lastMonthProperties) / lastMonthProperties) * 100).toFixed(1))
        : 0;

      // Queries growth
      const { count: thisMonthPQ } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thisMonthStart.toISOString());

      const { count: thisMonthGQ } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thisMonthStart.toISOString());

      const { count: lastMonthPQ } = await supabase
        .from('property_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', lastMonthStart.toISOString())
        .lte('created_at', lastMonthEnd.toISOString());

      const { count: lastMonthGQ } = await supabase
        .from('general_queries')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', lastMonthStart.toISOString())
        .lte('created_at', lastMonthEnd.toISOString());

      const thisMonthQueries = (thisMonthPQ || 0) + (thisMonthGQ || 0);
      const lastMonthQueries = (lastMonthPQ || 0) + (lastMonthGQ || 0);

      const queryGrowth = lastMonthQueries > 0
        ? parseFloat(((thisMonthQueries - lastMonthQueries) / lastMonthQueries * 100).toFixed(1))
        : 0;

      // Brokers growth
      const { count: thisMonthBrokers } = await supabase
        .from('brokers')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', thisMonthStart.toISOString());

      const { count: lastMonthBrokers } = await supabase
        .from('brokers')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', lastMonthStart.toISOString())
        .lte('created_at', lastMonthEnd.toISOString());

      const brokerGrowth = lastMonthBrokers && lastMonthBrokers > 0
        ? parseFloat(((((thisMonthBrokers || 0) - lastMonthBrokers) / lastMonthBrokers) * 100).toFixed(1))
        : 0;

      return {
        totalProperties: totalProperties || 0,
        activeListings: activeListings || 0,
        totalQueries,
        totalBrokers: totalBrokers || 0,
        propertyGrowth,
        queryGrowth,
        brokerGrowth,
      };
    } catch (error) {
      console.error('Error fetching overview stats:', error);
      return {
        totalProperties: 0,
        activeListings: 0,
        totalQueries: 0,
        totalBrokers: 0,
        propertyGrowth: 0,
        queryGrowth: 0,
        brokerGrowth: 0,
      };
    }
  },

  // Recent Activities
  getRecentActivities: async () => {
    try {
      // This would need an activities table in real implementation
      // For now, we'll get recent properties
      const { data: recentProperties } = await supabase
        .from('properties')
        .select('id, title, created_at, status')
        .order('created_at', { ascending: false })
        .limit(4);

      return (recentProperties || []).map((prop: any) => ({
        id: prop.id,
        type: 'property',
        action: prop.status === 'published' ? 'published' : 'added',
        title: prop.title,
        user: 'Admin User',
        time: formatTimeAgo(prop.created_at),
      }));
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      return [];
    }
  },

  // Top Performing Properties
  getTopProperties: async () => {
    try {
      // This would need views/inquiries tracking in real implementation
      const { data: topProperties } = await supabase
        .from('properties')
        .select('id, title, location, price')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(3);

      return (topProperties || []).map((prop: any, index: number) => ({
        id: prop.id,
        title: prop.title,
        location: prop.location || 'N/A',
        views: 450 - (index * 50), // Mock data
        inquiries: 34 - (index * 6), // Mock data
        price: prop.price ? `₹${prop.price}` : 'N/A',
      }));
    } catch (error) {
      console.error('Error fetching top properties:', error);
      return [];
    }
  },
};

// Helper function to format time ago
function formatTimeAgo(date: string): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffMins > 0) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  return 'Just now';
}