-- ================================================
-- PROPERTY MANAGEMENT SYSTEM - COMPLETE SQL SCHEMA
-- ================================================

-- Drop existing tables if they exist
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS property_queries;
DROP TABLE IF EXISTS general_queries;
DROP TABLE IF EXISTS property_images;
DROP TABLE IF EXISTS properties;
DROP TABLE IF EXISTS brokers;
DROP TABLE IF EXISTS pre_launch_properties;
DROP TABLE IF EXISTS staff_activity_logs;
DROP TABLE IF EXISTS staff;

-- ================================================
-- 1. STAFF & AUTHENTICATION TABLE
-- ================================================

CREATE TABLE staff (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL, -- Store hashed passwords (bcrypt recommended)
    role ENUM('Admin', 'Staff') NOT NULL DEFAULT 'Staff',
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Permissions (stored as JSON or individual columns)
    permissions JSON DEFAULT NULL, -- Store permissions as JSON object
    
    -- Alternative: Individual permission columns (uncomment if preferred)
    -- permission_view_dashboard BOOLEAN DEFAULT TRUE,
    -- permission_view_properties BOOLEAN DEFAULT TRUE,
    -- permission_add_property BOOLEAN DEFAULT FALSE,
    -- permission_edit_property BOOLEAN DEFAULT FALSE,
    -- permission_delete_property BOOLEAN DEFAULT FALSE,
    -- permission_view_queries BOOLEAN DEFAULT TRUE,
    -- permission_view_brokers BOOLEAN DEFAULT FALSE,
    -- permission_add_broker BOOLEAN DEFAULT FALSE,
    -- permission_view_staff BOOLEAN DEFAULT FALSE,
    -- permission_view_prelaunch BOOLEAN DEFAULT TRUE,
    
    -- Session & Authentication
    last_login TIMESTAMP NULL,
    login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP NULL,
    reset_token VARCHAR(255) NULL,
    reset_token_expires TIMESTAMP NULL,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT NULL,
    
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default Admin User (password: admin123 - hash this in production!)
-- Password hash for 'admin123' using bcrypt (example - generate new in production)
INSERT INTO staff (name, email, password_hash, role, is_active, permissions) VALUES
('Admin User', 'admin@property.com', '$2b$10$YourHashedPasswordHere', 'Admin', TRUE, 
'{"viewDashboard":true,"viewProperties":true,"addProperty":true,"editProperty":true,"deleteProperty":true,"viewQueries":true,"viewBrokers":true,"addBroker":true,"viewStaff":true,"viewPreLaunch":true}');

-- ================================================
-- 2. BROKERS TABLE
-- ================================================

CREATE TABLE brokers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    company VARCHAR(255),
    license_number VARCHAR(100),
    specialization VARCHAR(255), -- e.g., Residential, Commercial
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_deals INT DEFAULT 0,
    status ENUM('Active', 'Inactive', 'Suspended') DEFAULT 'Active',
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zipcode VARCHAR(20),
    profile_image VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    
    INDEX idx_status (status),
    INDEX idx_email (email),
    INDEX idx_city (city),
    FOREIGN KEY (created_by) REFERENCES staff(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================
-- 3. PROPERTIES TABLE
-- ================================================

CREATE TABLE properties (
    id INT PRIMARY KEY AUTO_INCREMENT,
    
    -- Basic Information
    property_type ENUM(
        'Residential Apartment',
        'Independent House/Villa',
        'Commercial Space',
        'Plot/Land',
        'Farmhouse',
        'Industrial Property',
        'Co-working Space',
        'Warehouse'
    ) NOT NULL,
    
    listing_type ENUM('Sale', 'Rent', 'Lease') NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    
    -- Location
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    zipcode VARCHAR(20),
    locality VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Property Details
    bedrooms INT,
    bathrooms INT,
    area_sqft DECIMAL(10, 2) NOT NULL,
    area_sqm DECIMAL(10, 2),
    floor_number INT,
    total_floors INT,
    furnished_status ENUM('Furnished', 'Semi-Furnished', 'Unfurnished'),
    parking_spaces INT DEFAULT 0,
    balconies INT DEFAULT 0,
    
    -- Pricing
    price DECIMAL(15, 2) NOT NULL,
    price_per_sqft DECIMAL(10, 2),
    maintenance_fee DECIMAL(10, 2) DEFAULT 0,
    security_deposit DECIMAL(15, 2),
    
    -- Additional Features
    amenities JSON, -- Store as JSON array: ["Swimming Pool", "Gym", "Garden"]
    facing_direction ENUM('North', 'South', 'East', 'West', 'North-East', 'North-West', 'South-East', 'South-West'),
    age_of_property INT, -- in years
    possession_status ENUM('Ready to Move', 'Under Construction', 'New Launch'),
    available_from DATE,
    
    -- Commercial/Industrial Specific
    suitable_for VARCHAR(255), -- e.g., "Office", "Retail", "Restaurant"
    pantry_cafeteria BOOLEAN DEFAULT FALSE,
    corner_property BOOLEAN DEFAULT FALSE,
    main_road_facing BOOLEAN DEFAULT FALSE,
    
    -- Plot/Land Specific
    plot_area DECIMAL(10, 2),
    boundary_wall BOOLEAN DEFAULT FALSE,
    gated_community BOOLEAN DEFAULT TRUE,
    
    -- Media
    primary_image VARCHAR(500),
    virtual_tour_url VARCHAR(500),
    video_url VARCHAR(500),
    
    -- Status & Verification
    status ENUM('Active', 'Inactive', 'Sold', 'Rented', 'Pending') DEFAULT 'Active',
    verification_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    featured BOOLEAN DEFAULT FALSE,
    priority INT DEFAULT 0,
    
    -- Broker Information
    broker_id INT,
    broker_commission DECIMAL(10, 2),
    
    -- Metadata
    views_count INT DEFAULT 0,
    inquiries_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    updated_by INT,
    
    INDEX idx_property_type (property_type),
    INDEX idx_listing_type (listing_type),
    INDEX idx_city (city),
    INDEX idx_status (status),
    INDEX idx_price (price),
    INDEX idx_bedrooms (bedrooms),
    INDEX idx_featured (featured),
    FULLTEXT idx_search (title, description, address, locality),
    
    FOREIGN KEY (broker_id) REFERENCES brokers(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES staff(id) ON DELETE SET NULL,
    FOREIGN KEY (updated_by) REFERENCES staff(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================
-- 4. PROPERTY IMAGES TABLE
-- ================================================

CREATE TABLE property_images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    property_id INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    image_type ENUM('Exterior', 'Interior', 'Floor Plan', 'Location Map', 'Other') DEFAULT 'Interior',
    caption VARCHAR(255),
    display_order INT DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_property_id (property_id),
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================
-- 5. PROPERTY QUERIES TABLE
-- ================================================

CREATE TABLE property_queries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    property_id INT NOT NULL,
    
    -- User Information
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    
    -- Query Details
    query_type ENUM('Looking for', 'Interested in Viewing', 'Price Negotiation', 'General Question') NOT NULL,
    message TEXT,
    budget_range VARCHAR(100),
    preferred_location VARCHAR(255),
    property_preference VARCHAR(255), -- e.g., "2-3 BHK, Near Metro"
    
    -- Follow-up
    status ENUM('New', 'In Progress', 'Contacted', 'Converted', 'Closed', 'Spam') DEFAULT 'New',
    priority ENUM('Low', 'Medium', 'High', 'Urgent') DEFAULT 'Medium',
    assigned_to INT,
    follow_up_date DATE,
    notes TEXT,
    
    -- Source Tracking
    source VARCHAR(100), -- e.g., "Website", "Mobile App", "Referral"
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    responded_at TIMESTAMP NULL,
    responded_by INT,
    
    INDEX idx_property_id (property_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES staff(id) ON DELETE SET NULL,
    FOREIGN KEY (responded_by) REFERENCES staff(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================
-- 6. GENERAL QUERIES TABLE
-- ================================================

CREATE TABLE general_queries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    
    -- User Information
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    
    -- Query Details
    subject VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    query_category ENUM(
        'Property Listing',
        'Property Buying',
        'Property Selling',
        'Rental Inquiry',
        'Broker Services',
        'Legal Support',
        'Loan Assistance',
        'Technical Support',
        'Complaint',
        'Other'
    ) DEFAULT 'Other',
    
    -- Attachments
    attachments JSON, -- Store file URLs as JSON array
    
    -- Follow-up
    status ENUM('New', 'In Progress', 'Resolved', 'Closed', 'Spam') DEFAULT 'New',
    priority ENUM('Low', 'Medium', 'High', 'Urgent') DEFAULT 'Medium',
    assigned_to INT,
    follow_up_date DATE,
    resolution_notes TEXT,
    
    -- Source
    source VARCHAR(100),
    ip_address VARCHAR(45),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    resolved_by INT,
    
    INDEX idx_status (status),
    INDEX idx_category (query_category),
    INDEX idx_created_at (created_at),
    INDEX idx_email (email),
    
    FOREIGN KEY (assigned_to) REFERENCES staff(id) ON DELETE SET NULL,
    FOREIGN KEY (resolved_by) REFERENCES staff(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================
-- 7. PRE-LAUNCH PROPERTIES TABLE
-- ================================================

CREATE TABLE pre_launch_properties (
    id INT PRIMARY KEY AUTO_INCREMENT,
    
    -- Basic Information
    project_name VARCHAR(500) NOT NULL,
    developer_name VARCHAR(255) NOT NULL,
    property_type ENUM(
        'Residential Apartment',
        'Independent House/Villa',
        'Commercial Space',
        'Mixed Use',
        'Plotted Development'
    ) NOT NULL,
    
    -- Location
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    zipcode VARCHAR(20),
    locality VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Project Details
    description TEXT,
    total_units INT,
    available_units INT,
    project_size VARCHAR(100), -- e.g., "5 Acres"
    configurations JSON, -- e.g., ["1 BHK", "2 BHK", "3 BHK"]
    
    -- Pricing
    starting_price DECIMAL(15, 2) NOT NULL,
    max_price DECIMAL(15, 2),
    price_per_sqft DECIMAL(10, 2),
    booking_amount DECIMAL(15, 2),
    
    -- Important Dates
    launch_date DATE,
    expected_possession_date DATE,
    registration_start_date DATE,
    
    -- Amenities & Features
    amenities JSON,
    highlights JSON,
    nearby_facilities JSON,
    
    -- Media
    primary_image VARCHAR(500),
    brochure_url VARCHAR(500),
    floor_plans JSON,
    master_plan_url VARCHAR(500),
    video_url VARCHAR(500),
    virtual_tour_url VARCHAR(500),
    
    -- Approvals & Certifications
    rera_approved BOOLEAN DEFAULT FALSE,
    rera_number VARCHAR(100),
    approved_by VARCHAR(255),
    certifications JSON,
    
    -- Status
    status ENUM('Coming Soon', 'Bookings Open', 'Sold Out', 'Cancelled', 'On Hold') DEFAULT 'Coming Soon',
    featured BOOLEAN DEFAULT FALSE,
    priority INT DEFAULT 0,
    
    -- Interest Tracking
    interested_count INT DEFAULT 0,
    views_count INT DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    updated_by INT,
    
    INDEX idx_city (city),
    INDEX idx_status (status),
    INDEX idx_launch_date (launch_date),
    INDEX idx_featured (featured),
    FULLTEXT idx_search (project_name, developer_name, description, locality),
    
    FOREIGN KEY (created_by) REFERENCES staff(id) ON DELETE SET NULL,
    FOREIGN KEY (updated_by) REFERENCES staff(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================
-- 8. NOTIFICATIONS TABLE
-- ================================================

CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    
    -- Notification Details
    type ENUM('property_query', 'general_query', 'system', 'alert') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    
    -- Related Entity
    related_id INT, -- ID of property_query, general_query, etc.
    related_type VARCHAR(50), -- 'property_query', 'general_query', etc.
    
    -- Target User
    staff_id INT, -- NULL means notification for all admins
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    
    -- Auto-delete after 30 days
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL 30 DAY),
    
    INDEX idx_staff_id (staff_id),
    INDEX idx_type (type),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at),
    INDEX idx_expires_at (expires_at),
    
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Auto-delete expired notifications (run this as a scheduled event)
CREATE EVENT IF NOT EXISTS delete_old_notifications
ON SCHEDULE EVERY 1 DAY
DO
DELETE FROM notifications WHERE expires_at < NOW();

-- ================================================
-- 9. STAFF ACTIVITY LOGS TABLE
-- ================================================

CREATE TABLE staff_activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    staff_id INT NOT NULL,
    action VARCHAR(100) NOT NULL, -- e.g., 'property.create', 'query.update'
    entity_type VARCHAR(50), -- e.g., 'property', 'query', 'broker'
    entity_id INT,
    details JSON, -- Store action details
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_staff_id (staff_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at),
    
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================
-- VIEWS FOR ANALYTICS
-- ================================================

-- Active Properties Summary
CREATE OR REPLACE VIEW vw_active_properties_summary AS
SELECT 
    property_type,
    listing_type,
    city,
    COUNT(*) as total_properties,
    AVG(price) as avg_price,
    MIN(price) as min_price,
    MAX(price) as max_price,
    SUM(views_count) as total_views,
    SUM(inquiries_count) as total_inquiries
FROM properties
WHERE status = 'Active'
GROUP BY property_type, listing_type, city;

-- Property Statistics View
CREATE OR REPLACE VIEW vw_property_statistics AS
SELECT 
    COUNT(*) as total_added,
    SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as published,
    SUM(CASE WHEN status IN ('Inactive', 'Pending') THEN 1 ELSE 0 END) as unpublished,
    SUM(CASE WHEN DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as last_30_days,
    SUM(CASE WHEN MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) THEN 1 ELSE 0 END) as this_month,
    SUM(CASE WHEN MONTH(created_at) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(created_at) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) THEN 1 ELSE 0 END) as last_month
FROM properties;

-- Property Queries Statistics by Date Range
CREATE OR REPLACE VIEW vw_property_queries_stats AS
SELECT 
    'last30days' as filter_type,
    COUNT(*) as total,
    SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_count,
    SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
    SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) as contacted,
    SUM(CASE WHEN status = 'Converted' THEN 1 ELSE 0 END) as converted,
    SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed
FROM property_queries
WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
UNION ALL
SELECT 
    'thismonth' as filter_type,
    COUNT(*) as total,
    SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_count,
    SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
    SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) as contacted,
    SUM(CASE WHEN status = 'Converted' THEN 1 ELSE 0 END) as converted,
    SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed
FROM property_queries
WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())
UNION ALL
SELECT 
    'thisyear' as filter_type,
    COUNT(*) as total,
    SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_count,
    SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
    SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) as contacted,
    SUM(CASE WHEN status = 'Converted' THEN 1 ELSE 0 END) as converted,
    SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed
FROM property_queries
WHERE YEAR(created_at) = YEAR(CURDATE());

-- General Queries Statistics by Date Range
CREATE OR REPLACE VIEW vw_general_queries_stats AS
SELECT 
    'last30days' as filter_type,
    COUNT(*) as total,
    SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_count,
    SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
    SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
    SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed
FROM general_queries
WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
UNION ALL
SELECT 
    'thismonth' as filter_type,
    COUNT(*) as total,
    SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_count,
    SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
    SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
    SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed
FROM general_queries
WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())
UNION ALL
SELECT 
    'thisyear' as filter_type,
    COUNT(*) as total,
    SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_count,
    SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
    SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
    SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed
FROM general_queries
WHERE YEAR(created_at) = YEAR(CURDATE());

-- Daily Trend Data for Charts
CREATE OR REPLACE VIEW vw_daily_trend AS
SELECT 
    DATE(created_at) as date,
    COUNT(CASE WHEN table_name = 'properties' THEN 1 END) as properties,
    COUNT(CASE WHEN table_name = 'property_queries' THEN 1 END) as property_queries,
    COUNT(CASE WHEN table_name = 'general_queries' THEN 1 END) as general_queries
FROM (
    SELECT created_at, 'properties' as table_name FROM properties
    UNION ALL
    SELECT created_at, 'property_queries' as table_name FROM property_queries
    UNION ALL
    SELECT created_at, 'general_queries' as table_name FROM general_queries
) combined
WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- Query Statistics
CREATE OR REPLACE VIEW vw_query_statistics AS
SELECT 
    DATE(created_at) as query_date,
    COUNT(*) as total_queries,
    SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as new_queries,
    SUM(CASE WHEN status = 'Converted' THEN 1 ELSE 0 END) as converted_queries,
    AVG(TIMESTAMPDIFF(HOUR, created_at, COALESCE(responded_at, NOW()))) as avg_response_time_hours
FROM property_queries
GROUP BY DATE(created_at)
ORDER BY query_date DESC;

-- ================================================
-- TRIGGERS
-- ================================================

-- Trigger: Create notification when new property query arrives
DELIMITER //
CREATE TRIGGER trg_property_query_notification
AFTER INSERT ON property_queries
FOR EACH ROW
BEGIN
    INSERT INTO notifications (type, title, message, related_id, related_type)
    VALUES (
        'property_query',
        'New Property Query',
        CONCAT(NEW.name, ' is looking for property'),
        NEW.id,
        'property_query'
    );
END//
DELIMITER ;

-- Trigger: Create notification when new general query arrives
DELIMITER //
CREATE TRIGGER trg_general_query_notification
AFTER INSERT ON general_queries
FOR EACH ROW
BEGIN
    INSERT INTO notifications (type, title, message, related_id, related_type)
    VALUES (
        'general_query',
        'New General Query',
        CONCAT(NEW.name, ' submitted a query: ', NEW.subject),
        NEW.id,
        'general_query'
    );
END//
DELIMITER ;

-- Trigger: Update property inquiry count
DELIMITER //
CREATE TRIGGER trg_update_property_inquiry_count
AFTER INSERT ON property_queries
FOR EACH ROW
BEGIN
    UPDATE properties 
    SET inquiries_count = inquiries_count + 1 
    WHERE id = NEW.property_id;
END//
DELIMITER ;

-- ================================================
-- INDEXES FOR PERFORMANCE
-- ================================================

-- Additional composite indexes for common queries
CREATE INDEX idx_properties_type_city_status ON properties(property_type, city, status);
CREATE INDEX idx_properties_price_range ON properties(price, listing_type, status);
CREATE INDEX idx_queries_status_created ON property_queries(status, created_at);
CREATE INDEX idx_notifications_staff_unread ON notifications(staff_id, is_read, created_at);

-- ================================================
-- SAMPLE DATA FOR TESTING (Optional)
-- ================================================

-- Add sample broker
INSERT INTO brokers (name, email, phone, company, status, city, state) VALUES
('John Realty', 'john@realty.com', '+91 98765 43210', 'John Realty Group', 'Active', 'Mohali', 'Punjab');

-- ================================================
-- NOTES FOR PRODUCTION DEPLOYMENT
-- ================================================

-- 1. Always use prepared statements to prevent SQL injection
-- 2. Hash passwords using bcrypt with salt (min 10 rounds)
-- 3. Use connection pooling for better performance
-- 4. Enable slow query log for optimization
-- 5. Regularly backup database
-- 6. Set up read replicas for scaling
-- 7. Use Redis/Memcached for caching frequently accessed data
-- 8. Enable binary logging for point-in-time recovery
-- 9. Set up monitoring and alerting
-- 10. Use HTTPS for all API endpoints
-- 11. Implement rate limiting for login attempts
-- 12. Enable audit logging for sensitive operations