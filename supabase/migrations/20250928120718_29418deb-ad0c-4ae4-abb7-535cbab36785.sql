-- Create security events table for comprehensive security monitoring
CREATE TABLE public.security_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  event_type TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  metadata JSONB DEFAULT '{}',
  severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;

-- Create policies for security events
CREATE POLICY "Admins can view all security events"
ON public.security_events
FOR SELECT
USING (is_admin(auth.uid()));

CREATE POLICY "System can insert security events"
ON public.security_events
FOR INSERT
WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_security_events_user_id ON public.security_events(user_id);
CREATE INDEX idx_security_events_event_type ON public.security_events(event_type);
CREATE INDEX idx_security_events_severity ON public.security_events(severity);
CREATE INDEX idx_security_events_created_at ON public.security_events(created_at);

-- Create performance optimization indexes for existing tables
CREATE INDEX IF NOT EXISTS idx_listings_status_published_at ON public.listings(status, published_at) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_listings_city_type ON public.listings(city, type) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_inquiries_listing_status ON public.inquiries(listing_id, status);
CREATE INDEX IF NOT EXISTS idx_analytics_events_listing_created ON public.analytics_events(listing_id, created_at);
CREATE INDEX IF NOT EXISTS idx_reviews_listing_rating ON public.reviews(listing_id, rating);

-- Add database query performance logging function
CREATE OR REPLACE FUNCTION public.log_slow_query(
  query_text TEXT,
  execution_time_ms NUMERIC,
  result_count INTEGER DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only log queries that take longer than 1 second
  IF execution_time_ms > 1000 THEN
    INSERT INTO public.security_events (
      user_id,
      event_type,
      metadata,
      severity
    ) VALUES (
      COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid),
      'slow_query',
      jsonb_build_object(
        'query', query_text,
        'execution_time_ms', execution_time_ms,
        'result_count', result_count
      ),
      'medium'
    );
  END IF;
END;
$$;