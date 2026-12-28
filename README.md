# Village Connect Uganda 🇺🇬

A comprehensive community platform connecting rural Ugandan villages with modern digital services, marketplace, transport, and community engagement features.

![Village Connect Uganda](https://img.shields.io/badge/React-19.3.1-blue) ![Vite](https://img.shields.io/badge/Vite-8.4.5-purple) ![Supabase](https://img.shields.io/badge/Supabase-Backend-green)

## ✨ Features

### 🏘️ Community Feed
- Share updates, announcements, and community posts
- **Image uploads** for posts with Supabase Storage
- Like, comment, and share functionality
- Real-time community engagement
- Filter and search posts

### 🛒 Marketplace
- Buy and sell local products
- **Product image uploads**
- Category filtering (Food & Produce, Electronics, Fashion, Home & Living, Agriculture)
- Favorite items
- Seller profiles and locations
- Price comparisons

### 🏍️ Transport (Boda Boda)
- Find local motorcycle taxi riders
- **Real-time location tracking** with geolocation
- **Distance calculation** - see riders sorted by proximity
- Rider ratings and trip history
- Availability status
- Booking system with fare estimates

### 🏛️ Village Office
- Official community announcements
- Issue reporting system
- Community leadership directory
- Emergency information
- Anonymous reporting option

### 🗺️ Discover
- Explore local places, services, and opportunities
- Community events calendar
- Business directory
- Educational resources
- Healthcare services

### 💬 Messages
- Direct messaging between community members
- Conversation management
- Online status indicators
- Real-time chat interface

### 🔐 Authentication
- Secure email/password authentication
- User profiles with Supabase Auth
- Village-based user organization

## 🚀 Tech Stack

- **Frontend**: React 19.3.1, Framer Motion, Lucide React Icons
- **Build Tool**: Vite 8.4.5
- **Styling**: Custom CSS + Tailwind CSS 4
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Image Storage**: Supabase Storage with custom upload utilities
- **Geolocation**: Browser Geolocation API
- **State Management**: React Hooks

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Supabase account ([sign up free](https://supabase.com))

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/village-connect-uganda.git
cd village-connect-uganda
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Supabase

#### Create Supabase Project
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project
3. Note your project URL and anon key

#### Database Schema

Run the following SQL in your Supabase SQL Editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  village_id UUID,
  role TEXT DEFAULT 'member',
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create villages table
CREATE TABLE villages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  district TEXT,
  subcounty TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create posts table
CREATE TABLE posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  content TEXT,
  image_url TEXT,
  image_path TEXT,
  post_type TEXT DEFAULT 'regular',
  visibility TEXT DEFAULT 'public',
  status TEXT DEFAULT 'published',
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_posts_village ON posts(village_id, created_at DESC);
CREATE INDEX idx_posts_user ON posts(user_id);
CREATE INDEX idx_profiles_village ON profiles(village_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE villages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies for posts
CREATE POLICY "Posts are viewable by everyone"
  ON posts FOR SELECT
  USING (status = 'published');

CREATE POLICY "Authenticated users can create posts"
  ON posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts"
  ON posts FOR DELETE
  USING (auth.uid() = user_id);

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, username)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'username'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert a default village for testing
INSERT INTO villages (name, district, subcounty) 
VALUES ('Kibiri', 'Wakiso', 'Nangabo');
```

#### Create Storage Buckets

1. Go to Storage in your Supabase Dashboard
2. Create the following buckets:

**Bucket 1: `posts`**
- Public bucket: Yes
- File size limit: 5MB
- Allowed MIME types: `image/*`

**Bucket 2: `marketplace`**
- Public bucket: Yes
- File size limit: 5MB
- Allowed MIME types: `image/*`

**Bucket 3: `profiles`**
- Public bucket: Yes
- File size limit: 2MB
- Allowed MIME types: `image/*`

#### Storage Policies (RLS)

Run this SQL for each bucket:

```sql
-- For posts bucket
CREATE POLICY "Anyone can view post images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'posts');

CREATE POLICY "Authenticated users can upload post images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'posts' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete own post images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'posts' AND auth.uid()::text = (storage.foldername(name))[1]);

-- For marketplace bucket
CREATE POLICY "Anyone can view marketplace images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'marketplace');

CREATE POLICY "Authenticated users can upload marketplace images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'marketplace' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete own marketplace images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'marketplace' AND auth.uid()::text = (storage.foldername(name))[1]);

-- For profiles bucket
CREATE POLICY "Anyone can view profile images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profiles');

CREATE POLICY "Users can upload own profile image"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'profiles' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own profile image"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'profiles' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### 4. Environment Variables

Create a `.env.local` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 🏗️ Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
village-connect-uganda/
├── src/
│   ├── components/
│   │   ├── ImageUploader.jsx      # Reusable image upload component
│   │   └── ImageUploader.css
│   ├── lib/
│   │   └── supabase.js            # Supabase client & utilities
│   ├── pages/
│   │   ├── Auth.jsx               # Authentication page
│   │   ├── Marketplace.jsx        # Marketplace with images
│   │   ├── Transport.jsx          # Transport with location
│   │   ├── VillageOffice.jsx      # Community office
│   │   ├── Discover.jsx           # Community discovery
│   │   └── Messages.jsx           # Messaging interface
│   ├── App.jsx                    # Main app with post images
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── public/
├── .env.local                     # Environment variables
├── package.json
├── vite.config.js
└── README.md
```

## 🔑 Key Features Implementation

### Image Upload System
- Uses Supabase Storage buckets
- Automatic image compression and validation
- 5MB file size limit
- Supports PNG, JPG, GIF, WEBP
- Preview before upload
- Remove/replace functionality

### Geolocation for Transport
- Browser Geolocation API integration
- Real-time distance calculation
- Sort riders by proximity
- Haversine formula for accurate distance
- Fallback for location permission denial

### Community Feed
- Real-time post creation with images
- Village-specific content filtering
- Like and comment system (counts)
- Verified user badges
- Rich media support

## 🌐 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

**Note**: Geolocation requires HTTPS in production

## 📱 Mobile Responsive

Fully responsive design optimized for:
- Desktop (1440px+)
- Tablet (768px - 1439px)
- Mobile (320px - 767px)

## 🔒 Security Features

- Row Level Security (RLS) on all tables
- Secure authentication with Supabase Auth
- Image upload validation
- XSS protection
- CSRF protection via Supabase
- Secure environment variables

## 🚦 Future Enhancements

- [ ] Real-time chat with Supabase Realtime
- [ ] Push notifications
- [ ] Payment integration (Mobile Money)
- [ ] Advanced rider tracking with live maps
- [ ] Multi-language support (English, Luganda)
- [ ] Offline mode with service workers
- [ ] Video uploads
- [ ] Voice messages
- [ ] Community polls and voting

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Village Connect Team** - Initial work

## 🙏 Acknowledgments

- Built for rural Ugandan communities
- Icons by [Lucide](https://lucide.dev)
- Backend by [Supabase](https://supabase.com)
- UI inspiration from modern community platforms

## 📞 Support

For support, email support@villageconnect.ug or join our community Slack channel.

---

**Made with ❤️ for Ugandan communities**
