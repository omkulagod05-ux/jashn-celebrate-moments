-- Create enhanced marketing and analytics tables

-- Marketing campaigns table
CREATE TABLE public.marketing_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('featured_listing', 'discount', 'promotion', 'social_boost')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  budget NUMERIC DEFAULT 0,
  spent NUMERIC DEFAULT 0,
  target_listings JSONB DEFAULT '[]',
  settings JSONB DEFAULT '{}',
  metrics JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Discount codes table
CREATE TABLE public.discount_codes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('percentage', 'fixed_amount')),
  value NUMERIC NOT NULL,
  min_booking_amount NUMERIC DEFAULT 0,
  max_discount_amount NUMERIC,
  usage_limit INTEGER,
  usage_count INTEGER DEFAULT 0,
  applicable_listings JSONB DEFAULT '[]',
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Featured listings table
CREATE TABLE public.featured_listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL,
  campaign_id UUID,
  position TEXT DEFAULT 'general' CHECK (position IN ('homepage_hero', 'category_top', 'search_boost', 'general')),
  priority INTEGER DEFAULT 1,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  cost_per_day NUMERIC DEFAULT 0,
  total_cost NUMERIC DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enhanced analytics table for detailed tracking
CREATE TABLE public.analytics_detailed (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID,
  user_id UUID,
  session_id TEXT,
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}',
  page_url TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address INET,
  country TEXT,
  city TEXT,
  device_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Social shares tracking
CREATE TABLE public.social_shares (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'twitter', 'whatsapp', 'instagram', 'linkedin', 'email')),
  shared_by UUID,
  share_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Review responses table
CREATE TABLE public.review_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  review_id UUID NOT NULL,
  response_text TEXT NOT NULL,
  responded_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.marketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_detailed ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_responses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for marketing_campaigns
CREATE POLICY "Owners can manage their campaigns" 
ON public.marketing_campaigns 
FOR ALL 
USING (auth.uid() = owner_id);

-- RLS Policies for discount_codes
CREATE POLICY "Owners can manage their discount codes" 
ON public.discount_codes 
FOR ALL 
USING (auth.uid() = owner_id);

CREATE POLICY "Anyone can view active discount codes" 
ON public.discount_codes 
FOR SELECT 
USING (active = true AND start_date <= now() AND end_date >= now());

-- RLS Policies for featured_listings
CREATE POLICY "Owners can view featured listings for their listings" 
ON public.featured_listings 
FOR SELECT 
USING (auth.uid() IN (SELECT owner_id FROM listings WHERE id = featured_listings.listing_id));

CREATE POLICY "Owners can manage featured listings for their listings" 
ON public.featured_listings 
FOR ALL 
USING (auth.uid() IN (SELECT owner_id FROM listings WHERE id = featured_listings.listing_id));

CREATE POLICY "Anyone can view active featured listings" 
ON public.featured_listings 
FOR SELECT 
USING (active = true AND start_date <= now() AND end_date >= now());

-- RLS Policies for analytics_detailed
CREATE POLICY "Owners can view analytics for their listings" 
ON public.analytics_detailed 
FOR SELECT 
USING (
  listing_id IS NULL OR 
  auth.uid() IN (SELECT owner_id FROM listings WHERE id = analytics_detailed.listing_id)
);

CREATE POLICY "Anyone can insert analytics events" 
ON public.analytics_detailed 
FOR INSERT 
WITH CHECK (true);

-- RLS Policies for social_shares
CREATE POLICY "Anyone can view social shares" 
ON public.social_shares 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create social shares" 
ON public.social_shares 
FOR INSERT 
WITH CHECK (true);

-- RLS Policies for review_responses
CREATE POLICY "Anyone can view review responses" 
ON public.review_responses 
FOR SELECT 
USING (true);

CREATE POLICY "Owners can respond to reviews for their listings" 
ON public.review_responses 
FOR INSERT 
WITH CHECK (
  auth.uid() IN (
    SELECT listings.owner_id 
    FROM listings 
    JOIN reviews ON reviews.listing_id = listings.id 
    WHERE reviews.id = review_responses.review_id
  )
);

-- Create updated_at trigger for campaigns
CREATE TRIGGER update_marketing_campaigns_updated_at
BEFORE UPDATE ON public.marketing_campaigns
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_marketing_campaigns_owner_id ON public.marketing_campaigns(owner_id);
CREATE INDEX idx_discount_codes_code ON public.discount_codes(code);
CREATE INDEX idx_featured_listings_listing_id ON public.featured_listings(listing_id);
CREATE INDEX idx_featured_listings_active ON public.featured_listings(active, start_date, end_date);
CREATE INDEX idx_analytics_detailed_listing_id ON public.analytics_detailed(listing_id);
CREATE INDEX idx_analytics_detailed_created_at ON public.analytics_detailed(created_at);
CREATE INDEX idx_social_shares_listing_id ON public.social_shares(listing_id);
CREATE INDEX idx_review_responses_review_id ON public.review_responses(review_id);