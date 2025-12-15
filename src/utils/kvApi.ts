// Universal KV Store API - All Data in One Place!
import * as kv from '../supabase/functions/server/kv_store';

// Helper to generate unique IDs
const generateId = async (type: string): Promise<number> => {
  const counterKey = `counter:${type}`;
  const current = await kv.get(counterKey);
  const nextId = current ? parseInt(current) + 1 : 1;
  await kv.set(counterKey, nextId.toString());
  return nextId;
};

// Helper to get all items by prefix
const getAllByPrefix = async (prefix: string) => {
  try {
    const items = await kv.getByPrefix(prefix);
    return items.map((item: any) => JSON.parse(item.value));
  } catch (error) {
    console.error(`Error getting items with prefix ${prefix}:`, error);
    return [];
  }
};

// ============================================================================
// PROPERTIES API
// ============================================================================
export const propertiesKvApi = {
  getAll: async (params: any = {}) => {
    try {
      const { page = 1, limit = 20, search = '', status = '', propertyType = '' } = params;
      
      let allProperties = await getAllByPrefix('property:');
      
      // Apply filters
      if (search) {
        const searchLower = search.toLowerCase();
        allProperties = allProperties.filter((p: any) => 
          p.title?.toLowerCase().includes(searchLower) ||
          p.location?.toLowerCase().includes(searchLower) ||
          p.developer?.toLowerCase().includes(searchLower)
        );
      }
      
      if (status && status !== 'all') {
        allProperties = allProperties.filter((p: any) => p.status === status);
      }
      
      if (propertyType && propertyType !== 'all') {
        allProperties = allProperties.filter((p: any) => p.propertyType === propertyType);
      }
      
      // Sort by createdAt (newest first)
      allProperties.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      // Pagination
      const totalItems = allProperties.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = allProperties.slice(startIndex, endIndex);
      
      return {
        data: paginatedData,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      console.error('Error fetching properties:', error);
      return {
        data: [],
        pagination: { currentPage: 1, totalPages: 0, totalItems: 0, itemsPerPage: 20 },
      };
    }
  },

  getById: async (id: number) => {
    try {
      const data = await kv.get(`property:${id}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error fetching property:', error);
      return null;
    }
  },

  create: async (propertyData: any) => {
    try {
      const id = await generateId('property');
      const newProperty = {
        id,
        ...propertyData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`property:${id}`, JSON.stringify(newProperty));
      console.log('✅ Property created in KV store:', newProperty);
      return newProperty;
    } catch (error) {
      console.error('❌ Error creating property:', error);
      throw error;
    }
  },

  update: async (id: number, propertyData: any) => {
    try {
      const existing = await kv.get(`property:${id}`);
      if (!existing) throw new Error('Property not found');
      
      const updated = {
        ...JSON.parse(existing),
        ...propertyData,
        id,
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`property:${id}`, JSON.stringify(updated));
      console.log('✅ Property updated in KV store');
      return updated;
    } catch (error) {
      console.error('❌ Error updating property:', error);
      throw error;
    }
  },

  delete: async (id: number) => {
    try {
      await kv.del(`property:${id}`);
      console.log('✅ Property deleted from KV store');
      return true;
    } catch (error) {
      console.error('❌ Error deleting property:', error);
      throw error;
    }
  },
};

// ============================================================================
// PROPERTY QUERIES API
// ============================================================================
export const propertyQueriesKvApi = {
  getAll: async (params: any = {}) => {
    try {
      const { page = 1, limit = 20, search = '', status = '', requirement = '' } = params;
      
      let allQueries = await getAllByPrefix('property_query:');
      
      // Apply filters
      if (search) {
        const searchLower = search.toLowerCase();
        allQueries = allQueries.filter((q: any) => 
          q.firstName?.toLowerCase().includes(searchLower) ||
          q.lastName?.toLowerCase().includes(searchLower) ||
          q.phone?.includes(search)
        );
      }
      
      if (status && status !== 'all') {
        allQueries = allQueries.filter((q: any) => q.status === status);
      }
      
      if (requirement && requirement !== 'all') {
        allQueries = allQueries.filter((q: any) => q.requirement === requirement);
      }
      
      // Sort by createdAt
      allQueries.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      // Add name field for display
      const mappedData = allQueries.map((q: any) => ({
        ...q,
        name: `${q.firstName} ${q.lastName}`,
        location: q.preferredLocation || 'N/A',
      }));
      
      // Pagination
      const totalItems = mappedData.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = mappedData.slice(startIndex, endIndex);
      
      return {
        data: paginatedData,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      console.error('Error fetching property queries:', error);
      return {
        data: [],
        pagination: { currentPage: 1, totalPages: 0, totalItems: 0, itemsPerPage: 20 },
      };
    }
  },

  getById: async (id: number) => {
    try {
      const data = await kv.get(`property_query:${id}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error fetching property query:', error);
      return null;
    }
  },

  create: async (queryData: any) => {
    try {
      const id = await generateId('property_query');
      const newQuery = {
        id,
        ...queryData,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`property_query:${id}`, JSON.stringify(newQuery));
      console.log('✅ Property query created in KV store:', newQuery);
      return newQuery;
    } catch (error) {
      console.error('❌ Error creating property query:', error);
      throw error;
    }
  },

  update: async (id: number, queryData: any) => {
    try {
      const existing = await kv.get(`property_query:${id}`);
      if (!existing) throw new Error('Query not found');
      
      const updated = {
        ...JSON.parse(existing),
        ...queryData,
        id,
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`property_query:${id}`, JSON.stringify(updated));
      console.log('✅ Property query updated in KV store');
      return updated;
    } catch (error) {
      console.error('❌ Error updating property query:', error);
      throw error;
    }
  },

  delete: async (id: number) => {
    try {
      await kv.del(`property_query:${id}`);
      console.log('✅ Property query deleted from KV store');
      return true;
    } catch (error) {
      console.error('❌ Error deleting property query:', error);
      throw error;
    }
  },

  updateStatus: async (id: number, status: string) => {
    try {
      const existing = await kv.get(`property_query:${id}`);
      if (!existing) throw new Error('Query not found');
      
      const updated = {
        ...JSON.parse(existing),
        status,
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`property_query:${id}`, JSON.stringify(updated));
      console.log('✅ Property query status updated in KV store');
      return updated;
    } catch (error) {
      console.error('❌ Error updating status:', error);
      throw error;
    }
  },
};

// ============================================================================
// GENERAL QUERIES API
// ============================================================================
export const generalQueriesKvApi = {
  getAll: async (params: any = {}) => {
    try {
      const { page = 1, limit = 20, search = '', status = '', queryType = '' } = params;
      
      let allQueries = await getAllByPrefix('general_query:');
      
      // Apply filters
      if (search) {
        const searchLower = search.toLowerCase();
        allQueries = allQueries.filter((q: any) => 
          q.firstName?.toLowerCase().includes(searchLower) ||
          q.lastName?.toLowerCase().includes(searchLower) ||
          q.phone?.includes(search) ||
          q.subject?.toLowerCase().includes(searchLower)
        );
      }
      
      if (status && status !== 'all') {
        allQueries = allQueries.filter((q: any) => q.status === status);
      }
      
      if (queryType && queryType !== 'all') {
        allQueries = allQueries.filter((q: any) => q.queryType === queryType);
      }
      
      // Sort by createdAt
      allQueries.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      // Add name field for display
      const mappedData = allQueries.map((q: any) => ({
        ...q,
        name: `${q.firstName} ${q.lastName}`,
      }));
      
      // Pagination
      const totalItems = mappedData.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = mappedData.slice(startIndex, endIndex);
      
      return {
        data: paginatedData,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      console.error('Error fetching general queries:', error);
      return {
        data: [],
        pagination: { currentPage: 1, totalPages: 0, totalItems: 0, itemsPerPage: 20 },
      };
    }
  },

  getById: async (id: number) => {
    try {
      const data = await kv.get(`general_query:${id}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error fetching general query:', error);
      return null;
    }
  },

  create: async (queryData: any) => {
    try {
      const id = await generateId('general_query');
      const newQuery = {
        id,
        ...queryData,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`general_query:${id}`, JSON.stringify(newQuery));
      console.log('✅ General query created in KV store:', newQuery);
      return newQuery;
    } catch (error) {
      console.error('❌ Error creating general query:', error);
      throw error;
    }
  },

  update: async (id: number, queryData: any) => {
    try {
      const existing = await kv.get(`general_query:${id}`);
      if (!existing) throw new Error('Query not found');
      
      const updated = {
        ...JSON.parse(existing),
        ...queryData,
        id,
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`general_query:${id}`, JSON.stringify(updated));
      console.log('✅ General query updated in KV store');
      return updated;
    } catch (error) {
      console.error('❌ Error updating general query:', error);
      throw error;
    }
  },

  delete: async (id: number) => {
    try {
      await kv.del(`general_query:${id}`);
      console.log('✅ General query deleted from KV store');
      return true;
    } catch (error) {
      console.error('❌ Error deleting general query:', error);
      throw error;
    }
  },

  updateStatus: async (id: number, status: string) => {
    try {
      const existing = await kv.get(`general_query:${id}`);
      if (!existing) throw new Error('Query not found');
      
      const updated = {
        ...JSON.parse(existing),
        status,
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`general_query:${id}`, JSON.stringify(updated));
      console.log('✅ General query status updated in KV store');
      return updated;
    } catch (error) {
      console.error('❌ Error updating status:', error);
      throw error;
    }
  },
};

// ============================================================================
// BROKERS API
// ============================================================================
export const brokersKvApi = {
  getAll: async (params: any = {}) => {
    try {
      const { page = 1, limit = 20, search = '', city = '', status = '' } = params;
      
      let allBrokers = await getAllByPrefix('broker:');
      
      // Apply filters
      if (search) {
        const searchLower = search.toLowerCase();
        allBrokers = allBrokers.filter((b: any) => 
          b.fullName?.toLowerCase().includes(searchLower) ||
          b.agencyName?.toLowerCase().includes(searchLower) ||
          b.primaryMobile?.includes(search) ||
          b.email?.toLowerCase().includes(searchLower)
        );
      }
      
      if (city && city !== 'all') {
        allBrokers = allBrokers.filter((b: any) => b.city === city);
      }
      
      if (status && status !== 'all') {
        allBrokers = allBrokers.filter((b: any) => b.status === status);
      }
      
      // Sort by createdAt
      allBrokers.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      // Add fields for display
      const mappedData = allBrokers.map((b: any) => ({
        ...b,
        name: b.fullName,
        phone: b.primaryMobile,
      }));
      
      // Pagination
      const totalItems = mappedData.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = mappedData.slice(startIndex, endIndex);
      
      return {
        data: paginatedData,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      console.error('Error fetching brokers:', error);
      return {
        data: [],
        pagination: { currentPage: 1, totalPages: 0, totalItems: 0, itemsPerPage: 20 },
      };
    }
  },

  getById: async (id: number) => {
    try {
      const data = await kv.get(`broker:${id}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error fetching broker:', error);
      return null;
    }
  },

  create: async (brokerData: any) => {
    try {
      const id = await generateId('broker');
      const newBroker = {
        id,
        ...brokerData,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`broker:${id}`, JSON.stringify(newBroker));
      console.log('✅ Broker created in KV store:', newBroker);
      return newBroker;
    } catch (error) {
      console.error('❌ Error creating broker:', error);
      throw error;
    }
  },

  update: async (id: number, brokerData: any) => {
    try {
      const existing = await kv.get(`broker:${id}`);
      if (!existing) throw new Error('Broker not found');
      
      const updated = {
        ...JSON.parse(existing),
        ...brokerData,
        id,
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`broker:${id}`, JSON.stringify(updated));
      console.log('✅ Broker updated in KV store');
      return updated;
    } catch (error) {
      console.error('❌ Error updating broker:', error);
      throw error;
    }
  },

  delete: async (id: number) => {
    try {
      await kv.del(`broker:${id}`);
      console.log('✅ Broker deleted from KV store');
      return true;
    } catch (error) {
      console.error('❌ Error deleting broker:', error);
      throw error;
    }
  },

  updateStatus: async (id: number, status: string) => {
    try {
      const existing = await kv.get(`broker:${id}`);
      if (!existing) throw new Error('Broker not found');
      
      const updated = {
        ...JSON.parse(existing),
        status,
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`broker:${id}`, JSON.stringify(updated));
      console.log('✅ Broker status updated in KV store');
      return updated;
    } catch (error) {
      console.error('❌ Error updating status:', error);
      throw error;
    }
  },
};

// ============================================================================
// PRE-LAUNCH PROPERTIES API
// ============================================================================
export const preLaunchKvApi = {
  getAll: async (params: any = {}) => {
    try {
      const { page = 1, limit = 20, search = '', status = '' } = params;
      
      let allPreLaunch = await getAllByPrefix('prelaunch:');
      
      // Apply filters
      if (search) {
        const searchLower = search.toLowerCase();
        allPreLaunch = allPreLaunch.filter((p: any) => 
          p.projectName?.toLowerCase().includes(searchLower) ||
          p.developer?.toLowerCase().includes(searchLower) ||
          p.location?.toLowerCase().includes(searchLower)
        );
      }
      
      if (status && status !== 'all') {
        allPreLaunch = allPreLaunch.filter((p: any) => p.status === status);
      }
      
      // Sort by createdAt
      allPreLaunch.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      // Pagination
      const totalItems = allPreLaunch.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = allPreLaunch.slice(startIndex, endIndex);
      
      return {
        data: paginatedData,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      console.error('Error fetching pre-launch properties:', error);
      return {
        data: [],
        pagination: { currentPage: 1, totalPages: 0, totalItems: 0, itemsPerPage: 20 },
      };
    }
  },

  getById: async (id: number) => {
    try {
      const data = await kv.get(`prelaunch:${id}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error fetching pre-launch property:', error);
      return null;
    }
  },

  create: async (preLaunchData: any) => {
    try {
      const id = await generateId('prelaunch');
      const newPreLaunch = {
        id,
        ...preLaunchData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`prelaunch:${id}`, JSON.stringify(newPreLaunch));
      console.log('✅ Pre-launch property created in KV store:', newPreLaunch);
      return newPreLaunch;
    } catch (error) {
      console.error('❌ Error creating pre-launch property:', error);
      throw error;
    }
  },

  update: async (id: number, preLaunchData: any) => {
    try {
      const existing = await kv.get(`prelaunch:${id}`);
      if (!existing) throw new Error('Pre-launch property not found');
      
      const updated = {
        ...JSON.parse(existing),
        ...preLaunchData,
        id,
        updatedAt: new Date().toISOString(),
      };
      
      await kv.set(`prelaunch:${id}`, JSON.stringify(updated));
      console.log('✅ Pre-launch property updated in KV store');
      return updated;
    } catch (error) {
      console.error('❌ Error updating pre-launch property:', error);
      throw error;
    }
  },

  delete: async (id: number) => {
    try {
      await kv.del(`prelaunch:${id}`);
      console.log('✅ Pre-launch property deleted from KV store');
      return true;
    } catch (error) {
      console.error('❌ Error deleting pre-launch property:', error);
      throw error;
    }
  },
};

// Export all APIs
export const kvApi = {
  properties: propertiesKvApi,
  propertyQueries: propertyQueriesKvApi,
  generalQueries: generalQueriesKvApi,
  brokers: brokersKvApi,
  preLaunch: preLaunchKvApi,
};
