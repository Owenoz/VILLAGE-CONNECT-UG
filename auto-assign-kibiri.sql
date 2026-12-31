-- ============================================
-- AUTO-ASSIGN KIBIRI VILLAGE TO ALL USERS
-- ============================================
-- This makes the app work for everyone without manual village assignment
-- Run this in Supabase SQL Editor
-- ============================================

-- Step 1: Ensure Kibiri village exists
INSERT INTO villages (name, district, subcounty, parish)
SELECT 'Kibiri', 'Kyotera', 'Kibiri', 'Kibiri'
WHERE NOT EXISTS (
  SELECT 1 FROM villages WHERE name = 'Kibiri' AND district = 'Kyotera'
);

-- Step 2: Auto-assign existing users to Kibiri
UPDATE profiles 
SET village_id = (SELECT id FROM villages WHERE name = 'Kibiri' AND district = 'Kyotera' LIMIT 1)
WHERE village_id IS NULL;

-- Step 3: Create trigger function to auto-assign new users
CREATE OR REPLACE FUNCTION auto_assign_kibiri_village()
RETURNS TRIGGER AS $$
BEGIN
  -- Get Kibiri village ID and assign it
  NEW.village_id := (SELECT id FROM villages WHERE name = 'Kibiri' AND district = 'Kyotera' LIMIT 1);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 4: Create trigger that runs when profiles are inserted
DROP TRIGGER IF EXISTS on_profile_created_assign_village ON profiles;
CREATE TRIGGER on_profile_created_assign_village
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_kibiri_village();

-- Step 5: Verify it worked
SELECT 
  COUNT(*) as total_users,
  COUNT(village_id) as users_with_village,
  v.name as village_name
FROM profiles p
LEFT JOIN villages v ON p.village_id = v.id
GROUP BY v.name;

-- Success message
DO $$ 
BEGIN 
  RAISE NOTICE 'Success! All users are now assigned to Kibiri village automatically.';
END $$;
