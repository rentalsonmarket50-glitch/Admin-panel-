-- ================================================
-- CHECK PROPERTIES TABLE SCHEMA
-- Run this in Supabase SQL Editor to see actual columns
-- ================================================

-- Check all columns in properties table
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'properties'
ORDER BY ordinal_position;

-- Alternative query to see table structure
\d properties;
