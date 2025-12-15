-- ================================================
-- VERIFY ACTUAL DATABASE SCHEMA
-- Run this in Supabase SQL Editor to see what columns exist
-- ================================================

-- 1. List all columns in properties table
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'properties'
ORDER BY ordinal_position;

-- 2. Check if specific columns exist
SELECT 
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'properties' AND column_name = 'age_of_property'
    ) THEN '✅ age_of_property EXISTS'
    ELSE '❌ age_of_property MISSING'
  END as age_of_property_status,
  
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'properties' AND column_name = 'possession_status'
    ) THEN '✅ possession_status EXISTS'
    ELSE '❌ possession_status MISSING'
  END as possession_status_status,
  
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'properties' AND column_name = 'verification_status'
    ) THEN '✅ verification_status EXISTS'
    ELSE '❌ verification_status MISSING'
  END as verification_status_status,
  
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'properties' AND column_name = 'amenities'
    ) THEN '✅ amenities EXISTS'
    ELSE '❌ amenities MISSING'
  END as amenities_status;

-- 3. Count total columns
SELECT 
  COUNT(*) as total_columns
FROM information_schema.columns
WHERE table_name = 'properties';

-- 4. Check table size
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
  pg_total_relation_size(schemaname||'.'||tablename) AS size_bytes
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename = 'properties';

-- 5. Check RLS status
SELECT 
  tablename,
  rowsecurity as rls_enabled,
  CASE 
    WHEN rowsecurity = true THEN '✅ SECURED'
    ELSE '❌ UNRESTRICTED - ENABLE RLS NOW!'
  END as security_status
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename = 'properties';

-- 6. List all indexes
SELECT
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'properties';

-- 7. Sample data (first 3 rows)
SELECT 
  id,
  title,
  property_type,
  listing_type,
  city,
  price,
  status,
  created_at
FROM properties
LIMIT 3;

-- ================================================
-- RECOMMENDED COLUMNS TO ADD (if missing)
-- ================================================

-- If verification_status is missing:
-- ALTER TABLE properties ADD COLUMN verification_status VARCHAR(50) DEFAULT 'Pending';

-- If possession_status is missing:
-- ALTER TABLE properties ADD COLUMN possession_status VARCHAR(50) DEFAULT 'Ready to Move';

-- If amenities is missing:
-- ALTER TABLE properties ADD COLUMN amenities JSONB;

-- If age_of_property is missing (optional):
-- ALTER TABLE properties ADD COLUMN age_of_property INTEGER;

-- ================================================
-- NOTES
-- ================================================

/*
How to read results:

Query 1 (Column List):
- Shows ALL columns that exist
- Check if your expected columns are here
- data_type shows column type (varchar, integer, jsonb, etc.)

Query 2 (Specific Columns):
- ✅ = Column exists (GOOD)
- ❌ = Column missing (May cause errors)

Query 3 (Total Columns):
- Typical property table has 20-30 columns
- Too few = Missing important fields
- Too many = Bloated schema

Query 4 (Table Size):
- Shows how much storage the table uses
- Helps with performance planning

Query 5 (RLS Status):
- ✅ SECURED = RLS enabled (GOOD - Secure)
- ❌ UNRESTRICTED = RLS disabled (BAD - Security risk!)

Query 6 (Indexes):
- Shows database indexes
- More indexes = Faster queries
- Common indexes: id, city, status

Query 7 (Sample Data):
- Shows first 3 properties
- Verify data is saving correctly
- Check if values look correct

Next Steps:
1. Run this entire file in Supabase SQL Editor
2. Review the results
3. If any critical column is missing, add it using ALTER TABLE
4. If RLS is disabled, enable it immediately!
5. Compare results with /database/schema.sql documentation
*/
