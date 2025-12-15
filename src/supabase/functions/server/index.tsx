import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-b2101d4d/health", (c) => {
  return c.json({ status: "ok" });
});

// ================================================
// KV STORE API ENDPOINTS
// ================================================

// Get single value by key
app.get("/make-server-b2101d4d/kv/:key", async (c) => {
  try {
    const key = c.req.param('key');
    const value = await kv.get(key);
    return c.json({ key, value });
  } catch (error: any) {
    console.error('Error getting KV:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Set value by key
app.post("/make-server-b2101d4d/kv/:key", async (c) => {
  try {
    const key = c.req.param('key');
    const body = await c.req.json();
    await kv.set(key, body.value);
    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error setting KV:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete value by key
app.delete("/make-server-b2101d4d/kv/:key", async (c) => {
  try {
    const key = c.req.param('key');
    await kv.del(key);
    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting KV:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get all values by prefix
app.get("/make-server-b2101d4d/kv/prefix/:prefix", async (c) => {
  try {
    const prefix = c.req.param('prefix');
    const items = await kv.getByPrefix(prefix);
    return c.json({ items });
  } catch (error: any) {
    console.error('Error getting by prefix:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get multiple values by keys
app.post("/make-server-b2101d4d/kv/mget", async (c) => {
  try {
    const body = await c.req.json();
    const values = await kv.mget(body.keys);
    return c.json({ values });
  } catch (error: any) {
    console.error('Error in mget:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ================================================
// PUBLIC API ENDPOINTS (External Website Access)
// ================================================

// Get latest properties (Published only)
app.get("/make-server-b2101d4d/api/public/properties", async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '10');
    const offset = parseInt(c.req.query('offset') || '0');
    const propertyType = c.req.query('propertyType') || '';
    const city = c.req.query('city') || '';
    const postingType = c.req.query('postingType') || '';

    console.log('📡 Public API: Fetching properties', { limit, offset, propertyType, city, postingType });

    // Build query - Only show Active (Published) properties
    let query = supabase
      .from('properties')
      .select('*', { count: 'exact' })
      .eq('status', 'Active'); // Only published properties

    // Apply filters
    if (propertyType) {
      query = query.eq('property_type', propertyType);
    }
    if (city) {
      query = query.eq('city', city);
    }
    if (postingType) {
      query = query.eq('posting_type', postingType);
    }

    // Order by created_at DESC and apply pagination
    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, count, error } = await query;

    if (error) {
      console.error('❌ Error fetching properties:', error);
      return c.json({ error: error.message }, 500);
    }

    // Format response for external website
    const formattedProperties = (data || []).map((property: any) => ({
      id: property.id,
      title: property.property_title,
      description: property.description,
      propertyType: property.property_type,
      postingType: property.posting_type,
      bhkType: property.bhk_type,
      price: property.price,
      maintenanceCharges: property.maintenance_charges,
      builtUpArea: property.built_up_area,
      carpetArea: property.carpet_area,
      propertyAge: property.property_age,
      propertyStatus: property.property_status,
      totalFloors: property.total_floors,
      yourFloor: property.your_floor,
      facingDirection: property.facing_direction,
      city: property.city,
      locality: property.locality,
      societyName: property.society_name,
      landmark: property.landmark,
      pincode: property.pincode,
      mapLink: property.map_link,
      furnishingType: property.furnishing_type,
      furnishings: property.furnishings,
      amenities: property.amenities,
      carParking: property.car_parking,
      bikeParking: property.bike_parking,
      additionalRooms: property.additional_rooms,
      reraApproved: property.rera_approved,
      reraNumber: property.rera_number,
      registryAvailable: property.registry_available,
      loanAvailable: property.loan_available,
      taxPaid: property.tax_paid,
      mainImage: property.main_image,
      otherImages: property.other_images,
      floorPlan: property.floor_plan,
      ownerName: property.owner_name,
      ownerMobile: property.owner_mobile,
      ownerWhatsapp: property.owner_whatsapp,
      ownerEmail: property.owner_email,
      createdAt: property.created_at,
      updatedAt: property.updated_at,
    }));

    console.log(`✅ Found ${formattedProperties.length} properties`);

    return c.json({
      success: true,
      data: formattedProperties,
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (offset + limit) < (count || 0),
      },
    });
  } catch (error) {
    console.error('❌ Server error:', error);
    return c.json({ 
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Get single property details by ID
app.get("/make-server-b2101d4d/api/public/properties/:id", async (c) => {
  try {
    const id = parseInt(c.req.param('id'));

    console.log(`📡 Public API: Fetching property details for ID: ${id}`);

    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .eq('status', 'Active') // Only show published properties
      .single();

    if (error) {
      console.error('❌ Error fetching property:', error);
      return c.json({ 
        success: false,
        error: 'Property not found',
        message: error.message 
      }, 404);
    }

    if (!data) {
      return c.json({ 
        success: false,
        error: 'Property not found or not published' 
      }, 404);
    }

    // Format response
    const formattedProperty = {
      id: data.id,
      title: data.property_title,
      description: data.description,
      propertyType: data.property_type,
      postingType: data.posting_type,
      bhkType: data.bhk_type,
      price: data.price,
      maintenanceCharges: data.maintenance_charges,
      builtUpArea: data.built_up_area,
      carpetArea: data.carpet_area,
      propertyAge: data.property_age,
      propertyStatus: data.property_status,
      totalFloors: data.total_floors,
      yourFloor: data.your_floor,
      facingDirection: data.facing_direction,
      city: data.city,
      locality: data.locality,
      societyName: data.society_name,
      landmark: data.landmark,
      pincode: data.pincode,
      mapLink: data.map_link,
      furnishingType: data.furnishing_type,
      furnishings: data.furnishings,
      amenities: data.amenities,
      carParking: data.car_parking,
      bikeParking: data.bike_parking,
      additionalRooms: data.additional_rooms,
      reraApproved: data.rera_approved,
      reraNumber: data.rera_number,
      registryAvailable: data.registry_available,
      loanAvailable: data.loan_available,
      taxPaid: data.tax_paid,
      mainImage: data.main_image,
      otherImages: data.other_images,
      floorPlan: data.floor_plan,
      ownerName: data.owner_name,
      ownerMobile: data.owner_mobile,
      ownerWhatsapp: data.owner_whatsapp,
      ownerEmail: data.owner_email,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    console.log('✅ Property details fetched successfully');

    return c.json({
      success: true,
      data: formattedProperty,
    });
  } catch (error) {
    console.error('❌ Server error:', error);
    return c.json({ 
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Get property statistics (for homepage)
app.get("/make-server-b2101d4d/api/public/stats", async (c) => {
  try {
    console.log('📡 Public API: Fetching property statistics');

    // Get total active properties
    const { count: totalProperties } = await supabase
      .from('properties')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Active');

    // Get properties by type
    const { data: byType } = await supabase
      .from('properties')
      .select('property_type')
      .eq('status', 'Active');

    // Get properties by posting type
    const { data: byPosting } = await supabase
      .from('properties')
      .select('posting_type')
      .eq('status', 'Active');

    // Count by type
    const typeCount: Record<string, number> = {};
    byType?.forEach((item: any) => {
      typeCount[item.property_type] = (typeCount[item.property_type] || 0) + 1;
    });

    // Count by posting type
    const postingCount: Record<string, number> = {};
    byPosting?.forEach((item: any) => {
      postingCount[item.posting_type] = (postingCount[item.posting_type] || 0) + 1;
    });

    console.log('✅ Statistics fetched successfully');

    return c.json({
      success: true,
      data: {
        totalProperties: totalProperties || 0,
        byPropertyType: typeCount,
        byPostingType: postingCount,
      },
    });
  } catch (error) {
    console.error('❌ Server error:', error);
    return c.json({ 
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// ================================================
// PUBLIC QUERY SUBMISSION ENDPOINTS
// ================================================

// Submit Property Query from External Website
app.post("/make-server-b2101d4d/api/public/property-query", async (c) => {
  try {
    const body = await c.req.json();
    console.log('📡 Public API: Submitting property query', body);

    const queryData = {
      firstName: body.firstName || '',
      lastName: body.lastName || '',
      phone: body.phone || '',
      email: body.email || '',
      requirement: body.requirement || 'Buy',
      propertyType: body.propertyType || '',
      bhkType: body.bhkType || '',
      budget: body.budget || '',
      preferredLocation: body.preferredLocation || '',
      specificRequirements: body.specificRequirements || '',
      additionalInfo: body.additionalInfo || '',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save to KV store
    const { data, error } = await kv.set('property_queries', queryData);

    if (error) {
      console.error('❌ Error saving property query:', error);
      return c.json({ 
        success: false, 
        error: 'Failed to submit query',
        message: error 
      }, 500);
    }

    console.log('✅ Property query submitted successfully');
    return c.json({
      success: true,
      message: 'Property query submitted successfully! We will contact you soon.',
      data: data,
    });
  } catch (error) {
    console.error('❌ Server error:', error);
    return c.json({ 
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Submit General Query from External Website
app.post("/make-server-b2101d4d/api/public/general-query", async (c) => {
  try {
    const body = await c.req.json();
    console.log('📡 Public API: Submitting general query', body);

    const queryData = {
      firstName: body.firstName || '',
      lastName: body.lastName || '',
      phone: body.phone || '',
      email: body.email || '',
      queryType: body.queryType || 'General Inquiry',
      subject: body.subject || '',
      message: body.message || '',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save to KV store
    const { data, error } = await kv.set('general_queries', queryData);

    if (error) {
      console.error('❌ Error saving general query:', error);
      return c.json({ 
        success: false, 
        error: 'Failed to submit query',
        message: error 
      }, 500);
    }

    console.log('✅ General query submitted successfully');
    return c.json({
      success: true,
      message: 'Your query has been submitted successfully! We will get back to you soon.',
      data: data,
    });
  } catch (error) {
    console.error('❌ Server error:', error);
    return c.json({ 
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

Deno.serve(app.fetch);