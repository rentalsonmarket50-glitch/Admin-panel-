-- ================================================
-- URGENT: CHECK YOUR ACTUAL DATABASE COLUMNS
-- ================================================
-- Run this FIRST to see what columns you actually have!
-- Copy the results and share them

SELECT 
  column_name,
  data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'properties'
ORDER BY ordinal_position;

-- ================================================
-- This will show EXACTLY what columns exist
-- ================================================
