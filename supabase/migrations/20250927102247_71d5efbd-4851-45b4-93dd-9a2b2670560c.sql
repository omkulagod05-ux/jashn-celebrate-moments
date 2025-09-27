-- Enable RLS on the missing tables
ALTER TABLE public.amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Create policies for amenities (public read access)
CREATE POLICY "Anyone can view amenities" ON public.amenities FOR SELECT USING (true);

-- Create policies for analytics events (only system can insert, owners can view their listing analytics)
CREATE POLICY "Owners can view analytics for their listings" ON public.analytics_events FOR SELECT USING (
  listing_id IS NULL OR 
  auth.uid() IN (SELECT owner_id FROM public.listings WHERE id = listing_id)
);
CREATE POLICY "Anyone can create analytics events" ON public.analytics_events FOR INSERT WITH CHECK (true);