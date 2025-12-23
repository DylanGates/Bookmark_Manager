-- Create profiles table for additional user data
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  website TEXT,
  
  -- Preferences
  theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'system')),
  bookmarks_per_page INTEGER DEFAULT 20,
  default_view TEXT DEFAULT 'grid' CHECK (default_view IN ('grid', 'list')),
  
  -- Statistics (denormalized for performance)
  total_bookmarks INTEGER DEFAULT 0,
  total_tags INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  last_sign_in_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies for profiles
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Create index for profiles
CREATE INDEX IF NOT EXISTS profiles_email_idx ON profiles(email);

-- Create activity_log table for tracking user actions
CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL, -- 'created', 'updated', 'deleted', 'viewed', 'archived', 'unarchived'
  resource_type TEXT NOT NULL, -- 'bookmark', 'tag'
  resource_id UUID,
  metadata JSONB, -- Additional context about the action
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Enable RLS on activity_log
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- RLS policies for activity_log
CREATE POLICY "Users can view their own activity"
  ON activity_log FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activity"
  ON activity_log FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for activity_log
CREATE INDEX IF NOT EXISTS activity_log_user_id_idx ON activity_log(user_id);
CREATE INDEX IF NOT EXISTS activity_log_created_at_idx ON activity_log(created_at DESC);
CREATE INDEX IF NOT EXISTS activity_log_resource_idx ON activity_log(resource_type, resource_id);

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Function to update profile updated_at
CREATE OR REPLACE FUNCTION update_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for profiles updated_at
CREATE TRIGGER update_profiles_updated_at_trigger
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_profiles_updated_at();

-- Function to update profile statistics when bookmarks change
CREATE OR REPLACE FUNCTION update_profile_bookmark_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE profiles 
    SET total_bookmarks = total_bookmarks + 1
    WHERE id = NEW.user_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE profiles 
    SET total_bookmarks = total_bookmarks - 1
    WHERE id = OLD.user_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update bookmark count
DROP TRIGGER IF EXISTS update_bookmark_count_trigger ON bookmarks;
CREATE TRIGGER update_bookmark_count_trigger
  AFTER INSERT OR DELETE ON bookmarks
  FOR EACH ROW
  EXECUTE FUNCTION update_profile_bookmark_count();

-- Function to update profile statistics when tags change
CREATE OR REPLACE FUNCTION update_profile_tag_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE profiles 
    SET total_tags = total_tags + 1
    WHERE id = NEW.user_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE profiles 
    SET total_tags = total_tags - 1
    WHERE id = OLD.user_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update tag count
DROP TRIGGER IF EXISTS update_tag_count_trigger ON tags;
CREATE TRIGGER update_tag_count_trigger
  AFTER INSERT OR DELETE ON tags
  FOR EACH ROW
  EXECUTE FUNCTION update_profile_tag_count();

-- Function to log activity
CREATE OR REPLACE FUNCTION log_bookmark_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO activity_log (user_id, action, resource_type, resource_id, metadata)
    VALUES (
      NEW.user_id,
      'created',
      'bookmark',
      NEW.id,
      jsonb_build_object('title', NEW.title, 'url', NEW.url)
    );
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.is_archived = FALSE AND NEW.is_archived = TRUE THEN
      INSERT INTO activity_log (user_id, action, resource_type, resource_id, metadata)
      VALUES (
        NEW.user_id,
        'archived',
        'bookmark',
        NEW.id,
        jsonb_build_object('title', NEW.title)
      );
    ELSIF OLD.is_archived = TRUE AND NEW.is_archived = FALSE THEN
      INSERT INTO activity_log (user_id, action, resource_type, resource_id, metadata)
      VALUES (
        NEW.user_id,
        'unarchived',
        'bookmark',
        NEW.id,
        jsonb_build_object('title', NEW.title)
      );
    ELSE
      INSERT INTO activity_log (user_id, action, resource_type, resource_id, metadata)
      VALUES (
        NEW.user_id,
        'updated',
        'bookmark',
        NEW.id,
        jsonb_build_object('title', NEW.title)
      );
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO activity_log (user_id, action, resource_type, resource_id, metadata)
    VALUES (
      OLD.user_id,
      'deleted',
      'bookmark',
      OLD.id,
      jsonb_build_object('title', OLD.title, 'url', OLD.url)
    );
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to log bookmark activity
DROP TRIGGER IF EXISTS log_bookmark_activity_trigger ON bookmarks;
CREATE TRIGGER log_bookmark_activity_trigger
  AFTER INSERT OR UPDATE OR DELETE ON bookmarks
  FOR EACH ROW
  EXECUTE FUNCTION log_bookmark_activity();

-- Initialize profiles for existing users (if any)
INSERT INTO profiles (id, email, full_name, avatar_url)
SELECT 
  id,
  email,
  raw_user_meta_data->>'full_name' as full_name,
  raw_user_meta_data->>'avatar_url' as avatar_url
FROM auth.users
WHERE NOT EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.users.id);

-- Update bookmark counts for existing profiles
UPDATE profiles p
SET total_bookmarks = (
  SELECT COUNT(*) FROM bookmarks b WHERE b.user_id = p.id
);

-- Update tag counts for existing profiles
UPDATE profiles p
SET total_tags = (
  SELECT COUNT(*) FROM tags t WHERE t.user_id = p.id
);
