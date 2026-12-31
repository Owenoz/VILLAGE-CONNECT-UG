-- ============================================
-- FIX: Assign user to village for posting
-- ============================================
-- Run this in Supabase SQL Editor to assign your user to a village
-- This will allow you to publish posts
-- ============================================

-- First, check if village exists, if not create one
INSERT INTO villages (name, district, subcounty, parish)
SELECT 'Kibiri', 'Kyotera', 'Kibiri', 'Kibiri'
WHERE NOT EXISTS (
  SELECT 1 FROM villages WHERE name = 'Kibiri' AND district = 'Kyotera'
);

-- Now assign your user to this village
-- Replace 'YOUR_USER_ID' with your actual user ID from Supabase Auth
-- You can find it in: Authentication -> Users -> copy the UUID

UPDATE profiles 
SET village_id = (SELECT id FROM villages WHERE name = 'Kibiri' AND district = 'Kyotera' LIMIT 1)
WHERE id = auth.uid(); -- This will update the currently logged-in user

-- Verify it worked
SELECT 
  p.id,
  p.full_name,
  p.username,
  p.village_id,
  v.name as village_name
FROM profiles p
LEFT JOIN villages v ON p.village_id = v.id
WHERE p.id = auth.uid();
