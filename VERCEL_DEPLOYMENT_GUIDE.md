# Vercel Deployment Guide - Village Connect Uganda 🚀

## Prerequisites
- GitHub account with the repository pushed
- Vercel account (free tier works perfectly)
- Supabase project set up with database

---

## Step 1: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)

1. **Go to Vercel Dashboard**
   - Visit: https://vercel.com/
   - Click "Add New..." → "Project"

2. **Import Your Repository**
   - Connect your GitHub account if not already connected
   - Select the repository: `VILLAGE-CONNECT-UG`
   - Click "Import"

3. **Configure Project**
   - **Framework Preset**: Vite (should auto-detect)
   - **Root Directory**: `./` (leave as default)
   - **Build Command**: `npm run build` (should auto-detect)
   - **Output Directory**: `dist` (should auto-detect)
   - **Install Command**: `npm install` (should auto-detect)

4. **Add Environment Variables** ⚠️ CRITICAL STEP
   Click "Environment Variables" and add:
   
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
   
   **Where to find these values:**
   - Go to your Supabase Dashboard
   - Navigate to: Settings → API
   - Copy "Project URL" → paste as `VITE_SUPABASE_URL`
   - Copy "anon public" key → paste as `VITE_SUPABASE_ANON_KEY`

5. **Deploy!**
   - Click "Deploy"
   - Wait 2-3 minutes for the build to complete
   - Your app will be live at: `https://your-project-name.vercel.app`

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Navigate to your project
cd /home/owenoz123/Projects/village-connect-uganda

# Login to Vercel
vercel login

# Deploy (will prompt for configuration)
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? (select your account)
# - Link to existing project? No
# - Project name? village-connect-uganda
# - Directory? ./ (default)
# - Override settings? No

# Add environment variables
vercel env add VITE_SUPABASE_URL
# (paste your Supabase URL when prompted)

vercel env add VITE_SUPABASE_ANON_KEY
# (paste your Supabase anon key when prompted)

# Deploy to production
vercel --prod
```

---

## Step 2: Post-Deployment Configuration

### A. Update Supabase Settings

1. **Add Vercel URL to Allowed URLs**
   - Go to Supabase Dashboard → Authentication → URL Configuration
   - Add your Vercel URL to "Site URL": `https://your-project-name.vercel.app`
   - Add to "Redirect URLs": `https://your-project-name.vercel.app/**`

2. **Configure CORS (if needed)**
   - Go to Supabase Dashboard → Settings → API
   - Add your Vercel domain to allowed origins if CORS issues occur

### B. Set Up Supabase Storage Buckets

**IMPORTANT**: You must create these buckets manually in Supabase Dashboard:

1. Go to: Storage section in Supabase Dashboard

2. Create these **PUBLIC** buckets:
   - **posts** (5MB size limit, image/* MIME types)
   - **marketplace** (5MB size limit, image/* MIME types)
   - **profiles** (2MB size limit, image/* MIME types)

3. For each bucket, set up policies:

```sql
-- Posts bucket policies
CREATE POLICY "Anyone can view post images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'posts');

CREATE POLICY "Authenticated users can upload post images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'posts' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete own post images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'posts' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Repeat similar policies for 'marketplace' and 'profiles' buckets
```

### C. Run Database Setup

1. Go to Supabase Dashboard → SQL Editor
2. Open and run: `supabase-setup.sql`
3. Verify tables are created successfully

---

## Step 3: Testing Your Deployment

### Test Checklist
- [ ] Visit your Vercel URL
- [ ] Sign up for a new account
- [ ] Verify authentication works
- [ ] Check if data loads from database
- [ ] Test image upload on Marketplace
- [ ] Test creating a post with image
- [ ] Test real-time updates (open two browser tabs)
- [ ] Check all pages load correctly

### Common Issues & Solutions

#### Issue: "Failed to fetch" or CORS errors
**Solution**: Add your Vercel URL to Supabase allowed origins

#### Issue: "Missing environment variables"
**Solution**: 
1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Verify both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set
3. Redeploy: Deployments → (latest) → Redeploy

#### Issue: Images not uploading
**Solution**: Verify storage buckets are created and set to PUBLIC

#### Issue: Authentication not working
**Solution**: 
1. Check Supabase Auth settings
2. Ensure Vercel URL is in Redirect URLs
3. Verify environment variables are correct

#### Issue: 404 on page refresh
**Solution**: This should be handled by `vercel.json` rewrites. If not working:
1. Verify `vercel.json` is committed to repo
2. Redeploy the project

---

## Step 4: Custom Domain (Optional)

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain (e.g., `villageconnect.ug`)
3. Update DNS records as instructed by Vercel
4. Update Supabase Auth URLs to include your custom domain

---

## Step 5: Continuous Deployment

✅ **Automatic Deployments are now enabled!**

Every time you push to GitHub `main` branch:
1. Vercel automatically detects the push
2. Runs `npm install` and `npm run build`
3. Deploys the new version
4. Your site updates in ~2-3 minutes

### Manual Deployment
If you need to redeploy:
- Vercel Dashboard → Your Project → Deployments → (latest) → "Redeploy"

---

## Environment Variables Reference

| Variable | Description | Where to Find |
|----------|-------------|---------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | Supabase Dashboard → Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Public anonymous key | Supabase Dashboard → Settings → API → anon public key |

**Security Notes:**
- Never commit `.env.local` to Git (it's in `.gitignore`)
- The anon key is safe to expose publicly (Supabase protects with RLS)
- For sensitive operations, Supabase uses Row Level Security policies

---

## Performance Optimization

Your app is already optimized:
- ✅ Build size: 678KB (200KB gzipped)
- ✅ Code splitting with Vite
- ✅ Lazy loading components
- ✅ PWA ready with service worker
- ✅ Real-time updates with Supabase

### Optional: Enable Vercel Analytics
1. Go to: Your Project → Analytics
2. Enable "Web Analytics"
3. Track performance, page views, and user behavior

---

## Monitoring & Maintenance

### Vercel Dashboard Monitoring
- **Deployments**: View build logs and deployment history
- **Analytics**: Track visitors and performance (if enabled)
- **Logs**: Real-time function logs and errors
- **Speed Insights**: Core Web Vitals monitoring

### Supabase Dashboard Monitoring
- **Database**: Monitor queries and connections
- **Storage**: Track usage and bandwidth
- **Auth**: View user signups and sessions
- **API**: Monitor request volume

---

## Production Checklist

Before going live to real users:

### Database
- [ ] Run `supabase-setup.sql` in production
- [ ] Create storage buckets (posts, marketplace, profiles)
- [ ] Verify RLS policies are active
- [ ] Test all CRUD operations

### Authentication
- [ ] Email verification enabled (optional)
- [ ] Password requirements configured
- [ ] Social auth providers configured (optional)

### Security
- [ ] Environment variables set correctly
- [ ] No secrets in code or commits
- [ ] RLS policies tested
- [ ] CORS configured properly

### Performance
- [ ] Build succeeds without errors
- [ ] Images optimized
- [ ] Database indexes created
- [ ] Real-time subscriptions working

### Testing
- [ ] All pages load correctly
- [ ] Forms submit successfully
- [ ] Images upload and display
- [ ] Real-time updates work
- [ ] Mobile responsive

---

## Support & Resources

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Vite Docs**: https://vitejs.dev/
- **React Docs**: https://react.dev/

---

## Quick Commands

```bash
# Local development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to Vercel (after setup)
vercel --prod

# View deployment logs
vercel logs

# Check environment variables
vercel env ls
```

---

## Your Deployment URLs

After deployment, you'll have:
- **Production**: `https://village-connect-uganda.vercel.app` (or your custom domain)
- **Preview**: `https://village-connect-uganda-git-[branch].vercel.app` (for other branches)
- **GitHub**: `https://github.com/Owenoz/VILLAGE-CONNECT-UG`

---

🎉 **Congratulations!** Your Village Connect Uganda platform is now live and ready for your community!

**Next Steps:**
1. Share the URL with test users
2. Gather feedback
3. Iterate and improve
4. Scale to more villages!

---

**Last Updated:** December 28, 2026  
**Status:** Production Ready ✅
