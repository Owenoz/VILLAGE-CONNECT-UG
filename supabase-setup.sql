-- ============================================
-- VILLAGE CONNECT UGANDA - DATABASE SETUP
-- ============================================
-- Run this SQL in your Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- DROP EXISTING TABLES (if schema changed)
-- ============================================
-- Only run this if you need to recreate tables with updated schemas
-- WARNING: This will delete all data in these tables!

DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS village_reports CASCADE;
DROP TABLE IF EXISTS transport_bookings CASCADE;
DROP TABLE IF EXISTS transport_riders CASCADE;
DROP TABLE IF EXISTS marketplace_listings CASCADE;
DROP TABLE IF EXISTS likes CASCADE;
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS community_places CASCADE;
DROP TABLE IF EXISTS community_events CASCADE;
DROP TABLE IF EXISTS village_leaders CASCADE;
DROP TABLE IF EXISTS village_announcements CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS villages CASCADE;

-- ============================================
-- TABLES
-- ============================================

-- Villages table
CREATE TABLE IF NOT EXISTS villages (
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
CREATE TABLE IF NOT EXISTS profiles (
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
CREATE TABLE IF NOT EXISTS posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  content TEXT,
  image_url TEXT,
  image_path TEXT,
  post_type TEXT DEFAULT 'regular' CHECK (post_type IN ('regular', 'announcement', 'event', 'poll')),
  visibility TEXT DEFAULT 'public' CHECK (visibility IN ('public', 'village', 'private')),
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  post_id UUID REFERENCES posts ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments ON DELETE CASCADE,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Likes table
CREATE TABLE IF NOT EXISTS likes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES posts ON DELETE CASCADE,
  comment_id UUID REFERENCES comments ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT like_target CHECK (
    (post_id IS NOT NULL AND comment_id IS NULL) OR
    (post_id IS NULL AND comment_id IS NOT NULL)
  ),
  UNIQUE(user_id, post_id),
  UNIQUE(user_id, comment_id)
);

-- Marketplace listings table
CREATE TABLE IF NOT EXISTS marketplace_listings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  price DECIMAL(12, 2) NOT NULL,
  price_unit TEXT DEFAULT 'each',
  image_url TEXT,
  image_path TEXT,
  additional_images JSONB,
  condition TEXT CHECK (condition IN ('new', 'like_new', 'good', 'fair', 'poor')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'sold', 'expired', 'deleted')),
  views_count INTEGER DEFAULT 0,
  favorites_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transport riders table
CREATE TABLE IF NOT EXISTS transport_riders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  vehicle_type TEXT NOT NULL,
  vehicle_registration TEXT,
  license_number TEXT,
  rating DECIMAL(3, 2) DEFAULT 0.0,
  total_trips INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  availability TEXT DEFAULT 'available' CHECK (availability IN ('available', 'on_trip', 'offline')),
  current_latitude DECIMAL(10, 8),
  current_longitude DECIMAL(11, 8),
  last_location_update TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transport bookings table
CREATE TABLE IF NOT EXISTS transport_bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  rider_id UUID REFERENCES transport_riders ON DELETE SET NULL,
  passenger_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  pickup_location TEXT NOT NULL,
  pickup_latitude DECIMAL(10, 8),
  pickup_longitude DECIMAL(11, 8),
  destination TEXT NOT NULL,
  destination_latitude DECIMAL(10, 8),
  destination_longitude DECIMAL(11, 8),
  fare DECIMAL(10, 2),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'in_progress', 'completed', 'cancelled')),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Village reports table
CREATE TABLE IF NOT EXISTS village_reports (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE SET NULL,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  report_type TEXT NOT NULL,
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  image_path TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'in_review', 'in_progress', 'resolved', 'closed')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Village announcements table
CREATE TABLE IF NOT EXISTS village_announcements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  created_by UUID REFERENCES auth.users ON DELETE SET NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT,
  date TEXT,
  priority TEXT DEFAULT 'General' CHECK (priority IN ('General', 'Important', 'Urgent')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Village leaders table
CREATE TABLE IF NOT EXISTS village_leaders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE SET NULL,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  description TEXT,
  initials TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Community events table
CREATE TABLE IF NOT EXISTS community_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  created_by UUID REFERENCES auth.users ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time TIME NOT NULL,
  location TEXT NOT NULL,
  event_type TEXT NOT NULL,
  image_url TEXT,
  image_path TEXT,
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  attendees_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Community places (Discover section)
CREATE TABLE IF NOT EXISTS community_places (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  village_id UUID REFERENCES villages ON DELETE CASCADE NOT NULL,
  created_by UUID REFERENCES auth.users ON DELETE SET NULL,
  name TEXT NOT NULL,
  place_type TEXT NOT NULL CHECK (place_type IN ('Places', 'Services', 'Opportunities')),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  color TEXT NOT NULL,
  tag TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_posts_village ON posts(village_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_village ON profiles(village_id);
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);
CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_likes_post ON likes(post_id);
CREATE INDEX IF NOT EXISTS idx_likes_user ON likes(user_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_village ON marketplace_listings(village_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_category ON marketplace_listings(category);
CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_listings(status);
CREATE INDEX IF NOT EXISTS idx_riders_village ON transport_riders(village_id);
CREATE INDEX IF NOT EXISTS idx_riders_status ON transport_riders(status, availability);
CREATE INDEX IF NOT EXISTS idx_bookings_rider ON transport_bookings(rider_id);
CREATE INDEX IF NOT EXISTS idx_bookings_passenger ON transport_bookings(passenger_id);
CREATE INDEX IF NOT EXISTS idx_reports_village ON village_reports(village_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_announcements_village ON village_announcements(village_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leaders_village ON village_leaders(village_id);
CREATE INDEX IF NOT EXISTS idx_events_village ON community_events(village_id, event_date DESC);
CREATE INDEX IF NOT EXISTS idx_places_village ON community_places(village_id, place_type);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE villages ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport_riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE village_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Village announcements RLS
ALTER TABLE village_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE village_leaders ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_places ENABLE ROW LEVEL SECURITY;

-- Villages policies
CREATE POLICY "Villages are viewable by everyone" ON villages FOR SELECT USING (true);

-- Profiles policies
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Posts policies
CREATE POLICY "Published posts viewable by everyone" ON posts FOR SELECT USING (status = 'published');
CREATE POLICY "Users can create posts" ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON posts FOR DELETE USING (auth.uid() = user_id);

-- Comments policies
CREATE POLICY "Comments viewable by everyone" ON comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create comments" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own comments" ON comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE USING (auth.uid() = user_id);

-- Likes policies
CREATE POLICY "Likes viewable by everyone" ON likes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can like" ON likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unlike" ON likes FOR DELETE USING (auth.uid() = user_id);

-- Marketplace policies
CREATE POLICY "Active listings viewable by everyone" ON marketplace_listings FOR SELECT USING (status = 'active');
CREATE POLICY "Users can create listings" ON marketplace_listings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own listings" ON marketplace_listings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own listings" ON marketplace_listings FOR DELETE USING (auth.uid() = user_id);

-- Transport riders policies
CREATE POLICY "Active riders viewable by everyone" ON transport_riders FOR SELECT USING (status = 'active');
CREATE POLICY "Users can register as riders" ON transport_riders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Riders can update own profile" ON transport_riders FOR UPDATE USING (auth.uid() = user_id);

-- Transport bookings policies
CREATE POLICY "Users can view own bookings" ON transport_bookings FOR SELECT USING (auth.uid() = passenger_id);
CREATE POLICY "Users can create bookings" ON transport_bookings FOR INSERT WITH CHECK (auth.uid() = passenger_id);
CREATE POLICY "Users can update own bookings" ON transport_bookings FOR UPDATE USING (auth.uid() = passenger_id);

-- Village reports policies
CREATE POLICY "Reports viewable by reporter and admins" ON village_reports 
  FOR SELECT USING (auth.uid() = user_id OR is_anonymous = false);
CREATE POLICY "Authenticated users can submit reports" ON village_reports 
  FOR INSERT WITH CHECK (auth.uid() = user_id OR is_anonymous = true);

-- Messages policies
CREATE POLICY "Users can view messages they sent or received" ON messages 
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send messages" ON messages 
  FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update received messages" ON messages 
  FOR UPDATE USING (auth.uid() = receiver_id);

-- Village announcements policies
CREATE POLICY "Active announcements viewable by everyone" ON village_announcements 
  FOR SELECT USING (status = 'active');
CREATE POLICY "Admins can create announcements" ON village_announcements 
  FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Admins can update announcements" ON village_announcements 
  FOR UPDATE USING (auth.uid() = created_by);

-- Village leaders policies
CREATE POLICY "Active leaders viewable by everyone" ON village_leaders 
  FOR SELECT USING (status = 'active');

-- Community events policies
CREATE POLICY "Active events viewable by everyone" ON community_events 
  FOR SELECT USING (status IN ('upcoming', 'ongoing'));
CREATE POLICY "Users can create events" ON community_events 
  FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own events" ON community_events 
  FOR UPDATE USING (auth.uid() = created_by);

-- Community places policies
CREATE POLICY "Active places viewable by everyone" ON community_places 
  FOR SELECT USING (status = 'active');
CREATE POLICY "Users can suggest places" ON community_places 
  FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own places" ON community_places 
  FOR UPDATE USING (auth.uid() = created_by);

-- ============================================
-- FUNCTIONS
-- ============================================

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

-- Function to update post like count
CREATE OR REPLACE FUNCTION public.update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Only update if this is a post like (not a comment like)
    IF NEW.post_id IS NOT NULL THEN
      UPDATE posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    -- Only update if this was a post like (not a comment like)
    IF OLD.post_id IS NOT NULL THEN
      UPDATE posts SET likes_count = likes_count - 1 WHERE id = OLD.post_id;
    END IF;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Function to update comment count
CREATE OR REPLACE FUNCTION public.update_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET comments_count = comments_count - 1 WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Function to update rider location
CREATE OR REPLACE FUNCTION public.update_rider_location(
  rider_id UUID,
  new_lat DECIMAL(10, 8),
  new_lon DECIMAL(11, 8)
)
RETURNS VOID AS $$
BEGIN
  UPDATE transport_riders
  SET 
    current_latitude = new_lat,
    current_longitude = new_lon,
    last_location_update = NOW()
  WHERE id = rider_id AND user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger for post likes count (only for post likes, not comment likes)
DROP TRIGGER IF EXISTS on_post_like ON likes;
CREATE TRIGGER on_post_like
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_post_likes_count();

-- Trigger for post comments count
DROP TRIGGER IF EXISTS on_post_comment ON comments;
CREATE TRIGGER on_post_comment
  AFTER INSERT OR DELETE ON comments
  FOR EACH ROW EXECUTE FUNCTION public.update_post_comments_count();

-- ============================================
-- SAMPLE DATA
-- ============================================

-- Insert default villages
INSERT INTO villages (name, district, subcounty, parish, latitude, longitude) VALUES
  ('Kibiri', 'Wakiso', 'Nangabo', 'Kibiri', 0.3476, 32.5825),
  ('Kasangati', 'Wakiso', 'Kasangati', 'Town', 0.4376, 32.6125),
  ('Namugongo', 'Wakiso', 'Kira', 'Namugongo', 0.3676, 32.6425)
ON CONFLICT DO NOTHING;

-- Insert sample community events (using Kibiri village ID)
INSERT INTO community_events (village_id, title, description, event_date, event_time, location, event_type, status)
SELECT 
  v.id,
  'Kibiri community meeting',
  'Residents are invited to share ideas, raise concerns and discuss priorities for improving our community.',
  '2026-12-28',
  '10:00:00',
  'Kibiri Community Hall',
  'Community meeting',
  'upcoming'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO community_events (village_id, title, description, event_date, event_time, location, event_type, status)
SELECT 
  v.id,
  'Village clean-up day',
  'Everyone is encouraged to participate in keeping shared spaces, roadsides and drainage channels clean.',
  '2026-12-30',
  '08:00:00',
  'Trading Centre',
  'Community activity',
  'upcoming'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

-- Insert sample community places
INSERT INTO community_places (village_id, name, place_type, category, description, icon_name, color, tag, status)
SELECT v.id, 'Kibiri Trading Centre', 'Places', 'Local destination', 'Explore shops, everyday essentials and local businesses.', 'Store', 'green', 'COMMUNITY AREA', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO community_places (village_id, name, place_type, category, description, icon_name, color, tag, status)
SELECT v.id, 'Kibiri Community Hall', 'Places', 'Community space', 'A place for meetings, gatherings and community activities.', 'Users', 'gold', 'COMMUNITY SPACE', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO community_places (village_id, name, place_type, category, description, icon_name, color, tag, status)
SELECT v.id, 'Local health services', 'Services', 'Health', 'Find nearby health facilities and essential health services.', 'HeartPulse', 'rose', 'SERVICE DIRECTORY', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO community_places (village_id, name, place_type, category, description, icon_name, color, tag, status)
SELECT v.id, 'Boda boda transport', 'Services', 'Transport', 'Discover registered local riders when the directory is available.', 'Bike', 'blue', 'LOCAL TRANSPORT', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO community_places (village_id, name, place_type, category, description, icon_name, color, tag, status)
SELECT v.id, 'Community SACCOs', 'Services', 'Savings & finance', 'Find community savings groups and financial cooperatives.', 'Landmark', 'purple', 'COMMUNITY FINANCE', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO community_places (village_id, name, place_type, category, description, icon_name, color, tag, status)
SELECT v.id, 'Farming & agriculture', 'Opportunities', 'Agriculture', 'Discover farming initiatives, local produce and shared knowledge.', 'Sprout', 'green', 'LOCAL OPPORTUNITY', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO community_places (village_id, name, place_type, category, description, icon_name, color, tag, status)
SELECT v.id, 'Skills & learning', 'Opportunities', 'Education', 'Find skills programmes, training and learning opportunities.', 'GraduationCap', 'gold', 'LEARNING', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO community_places (village_id, name, place_type, category, description, icon_name, color, tag, status)
SELECT v.id, 'Local business opportunities', 'Opportunities', 'Business', 'Explore ways to support local entrepreneurs and small businesses.', 'BriefcaseBusiness', 'blue', 'BUSINESS', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

-- Insert sample village announcements
INSERT INTO village_announcements (village_id, category, title, description, location, date, priority, status)
SELECT 
  v.id,
  'Community meeting',
  'Community meeting — all residents invited',
  'Residents are invited to share ideas, raise concerns and discuss priorities for improving our community.',
  'Kibiri Community Hall',
  '28 December 2026',
  'Important',
  'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO village_announcements (village_id, category, title, description, location, date, priority, status)
SELECT 
  v.id,
  'Community notice',
  'Community clean-up day',
  'Everyone is encouraged to participate in keeping shared spaces, roadsides and drainage channels clean.',
  'Kibiri Trading Centre',
  '26 December 2026',
  'General',
  'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO village_announcements (village_id, category, title, description, location, date, priority, status)
SELECT 
  v.id,
  'Public information',
  'Share concerns affecting your neighbourhood',
  'Residents can use the community reporting feature to bring local concerns to the attention of community leadership.',
  'Kibiri Village',
  '22 December 2026',
  'General',
  'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

-- Insert sample village leaders
INSERT INTO village_leaders (village_id, name, position, description, initials, status)
SELECT v.id, 'Village Chairperson', 'Local Council leadership', 'Community leadership and coordination.', 'LC', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO village_leaders (village_id, name, position, description, initials, status)
SELECT v.id, 'LC Committee', 'Community representatives', 'Supporting local community matters.', 'LC1', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

INSERT INTO village_leaders (village_id, name, position, description, initials, status)
SELECT v.id, 'Community Secretary', 'Administrative support', 'Community records and communication.', 'VC', 'active'
FROM villages v WHERE v.name = 'Kibiri'
ON CONFLICT DO NOTHING;

-- ============================================
-- STORAGE SETUP INSTRUCTIONS
-- ============================================
-- 
-- MANUAL STEPS REQUIRED IN SUPABASE DASHBOARD:
-- 
-- 1. Go to Storage section in Supabase Dashboard
-- 
-- 2. Create these buckets (all public):
--    - posts (5MB limit, image/* MIME types)
--    - marketplace (5MB limit, image/* MIME types)
--    - profiles (2MB limit, image/* MIME types)
-- 
-- 3. Run the following policies for each bucket:
-- 
-- Posts bucket policies
-- CREATE POLICY "Anyone can view post images"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'posts');
-- 
-- CREATE POLICY "Authenticated users can upload post images"
--   ON storage.objects FOR INSERT
--   WITH CHECK (bucket_id = 'posts' AND auth.role() = 'authenticated');
-- 
-- CREATE POLICY "Users can delete own post images"
--   ON storage.objects FOR DELETE
--   USING (bucket_id = 'posts' AND auth.uid()::text = (storage.foldername(name))[1]);
-- 
-- (Repeat similar policies for 'marketplace' and 'profiles' buckets)
-- 
-- ============================================
-- SETUP COMPLETE
-- ============================================
-- Your database is now ready for Village Connect Uganda!
