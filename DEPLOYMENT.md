# Village Connect Uganda - Deployment Guide

## 🚀 Deployment Options

This guide covers deploying Village Connect Uganda to various hosting platforms.

---

## Option 1: Vercel (Recommended) ⭐

### Why Vercel?
- Zero configuration for Vite
- Automatic HTTPS
- Global CDN
- Instant rollbacks
- Free tier available

### Steps:

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Build the Project**
```bash
npm run build
```

3. **Deploy**
```bash
vercel
```

4. **Set Environment Variables**
In Vercel Dashboard:
- Go to Project Settings > Environment Variables
- Add:
  ```
  VITE_SUPABASE_URL=your_supabase_url
  VITE_SUPABASE_ANON_KEY=your_anon_key
  ```

5. **Configure Domain** (Optional)
- Go to Project Settings > Domains
- Add your custom domain
- Update DNS records

### Vercel Configuration (Optional)

Create `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## Option 2: Netlify

### Steps:

1. **Install Netlify CLI**
```bash
npm install -g netlify-cli
```

2. **Build**
```bash
npm run build
```

3. **Deploy**
```bash
netlify deploy --prod
```

4. **Configure**
Create `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"
```

5. **Environment Variables**
```bash
netlify env:set VITE_SUPABASE_URL "your_url"
netlify env:set VITE_SUPABASE_ANON_KEY "your_key"
```

---

## Option 3: GitHub Pages

### Steps:

1. **Install gh-pages**
```bash
npm install --save-dev gh-pages
```

2. **Update `package.json`**
```json
{
  "homepage": "https://yourusername.github.io/village-connect-uganda",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

3. **Update `vite.config.js`**
```javascript
export default defineConfig({
  base: '/village-connect-uganda/',
  plugins: [react(), tailwindcss()],
})
```

4. **Deploy**
```bash
npm run deploy
```

5. **Environment Variables**
⚠️ GitHub Pages doesn't support server-side env vars
- Use GitHub Secrets with GitHub Actions (see below)

---

## Option 4: Custom VPS (Ubuntu/Linux)

### Prerequisites:
- Ubuntu 20.04+ server
- Domain name (optional)
- SSL certificate (Let's Encrypt)

### Steps:

1. **Connect to Server**
```bash
ssh user@your-server-ip
```

2. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Install Nginx**
```bash
sudo apt update
sudo apt install nginx
```

4. **Clone Repository**
```bash
cd /var/www
git clone https://github.com/yourusername/village-connect-uganda.git
cd village-connect-uganda
```

5. **Install Dependencies**
```bash
npm install
```

6. **Create `.env.local`**
```bash
nano .env.local
```
Add your Supabase credentials

7. **Build**
```bash
npm run build
```

8. **Configure Nginx**
```bash
sudo nano /etc/nginx/sites-available/villageconnect
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/village-connect-uganda/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

9. **Enable Site**
```bash
sudo ln -s /etc/nginx/sites-available/villageconnect /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

10. **Setup SSL with Let's Encrypt**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

11. **Setup Auto-deployment** (Optional)
Create webhook or use GitHub Actions

---

## Option 5: Docker Deployment

### Create `Dockerfile`:
```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Create `nginx.conf`:
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Build and Run:
```bash
docker build -t village-connect .
docker run -p 8080:80 village-connect
```

---

## 🔐 Environment Variables Security

### Production Best Practices:

1. **Never commit `.env.local`**
   - Already in `.gitignore`

2. **Use Platform-specific Secret Management**
   - Vercel: Project Settings > Environment Variables
   - Netlify: Site Settings > Environment Variables
   - AWS: Secrets Manager
   - Custom VPS: Environment files with restricted permissions

3. **Rotate Keys Regularly**
   - Generate new Supabase keys every 6 months
   - Update all deployment platforms

---

## 📊 Pre-deployment Checklist

### Code Quality
- [ ] Run `npm run lint`
- [ ] Fix all ESLint warnings
- [ ] Test all features locally
- [ ] Check mobile responsiveness

### Database
- [ ] Run SQL setup script on Supabase
- [ ] Create storage buckets
- [ ] Configure RLS policies
- [ ] Add sample data for testing

### Environment
- [ ] Set all environment variables
- [ ] Test with production Supabase instance
- [ ] Verify image uploads work
- [ ] Test geolocation features

### Performance
- [ ] Run `npm run build`
- [ ] Check bundle size
- [ ] Optimize images
- [ ] Enable compression

### Security
- [ ] Enable HTTPS
- [ ] Configure CORS on Supabase
- [ ] Set up rate limiting (optional)
- [ ] Review RLS policies

---

## 🔄 CI/CD with GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
          
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 📱 Mobile App Deployment (Future)

### Progressive Web App (PWA)

1. **Add Web Manifest**
Create `public/manifest.json`:
```json
{
  "name": "Village Connect Uganda",
  "short_name": "VillageConnect",
  "description": "Connecting communities, creating opportunities",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#174a33",
  "background_color": "#f7f8f5",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

2. **Add Service Worker** (Optional)
```bash
npm install vite-plugin-pwa --save-dev
```

---

## 🌍 Domain Configuration

### Custom Domain Setup:

1. **Purchase Domain** (Namecheap, GoDaddy, etc.)

2. **Configure DNS Records**
```
Type  Name  Value
A     @     your-server-ip
A     www   your-server-ip
```

For Vercel/Netlify:
```
Type   Name  Value
CNAME  @     cname.vercel-dns.com
CNAME  www   cname.vercel-dns.com
```

3. **Wait for Propagation** (up to 48 hours)

4. **Enable SSL** (automatic on Vercel/Netlify)

---

## 📈 Monitoring & Analytics

### Recommended Services:

1. **Vercel Analytics** (Built-in)
   - Page views
   - Performance metrics
   - Web Vitals

2. **Google Analytics**
```html
<!-- Add to index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
```

3. **Sentry** (Error Tracking)
```bash
npm install @sentry/react
```

4. **Supabase Logs**
   - Monitor API usage
   - Track storage usage
   - Review error logs

---

## 🔧 Troubleshooting

### Common Issues:

**Build Fails**
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

**Environment Variables Not Working**
- Check variable names start with `VITE_`
- Restart dev server after changes
- Verify they're set in platform dashboard

**Images Not Loading**
- Check Supabase storage bucket is public
- Verify CORS settings on Supabase
- Check image URLs in database

**Geolocation Not Working**
- Requires HTTPS in production
- User must grant permission
- Check browser compatibility

---

## 📞 Support

For deployment issues:
- Check [Vercel Docs](https://vercel.com/docs)
- Check [Supabase Docs](https://supabase.com/docs)
- Create GitHub Issue
- Email: support@villageconnect.ug

---

**Happy Deploying! 🚀**
