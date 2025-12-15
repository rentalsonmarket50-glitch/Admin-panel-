-- ================================================
-- CHECK ALL REQUIRED TABLES
-- Run this to see which tables exist
-- ================================================

-- Check what tables exist
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check specific tables we need
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'properties') 
    THEN '✅ properties table exists'
    ELSE '❌ properties table missing'
  END as properties_status,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'property_queries') 
    THEN '✅ property_queries table exists'
    ELSE '❌ property_queries table missing - NEED TO CREATE'
  END as property_queries_status,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'general_queries') 
    THEN '✅ general_queries table exists'
    ELSE '❌ general_queries table missing - NEED TO CREATE'
  END as general_queries_status,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'brokers') 
    THEN '✅ brokers table exists'
    ELSE '❌ brokers table missing - NEED TO CREATE'
  END as brokers_status,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pre_launch_properties') 
    THEN '✅ pre_launch_properties table exists'
    ELSE '❌ pre_launch_properties table missing - NEED TO CREATE'
  END as pre_launch_status,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'staff') 
    THEN '✅ staff table exists'
    ELSE '❌ staff table missing - NEED TO CREATE'
  END as staff_status;
