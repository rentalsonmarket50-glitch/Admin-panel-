-- ================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- For Property Management Admin Panel
-- ================================================

-- IMPORTANT: This secures your database from unauthorized access
-- After running this, only authenticated admin users can access data

-- ================================================
-- 1. ENABLE RLS ON ALL TABLES
-- ================================================

-- Enable RLS on properties table
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Enable RLS on property_images table
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;

-- Enable RLS on property_queries table
ALTER TABLE property_queries ENABLE ROW LEVEL SECURITY;

-- Enable RLS on general_queries table
ALTER TABLE general_queries ENABLE ROW LEVEL SECURITY;

-- Enable RLS on brokers table
ALTER TABLE brokers ENABLE ROW LEVEL SECURITY;

-- Enable RLS on staff table
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;

-- Enable RLS on pre_launch_properties table (if exists)
-- ALTER TABLE pre_launch_properties ENABLE ROW LEVEL SECURITY;

-- ================================================
-- 2. DROP EXISTING POLICIES (if any)
-- ================================================

-- Properties
DROP POLICY IF EXISTS "Allow authenticated users full access to properties" ON properties;
DROP POLICY IF EXISTS "Allow public read access to published properties" ON properties;

-- Property Images
DROP POLICY IF EXISTS "Allow authenticated users full access to property_images" ON property_images;
DROP POLICY IF EXISTS "Allow public read access to property_images" ON property_images;

-- Property Queries
DROP POLICY IF EXISTS "Allow authenticated users full access to property_queries" ON property_queries;
DROP POLICY IF EXISTS "Allow anyone to submit property queries" ON property_queries;

-- General Queries
DROP POLICY IF EXISTS "Allow authenticated users full access to general_queries" ON general_queries;
DROP POLICY IF EXISTS "Allow anyone to submit general queries" ON general_queries;

-- Brokers
DROP POLICY IF EXISTS "Allow authenticated users full access to brokers" ON brokers;
DROP POLICY IF EXISTS "Allow anyone to register as broker" ON brokers;

-- Staff
DROP POLICY IF EXISTS "Allow authenticated users full access to staff" ON staff;

-- ================================================
-- 3. CREATE ADMIN POLICIES
-- ================================================

-- OPTION A: ADMIN-ONLY ACCESS (Recommended for Admin Panel)
-- Only authenticated users can do everything
-- Public users have NO access

-- Properties: Full access for authenticated users
CREATE POLICY "Admin full access to properties"
ON properties
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- Property Images: Full access for authenticated users
CREATE POLICY "Admin full access to property_images"
ON property_images
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- Property Queries: Full access for authenticated users
CREATE POLICY "Admin full access to property_queries"
ON property_queries
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- General Queries: Full access for authenticated users
CREATE POLICY "Admin full access to general_queries"
ON general_queries
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- Brokers: Full access for authenticated users
CREATE POLICY "Admin full access to brokers"
ON brokers
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- Staff: Full access for authenticated users
CREATE POLICY "Admin full access to staff"
ON staff
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- ================================================
-- 4. PUBLIC WEBSITE POLICIES (Optional)
-- ================================================

-- If you have a PUBLIC WEBSITE that needs to:
-- 1. Show published properties (read-only)
-- 2. Submit queries (insert-only)
-- 3. Register as broker (insert-only)

-- Uncomment these policies if needed:

/*
-- Allow public to READ published properties
CREATE POLICY "Public can view published properties"
ON properties
FOR SELECT
USING (status = 'Active');

-- Allow public to READ property images
CREATE POLICY "Public can view property images"
ON property_images
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM properties 
    WHERE properties.id = property_images.property_id 
    AND properties.status = 'Active'
  )
);

-- Allow public to INSERT property queries (contact form)
CREATE POLICY "Public can submit property queries"
ON property_queries
FOR INSERT
WITH CHECK (true);

-- Allow public to INSERT general queries (contact form)
CREATE POLICY "Public can submit general queries"
ON general_queries
FOR INSERT
WITH CHECK (true);

-- Allow public to INSERT broker registrations
CREATE POLICY "Public can register as broker"
ON brokers
FOR INSERT
WITH CHECK (true);
*/

-- ================================================
-- 5. VERIFY POLICIES
-- ================================================

-- Check if RLS is enabled
SELECT 
  schemaname, 
  tablename, 
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
  'properties', 
  'property_images', 
  'property_queries', 
  'general_queries', 
  'brokers', 
  'staff'
);

-- Check all policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ================================================
-- NOTES & EXPLANATION
-- ================================================

/*
WHAT IS RLS?
- Row Level Security controls WHO can access WHICH rows
- Without RLS, anyone with your Supabase URL can access ALL data
- With RLS, only authorized users can access data

AUTHENTICATION ROLES:
1. 'anon' - Public users (not logged in)
2. 'authenticated' - Logged in users
3. 'service_role' - Backend service (full access)

POLICY TYPES:
1. FOR SELECT - Read access
2. FOR INSERT - Create access
3. FOR UPDATE - Modify access
4. FOR DELETE - Delete access
5. FOR ALL - All operations

CURRENT SETUP:
✅ Admin Panel Users:
   - Must be authenticated (logged in)
   - Can do everything (SELECT, INSERT, UPDATE, DELETE)
   
❌ Public Users:
   - Cannot access any data
   - Need to login first

WHEN TO ALLOW PUBLIC ACCESS:
If you build a public website where visitors can:
- Browse properties → Enable "Public can view published properties"
- Submit contact forms → Enable "Public can submit queries"
- Register as broker → Enable "Public can register as broker"

TESTING:
1. Test as authenticated user (should work)
2. Test as public user (should be blocked)
3. Check browser console for RLS errors

TROUBLESHOOTING:
If you get "new row violates row-level security policy":
- Make sure you're logged in
- Check auth.role() = 'authenticated'
- Verify JWT token is valid
*/

-- ================================================
-- END OF RLS POLICIES
-- ================================================
