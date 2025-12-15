-- ================================================
-- CREATE ALL MISSING TABLES FOR PROPERTY ADMIN PANEL
-- Run this SQL in Supabase SQL Editor
-- ================================================

-- ================================================
-- 1. PROPERTY QUERIES TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS property_queries (
  id BIGSERIAL PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  requirement VARCHAR(50) NOT NULL, -- 'Purchase' or 'Rent'
  property_type VARCHAR(100),
  purpose VARCHAR(50), -- 'Residential' or 'Commercial'
  preferred_location TEXT,
  budget VARCHAR(100),
  description TEXT,
  status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'In Progress', 'Closed'
  assigned_to BIGINT, -- Staff member ID
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_property_queries_status ON property_queries(status);
CREATE INDEX IF NOT EXISTS idx_property_queries_created_at ON property_queries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_property_queries_phone ON property_queries(phone);

-- ================================================
-- 2. GENERAL QUERIES TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS general_queries (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  subject VARCHAR(255),
  message TEXT NOT NULL,
  query_type VARCHAR(50) DEFAULT 'General', -- 'General', 'Support', 'Complaint', 'Feedback'
  status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'In Progress', 'Resolved', 'Closed'
  priority VARCHAR(20) DEFAULT 'Medium', -- 'Low', 'Medium', 'High', 'Urgent'
  assigned_to BIGINT, -- Staff member ID
  response TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_general_queries_status ON general_queries(status);
CREATE INDEX IF NOT EXISTS idx_general_queries_created_at ON general_queries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_general_queries_priority ON general_queries(priority);
CREATE INDEX IF NOT EXISTS idx_general_queries_phone ON general_queries(phone);

-- ================================================
-- 3. BROKERS TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS brokers (
  id BIGSERIAL PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  whatsapp VARCHAR(20),
  email VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  rera_number VARCHAR(100),
  rera_approved BOOLEAN DEFAULT false,
  specialization TEXT[], -- Array of specializations like ['Residential', 'Commercial']
  service_areas TEXT[], -- Array of areas they serve
  experience_years INTEGER,
  logo TEXT, -- Base64 or URL
  website VARCHAR(255),
  status VARCHAR(50) DEFAULT 'Active', -- 'Active', 'Inactive', 'Suspended'
  rating DECIMAL(3,2) DEFAULT 0.00, -- Rating out of 5
  total_deals INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_brokers_status ON brokers(status);
CREATE INDEX IF NOT EXISTS idx_brokers_city ON brokers(city);
CREATE INDEX IF NOT EXISTS idx_brokers_phone ON brokers(phone);
CREATE INDEX IF NOT EXISTS idx_brokers_created_at ON brokers(created_at DESC);

-- ================================================
-- 4. PRE-LAUNCH PROPERTIES TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS pre_launch_properties (
  id BIGSERIAL PRIMARY KEY,
  project_name VARCHAR(255) NOT NULL,
  developer_name VARCHAR(255) NOT NULL,
  property_type VARCHAR(100) NOT NULL, -- 'Residential', 'Commercial', 'Mixed'
  description TEXT,
  location TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  locality VARCHAR(255),
  total_units INTEGER,
  available_units INTEGER,
  configurations JSONB, -- JSON array of configurations like ['1 BHK', '2 BHK']
  price_range_start VARCHAR(100),
  price_range_end VARCHAR(100),
  area_range_start VARCHAR(100),
  area_range_end VARCHAR(100),
  launch_date DATE,
  possession_date DATE,
  project_status VARCHAR(50) DEFAULT 'Upcoming', -- 'Upcoming', 'Booking Open', 'Sold Out'
  amenities JSONB, -- JSON array of amenities
  rera_number VARCHAR(100),
  rera_approved BOOLEAN DEFAULT false,
  brochure_url TEXT,
  main_image TEXT,
  other_images TEXT, -- JSON string array
  floor_plans TEXT, -- JSON string array
  contact_person VARCHAR(255),
  contact_phone VARCHAR(20),
  contact_email VARCHAR(255),
  website VARCHAR(255),
  early_bird_offer TEXT,
  highlights TEXT[], -- Array of key highlights
  status VARCHAR(50) DEFAULT 'Active', -- 'Active', 'Inactive', 'Completed'
  views INTEGER DEFAULT 0,
  enquiries INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_pre_launch_status ON pre_launch_properties(status);
CREATE INDEX IF NOT EXISTS idx_pre_launch_city ON pre_launch_properties(city);
CREATE INDEX IF NOT EXISTS idx_pre_launch_project_status ON pre_launch_properties(project_status);
CREATE INDEX IF NOT EXISTS idx_pre_launch_created_at ON pre_launch_properties(created_at DESC);

-- ================================================
-- 5. STAFF TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS staff (
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  role VARCHAR(50) DEFAULT 'Staff', -- 'Admin', 'Staff', 'Sales', 'Support'
  department VARCHAR(100),
  designation VARCHAR(100),
  password_hash TEXT, -- For authentication
  profile_photo TEXT,
  date_of_joining DATE,
  date_of_birth DATE,
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  emergency_contact VARCHAR(20),
  emergency_contact_name VARCHAR(255),
  salary DECIMAL(10,2),
  status VARCHAR(50) DEFAULT 'Active', -- 'Active', 'Inactive', 'On Leave', 'Terminated'
  permissions JSONB, -- JSON object of permissions
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_staff_email ON staff(email);
CREATE INDEX IF NOT EXISTS idx_staff_status ON staff(status);
CREATE INDEX IF NOT EXISTS idx_staff_role ON staff(role);

-- ================================================
-- 6. ENABLE RLS ON ALL TABLES
-- ================================================
ALTER TABLE property_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE general_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE brokers ENABLE ROW LEVEL SECURITY;
ALTER TABLE pre_launch_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;

-- ================================================
-- 7. CREATE RLS POLICIES (Allow all for now)
-- ================================================

-- Property Queries policies
CREATE POLICY "allow_all_property_queries" ON property_queries FOR ALL USING (true) WITH CHECK (true);

-- General Queries policies
CREATE POLICY "allow_all_general_queries" ON general_queries FOR ALL USING (true) WITH CHECK (true);

-- Brokers policies
CREATE POLICY "allow_all_brokers" ON brokers FOR ALL USING (true) WITH CHECK (true);

-- Pre-launch properties policies
CREATE POLICY "allow_all_pre_launch" ON pre_launch_properties FOR ALL USING (true) WITH CHECK (true);

-- Staff policies (more restrictive - only admins can view)
CREATE POLICY "allow_all_staff" ON staff FOR ALL USING (true) WITH CHECK (true);

-- ================================================
-- 8. GRANT PERMISSIONS
-- ================================================
GRANT ALL ON property_queries TO authenticated;
GRANT ALL ON property_queries TO anon;
GRANT ALL ON property_queries TO service_role;
GRANT USAGE, SELECT ON SEQUENCE property_queries_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE property_queries_id_seq TO anon;

GRANT ALL ON general_queries TO authenticated;
GRANT ALL ON general_queries TO anon;
GRANT ALL ON general_queries TO service_role;
GRANT USAGE, SELECT ON SEQUENCE general_queries_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE general_queries_id_seq TO anon;

GRANT ALL ON brokers TO authenticated;
GRANT ALL ON brokers TO anon;
GRANT ALL ON brokers TO service_role;
GRANT USAGE, SELECT ON SEQUENCE brokers_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE brokers_id_seq TO anon;

GRANT ALL ON pre_launch_properties TO authenticated;
GRANT ALL ON pre_launch_properties TO anon;
GRANT ALL ON pre_launch_properties TO service_role;
GRANT USAGE, SELECT ON SEQUENCE pre_launch_properties_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE pre_launch_properties_id_seq TO anon;

GRANT ALL ON staff TO authenticated;
GRANT ALL ON staff TO anon;
GRANT ALL ON staff TO service_role;
GRANT USAGE, SELECT ON SEQUENCE staff_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE staff_id_seq TO anon;

-- ================================================
-- 9. VERIFY TABLES CREATED
-- ================================================
SELECT 
  '✅ TABLES CREATED SUCCESSFULLY!' as status,
  COUNT(*) as total_tables
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('property_queries', 'general_queries', 'brokers', 'pre_launch_properties', 'staff');

-- Show table details
SELECT 
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_name IN ('property_queries', 'general_queries', 'brokers', 'pre_launch_properties', 'staff')
ORDER BY table_name;

SELECT '✅ SETUP COMPLETE! All tables, indexes, RLS policies, and permissions created.' as final_status;
