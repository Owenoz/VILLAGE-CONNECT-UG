-- ============================================
-- VILLAGE CONNECT UGANDA - FRESH SETUP
-- ============================================
-- Complete database setup for new Supabase project
-- Run this entire script in one go
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. TABLES
-- ============================================

-- Villages table
CREATE TABLE villages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  district TEXT,
  subcounty TEXT,
  parish TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  population INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  avatar_path TEXT,
  village_id UUID REFERENCES villages ON DELETE SET NULL,
  phone_number TEXT,
  bio TEXT,
  role TEXT DEFAULT 'member',
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Posts table
CREATE TABLE posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles ON DELETE CASCADE NOT NULL,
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

-- Comments table
CREATE TABLE comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  post_id UUID REFERENCES posts ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Likes table
CREATE TABLE likes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  post_id UUID REFERENCES posts ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Marketplace listings table
CREATE TABLE marketplace_listings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles ON DELETE CASCADE NOT NULL,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2),
  category TEXT,
  image_url TEXT,
  image_path TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transport riders table
CREATE TABLE transport_riders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles ON DELETE CASCADE NOT NULL,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  vehicle_type TEXT,
  vehicle_number TEXT,
  rating DECIMAL(3, 2) DEFAULT 5.0,
  trips_count INTEGER DEFAULT 0,
  available BOOLEAN DEFAULT TRUE,
  current_location_lat DECIMAL(10, 8),
  current_location_lng DECIMAL(11, 8),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transport bookings table
CREATE TABLE transport_bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  rider_id UUID REFERENCES transport_riders ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles ON DELETE CASCADE NOT NULL,
  pickup_location TEXT NOT NULL,
  dropoff_location TEXT,
  pickup_lat DECIMAL(10, 8),
  pickup_lng DECIMAL(11, 8),
  status TEXT DEFAULT 'pending',
  fare DECIMAL(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Village reports table
CREATE TABLE village_reports (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles ON DELETE SET NULL,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  report_type TEXT NOT NULL,
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  is_anonymous BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'submitted',
  priority TEXT DEFAULT 'normal',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id UUID REFERENCES profiles ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES profiles ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Village announcements table
CREATE TABLE village_announcements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT,
  priority TEXT DEFAULT 'Normal',
  date TEXT,
  location TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Village leaders table
CREATE TABLE village_leaders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  description TEXT,
  initials TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Community events table
CREATE TABLE community_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time TEXT,
  location TEXT NOT NULL,
  event_type TEXT,
  status TEXT DEFAULT 'upcoming',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Community places table
CREATE TABLE community_places (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  place_type TEXT NOT NULL,
  category TEXT,
  description TEXT,
  icon_name TEXT,
  color TEXT,
  tag TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 2. INSERT KIBIRI VILLAGE
-- ============================================

INSERT INTO villages (name, district, subcounty, parish)
VALUES ('Kibiri', 'Kyotera', 'Kibiri', 'Kibiri');

-- ============================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport_riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE village_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE village_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE village_leaders ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_places ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Posts policies
CREATE POLICY "Posts are viewable by everyone" ON posts FOR SELECT USING (true);
CREATE POLICY "Users can create posts" ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON posts FOR DELETE USING (auth.uid() = user_id);

-- Comments policies
CREATE POLICY "Comments are viewable by everyone" ON comments FOR SELECT USING (true);
CREATE POLICY "Users can create comments" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE USING (auth.uid() = user_id);

-- Likes policies
CREATE POLICY "Likes are viewable by everyone" ON likes FOR SELECT USING (true);
CREATE POLICY "Users can like posts" ON likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unlike posts" ON likes FOR DELETE USING (auth.uid() = user_id);

-- Marketplace policies
CREATE POLICY "Listings are viewable by everyone" ON marketplace_listings FOR SELECT USING (true);
CREATE POLICY "Users can create listings" ON marketplace_listings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own listings" ON marketplace_listings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own listings" ON marketplace_listings FOR DELETE USING (auth.uid() = user_id);

-- Transport riders policies
CREATE POLICY "Riders are viewable by everyone" ON transport_riders FOR SELECT USING (true);
CREATE POLICY "Users can register as riders" ON transport_riders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Riders can update own profile" ON transport_riders FOR UPDATE USING (auth.uid() = user_id);

-- Transport bookings policies
CREATE POLICY "Users can view own bookings" ON transport_bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create bookings" ON transport_bookings FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Village reports policies
CREATE POLICY "Users can view own reports" ON village_reports FOR SELECT USING (auth.uid() = user_id OR is_anonymous = false);
CREATE POLICY "Users can create reports" ON village_reports FOR INSERT WITH CHECK (true);

-- Messages policies
CREATE POLICY "Users can view own messages" ON messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Announcements policies (public read)
CREATE POLICY "Announcements are viewable by everyone" ON village_announcements FOR SELECT USING (true);

-- Leaders policies (public read)
CREATE POLICY "Leaders are viewable by everyone" ON village_leaders FOR SELECT USING (true);

-- Events policies (public read)
CREATE POLICY "Events are viewable by everyone" ON community_events FOR SELECT USING (true);

-- Places policies (public read)
CREATE POLICY "Places are viewable by everyone" ON community_places FOR SELECT USING (true);

-- ============================================
-- 4. AUTO-ASSIGN KIBIRI TO NEW USERS
-- ============================================

-- Function to auto-assign Kibiri village
CREATE OR REPLACE FUNCTION auto_assign_kibiri_village()
RETURNS TRIGGER AS $$
DECLARE
  kibiri_id UUID;
BEGIN
  -- Get Kibiri village ID
  SELECT id INTO kibiri_id 
  FROM villages 
  WHERE name = 'Kibiri' AND district = 'Kyotera'
  LIMIT 1;
  
  -- Set village_id if found
  IF kibiri_id IS NOT NULL THEN
    NEW.village_id := kibiri_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to run on profile insert
CREATE TRIGGER on_profile_created_assign_village
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_kibiri_village();

-- ============================================
-- 5. FUNCTION TO HANDLE AUTH USER CREATION
-- ============================================

-- Function to automatically create profile when auth user is created
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  kibiri_id UUID;
BEGIN
  -- Get Kibiri village ID
  SELECT id INTO kibiri_id 
  FROM villages 
  WHERE name = 'Kibiri' AND district = 'Kyotera'
  LIMIT 1;

  -- Insert profile for new auth user
  INSERT INTO public.profiles (id, full_name, username, village_id)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'username',
    kibiri_id
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users table
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 6. INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_posts_village_id ON posts(village_id);
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX idx_profiles_village_id ON profiles(village_id);
CREATE INDEX idx_marketplace_village_id ON marketplace_listings(village_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_receiver_id ON messages(receiver_id);

-- ============================================
-- SUCCESS!
-- ============================================

DO $$ 
BEGIN 
  RAISE NOTICE '✅ Database setup complete!';
  RAISE NOTICE '✅ Kibiri village created';
  RAISE NOTICE '✅ All tables created with RLS policies';
  RAISE NOTICE '✅ Auto-assignment trigger active';
  RAISE NOTICE '✅ Ready to create storage buckets!';
END $$;
