# Fix: Can't Publish Posts

## Problem
The "Publish post" button is disabled even after uploading an image.

## Root Cause
Your user profile is not assigned to a village. The app requires users to be part of a village to post.

## Solution

### Step 1: Run SQL in Supabase

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Click **New query**
3. Copy and paste this SQL:

```sql
-- Create Kibiri village if it doesn't exist
INSERT INTO villages (name, district, subcounty, parish)
SELECT 'Kibiri', 'Kyotera', 'Kibiri', 'Kibiri'
WHERE NOT EXISTS (
  SELECT 1 FROM villages WHERE name = 'Kibiri' AND district = 'Kyotera'
);

-- Assign your user to Kibiri village
UPDATE profiles 
SET village_id = (SELECT id FROM villages WHERE name = 'Kibiri' AND district = 'Kyotera' LIMIT 1)
WHERE id = auth.uid();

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
```

4. Click **Run** (or press Ctrl/Cmd + Enter)
5. You should see your profile with `village_name: "Kibiri"`

### Step 2: Refresh Your App

1. Refresh your browser (F5 or Cmd+R)
2. Try uploading an image again
3. The "Publish post" button should now be enabled!

## Why This Happened

The app uses a multi-village architecture where:
- Users must be assigned to a specific village
- Posts are scoped to villages
- The publish button checks for `profile?.village_id`

## Alternative: Manually Assign Village

If you want to use a different village or the SQL doesn't work:

1. Go to **Supabase Dashboard** → **Table Editor** → **profiles**
2. Find your row (search by email or username)
3. Edit the `village_id` column
4. Enter the village ID from the `villages` table
5. Save

## Test It

After running the SQL:
1. ✅ Upload a photo in the composer
2. ✅ Optionally add some text
3. ✅ Click "Publish post" - should work!
4. ✅ Your post appears in the feed

## Debug Info

The publish button is disabled when:
- No text AND no image (you need at least one)
- Currently publishing (wait for it to finish)
- Currently uploading image (wait for upload)
- **No village_id in your profile** ← This was your issue

The app now shows an error message if you're not assigned to a village.
