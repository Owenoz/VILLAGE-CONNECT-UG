# 🔧 Fix White Screen on Vercel

## Problem: White Screen on Vercel Deployment

The app works locally but shows a white screen on Vercel. This is **99% an environment variable issue**.

---

## ✅ SOLUTION: Update Environment Variables in Vercel

### Step 1: Get Your Correct Supabase Keys

1. Go to **Supabase Dashboard**: https://supabase.com/dashboard
2. Select your project
3. Go to: **Settings** → **API**
4. Copy these values:

   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (very long, ~300+ characters)

   ⚠️ **IMPORTANT**: The anon key should be a LONG JWT token (starts with `eyJ`), NOT a short publishable key!

---

### Step 2: Update Vercel Environment Variables

1. Go to **Vercel Dashboard**: https://vercel.com/dashboard
2. Select your project: **village-connect-uganda**
3. Go to: **Settings** → **Environment Variables**
4. Update or add these variables:

   | Name | Value |
   |------|-------|
   | `VITE_SUPABASE_URL` | `https://rsqnicejwrwclrekxdme.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | Your FULL anon key (long JWT token) |

5. **Important**: Select all environments (Production, Preview, Development)

---

### Step 3: Redeploy

After updating environment variables:

1. Go to: **Deployments** tab
2. Find your latest deployment
3. Click the **three dots** (•••)
4. Click **Redeploy**
5. Wait 2-3 minutes

Your app should now work! 🎉

---

## 🔍 How to Verify It's Fixed

1. Visit your Vercel URL
2. Open browser console (F12)
3. If you see errors about Supabase, the keys are still wrong
4. If the login/signup page appears, it's working!

---

## ⚠️ Common Mistakes

### Mistake 1: Using Publishable Key Instead of Anon Key
❌ **Wrong**: `sb_publishable_xxxxx` (short key)  
✅ **Correct**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx...` (long JWT)

### Mistake 2: Not Redeploying After Changing Variables
Environment variables are only loaded during build time. You MUST redeploy!

### Mistake 3: Variables Not Set for Production Environment
Make sure to check "Production" when adding variables in Vercel.

---

## 🐛 Still White Screen?

### Check Browser Console:
1. Open your Vercel site
2. Press **F12** (or right-click → Inspect)
3. Go to **Console** tab
4. Look for red errors
5. Common errors:
   - "Invalid JWT" → Wrong anon key
   - "Network error" → Wrong Supabase URL
   - "Missing environment variables" → Variables not set in Vercel

### Check Vercel Build Logs:
1. Go to Vercel Dashboard
2. Click your deployment
3. Check the "Build Logs" tab
4. Look for errors during build

### Nuclear Option (Full Rebuild):
1. Go to Vercel Settings → Environment Variables
2. Delete ALL variables
3. Re-add them correctly
4. Go to Deployments
5. Click latest deployment → Redeploy
6. This forces a complete fresh build

---

## 📋 Quick Checklist

- [ ] Copied FULL anon key from Supabase (long JWT, not short publishable key)
- [ ] Added `VITE_SUPABASE_URL` to Vercel
- [ ] Added `VITE_SUPABASE_ANON_KEY` to Vercel
- [ ] Selected "Production" environment
- [ ] Redeployed after adding variables
- [ ] Waited 2-3 minutes for deployment to complete
- [ ] Cleared browser cache and refreshed

---

## 🎯 Your Correct Values

Based on your `.env.local`:

```
VITE_SUPABASE_URL=https://rsqnicejwrwclrekxdme.supabase.co
VITE_SUPABASE_ANON_KEY=[GET THE FULL JWT FROM SUPABASE DASHBOARD]
```

The key in your `.env.local` looks too short. Get the correct one from:
**Supabase Dashboard → Settings → API → anon public**

---

## ✅ After Fix

Once deployed correctly, you should see:
- Login/Signup page
- No console errors
- App loads normally

---

**Still having issues?** Share the browser console error and I can help debug further!
