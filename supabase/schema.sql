-- ContactInk Schema v1.0

-- Create Enums
CREATE TYPE profile_type AS ENUM ('personal', 'business', 'creative', 'education', 'other');
CREATE TYPE visibility_status AS ENUM ('public', 'password_protected', 'approval_required');
CREATE TYPE block_type AS ENUM ('url', 'phone', 'email', 'sms', 'whatsapp', 'social', 'file', 'payment', 'text');
CREATE TYPE request_status AS ENUM ('pending', 'approved', 'denied');

-- 1. Users table (The Human)
-- This extends the built-in auth.users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE, -- Global handle (e.g. @alex)
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Contact Profiles (The Personas)
-- A user can have multiple profiles (e.g. "Work", "Party", "Freelance")
CREATE TABLE contact_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type profile_type NOT NULL DEFAULT 'personal',
  title TEXT NOT NULL, -- e.g. "Work Profile"
  slug TEXT UNIQUE NOT NULL, -- e.g. "alex-work" -> contact.ink/u/alex-work
  bio TEXT,
  
  -- Visuals
  theme_color TEXT DEFAULT '#000000',
  theme_gradient TEXT, -- CSS gradient string
  card_style TEXT DEFAULT 'glass', -- 'glass', 'matte', 'flat'
  
  -- Settings
  is_active BOOLEAN DEFAULT true,
  visibility visibility_status NOT NULL DEFAULT 'public',
  is_default BOOLEAN DEFAULT false, -- If true, this is the main QR code
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Content Blocks (The Links & Info)
-- Phone numbers, Emails, Instagram links all live here
CREATE TABLE content_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES contact_profiles(id) ON DELETE CASCADE,
  type block_type NOT NULL,
  label TEXT NOT NULL, -- e.g. "Call Me", "Instagram"
  value TEXT NOT NULL, -- The actual number or URL
  is_visible BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. My Network (Saved Contacts)
-- When you scan someone, they go here
CREATE TABLE saved_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- Who saved it
  saved_profile_id UUID NOT NULL REFERENCES contact_profiles(id) ON DELETE CASCADE, -- Who was saved
  
  notes TEXT, -- "Met at TechConf 2026"
  tags TEXT[], -- ['work', 'conference']
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, saved_profile_id)
);

-- Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_contacts ENABLE ROW LEVEL SECURITY;

-- Policies

-- Users:
CREATE POLICY "Users receive access to own record" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own record" ON users FOR UPDATE USING (auth.uid() = id);
-- No public SELECT on users: that would expose every user's email.
-- Public handle/profile lookup goes through contact_profiles (active only)
-- and content_blocks (visible only) below. Never add USING (true) here.


-- Profiles:
-- 1. Owner full access
CREATE POLICY "Owner manage profiles" ON contact_profiles FOR ALL USING (auth.uid() = user_id);
-- 2. Public view (if active)
CREATE POLICY "Public view profiles" ON contact_profiles FOR SELECT USING (is_active = true AND visibility = 'public');

-- Content Blocks:
-- 1. Owner full access
CREATE POLICY "Owner manage blocks" ON content_blocks FOR ALL USING (
  EXISTS (SELECT 1 FROM contact_profiles WHERE id = content_blocks.profile_id AND user_id = auth.uid())
);
-- 2. Public view
CREATE POLICY "Public view blocks" ON content_blocks FOR SELECT USING (
  is_visible = true AND
  EXISTS (SELECT 1 FROM contact_profiles WHERE id = content_blocks.profile_id AND is_active = true AND visibility = 'public')
);

-- Saved Contacts:
CREATE POLICY "User manage saved contacts" ON saved_contacts FOR ALL USING (auth.uid() = user_id);

-- Trigger to create user record on signup
-- This ensures when a user signs up via Supabase Auth, they get a row in 'users' table
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, username)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'username');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
