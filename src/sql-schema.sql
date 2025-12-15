-- ============================================
-- PROPERTY MANAGEMENT ADMIN PANEL - SQL SCHEMA
-- ============================================
-- This file contains all SQL table schemas for the property management admin panel.
-- Run these queries in your backend database to create all required tables.

-- ============================================
-- 1. PROPERTIES TABLE (Main Property Listings)
-- ============================================
CREATE TABLE properties (
    id BIGSERIAL PRIMARY KEY,
    
    -- Basic Details
    property_type VARCHAR(100) NOT NULL, -- Flat/Apartment, Independent House, etc.
    posting_type VARCHAR(20) NOT NULL CHECK (posting_type IN ('Sell', 'Rent')),
    property_title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    bhk_type VARCHAR(50), -- 1 BHK, 2 BHK, etc.
    price VARCHAR(100) NOT NULL,
    maintenance_charges VARCHAR(100),
    built_up_area VARCHAR(50),
    carpet_area VARCHAR(50),
    property_age VARCHAR(50),
    property_status VARCHAR(50) DEFAULT 'Ready to Move',
    total_floors VARCHAR(20),
    your_floor VARCHAR(20),
    facing_direction VARCHAR(50),
    
    -- Location Details
    city VARCHAR(100) NOT NULL,
    locality VARCHAR(255) NOT NULL,
    society_name VARCHAR(255),
    landmark VARCHAR(255),
    pincode VARCHAR(20),
    map_link TEXT,
    
    -- Furnishing
    furnishing_type VARCHAR(50) DEFAULT 'Unfurnished',
    furnishings JSONB, -- Array of furnishing items
    
    -- Amenities
    amenities JSONB, -- Array of amenities
    
    -- Parking
    car_parking VARCHAR(50),
    bike_parking VARCHAR(50),
    
    -- Additional Rooms
    additional_rooms JSONB, -- Array of additional rooms
    
    -- Legal Information
    rera_approved BOOLEAN DEFAULT false,
    rera_number VARCHAR(100), -- RERA registration number
    registry_available BOOLEAN DEFAULT false,
    loan_available BOOLEAN DEFAULT false,
    tax_paid BOOLEAN DEFAULT false,
    
    -- Owner/Broker Details
    owner_name VARCHAR(255) NOT NULL,
    owner_mobile VARCHAR(20) NOT NULL,
    owner_whatsapp VARCHAR(20),
    owner_email VARCHAR(255),
    
    -- Property Type Specific Fields
    plot_size VARCHAR(100), -- For Plot/Land
    plot_type VARCHAR(50), -- Residential/Commercial/Agricultural
    
    -- Media (Images stored as TEXT for base64 or URLs)
    main_image TEXT, -- Main property image
    other_images TEXT, -- JSON array of image URLs or base64 strings
    floor_plan TEXT, -- Floor plan image
    
    -- Status
    status VARCHAR(20) DEFAULT 'unpublished' CHECK (status IN ('published', 'unpublished')),
    
    -- Metadata
    created_by BIGINT, -- Reference to admin/staff user
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster searches
CREATE INDEX idx_properties_city ON properties(city);
CREATE INDEX idx_properties_locality ON properties(locality);
CREATE INDEX idx_properties_property_type ON properties(property_type);
CREATE INDEX idx_properties_posting_type ON properties(posting_type);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_created_at ON properties(created_at DESC);

-- Full-text search index
CREATE INDEX idx_properties_search ON properties USING gin(
    to_tsvector('english', property_title || ' ' || description || ' ' || city || ' ' || locality)
);


-- ============================================
-- 2. PROPERTY QUERIES TABLE
-- ============================================
CREATE TABLE property_queries (
    id BIGSERIAL PRIMARY KEY,
    
    -- Customer Details
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    
    -- Query Details
    requirement VARCHAR(50) NOT NULL CHECK (requirement IN ('Purchase', 'Rental')),
    property_type VARCHAR(100) NOT NULL, -- 1 BHK, 2 BHK, Independent House, etc.
    purpose VARCHAR(50) NOT NULL CHECK (purpose IN ('Residential', 'Commercial')),
    preferred_location TEXT,
    budget VARCHAR(100),
    description TEXT,
    
    -- Status
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'converted', 'closed')),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_to BIGINT -- Reference to staff member
);

CREATE INDEX idx_property_queries_status ON property_queries(status);
CREATE INDEX idx_property_queries_created_at ON property_queries(created_at DESC);
CREATE INDEX idx_property_queries_phone ON property_queries(phone);


-- ============================================
-- 3. GENERAL QUERIES TABLE
-- ============================================
CREATE TABLE general_queries (
    id BIGSERIAL PRIMARY KEY,
    
    -- Customer Details
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    
    -- Query Details
    property_url TEXT NOT NULL,
    message TEXT,
    
    -- Status
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'closed')),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_to BIGINT
);

CREATE INDEX idx_general_queries_status ON general_queries(status);
CREATE INDEX idx_general_queries_created_at ON general_queries(created_at DESC);


-- ============================================
-- 4. BROKERS TABLE
-- ============================================
CREATE TABLE brokers (
    id BIGSERIAL PRIMARY KEY,
    
    -- Personal Details
    full_name VARCHAR(255) NOT NULL,
    primary_mobile VARCHAR(20) NOT NULL UNIQUE,
    alternate_mobile VARCHAR(20),
    email VARCHAR(255) NOT NULL UNIQUE,
    profile_photo TEXT,
    
    -- Agency Details
    agency_name VARCHAR(255) NOT NULL,
    office_address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    working_areas TEXT, -- Comma-separated localities
    rera_number VARCHAR(100),
    gst_number VARCHAR(100),
    company_logo TEXT,
    
    -- Identity Verification
    aadhaar_card TEXT,
    pan_card TEXT,
    visiting_card TEXT,
    selfie TEXT,
    verification_status VARCHAR(50) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    
    -- Communication Preferences
    contact_mode VARCHAR(50) DEFAULT 'Call' CHECK (contact_mode IN ('Call', 'WhatsApp', 'Email')),
    working_hours VARCHAR(100),
    team_size INT DEFAULT 1,
    
    -- Service Details
    property_types JSONB, -- Array: ['Residential', 'Commercial', 'Plots']
    services JSONB, -- Array: ['Rent', 'Sale', 'Lease']
    average_deal_size VARCHAR(100),
    
    -- Status
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_brokers_city ON brokers(city);
CREATE INDEX idx_brokers_status ON brokers(status);
CREATE INDEX idx_brokers_email ON brokers(email);
CREATE INDEX idx_brokers_mobile ON brokers(primary_mobile);


-- ============================================
-- 5. PRE-LAUNCH PROPERTIES TABLE
-- ============================================
CREATE TABLE pre_launch_properties (
    id BIGSERIAL PRIMARY KEY,
    
    -- Property Details
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(255),
    bhk_types VARCHAR(255), -- e.g., "3+1, 4+1 & 5+1 BHK"
    area VARCHAR(255), -- e.g., "2850/3500/5000 Sq. Ft.* Onwards"
    price VARCHAR(255), -- e.g., "2.85 Cr* Onwards"
    location VARCHAR(255) NOT NULL,
    status VARCHAR(100) DEFAULT 'Under Construction',
    rera VARCHAR(100),
    
    -- Description
    description TEXT,
    features JSONB, -- Array of features
    
    -- Media
    main_image TEXT NOT NULL,
    secondary_images JSONB, -- Array of image URLs
    videos JSONB,
    brochure TEXT,
    
    -- Visibility
    is_active BOOLEAN DEFAULT true,
    is_published BOOLEAN DEFAULT false, -- For publish/unpublish toggle
    display_order INT DEFAULT 0,
    
    -- Metadata
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_pre_launch_is_active ON pre_launch_properties(is_active);
CREATE INDEX idx_pre_launch_is_published ON pre_launch_properties(is_published);
CREATE INDEX idx_pre_launch_display_order ON pre_launch_properties(display_order);


-- ============================================
-- 6. ADMINS/STAFF TABLE (Users)
-- ============================================
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    
    -- Basic Details
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL, -- Store hashed passwords only
    phone VARCHAR(20),
    
    -- Role
    role VARCHAR(50) DEFAULT 'staff' CHECK (role IN ('admin', 'staff', 'manager')),
    
    -- Permissions (JSONB for flexible permission system)
    permissions JSONB DEFAULT '{
        "viewDashboard": true,
        "viewProperties": true,
        "addProperty": false,
        "editProperty": false,
        "deleteProperty": false,
        "viewQueries": true,
        "viewBrokers": false,
        "addBroker": false,
        "viewStaff": false,
        "viewPreLaunch": true
    }'::jsonb,
    
    -- Status
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    
    -- Last Login
    last_login TIMESTAMP,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);


-- ============================================
-- 7. ACTIVITY LOGS TABLE (Audit Trail)
-- ============================================
CREATE TABLE activity_logs (
    id BIGSERIAL PRIMARY KEY,
    
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL, -- 'created', 'updated', 'deleted', 'published', etc.
    entity_type VARCHAR(100) NOT NULL, -- 'property', 'query', 'broker', etc.
    entity_id BIGINT,
    
    -- Details
    description TEXT,
    ip_address VARCHAR(50),
    user_agent TEXT,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);


-- ============================================
-- 8. PROPERTY VIEWS TABLE (Analytics)
-- ============================================
CREATE TABLE property_views (
    id BIGSERIAL PRIMARY KEY,
    
    property_id BIGINT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    
    -- Viewer Details
    ip_address VARCHAR(50),
    user_agent TEXT,
    referrer TEXT,
    
    -- Location (if available from IP)
    city VARCHAR(100),
    country VARCHAR(100),
    
    -- Metadata
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_property_views_property_id ON property_views(property_id);
CREATE INDEX idx_property_views_viewed_at ON property_views(viewed_at DESC);


-- ============================================
-- 9. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Notification Details
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
    
    -- Link (optional)
    link TEXT,
    
    -- Status
    is_read BOOLEAN DEFAULT false,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);


-- ============================================
-- 10. SAVED SEARCHES TABLE
-- ============================================
CREATE TABLE saved_searches (
    id BIGSERIAL PRIMARY KEY,
    
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    
    -- Search Criteria
    name VARCHAR(255) NOT NULL,
    filters JSONB NOT NULL, -- Store all filter parameters as JSON
    
    -- Notifications
    notify_new_matches BOOLEAN DEFAULT true,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_checked TIMESTAMP
);

CREATE INDEX idx_saved_searches_user_id ON saved_searches(user_id);


-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_property_queries_updated_at BEFORE UPDATE ON property_queries 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_general_queries_updated_at BEFORE UPDATE ON general_queries 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_brokers_updated_at BEFORE UPDATE ON brokers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pre_launch_properties_updated_at BEFORE UPDATE ON pre_launch_properties 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ============================================
-- SAMPLE DATA FOR TESTING
-- ============================================

-- Insert default admin user (password: admin123 - CHANGE THIS IN PRODUCTION!)
INSERT INTO users (name, email, password_hash, role, permissions) VALUES 
('Admin User', 'admin@property.com', '$2a$10$example_hash_here', 'admin', '{
    "viewDashboard": true,
    "viewProperties": true,
    "addProperty": true,
    "editProperty": true,
    "deleteProperty": true,
    "viewQueries": true,
    "viewBrokers": true,
    "addBroker": true,
    "viewStaff": true,
    "viewPreLaunch": true
}'::jsonb);


-- ============================================
-- USEFUL QUERIES FOR API ENDPOINTS
-- ============================================

/*
-- Get all properties with filters
SELECT * FROM properties 
WHERE status = 'published' 
  AND city ILIKE '%Mohali%'
  AND property_type = 'Flat/Apartment'
ORDER BY created_at DESC 
LIMIT 20 OFFSET 0;

-- Search properties (full-text search)
SELECT * FROM properties 
WHERE to_tsvector('english', property_title || ' ' || description || ' ' || city || ' ' || locality) 
      @@ to_tsquery('english', 'luxury & apartment')
  AND status = 'published'
ORDER BY created_at DESC;

-- Get property queries with pagination
SELECT * FROM property_queries 
ORDER BY created_at DESC 
LIMIT 20 OFFSET 0;

-- Get broker statistics
SELECT 
    city,
    COUNT(*) as broker_count,
    AVG(team_size) as avg_team_size
FROM brokers 
WHERE status = 'active'
GROUP BY city;

-- Dashboard statistics
SELECT 
    (SELECT COUNT(*) FROM properties WHERE status = 'published') as total_properties,
    (SELECT COUNT(*) FROM properties WHERE status = 'published' AND posting_type = 'Sell') as properties_for_sale,
    (SELECT COUNT(*) FROM properties WHERE status = 'published' AND posting_type = 'Rent') as properties_for_rent,
    (SELECT COUNT(*) FROM property_queries WHERE status = 'pending') as pending_queries,
    (SELECT COUNT(*) FROM brokers WHERE status = 'active') as active_brokers;

-- Activity log for audit
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description, ip_address)
VALUES (1, 'created', 'property', 123, 'Created new property: Luxury Apartment', '192.168.1.1');
*/


-- ============================================
-- NOTES FOR BACKEND IMPLEMENTATION
-- ============================================

/*
IMPORTANT NOTES:

1. PASSWORD HASHING:
   - Always use bcrypt or similar strong hashing algorithm
   - Never store plain text passwords
   - Example in Node.js: bcrypt.hash(password, 10)

2. PAGINATION:
   - Use LIMIT and OFFSET for pagination
   - Return total count with results
   - Example: SELECT COUNT(*) OVER() as total_count, * FROM properties LIMIT 20 OFFSET 0;

3. FILTERING:
   - Build dynamic WHERE clauses based on user filters
   - Use parameterized queries to prevent SQL injection
   - Consider using query builders like Knex.js or TypeORM

4. SEARCH:
   - Use PostgreSQL full-text search for better performance
   - Consider adding Elasticsearch for advanced search at scale

5. FILE UPLOADS:
   - Store file URLs in database, not the files themselves
   - Use cloud storage (AWS S3, Cloudflare R2, etc.) for images
   - Implement proper file validation and size limits

6. API RATE LIMITING:
   - Implement rate limiting to prevent abuse
   - Consider using Redis for rate limit tracking

7. CACHING:
   - Cache frequently accessed data (dashboard stats, property listings)
   - Use Redis or similar for caching
   - Set appropriate cache expiration times

8. SECURITY:
   - Implement JWT or session-based authentication
   - Use HTTPS in production
   - Sanitize all user inputs
   - Implement CORS properly
   - Use prepared statements for all queries

9. BACKUPS:
   - Set up automated database backups
   - Test restore procedures regularly

10. MONITORING:
    - Log all important actions
    - Monitor query performance
    - Set up alerts for errors
*/