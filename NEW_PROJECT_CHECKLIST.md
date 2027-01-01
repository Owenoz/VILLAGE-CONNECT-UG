# 🚀 New Supabase Project Setup Checklist

Complete fresh setup for Village Connect Uganda with a new Supabase project.

---

## ✅ Step-by-Step Setup

### 1. Create New Supabase Project (5 minutes)

1. Go to https://supabase.com/dashboard
2. Click **"New Project"**
3. Fill in:
   - **Project name**: `village-connect-uganda`
   - **Database password**: (save this - you'll need it!)
   - **Region**: Choose closest to Uganda (Frankfurt or London)
4. Click **"Create new project"**
5. ⏱️ Wait 2-3 minutes for provisioning

---

### 2. Run Database Setup SQL (30 seconds)

Once project is ready:

1. Go to **SQL Editor** (left sidebar)
2. Click **"New query"**
3. Copy **ALL** of `FRESH_SUPABASE_SETUP.sql` 
4. Paste into editor
5. Click **"Run"** (or Ctrl/Cmd + Enter)
6. ✅ Should see: "✅ Database setup complete!"

**This creates:**
- ✅ 13 tables (villages, profiles, posts, etc.)
- ✅ Kibiri village auto-created
- ✅ All RLS policies
- ✅ Auto-assignment trigger for new users
- ✅ Indexes for performance

---

### 3. Create Storage Buckets (1 minute)

1. Go to **Storage** (left sidebar)
2. Click **"New bucket"**
3. Create these **3 PUBLIC buckets**:

   **Bucket 1:**
   - Name: `posts`
   - Public: **✅ YES**
   - Click "Create bucket"

   **Bucket 2:**
   - Name: `marketplace`
   - Public: **✅ YES**
   - Click "Create bucket"

   **Bucket 3:**
   - Name: `profiles`
   - Public: **✅ YES**
   - Click "Create bucket"

---

### 4. Run Storage Policies SQL (10 seconds)

1. Go back to **SQL Editor**
2. Click **"New query"**
3. Copy **ALL** of `FRESH_STORAGE_SETUP.sql`
4. Paste and **"Run"**
5. ✅ Should see: "✅ Storage policies created!"

---

### 5. Get Your API Keys

1. Go to **Settings** → **API** (left sidebar)
2. Copy these values:

```
Project URL: https://YOUR_PROJECT_ID.supabase.co
anon public key: eyJh... (long JWT token)
```

---

### 6. Update Your App Environment Variables

**Update `.env.local`:**

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=eyJh...your-anon-key...
```

**Update Vercel Environment Variables** (if deployed):

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Update both variables with new values
3. Redeploy

---

### 7. Test Everything

#### Test Signup:
1. Go to your app (localhost or Vercel)
2. Click **"Create account"**
3. Fill in: Full name, Username, Email, Password
4. Click **"Create my account"**
5. ✅ Should create account (may need email confirmation)

#### Test Auto-Assignment:
1. Go to Supabase → **Table Editor** → **profiles**
2. Find your new user
3. ✅ Check that `village_id` has a value (not NULL)
4. ✅ Check that village points to "Kibiri"

#### Test Posting:
1. Sign in to your app
2. Click **"What's on your mind?"**
3. Type some text
4. Upload an image (optional)
5. Click **"Publish post"**
6. ✅ Should post successfully - no errors!

#### Test Profile Picture:
1. Click your avatar in sidebar
2. Click **"Edit profile"**
3. Click **"Upload photo"**
4. Select an image
5. ✅ Should upload successfully

---

## 🎉 You're Done!

Your fresh Supabase project is now fully set up with:

- ✅ All database tables
- ✅ Kibiri village
- ✅ Auto-assignment for new users
- ✅ Storage buckets for images
- ✅ RLS security policies
- ✅ Ready for production!

---

## 📝 What Got Fixed

**Old Issues:**
- ❌ "Database error creating new user"
- ❌ "Could not find kibiri village"  
- ❌ Manual village assignment required
- ❌ Complex trigger issues

**New Setup:**
- ✅ Automatic profile creation on signup
- ✅ Automatic Kibiri assignment
- ✅ No manual SQL needed for users
- ✅ Clean, working triggers
- ✅ Everything just works!

---

## 🔧 Troubleshooting

### "Email not confirmed" error
- Check spam folder for confirmation email
- Or go to Supabase → Authentication → Users → Click user → "Confirm User"

### Posts not showing up
- Refresh browser (F5)
- Check Supabase → Table Editor → posts (should see your post)

### Images not uploading
- Verify buckets are PUBLIC (yes)
- Check browser console (F12) for errors
- Verify storage policies were run

### Can't sign up new users
- Check Supabase → Authentication → Settings
- Make sure "Enable email confirmations" matches your needs
- Check Supabase logs for specific errors

---

## 📊 Verify Setup

Run this in SQL Editor to check everything:

```sql
-- Check if Kibiri exists
SELECT * FROM villages WHERE name = 'Kibiri';

-- Check if triggers exist
SELECT trigger_name, event_object_table
FROM information_schema.triggers
WHERE trigger_name IN ('on_profile_created_assign_village', 'on_auth_user_created');

-- Check if storage buckets exist
SELECT name, public FROM storage.buckets;

-- Count tables
SELECT COUNT(*) as table_count
FROM information_schema.tables
WHERE table_schema = 'public';
```

**Expected Results:**
- ✅ 1 village named "Kibiri"
- ✅ 2 triggers
- ✅ 3 public storage buckets
- ✅ 13+ tables

---

## 🎯 Next Steps

1. Test the app thoroughly
2. Create some sample content
3. Deploy to Vercel (with new API keys)
4. Share with real users!

Your app is production-ready! 🎊
