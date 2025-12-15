// General Queries API - Real Supabase Integration
import { supabase } from './supabase-client';

export const generalQueriesApi = {
  // Get all general queries with filters and pagination
  getAll: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    priority?: string;
    startDate?: string;
    endDate?: string;
  } = {}) => {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        status = '',
        priority = '',
        startDate = '',
        endDate = ''
      } = params;

      const offset = (page - 1) * limit;

      // Start building query
      let query = supabase
        .from('general_queries')
        .select('*', { count: 'exact' });

      // Apply filters
      if (search) {
        query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%,subject.ilike.%${search}%,message.ilike.%${search}%`);
      }

      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      if (priority && priority !== 'all') {
        query = query.eq('priority', priority);
      }

      // Date range filter
      if (startDate) {
        query = query.gte('created_at', startDate);
      }
      if (endDate) {
        query = query.lte('created_at', endDate);
      }

      // Apply pagination
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, count, error } = await query;

      if (error) throw error;

      // Format data for display
      const mappedData = (data || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        phone: item.phone,
        email: item.email || 'N/A',
        subject: item.subject || 'N/A',
        message: item.message,
        queryType: item.query_type || 'General',
        status: item.status,
        priority: item.priority || 'Medium',
        response: item.response || '',
        createdAt: new Date(item.created_at).toLocaleDateString('en-IN'),
        ...item
      }));

      return {
        data: mappedData,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil((count || 0) / limit),
          totalItems: count || 0,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      console.error('Error fetching general queries:', error);
      return {
        data: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalItems: 0,
          itemsPerPage: 20,
        },
      };
    }
  },

  // Get single general query by ID
  getById: async (id: number) => {
    try {
      const { data, error } = await supabase
        .from('general_queries')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error fetching general query:', error);
      return null;
    }
  },

  // Create new general query
  create: async (queryData: any) => {
    try {
      console.log('Creating general query with data:', queryData);

      const dbData = {
        name: queryData.name || '',
        phone: queryData.phone || '',
        email: queryData.email || null,
        subject: queryData.subject || null,
        message: queryData.message || '',
        query_type: queryData.queryType || 'General',
        priority: queryData.priority || 'Medium',
        status: 'Pending',
      };

      console.log('Inserting into database:', dbData);

      const { data, error } = await supabase
        .from('general_queries')
        .insert([dbData])
        .select()
        .single();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('✅ General query created successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Error creating general query:', error);
      throw error;
    }
  },

  // Update existing general query
  update: async (id: number, queryData: any) => {
    try {
      const dbData = {
        name: queryData.name,
        phone: queryData.phone,
        email: queryData.email,
        subject: queryData.subject,
        message: queryData.message,
        query_type: queryData.queryType,
        priority: queryData.priority,
        status: queryData.status,
        response: queryData.response,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('general_queries')
        .update(dbData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      console.log('✅ General query updated successfully');
      return data;
    } catch (error) {
      console.error('❌ Error updating general query:', error);
      throw error;
    }
  },

  // Delete general query
  delete: async (id: number) => {
    try {
      const { error } = await supabase
        .from('general_queries')
        .delete()
        .eq('id', id);

      if (error) throw error;

      console.log('✅ General query deleted successfully');
      return true;
    } catch (error) {
      console.error('❌ Error deleting general query:', error);
      throw error;
    }
  },

  // Update status
  updateStatus: async (id: number, status: string) => {
    try {
      const { data, error } = await supabase
        .from('general_queries')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      console.log('✅ General query status updated');
      return data;
    } catch (error) {
      console.error('❌ Error updating status:', error);
      throw error;
    }
  },
};
