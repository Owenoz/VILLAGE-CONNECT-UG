# Kibiri Village Auto-Setup Guide

## ✅ What Changed

Your app now automatically works for everyone in Kibiri village! No more "you must be assigned to a village" errors.

### New Features:
1. **Auto-assign to Kibiri village** - All new users automatically get assigned to Kibiri on signup
2. **Profile page with avatar upload** - Users can upload profile pictures
3. **Smart posting** - Posts work even if village_id is missing (auto-fetches Kibiri)

---

## 🚀 Quick Setup (2 Steps)

### Step 1: Run Auto-Assignment SQL

Go to **Supabase Dashboard** → **SQL Editor** → **New query** and run this:

```sql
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
```

### Step 2: Verify Storage Buckets Exist

Make sure you have these 3 public buckets in **Supabase Dashboard** → **Storage**:

- ✅ `posts` (Public: YES)
- ✅ `marketplace` (Public: YES)  
- ✅ `profiles` (Public: YES) ← **NEW! For profile pictures**

If you haven't created them yet, [see storage setup guide](./PUBLISH_POST_FIX.md).

---

## 🎉 What Works Now

### For All Users:
- ✅ **Automatic village assignment** - New signups get Kibiri village
- ✅ **Post without errors** - No more "must be assigned to village"
- ✅ **Upload post images** - Works immediately after bucket creation
- ✅ **Upload profile pictures** - New feature!

### New Profile Page:
- 📸 Upload/change profile picture
- ✏️ Edit full name, username, bio, phone number
- 👤 View village assignment (Kibiri)
- 📅 See member since date
- 🛡️ View verification badge (if verified)

**How to access Profile:**
- Click your avatar in the sidebar
- It will navigate to "Profile" page

---

## 🔧 How It Works

### Auto-Assignment Trigger
When a new user signs up:
1. Profile row is created in `profiles` table
2. Trigger `on_profile_created_assign_village` fires **BEFORE INSERT**
3. Function `auto_assign_kibiri_village()` looks up Kibiri village ID
4. Sets `village_id` automatically
5. User can post immediately!

### Smart Posting
When a user tries to post:
1. Checks if they have `village_id` in profile
2. If missing, automatically fetches Kibiri village ID
3. Updates their profile with the village
4. Post goes through successfully

### Profile Picture Upload
- Uploads to `profiles` bucket in Supabase Storage
- Stores both URL (`avatar_url`) and path (`avatar_path`) in database
- Immediate save - no "Save changes" needed for avatar
- 2MB max file size (can be changed)

---

## 📱 Testing the New Features

### Test Auto-Assignment:
1. Create a new account (use incognito mode or new email)
2. After signup, you should be able to post immediately
3. No "must be assigned to village" error

### Test Profile Upload:
1. Click your avatar in sidebar → opens Profile page
2. Click "Edit profile"
3. Click "Upload photo" in avatar section
4. Select an image (PNG, JPG, GIF up to 2MB)
5. Photo uploads and saves immediately
6. Try posting - your new avatar should appear in posts!

### Test Posting:
1. Click "What's on your mind?" in Home feed
2. Upload an image (optional)
3. Add text (optional, but need at least one)
4. Click "Publish post"
5. ✅ Should work without any village errors

---

## 🐛 Troubleshooting

### "Bucket not found" error
- Go to Supabase → Storage
- Create the missing bucket (posts/marketplace/profiles)
- Make sure "Public bucket" is checked YES

### Profile picture won't upload
- Check that `profiles` bucket exists and is PUBLIC
- Check browser console for specific error
- Verify image is under 2MB

### Posts still say "must be assigned to village"
- Run the auto-assignment SQL above
- Refresh your browser (F5)
- Check Supabase → Table Editor → profiles → verify `village_id` has a value

### Trigger not working for new signups
- Check SQL was run successfully (no errors)
- Verify trigger exists: Supabase → Database → Triggers
- Should see `on_profile_created_assign_village` on `profiles` table

---

## 📊 Verify Setup

Run this in SQL Editor to check everything:

```sql
-- Check if Kibiri village exists
SELECT * FROM villages WHERE name = 'Kibiri';

-- Check if users have village assigned
SELECT 
  p.full_name,
  p.username,
  v.name as village_name,
  p.created_at
FROM profiles p
LEFT JOIN villages v ON p.village_id = v.id;

-- Check if trigger exists
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'on_profile_created_assign_village';

-- Check storage buckets
SELECT name, public FROM storage.buckets;
```

Expected results:
- ✅ 1 village named "Kibiri"
- ✅ All profiles have `village_name: "Kibiri"`
- ✅ 1 trigger on profiles table
- ✅ 3 public buckets: posts, marketplace, profiles

---

## 🎯 Next Steps

1. **Run the SQL** in Step 1 above
2. **Test signup** with a new account
3. **Upload profile picture** in Profile page
4. **Create a post** with an image
5. **Deploy to Vercel** (if environment variables are set)

Your app is now production-ready for Kibiri village! 🎉

---

## 📝 Files Added/Modified

**New Files:**
- `src/pages/Profile.jsx` - Profile page component
- `src/pages/Profile.css` - Profile page styles
- `auto-assign-kibiri.sql` - Auto-assignment SQL script

**Modified Files:**
- `src/App.jsx` - Added Profile page routing & smart posting
- `src/components/ImageUploader.jsx` - Added compact mode
- `src/components/ImageUploader.css` - Compact mode styles

All changes are pushed to GitHub and ready to deploy!
