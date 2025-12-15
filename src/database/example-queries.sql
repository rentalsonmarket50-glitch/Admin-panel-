-- ================================================
-- 4. TREND DATA FOR CHARTS
-- ================================================

-- Get last 30 days trend with all three metrics
SELECT * FROM vw_daily_trend LIMIT 30;

-- Get current month trend (day by day) - All three metrics
SELECT 
    DATE(created_at) as date,
    SUM(CASE WHEN type = 'properties' THEN 1 ELSE 0 END) as properties,
    SUM(CASE WHEN type = 'property_queries' THEN 1 ELSE 0 END) as propertyQueries,
    SUM(CASE WHEN type = 'general_queries' THEN 1 ELSE 0 END) as generalQueries
FROM (
    SELECT created_at, 'properties' as type FROM properties
    UNION ALL
    SELECT created_at, 'property_queries' as type FROM property_queries
    UNION ALL
    SELECT created_at, 'general_queries' as type FROM general_queries
) combined
WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())
GROUP BY DATE(created_at)
ORDER BY date;

-- Get current year trend (month by month) - All three metrics
SELECT 
    YEAR(created_at) as year,
    MONTH(created_at) as month,
    DATE_FORMAT(created_at, '%b %Y') as month_label,
    SUM(CASE WHEN type = 'properties' THEN 1 ELSE 0 END) as properties,
    SUM(CASE WHEN type = 'property_queries' THEN 1 ELSE 0 END) as propertyQueries,
    SUM(CASE WHEN type = 'general_queries' THEN 1 ELSE 0 END) as generalQueries
FROM (
    SELECT created_at, 'properties' as type FROM properties
    UNION ALL
    SELECT created_at, 'property_queries' as type FROM property_queries
    UNION ALL
    SELECT created_at, 'general_queries' as type FROM general_queries
) combined
WHERE YEAR(created_at) = YEAR(CURDATE())
GROUP BY YEAR(created_at), MONTH(created_at)
ORDER BY year, month;