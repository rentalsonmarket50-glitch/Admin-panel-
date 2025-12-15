-- ================================================
-- COMPLETE PROPERTIES TABLE SCHEMA
-- This creates ALL columns needed for the application
-- ================================================

-- Drop existing table if you want to start fresh (CAREFUL! This deletes data!)
-- DROP TABLE IF EXISTS properties CASCADE;

-- Create properties table with ALL required columns
CREATE TABLE IF NOT EXISTS properties (
  -- Primary Key
  id SERIAL PRIMARY KEY,
  
  -- Basic Information (REQUIRED)
  title TEXT NOT NULL,
  description TEXT,
  property_type VARCHAR(100) DEFAULT 'Residential Apartment',
  listing_type VARCHAR(50) DEFAULT 'Sale',
  
  -- Location (REQUIRED)
  city VARCHAR(100) NOT NULL,
  locality VARCHAR(255),
  address TEXT,
  zipcode VARCHAR(20),
  
  -- Area/Size
  area_sqft DECIMAL(10,2),
  area_sqm DECIMAL(10,2),
  
  -- Price (REQUIRED)
  price NUMERIC(15,2) NOT NULL,
  maintenance_fee NUMERIC(10,2),
  
  -- Property Details
  bedrooms INTEGER,
  bathrooms INTEGER,
  floor_number INTEGER,
  total_floors INTEGER,
  
  -- Furnishing & Features
  furnished_status VARCHAR(50),
  parking_spaces INTEGER DEFAULT 0,
  
  -- Amenities (stored as JSON array)
  amenities JSONB,
  
  -- Additional Details
  facing_direction VARCHAR(50),
  age_of_property INTEGER,
  possession_status VARCHAR(50) DEFAULT 'Ready to Move',
  
  -- Images
  primary_image TEXT,
  
  -- Status & Verification
  status VARCHAR(50) DEFAULT 'Inactive',
  verification_status VARCHAR(50) DEFAULT 'Pending',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_properties_city ON properties(city);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_properties_property_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_properties_listing_type ON properties(listing_type);
CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price);
CREATE INDEX IF NOT EXISTS idx_properties_created_at ON properties(created_at);

-- Add comments for documentation
COMMENT ON TABLE properties IS 'Main properties table for real estate listings';
COMMENT ON COLUMN properties.title IS 'Property title/headline';
COMMENT ON COLUMN properties.property_type IS 'Type: Residential Apartment, Villa, Plot, etc.';
COMMENT ON COLUMN properties.listing_type IS 'Sale or Rent';
COMMENT ON COLUMN properties.area_sqft IS 'Built-up area in square feet';
COMMENT ON COLUMN properties.area_sqm IS 'Carpet area in square meters';
COMMENT ON COLUMN properties.amenities IS 'JSON array of amenities like ["Swimming Pool", "Gym"]';
COMMENT ON COLUMN properties.status IS 'Active (published) or Inactive (unpublished)';
COMMENT ON COLUMN properties.verification_status IS 'Pending, Verified, or Rejected';

-- ================================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ================================================

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users (admin access)
CREATE POLICY "Admin full access to properties"
ON properties
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- Optional: Allow public to view published properties (for public website)
-- Uncomment if you want public read access:
/*
CREATE POLICY "Public can view published properties"
ON properties
FOR SELECT
USING (status = 'Active');
*/

-- ================================================
-- SAMPLE DATA (Optional - for testing)
-- ================================================

-- Uncomment to insert sample data
/*
INSERT INTO properties (
  title, description, property_type, listing_type,
  city, locality, area_sqft, price, bedrooms, bathrooms,
  status
) VALUES
  ('Luxury 3BHK Apartment', 'Spacious apartment with modern amenities', 'Residential Apartment', 'Sale', 
   'Mumbai', 'Bandra West', 1500, 25000000, 3, 2, 'Active'),
   
  ('2BHK Flat for Rent', 'Well-maintained flat in prime location', 'Residential Apartment', 'Rent',
   'Delhi', 'Connaught Place', 1200, 35000, 2, 2, 'Active'),
   
  ('Independent Villa', 'Beautiful villa with garden', 'Villa', 'Sale',
   'Bangalore', 'Whitefield', 3000, 85000000, 4, 3, 'Inactive');
*/

-- ================================================
-- VERIFICATION QUERIES
-- ================================================

-- Check if table was created successfully
SELECT 'Table created successfully!' as status;

-- Show all columns
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'properties'
ORDER BY ordinal_position;

-- Check RLS status
SELECT 
  tablename,
  CASE 
    WHEN rowsecurity = true THEN '✅ RLS ENABLED'
    ELSE '❌ RLS DISABLED'
  END as rls_status
FROM pg_tables
WHERE tablename = 'properties';

-- Count rows (should be 0 or 3 if sample data was inserted)
SELECT COUNT(*) as total_properties FROM properties;

-- ================================================
-- NOTES
-- ================================================

/*
WHAT THIS SCRIPT DOES:
1. Creates properties table with ALL columns
2. Adds indexes for performance
3. Enables RLS for security
4. Creates admin-only access policy
5. Optionally adds sample data

COLUMN EXPLANATION:
- REQUIRED fields: title, city, price
- OPTIONAL fields: Everything else can be NULL
- JSONB amenities: Stores array like ["Pool", "Gym"]
- Timestamps: auto-updated on insert

NEXT STEPS AFTER RUNNING:
1. Verify table was created (check verification queries output)
2. Try adding a property from frontend
3. All fields should now work!

IF YOU HAVE EXISTING DATA:
- DON'T use DROP TABLE (you'll lose data!)
- Instead, use ALTER TABLE to add missing columns:
  ALTER TABLE properties ADD COLUMN IF NOT EXISTS column_name TYPE;

TESTING:
1. Run this script in Supabase SQL Editor
2. Check for "Table created successfully!" message
3. Try adding property from frontend
4. All fields should save properly now

TROUBLESHOOTING:
- If "table already exists" error: 
  Either drop it first (lose data) or just add missing columns
  
- If RLS blocks insert:
  Make sure you're logged in to admin panel
  
- If any field still fails:
  Check console to see which field is causing issue
*/
