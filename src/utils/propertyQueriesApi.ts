// Property Queries API - Real Supabase Integration
import { supabase } from './supabase-client';

export const propertyQueriesApi = {
  // Get all property queries with filters and pagination
  getAll: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    requirement?: string;
    startDate?: string;
    endDate?: string;
  } = {}) => {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        status = '',
        requirement = '',
        startDate = '',
        endDate = ''
      } = params;

      const offset = (page - 1) * limit;

      // Start building query
      let query = supabase
        .from('property_queries')
        .select('*', { count: 'exact' });

      // Apply filters
      if (search) {
        query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,phone.ilike.%${search}%`);
      }

      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      if (requirement && requirement !== 'all') {
        query = query.eq('requirement', requirement);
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
        name: `${item.first_name} ${item.last_name}`,
        firstName: item.first_name,
        lastName: item.last_name,
        phone: item.phone,
        email: item.email || 'N/A',
        requirement: item.requirement,
        propertyType: item.property_type || 'N/A',
        purpose: item.purpose || 'N/A',
        location: item.preferred_location || 'N/A',
        budget: item.budget || 'N/A',
        description: item.description || '',
        status: item.status,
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
      console.error('Error fetching property queries:', error);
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

  // Get single property query by ID
  getById: async (id: number) => {
    try {
      const { data, error } = await supabase
        .from('property_queries')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error fetching property query:', error);
      return null;
    }
  },

  // Create new property query
  create: async (queryData: any) => {
    try {
      console.log('Creating property query with data:', queryData);

      const dbData = {
        first_name: queryData.firstName || '',
        last_name: queryData.lastName || '',
        phone: queryData.phone || '',
        requirement: queryData.requirement || 'Purchase',
        property_type: queryData.propertyType || null,
        purpose: queryData.purpose || 'Residential',
        preferred_location: queryData.preferredLocation || null,
        budget: queryData.budget || null,
        description: queryData.description || null,
        status: 'Pending',
      };

      console.log('Inserting into database:', dbData);

      const { data, error } = await supabase
        .from('property_queries')
        .insert([dbData])
        .select()
        .single();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('✅ Property query created successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Error creating property query:', error);
      throw error;
    }
  },

  // Update existing property query
  update: async (id: number, queryData: any) => {
    try {
      const dbData = {
        first_name: queryData.firstName,
        last_name: queryData.lastName,
        phone: queryData.phone,
        requirement: queryData.requirement,
        property_type: queryData.propertyType,
        purpose: queryData.purpose,
        preferred_location: queryData.preferredLocation,
        budget: queryData.budget,
        description: queryData.description,
        status: queryData.status,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('property_queries')
        .update(dbData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      console.log('✅ Property query updated successfully');
      return data;
    } catch (error) {
      console.error('❌ Error updating property query:', error);
      throw error;
    }
  },

  // Delete property query
  delete: async (id: number) => {
    try {
      const { error } = await supabase
        .from('property_queries')
        .delete()
        .eq('id', id);

      if (error) throw error;

      console.log('✅ Property query deleted successfully');
      return true;
    } catch (error) {
      console.error('❌ Error deleting property query:', error);
      throw error;
    }
  },

  // Update status
  updateStatus: async (id: number, status: string) => {
    try {
      const { data, error } = await supabase
        .from('property_queries')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      console.log('✅ Property query status updated');
      return data;
    } catch (error) {
      console.error('❌ Error updating status:', error);
      throw error;
    }
  },
};