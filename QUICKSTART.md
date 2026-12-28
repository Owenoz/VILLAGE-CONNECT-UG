# 🚀 Quick Start Guide - Village Connect Uganda

Get up and running in 5 minutes!

---

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Supabase account (free tier works)

---

## 1️⃣ Clone & Install (1 minute)

```bash
git clone https://github.com/yourusername/village-connect-uganda.git
cd village-connect-uganda
npm install
```

---

## 2️⃣ Setup Supabase (2 minutes)

### Create Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Name it "village-connect-uganda"
4. Set a database password
5. Wait for setup to complete (~2 minutes)

### Run SQL Setup
1. Open SQL Editor in Supabase Dashboard
2. Copy contents of `supabase-setup.sql`
3. Paste and click "Run"
4. Wait for completion ✅

### Create Storage Buckets
1. Go to Storage in sidebar
2. Click "New Bucket"
3. Create these **public** buckets:
   - `posts`
   - `marketplace`
   - `profiles`

---

## 3️⃣ Environment Variables (30 seconds)

Create `.env.local` in project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Where to find these:**
- Supabase Dashboard > Settings > API
- Copy "Project URL" and "anon public" key

---

## 4️⃣ Run Development Server (10 seconds)

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) 🎉

---

## 5️⃣ Test Features (1 minute)

### Create Account
1. Click "Create account"
2. Enter:
   - Full name: John Doe
   - Username: johndoe
   - Email: john@example.com
   - Password: password123
3. Click "Create my account"

### Test Image Upload
1. Click "Share something with your community"
2. Type a message
3. Upload an image (click the uploader)
4. Click "Publish post"
5. See your post with image! ✅

### Test Marketplace
1. Go to Marketplace
2. Click "Sell something"
3. Upload product image
4. Fill details
5. Click "Publish listing"
6. See your product! ✅

### Test Location
1. Go to Transport
2. Click "Find nearby riders"
3. Allow location access
4. See riders sorted by distance! ✅

---

## ✅ You're Done!

The app is now running with:
- ✅ Authentication working
- ✅ Database connected
- ✅ Image uploads working
- ✅ Location tracking working
- ✅ All features enabled

---

## 🎯 Next Steps

### Add Sample Data
Run this SQL in Supabase to add test data:

```sql
-- Add a test village (if not exists)
INSERT INTO villages (name, district) 
VALUES ('Kibiri', 'Wakiso')
ON CONFLICT DO NOTHING;

-- Link your profile to village
UPDATE profiles 
SET village_id = (SELECT id FROM villages WHERE name = 'Kibiri' LIMIT 1)
WHERE id = auth.uid();
```

### Customize
- Edit colors in CSS files
- Add your logo to `public/`
- Modify branding in components

### Deploy
See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment guides

---

## 🐛 Troubleshooting

### "Cannot connect to Supabase"
- Check `.env.local` exists
- Verify URL and key are correct
- Restart dev server

### "Image upload fails"
- Check storage buckets are created
- Verify buckets are **public**
- Check file size < 5MB

### "Location not working"
- Use HTTPS (or localhost for dev)
- Grant location permission
- Try different browser

### "Build fails"
```bash
rm -rf node_modules dist
npm install
npm run build
```

---

## 📚 Documentation

- [README.md](README.md) - Full documentation
- [FEATURES.md](FEATURES.md) - Feature details
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide
- [supabase-setup.sql](supabase-setup.sql) - Database schema

---

## 💬 Get Help

- GitHub Issues
- Email: support@villageconnect.ug
- Supabase Docs: [supabase.com/docs](https://supabase.com/docs)

---

## 🎉 Happy Coding!

You now have a fully functional community platform with:
- 📸 Image uploads
- 📍 Geolocation
- 🛒 Marketplace
- 🏍️ Transport booking
- 💬 Messaging
- 🏛️ Community services

**Start building amazing features for Ugandan communities!** 🇺🇬
