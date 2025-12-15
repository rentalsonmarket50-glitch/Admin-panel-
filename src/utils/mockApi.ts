// Mock API functions - Replace with real API calls

// Utility function to simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function for filtering and searching
const filterProperties = (properties: any[], filters: any) => {
  let filtered = [...properties];

  // Search filter (searches in title, description, location)
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(prop =>
      prop.title?.toLowerCase().includes(searchLower) ||
      prop.description?.toLowerCase().includes(searchLower) ||
      prop.city?.toLowerCase().includes(searchLower) ||
      prop.locality?.toLowerCase().includes(searchLower)
    );
  }

  // Property type filter
  if (filters.propertyType && filters.propertyType !== 'all') {
    filtered = filtered.filter(prop => prop.propertyType === filters.propertyType);
  }

  // Sub type filter (BHK type)
  if (filters.subType && filters.subType !== 'all') {
    filtered = filtered.filter(prop => prop.bhk === filters.subType);
  }

  // City/Location filter
  if (filters.city && filters.city !== 'all') {
    filtered = filtered.filter(prop => prop.city === filters.city);
  }

  // Status filter
  if (filters.status && filters.status !== 'all') {
    filtered = filtered.filter(prop => prop.status === filters.status);
  }

  // Posting type filter
  if (filters.postingType && filters.postingType !== 'all') {
    filtered = filtered.filter(prop => prop.postingType === filters.postingType);
  }

  return filtered;
};

// Helper function for pagination
const paginateResults = (items: any[], page: number = 1, limit: number = 20) => {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedItems = items.slice(startIndex, endIndex);

  return {
    data: paginatedItems,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(items.length / limit),
      totalItems: items.length,
      itemsPerPage: limit,
    },
  };
};

// Sample data for testing
const sampleProperties = [
  {
    id: 1,
    title: 'Luxury 3BHK Apartment',
    description: 'Beautiful apartment with modern amenities in prime location',
    propertyType: 'Flat/Apartment',
    postingType: 'Sell',
    bhk: '3 BHK',
    price: '₹85,00,000',
    area: '1650',
    city: 'Mohali',
    locality: 'Sector 76',
    status: 'published',
    createdAt: '2025-01-10',
  },
  {
    id: 2,
    title: 'Independent Villa',
    description: 'Spacious villa with garden and parking',
    propertyType: 'Independent House/Villa',
    postingType: 'Sell',
    bhk: '4 BHK',
    price: '₹1,25,00,000',
    area: '2400',
    city: 'Chandigarh',
    locality: 'Sector 21',
    status: 'published',
    createdAt: '2025-01-08',
  },
  {
    id: 3,
    title: 'Modern 2BHK Flat for Rent',
    description: 'Fully furnished modern apartment near metro',
    propertyType: 'Flat/Apartment',
    postingType: 'Rent',
    bhk: '2 BHK',
    price: '₹25,000/month',
    area: '1200',
    city: 'Mohali',
    locality: 'Sector 70',
    status: 'published',
    createdAt: '2025-01-12',
  },
  {
    id: 4,
    title: 'Commercial Office Space',
    description: 'Prime commercial property in IT park',
    propertyType: 'Commercial',
    postingType: 'Rent',
    bhk: '',
    price: '₹1,50,000/month',
    area: '3000',
    city: 'Mohali',
    locality: 'Sector 82',
    status: 'published',
    createdAt: '2025-01-11',
  },
  {
    id: 5,
    title: 'Residential Plot',
    description: 'Corner plot in developed colony',
    propertyType: 'Plot/Land',
    postingType: 'Sell',
    bhk: '',
    price: '₹50,00,000',
    area: '200 sq yards',
    city: 'Chandigarh',
    locality: 'Sector 45',
    status: 'published',
    createdAt: '2025-01-09',
  },
  {
    id: 6,
    title: 'Affordable 1BHK Apartment',
    description: 'Budget friendly apartment for first time buyers',
    propertyType: 'Flat/Apartment',
    postingType: 'Sell',
    bhk: '1 BHK',
    price: '₹35,00,000',
    area: '650',
    city: 'Mohali',
    locality: 'Sector 88',
    status: 'published',
    createdAt: '2025-01-07',
  },
  {
    id: 7,
    title: 'Luxury 4BHK Penthouse',
    description: 'Premium penthouse with terrace garden',
    propertyType: 'Flat/Apartment',
    postingType: 'Sell',
    bhk: '4 BHK',
    price: '₹2,50,00,000',
    area: '3500',
    city: 'Chandigarh',
    locality: 'Sector 9',
    status: 'published',
    createdAt: '2025-01-06',
  },
  {
    id: 8,
    title: 'Builder Floor 3BHK',
    description: 'Newly constructed builder floor',
    propertyType: 'Builder Floor',
    postingType: 'Sell',
    bhk: '3 BHK',
    price: '₹95,00,000',
    area: '1800',
    city: 'Mohali',
    locality: 'Sector 71',
    status: 'unpublished',
    createdAt: '2025-01-05',
  },
];

// Properties API
export const propertiesApi = {
  getAll: async (filters?: any) => {
    await delay(800);
    
    const page = parseInt(filters?.page) || 1;
    const limit = parseInt(filters?.limit) || 20;
    
    // Filter properties based on criteria
    const filtered = filterProperties(sampleProperties, filters || {});
    
    // Paginate results
    return paginateResults(filtered, page, limit);
  },
  
  getById: async (id: number) => {
    await delay(500);
    
    // Find property by ID or return first one for demo
    const property = sampleProperties.find(p => p.id === id) || sampleProperties[0];
    
    // Return detailed property data
    return {
      ...property,
      // Add more detailed fields for property details page
      description: property.description || 'Beautiful property with modern amenities and excellent connectivity. Perfect for families looking for a comfortable living space in a well-maintained society.',
      societyName: property.societyName || 'Green Valley Apartments',
      landmark: property.landmark || `Near ${property.locality} Market`,
      pincode: property.pincode || '160015',
      mapLink: `https://maps.google.com/?q=${property.locality},${property.city}`,
      
      // Images
      mainImage: property.mainImage || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
      otherImages: property.otherImages || [
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
        'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
      ],
      floorPlan: property.floorPlan || 'https://images.unsplash.com/photo-1503174971373-b1f69850bded?w=800',
      
      // Furnishing
      furnishingType: property.furnishingType || 'Fully Furnished',
      furnishings: property.furnishings || [
        'Bed', 'Mattress', 'Sofa', 'Wardrobe', 'Fridge', 'TV',
        'Washing Machine', 'Modular Kitchen', 'AC', 'Geyser',
        'Wifi', 'Curtains', 'Dining Table', 'Microwave', 'RO',
        'Chimney', 'Gas Stove'
      ],
      
      // Amenities
      amenities: property.amenities || [
        'Lift', 'Security Guard', 'CCTV', 'Power Backup',
        'Gym', 'Swimming Pool', 'Park', 'Kids Play Area',
        'Visitor Parking'
      ],
      
      // Parking
      carParking: property.carParking || '2 Car(s) - Covered',
      bikeParking: property.bikeParking || 'Available',
      
      // Additional Rooms
      additionalRooms: property.additionalRooms || ['Study Room', 'Pooja Room'],
      
      // Legal
      reraApproved: property.reraApproved !== undefined ? property.reraApproved : true,
      reraNumber: property.reraNumber || 'PBRERA-SAS81-PR0748',
      registryAvailable: property.registryAvailable !== undefined ? property.registryAvailable : true,
      loanAvailable: property.loanAvailable !== undefined ? property.loanAvailable : true,
      taxPaid: property.taxPaid !== undefined ? property.taxPaid : true,
      
      // Owner Details
      ownerName: property.ownerName || 'Property Owner',
      ownerMobile: property.ownerMobile || '+91 98765 43210',
      ownerWhatsapp: property.ownerWhatsapp || '919876543210',
      ownerEmail: property.ownerEmail || 'owner@example.com',
      
      // Additional Details
      bhkType: property.bhk || '',
      propertyStatus: property.propertyStatus || 'Ready to Move',
      builtUpArea: property.area || '1800',
      carpetArea: property.carpetArea || '1500',
      propertyAge: property.propertyAge || '5 years',
      totalFloors: property.totalFloors || '10',
      yourFloor: property.yourFloor || '5',
      facingDirection: property.facingDirection || 'East',
      maintenanceCharges: property.maintenanceCharges || '3,000',
    };
  },
  
  create: async (data: any) => {
    await delay(1000);
    return { success: true, id: Date.now() };
  },
  
  update: async (id: number, data: any) => {
    await delay(1000);
    return { success: true };
  },
  
  delete: async (id: number) => {
    await delay(500);
    return { success: true };
  },
  
  updateStatus: async (id: number, status: 'published' | 'unpublished') => {
    await delay(500);
    return { success: true };
  },
};

// Property Queries API
export const propertyQueriesApi = {
  getAll: async (filters?: any) => {
    await delay(800);
    return {
      data: [
        {
          id: 1,
          firstName: 'Rajesh',
          lastName: 'Kumar',
          phone: '+91 98765 43210',
          requirement: 'Purchase',
          propertyType: '3 BHK',
          purpose: 'Residential',
          location: 'Mohali, Sector 70-80',
          budget: '₹70-90 Lakhs',
          createdAt: '2025-01-12',
        },
      ],
      pagination: {
        total: 1,
        totalPages: 1,
        currentPage: 1,
      },
    };
  },
  
  create: async (data: any) => {
    await delay(1000);
    return { success: true, id: Date.now() };
  },
  
  delete: async (id: number) => {
    await delay(500);
    console.log(`Permanently deleted property query with ID: ${id}`);
    return { success: true };
  },
};

// General Queries API
export const generalQueriesApi = {
  getAll: async (filters?: any) => {
    await delay(800);
    return {
      data: [
        {
          id: 1,
          firstName: 'Amit',
          lastName: 'Sharma',
          phone: '+91 98123 45678',
          propertyUrl: 'https://example.com/property/123',
          createdAt: '2025-01-11',
        },
      ],
      pagination: {
        total: 1,
        totalPages: 1,
        currentPage: 1,
      },
    };
  },
  
  create: async (data: any) => {
    await delay(1000);
    return { success: true, id: Date.now() };
  },
  
  delete: async (id: number) => {
    await delay(500);
    console.log(`Permanently deleted general query with ID: ${id}`);
    return { success: true };
  },
};

// Brokers API
export const brokersApi = {
  getAll: async (filters?: any) => {
    await delay(800);
    return {
      data: [
        {
          id: 1,
          fullName: 'Suresh Realty',
          mobile: '+91 98765 00000',
          email: 'suresh@realty.com',
          agencyName: 'Suresh Properties',
          city: 'Mohali',
          reraNumber: 'PBRERA123456',
          teamSize: 5,
          createdAt: '2025-01-05',
        },
      ],
      total: 1,
    };
  },
  
  getById: async (id: number) => {
    await delay(500);
    return {
      id,
      fullName: 'Suresh Realty',
      // ... full broker data
    };
  },
  
  create: async (data: any) => {
    await delay(1000);
    return { success: true, id: Date.now() };
  },
  
  update: async (id: number, data: any) => {
    await delay(1000);
    return { success: true };
  },
  
  delete: async (id: number) => {
    await delay(500);
    return { success: true };
  },
};

// Pre-Launch Properties API
export const preLaunchApi = {
  getAll: async () => {
    await delay(800);
    return {
      data: [
        {
          id: 1,
          title: 'Noble Callista Flats',
          subtitle: 'Luxury Apartments',
          bhkTypes: '3+1, 4+1 & 5+1 BHK, Earth Villas, Sky Villas',
          area: '2850/3500/5000 Sq. Ft.* Onwards',
          price: '2.85 Cr* Onwards',
          location: 'Near Airport',
          status: 'Under Construction',
          rera: 'PBRERA-SAS81-PR0748',
          isPublished: true,
          mainImage: 'https://noble.sales-office.in/list/Noble%20Callista%20Flats.webp',
        },
      ],
      total: 1,
    };
  },
  
  getById: async (id: number) => {
    await delay(500);
    
    // Return detailed property data
    return {
      id,
      title: 'Noble Callista Flats',
      subtitle: 'Luxury Apartments in Prime Location',
      bhkTypes: '3+1, 4+1 & 5+1 BHK, Earth Villas, Sky Villas',
      area: '2850/3500/5000 Sq. Ft.* Onwards',
      price: '2.85 Cr* Onwards',
      location: 'Near Airport, Mohali',
      status: 'Under Construction',
      possessionDate: 'Dec 2026',
      rera: 'PBRERA-SAS81-PR0748',
      isPublished: true,
      
      // Description
      description: 'Noble Callista offers premium luxury apartments with world-class amenities and modern architecture. Located in the heart of Mohali near the airport, this project provides excellent connectivity and a sophisticated lifestyle.',
      
      // Images
      mainImage: 'https://noble.sales-office.in/list/Noble%20Callista%20Flats.webp',
      images: [
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
        'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
      ],
      
      // Features
      features: [
        'Premium Location',
        '24/7 Security',
        'Swimming Pool',
        'Gym & Fitness Center',
        'Clubhouse',
        'Kids Play Area',
        'Landscaped Gardens',
        'Power Backup',
        'Covered Parking',
        'Gated Community',
        'CCTV Surveillance',
        'Indoor Games Room',
      ],
      
      // Specifications
      specifications: {
        'Total Towers': '4',
        'Total Units': '200',
        'Floors': 'G+20',
        'Parking': 'Covered & Visitors',
        'Facing': 'East, West, North, South',
        'Flooring': 'Vitrified Tiles',
        'Kitchen': 'Modular Kitchen',
        'Bathrooms': 'Premium Fittings',
      },
      
      // Contact
      developerName: 'Noble Buildtech',
      contactNumber: '+91 98765 43210',
      contactEmail: 'sales@noblebuildtech.com',
      
      // Brochure
      brochureUrl: '#',
    };
  },
  
  create: async (data: any) => {
    await delay(1000);
    return { success: true, id: Date.now() };
  },
  
  delete: async (id: number) => {
    await delay(500);
    console.log(`Permanently deleted pre-launch property with ID: ${id}`);
    return { success: true };
  },
  
  updateStatus: async (id: number, isPublished: boolean) => {
    await delay(500);
    console.log(`Updated pre-launch property ${id} publish status to: ${isPublished}`);
    return { success: true };
  },
};

// Staff API
export const staffApi = {
  getAll: async () => {
    await delay(500);
    return {
      data: [
        {
          id: 1,
          name: 'Admin User',
          email: 'admin@property.com',
          phone: '+91 98765 43210',
          role: 'Admin',
          isActive: true,
          createdAt: '15 Jan 2023',
          permissions: {
            viewDashboard: true,
            viewProperties: true,
            addProperty: true,
            editProperty: true,
            deleteProperty: true,
            viewQueries: true,
            viewBrokers: true,
            addBroker: true,
            viewStaff: true,
            viewPreLaunch: true,
          },
        },
        {
          id: 2,
          name: 'Rajesh Kumar',
          email: 'rajesh@property.com',
          phone: '+91 98765 43211',
          role: 'Staff',
          isActive: true,
          createdAt: '20 Feb 2024',
          permissions: {
            viewDashboard: true,
            viewProperties: true,
            addProperty: true,
            editProperty: true,
            deleteProperty: false,
            viewQueries: true,
            viewBrokers: true,
            addBroker: false,
            viewStaff: false,
            viewPreLaunch: true,
          },
        },
        {
          id: 3,
          name: 'Priya Sharma',
          email: 'priya@property.com',
          phone: '+91 98765 43212',
          role: 'Staff',
          isActive: true,
          createdAt: '10 Mar 2024',
          permissions: {
            viewDashboard: true,
            viewProperties: true,
            addProperty: false,
            editProperty: false,
            deleteProperty: false,
            viewQueries: true,
            viewBrokers: false,
            addBroker: false,
            viewStaff: false,
            viewPreLaunch: true,
          },
        },
        {
          id: 4,
          name: 'Amit Singh',
          email: 'amit@property.com',
          phone: '+91 98765 43213',
          role: 'Staff',
          isActive: false,
          createdAt: '05 Apr 2024',
          permissions: {
            viewDashboard: true,
            viewProperties: true,
            addProperty: false,
            editProperty: false,
            deleteProperty: false,
            viewQueries: true,
            viewBrokers: false,
            addBroker: false,
            viewStaff: false,
            viewPreLaunch: false,
          },
        },
      ],
    };
  },

  create: async (data: any) => {
    await delay(500);
    console.log('Creating staff member:', data);
    return { success: true, id: Date.now() };
  },

  update: async (id: number, data: any) => {
    await delay(500);
    console.log(`Updating staff member ${id}:`, data);
    return { success: true };
  },

  delete: async (id: number) => {
    await delay(500);
    console.log(`Deleted staff member with ID: ${id}`);
    return { success: true };
  },

  updateStatus: async (id: number, isActive: boolean) => {
    await delay(500);
    console.log(`Updated staff ${id} status to: ${isActive}`);
    return { success: true };
  },
};

// Dashboard Stats API
export const dashboardApi = {
  getStats: async () => {
    await delay(800);
    return {
      totalProperties: 156,
      activeListings: 128,
      totalQueries: 89,
      totalBrokers: 24,
      propertyTrends: [
        { month: 'Jan', properties: 45, queries: 23 },
        { month: 'Feb', properties: 52, queries: 31 },
        { month: 'Mar', properties: 61, queries: 28 },
        { month: 'Apr', properties: 58, queries: 35 },
        { month: 'May', properties: 67, queries: 42 },
        { month: 'Jun', properties: 73, queries: 38 },
      ],
      propertyByType: [
        { name: 'Apartment', value: 65 },
        { name: 'House', value: 32 },
        { name: 'Plot', value: 28 },
        { name: 'Commercial', value: 18 },
        { name: 'Other', value: 13 },
      ],
    };
  },
};

// Export utility function for downloading CSV
export const downloadCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header]?.toString() || '';
        return `"${value.replace(/"/g, '""')}"`;
      }).join(',')
    ),
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
};