-- Create user roles enum
CREATE TYPE public.app_role AS ENUM ('customer', 'venue_owner', 'service_owner', 'admin');

-- Create listing type enum
CREATE TYPE public.listing_type AS ENUM ('venue', 'service');

-- Create listing status enum
CREATE TYPE public.listing_status AS ENUM ('pending', 'published', 'rejected', 'archived');

-- Update users table to include our app-specific fields
-- Note: we'll use the existing auth.users table but create a profiles table for additional data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  avatar_url TEXT,
  role app_role NOT NULL DEFAULT 'customer',
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create amenities master table
CREATE TABLE public.amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  icon_name TEXT,
  category TEXT, -- 'venue' or 'service'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create listings table
CREATE TABLE public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type listing_type NOT NULL,
  category TEXT, -- venue_type for venues, service category for services
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  city TEXT NOT NULL,
  address TEXT,
  google_map_url TEXT,
  capacity INTEGER, -- for venues
  starting_price DECIMAL(10,2),
  website_url TEXT,
  amenities JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  status listing_status NOT NULL DEFAULT 'pending',
  verified_by_jashn BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  analytics JSONB DEFAULT '{}'::jsonb
);

-- Enable RLS on listings
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

-- Create listings policies
CREATE POLICY "Anyone can view published listings" ON public.listings FOR SELECT USING (status = 'published');
CREATE POLICY "Owners can view their listings" ON public.listings FOR SELECT USING (auth.uid() = owner_id);
CREATE POLICY "Owners can update their listings" ON public.listings FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Anyone can insert listings" ON public.listings FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Create inquiries table
CREATE TABLE public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date_of_event DATE,
  guest_count INTEGER,
  occasion TEXT,
  message TEXT,
  phone TEXT NOT NULL,
  status TEXT DEFAULT 'new',
  owner_seen BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on inquiries
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Create inquiries policies
CREATE POLICY "Customers can view their inquiries" ON public.inquiries FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Owners can view inquiries for their listings" ON public.inquiries FOR SELECT USING (
  auth.uid() IN (SELECT owner_id FROM public.listings WHERE id = listing_id)
);
CREATE POLICY "Customers can create inquiries" ON public.inquiries FOR INSERT WITH CHECK (auth.uid() = customer_id);

-- Create reviews table
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  owner_reply TEXT,
  moderated BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on reviews
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Create reviews policies
CREATE POLICY "Anyone can view reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Users can insert reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create calendar blocks table
CREATE TABLE public.calendar_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on calendar blocks
ALTER TABLE public.calendar_blocks ENABLE ROW LEVEL SECURITY;

-- Create calendar blocks policies
CREATE POLICY "Owners can manage calendar blocks" ON public.calendar_blocks FOR ALL USING (
  auth.uid() IN (SELECT owner_id FROM public.listings WHERE id = listing_id)
);
CREATE POLICY "Anyone can view calendar blocks" ON public.calendar_blocks FOR SELECT USING (true);

-- Create analytics events table
CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES public.listings(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL, -- 'view', 'inquiry', 'call_click', 'wishlist'
  user_id UUID REFERENCES auth.users(id),
  meta JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create wishlists table
CREATE TABLE public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, listing_id)
);

-- Enable RLS on wishlists
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

-- Create wishlists policies
CREATE POLICY "Users can manage their wishlists" ON public.wishlists FOR ALL USING (auth.uid() = user_id);

-- Create function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name, role)
  VALUES (new.id, new.raw_user_meta_data->>'name', 'customer');
  RETURN new;
END;
$$;

-- Create trigger for new user profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_listings_updated_at BEFORE UPDATE ON public.listings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample amenities
INSERT INTO public.amenities (key, label, icon_name, category) VALUES
('air_conditioning', 'Air Conditioning', 'snowflake', 'venue'),
('parking', 'Parking Available', 'car', 'venue'),
('wifi', 'Free WiFi', 'wifi', 'venue'),
('catering', 'In-house Catering', 'utensils', 'venue'),
('sound_system', 'Sound System', 'volume-2', 'venue'),
('stage', 'Stage Available', 'music', 'venue'),
('decoration', 'Decoration Services', 'flower', 'service'),
('photography', 'Professional Photography', 'camera', 'service'),
('live_music', 'Live Music', 'music', 'service'),
('alcohol_permitted', 'Alcohol Permitted', 'wine', 'venue');