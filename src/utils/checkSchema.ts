// Temporary file to check actual Supabase schema
// This will help us understand what columns actually exist

import { supabase } from './supabase-client';

export const checkSchema = async () => {
  try {
    // Try to fetch one row to see actual column structure
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .limit(1);

    if (error) {
      console.error('Schema check error:', error);
      return null;
    }

    if (data && data.length > 0) {
      console.log('Actual database columns:', Object.keys(data[0]));
      return Object.keys(data[0]);
    } else {
      console.log('No data in properties table');
      // Try to insert minimal data to check required fields
      const testData = {
        title: 'Test Property',
        property_type: 'Residential Apartment',
        listing_type: 'Sale',
        city: 'Test City',
        price: 100000,
        area_sqft: 1000,
      };
      
      const { error: insertError } = await supabase
        .from('properties')
        .insert([testData]);
      
      if (insertError) {
        console.error('Insert test error:', insertError);
        console.log('Required fields might be missing');
      }
      
      return null;
    }
  } catch (error) {
    console.error('Error checking schema:', error);
    return null;
  }
};
