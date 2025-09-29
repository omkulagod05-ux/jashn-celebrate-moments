-- Add 'archived' status to listing_status enum if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum 
        WHERE enumlabel = 'archived' 
        AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'listing_status')
    ) THEN
        ALTER TYPE listing_status ADD VALUE 'archived';
    END IF;
END $$;

-- Update RLS policies to handle archived listings
-- Ensure archived listings are only visible to admins and owners
DROP POLICY IF EXISTS "Anyone can view published listings" ON listings;

CREATE POLICY "Anyone can view published listings" 
ON listings 
FOR SELECT 
USING (status = 'published'::listing_status);

-- Ensure owners can still view their archived listings
CREATE POLICY "Owners can view their archived listings" 
ON listings 
FOR SELECT 
USING (auth.uid() = owner_id AND status = 'archived'::listing_status);

-- Update platform statistics function to exclude archived listings
CREATE OR REPLACE FUNCTION public.update_platform_statistics()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.platform_statistics (
    stat_date,
    total_users,
    total_listings,
    pending_listings,
    published_listings,
    total_inquiries,
    new_users_today,
    new_listings_today
  )
  VALUES (
    CURRENT_DATE,
    (SELECT COUNT(*) FROM profiles),
    (SELECT COUNT(*) FROM listings WHERE status != 'archived'::listing_status),
    (SELECT COUNT(*) FROM listings WHERE status = 'pending'::listing_status),
    (SELECT COUNT(*) FROM listings WHERE status = 'published'::listing_status),
    (SELECT COUNT(*) FROM inquiries),
    (SELECT COUNT(*) FROM profiles WHERE created_at::date = CURRENT_DATE),
    (SELECT COUNT(*) FROM listings WHERE created_at::date = CURRENT_DATE AND status != 'archived'::listing_status)
  )
  ON CONFLICT (stat_date)
  DO UPDATE SET
    total_users = EXCLUDED.total_users,
    total_listings = EXCLUDED.total_listings,
    pending_listings = EXCLUDED.pending_listings,
    published_listings = EXCLUDED.published_listings,
    total_inquiries = EXCLUDED.total_inquiries,
    new_users_today = EXCLUDED.new_users_today,
    new_listings_today = EXCLUDED.new_listings_today,
    created_at = now();
END;
$$;