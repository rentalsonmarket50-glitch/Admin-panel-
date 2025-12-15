// Properties API - Real Supabase Integration
import { supabase } from './supabase-client';

// Helper function to safely add optional fields
// This prevents schema cache errors for columns that might not exist
const safelyAddField = (dbData: any, fieldName: string, value: any) => {
  if (value !== null && value !== undefined && value !== '') {
    dbData[fieldName] = value;
  }
};

export const propertiesApi = {
  // Get all properties with filters and pagination
  getAll: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    city?: string;
    propertyType?: string;
    status?: string;
    postingType?: string;
  } = {}) => {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        city = '',
        propertyType = '',
        status = '',
        postingType = ''
      } = params;

      const offset = (page - 1) * limit;

      // Start building query
      let query = supabase
        .from('properties')
        .select('*', { count: 'exact' });

      // Apply filters
      if (search) {
        query = query.or(`property_title.ilike.%${search}%,description.ilike.%${search}%,locality.ilike.%${search}%`);
      }

      if (city && city !== 'all') {
        query = query.eq('city', city);
      }

      if (propertyType && propertyType !== 'all') {
        query = query.eq('property_type', propertyType);
      }

      if (status && status !== 'all') {
        // Map frontend status to database status
        const dbStatus = status === 'published' ? 'Active' : status === 'unpublished' ? 'Inactive' : status;
        query = query.eq('status', dbStatus);
      }

      if (postingType && postingType !== 'all') {
        query = query.eq('posting_type', postingType);
      }

      // Apply pagination
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, count, error } = await query;

      if (error) throw error;

      // Map database column names to frontend field names
      const mappedData = (data || []).map((item: any) => ({
        id: item.id,
        title: item.property_title || item.title || 'Untitled',
        propertyTitle: item.property_title || item.title || 'Untitled',
        propertyType: item.property_type,
        postingType: item.posting_type,
        bhk: item.bhk_type || 'N/A',
        price: item.price ? `₹${parseFloat(item.price).toLocaleString('en-IN')}` : 'N/A',
        area: item.built_up_area || item.area_sqft || 'N/A',
        locality: item.locality,
        city: item.city,
        status: item.status === 'Active' ? 'published' : item.status === 'Inactive' ? 'unpublished' : item.status?.toLowerCase() || 'inactive',
        createdAt: item.created_at ? new Date(item.created_at).toLocaleDateString('en-IN') : 'N/A',
        ...item // Include all other fields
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
      console.error('Error fetching properties:', error);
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

  // Get single property by ID
  getById: async (id: number) => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      // Map database column names to frontend field names
      const mappedData = {
        id: data.id,
        propertyCategory: 'Residential', // Default for now
        propertyType: data.property_type,
        postingType: data.posting_type,
        propertyTitle: data.property_title,
        description: data.description,
        bhkType: data.bhk_type || '',
        price: data.price || '',
        maintenanceCharges: data.maintenance_charges || '',
        builtUpArea: data.built_up_area || '',
        carpetArea: data.carpet_area || '',
        propertyAge: data.property_age || '',
        propertyStatus: data.property_status || 'Ready to Move',
        totalFloors: data.total_floors || '',
        yourFloor: data.your_floor || '',
        facingDirection: data.facing_direction || '',
        
        city: data.city,
        locality: data.locality,
        societyName: data.society_name || '',
        landmark: data.landmark || '',
        pincode: data.pincode || '',
        mapLink: data.map_link || '',
        
        furnishingType: data.furnishing_type || 'Unfurnished',
        furnishings: data.furnishings || [],
        
        amenities: data.amenities || [],
        
        carParking: data.car_parking || '',
        bikeParking: data.bike_parking || '',
        
        additionalRooms: data.additional_rooms || [],
        
        reraApproved: data.rera_approved || false,
        registryAvailable: data.registry_available || false,
        loanAvailable: data.loan_available || false,
        taxPaid: data.tax_paid || false,
        
        mainImage: data.main_image || '',
        otherImages: data.other_images ? (typeof data.other_images === 'string' ? JSON.parse(data.other_images) : data.other_images) : [],
        floorPlan: data.floor_plan || '',
        
        ownerName: data.owner_name || '',
        ownerMobile: data.owner_mobile || '',
        ownerWhatsapp: data.owner_whatsapp || '',
        ownerEmail: data.owner_email || '',
        
        status: data.status === 'Active' ? 'published' : 'unpublished',
      };

      return mappedData;
    } catch (error) {
      console.error('Error fetching property:', error);
      return null;
    }
  },

  // Create new property
  create: async (propertyData: any) => {
    try {
      console.log('Creating property with form data:', propertyData);

      // Parse price - remove commas and convert to number
      const parsePrice = (priceStr: string) => {
        if (!priceStr) return 0;
        return parseFloat(priceStr.toString().replace(/,/g, ''));
      };

      // Parse area
      const parseArea = (areaStr: string) => {
        if (!areaStr) return null;
        return parseFloat(areaStr.toString().replace(/,/g, ''));
      };

      // Extract bedrooms from bhkType (e.g., "3 BHK" -> 3)
      let bedrooms = null;
      if (propertyData.bhkType) {
        const match = propertyData.bhkType.match(/(\d+)/);
        bedrooms = match ? parseInt(match[1]) : null;
      }

      // Extract parking number from "1 Open" or "2 Covered" etc
      let parkingSpaces = 0;
      if (propertyData.carParking) {
        const match = propertyData.carParking.match(/(\d+)/);
        parkingSpaces = match ? parseInt(match[1]) : 0;
      }

      // ✅ MAP TO YOUR ACTUAL DATABASE COLUMNS
      const dbData: any = {
        // EXACT column names from your database
        property_type: propertyData.propertyType || 'Flat/Apartment',
        posting_type: propertyData.postingType || 'Sell',
        property_title: propertyData.propertyTitle || 'Untitled Property',
        description: propertyData.description || '',
        bhk_type: propertyData.bhkType || '',
        price: propertyData.price || '0',  // Keep as string since DB has VARCHAR
        maintenance_charges: propertyData.maintenanceCharges || '',
        built_up_area: propertyData.builtUpArea || '',
        carpet_area: propertyData.carpetArea || '',
        property_age: propertyData.propertyAge || '',
        property_status: propertyData.propertyStatus || 'Ready to Move',
        total_floors: propertyData.totalFloors || '',
        your_floor: propertyData.yourFloor || '',
        facing_direction: propertyData.facingDirection || '',
        
        // Location
        city: propertyData.city || '',
        locality: propertyData.locality || '',
        society_name: propertyData.societyName || '',
        landmark: propertyData.landmark || '',
        pincode: propertyData.pincode || '',
        map_link: propertyData.mapLink || '',
        
        // Furnishing
        furnishing_type: propertyData.furnishingType || 'Unfurnished',
        furnishings: propertyData.furnishings || [],
        
        // Amenities & Rooms
        amenities: propertyData.amenities || [],
        car_parking: propertyData.carParking || '',
        bike_parking: propertyData.bikeParking || '',
        additional_rooms: propertyData.additionalRooms || [],
        
        // Legal
        rera_approved: propertyData.reraApproved || false,
        registry_available: propertyData.registryAvailable || false,
        loan_available: propertyData.loanAvailable || false,
        tax_paid: propertyData.taxPaid || false,
        
        // Images
        main_image: propertyData.mainImage || '',
        other_images: Array.isArray(propertyData.otherImages) 
          ? JSON.stringify(propertyData.otherImages) 
          : propertyData.otherImages || '',
        floor_plan: propertyData.floorPlan || '',
        
        // Owner
        owner_name: propertyData.ownerName || '',
        owner_mobile: propertyData.ownerMobile || '',
        owner_whatsapp: propertyData.ownerWhatsapp || '',
        owner_email: propertyData.ownerEmail || '',
        
        // Status - use NULL or empty to avoid constraint issues
        status: null,  // Will use database default
      };

      console.log('✅ Attempting to create property with CORRECT column names:', dbData);
      console.log('📋 Fields being sent:', Object.keys(dbData));

      // Try to insert
      const { data, error } = await supabase
        .from('properties')
        .insert([dbData])
        .select()
        .single();

      if (error) {
        console.error('❌ Supabase error details:', error);
        throw new Error(`Failed to create property: ${error.message}`);
      }

      console.log('✅ Property created successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Error creating property:', error);
      throw error;
    }
  },

  // Update existing property
  update: async (id: number, propertyData: any) => {
    try {
      // Extract bedrooms from bhkType
      let bedrooms = null;
      if (propertyData.bhkType) {
        const match = propertyData.bhkType.match(/(\d+)/);
        bedrooms = match ? parseInt(match[1]) : null;
      }

      // Parse price - remove commas and convert to number
      const parsePrice = (priceStr: string) => {
        if (!priceStr) return 0;
        return parseFloat(priceStr.toString().replace(/,/g, ''));
      };

      // Parse area
      const parseArea = (areaStr: string) => {
        if (!areaStr) return null;
        return parseFloat(areaStr.toString().replace(/,/g, ''));
      };

      const dbData: any = {
        property_type: propertyData.propertyType,
        listing_type: propertyData.postingType,
        title: propertyData.propertyTitle,
        description: propertyData.description,
        
        city: propertyData.city,
        locality: propertyData.locality,
        zipcode: propertyData.pincode,
        
        area_sqft: parseArea(propertyData.builtUpArea),
        price: parsePrice(propertyData.price),
      };

      // Optional fields
      if (bedrooms) {
        dbData.bedrooms = bedrooms;
        dbData.bathrooms = bedrooms;
      }

      if (propertyData.carpetArea) {
        dbData.area_sqm = parseArea(propertyData.carpetArea);
      }

      if (propertyData.yourFloor) {
        dbData.floor_number = parseInt(propertyData.yourFloor);
      }

      if (propertyData.totalFloors) {
        dbData.total_floors = parseInt(propertyData.totalFloors);
      }

      if (propertyData.furnishingType) {
        dbData.furnished_status = propertyData.furnishingType;
      }

      if (propertyData.carParking) {
        dbData.parking_spaces = 1;
      }

      if (propertyData.maintenanceCharges) {
        dbData.maintenance_fee = parsePrice(propertyData.maintenanceCharges);
      }

      if (propertyData.amenities && propertyData.amenities.length > 0) {
        dbData.amenities = propertyData.amenities;
      }

      if (propertyData.facingDirection) {
        dbData.facing_direction = propertyData.facingDirection;
      }

      // Note: age_of_property field removed - not in current database schema
      // Uncomment below if you add this column to your database
      /*
      if (propertyData.propertyAge) {
        const ageMatch = propertyData.propertyAge.match(/(\\d+)/);
        if (ageMatch) {
          dbData.age_of_property = parseInt(ageMatch[1]);
        }
      }
      */

      if (propertyData.propertyStatus) {
        dbData.possession_status = propertyData.propertyStatus;
      }

      if (propertyData.mainImage) {
        dbData.primary_image = propertyData.mainImage;
      }

      console.log('Attempting to update property with data:', dbData);

      const { data, error } = await supabase
        .from('properties')
        .update(dbData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Supabase update error:', error);
        throw error;
      }

      console.log('Property updated successfully:', data);
      return data;
    } catch (error) {
      console.error('Error updating property:', error);
      throw error;
    }
  },

  // Delete property
  delete: async (id: number) => {
    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', id);

      if (error) throw error;

      console.log('Property deleted successfully');
      return true;
    } catch (error) {
      console.error('Error deleting property:', error);
      throw error;
    }
  },

  // Update property status (publish/unpublish)
  updateStatus: async (id: number, status: 'published' | 'unpublished') => {
    try {
      // Map frontend status to database status values
      const dbStatus = status === 'published' ? 'Active' : 'Inactive';
      
      console.log(`🔄 Updating property ${id} status to: ${status} (DB: ${dbStatus})`);
      
      const { data, error } = await supabase
        .from('properties')
        .update({ status: dbStatus })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('❌ Status update error:', error);
        throw error;
      }

      console.log('✅ Property status updated successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Error updating property status:', error);
      throw error;
    }
  },

  // Bulk delete properties
  bulkDelete: async (ids: number[]) => {
    try {
      const { error } = await supabase
        .from('properties')
        .delete()
        .in('id', ids);

      if (error) throw error;

      console.log('Properties deleted successfully');
      return true;
    } catch (error) {
      console.error('Error bulk deleting properties:', error);
      throw error;
    }
  },
};