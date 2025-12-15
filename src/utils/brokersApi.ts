// Brokers API - Real Supabase Integration
import { supabase } from './supabase-client';

export const brokersApi = {
  // Get all brokers with filters and pagination
  getAll: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    city?: string;
    status?: string;
  } = {}) => {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        city = '',
        status = ''
      } = params;

      const offset = (page - 1) * limit;

      // Start building query
      let query = supabase
        .from('brokers')
        .select('*', { count: 'exact' });

      // Apply filters
      if (search) {
        query = query.or(`full_name.ilike.%${search}%,agency_name.ilike.%${search}%,primary_mobile.ilike.%${search}%,email.ilike.%${search}%`);
      }

      if (city && city !== 'all') {
        query = query.eq('city', city);
      }

      if (status && status !== 'all') {
        query = query.eq('status', status);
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
        fullName: item.full_name,
        name: item.full_name,
        agencyName: item.agency_name,
        primaryMobile: item.primary_mobile,
        phone: item.primary_mobile,
        alternateMobile: item.alternate_mobile,
        email: item.email || 'N/A',
        officeAddress: item.office_address || 'N/A',
        city: item.city || 'N/A',
        workingAreas: item.working_areas || 'N/A',
        reraNumber: item.rera_number || 'N/A',
        gstNumber: item.gst_number || 'N/A',
        propertyTypes: item.property_types || [],
        services: item.services || [],
        contactMode: item.contact_mode || 'Call',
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
      console.error('Error fetching brokers:', error);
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

  // Get single broker by ID
  getById: async (id: number) => {
    try {
      const { data, error } = await supabase
        .from('brokers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error fetching broker:', error);
      return null;
    }
  },

  // Create new broker
  create: async (brokerData: any) => {
    try {
      console.log('Creating broker with data:', brokerData);

      const dbData = {
        full_name: brokerData.fullName || '',
        primary_mobile: brokerData.primaryMobile || '',
        alternate_mobile: brokerData.alternateMobile || null,
        email: brokerData.email || null,
        profile_photo: brokerData.profilePhoto || null,
        agency_name: brokerData.agencyName || '',
        office_address: brokerData.officeAddress || '',
        city: brokerData.city || '',
        working_areas: brokerData.workingAreas || null,
        rera_number: brokerData.reraNumber || null,
        gst_number: brokerData.gstNumber || null,
        company_logo: brokerData.companyLogo || null,
        aadhaar_card: brokerData.aadhaarCard || null,
        pan_card: brokerData.panCard || null,
        visiting_card: brokerData.visitingCard || null,
        selfie: brokerData.selfie || null,
        contact_mode: brokerData.contactMode || 'Call',
        working_hours: brokerData.workingHours || null,
        team_size: brokerData.teamSize || null,
        property_types: brokerData.propertyTypes || [],
        services: brokerData.services || [],
        average_deal_size: brokerData.averageDealSize || null,
        status: 'Pending',
      };

      console.log('Inserting into database:', dbData);

      const { data, error } = await supabase
        .from('brokers')
        .insert([dbData])
        .select()
        .single();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('✅ Broker created successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Error creating broker:', error);
      throw error;
    }
  },

  // Update existing broker
  update: async (id: number, brokerData: any) => {
    try {
      const dbData = {
        company_name: brokerData.companyName,
        contact_person: brokerData.contactPerson,
        phone: brokerData.phone,
        whatsapp: brokerData.whatsapp,
        email: brokerData.email,
        address: brokerData.address,
        city: brokerData.city,
        state: brokerData.state,
        pincode: brokerData.pincode,
        rera_number: brokerData.reraNumber,
        rera_approved: brokerData.reraApproved,
        specialization: brokerData.specialization,
        service_areas: brokerData.serviceAreas,
        experience_years: brokerData.experienceYears,
        logo: brokerData.logo,
        website: brokerData.website,
        status: brokerData.status,
        notes: brokerData.notes,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('brokers')
        .update(dbData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      console.log('✅ Broker updated successfully');
      return data;
    } catch (error) {
      console.error('❌ Error updating broker:', error);
      throw error;
    }
  },

  // Delete broker
  delete: async (id: number) => {
    try {
      const { error } = await supabase
        .from('brokers')
        .delete()
        .eq('id', id);

      if (error) throw error;

      console.log('✅ Broker deleted successfully');
      return true;
    } catch (error) {
      console.error('❌ Error deleting broker:', error);
      throw error;
    }
  },

  // Update status
  updateStatus: async (id: number, status: string) => {
    try {
      const { data, error } = await supabase
        .from('brokers')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      console.log('✅ Broker status updated');
      return data;
    } catch (error) {
      console.error('❌ Error updating status:', error);
      throw error;
    }
  },
};