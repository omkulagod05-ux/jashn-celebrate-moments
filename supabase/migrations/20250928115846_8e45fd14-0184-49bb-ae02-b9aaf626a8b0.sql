-- Create admin roles and enhance the existing system
-- Add admin role to the existing app_role enum if not already present
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'admin' AND enumtypid = 'app_role'::regtype) THEN
        ALTER TYPE app_role ADD VALUE 'admin';
    END IF;
END
$$;

-- Create user_roles table for role management
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    role app_role NOT NULL,
    assigned_by UUID,
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'admin')
$$;

-- Policies for user_roles
CREATE POLICY "Admins can manage all roles" 
ON public.user_roles 
FOR ALL 
USING (public.is_admin(auth.uid()));

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

-- Create admin_actions table for audit logging
CREATE TABLE public.admin_actions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    admin_id UUID NOT NULL,
    action_type TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id UUID,
    details JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all admin actions"
ON public.admin_actions
FOR SELECT
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can create admin actions"
ON public.admin_actions
FOR INSERT
WITH CHECK (public.is_admin(auth.uid()) AND auth.uid() = admin_id);

-- Add admin-specific columns to listings table
ALTER TABLE public.listings 
ADD COLUMN IF NOT EXISTS admin_notes TEXT,
ADD COLUMN IF NOT EXISTS reviewed_by UUID,
ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Update listings policies to allow admin access
CREATE POLICY "Admins can view all listings"
ON public.listings
FOR SELECT
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update listings"
ON public.listings
FOR UPDATE
USING (public.is_admin(auth.uid()));

-- Create trigger to log admin actions on listing status changes
CREATE OR REPLACE FUNCTION public.log_listing_admin_action()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Log status changes made by admins
  IF OLD.status IS DISTINCT FROM NEW.status AND public.is_admin(auth.uid()) THEN
    INSERT INTO public.admin_actions (admin_id, action_type, target_type, target_id, details)
    VALUES (
      auth.uid(),
      'status_change',
      'listing',
      NEW.id,
      jsonb_build_object(
        'old_status', OLD.status,
        'new_status', NEW.status,
        'title', NEW.title,
        'owner_id', NEW.owner_id
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER listing_admin_action_trigger
AFTER UPDATE ON public.listings
FOR EACH ROW
EXECUTE FUNCTION public.log_listing_admin_action();

-- Create platform_statistics table for analytics
CREATE TABLE public.platform_statistics (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    stat_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_users INTEGER DEFAULT 0,
    total_listings INTEGER DEFAULT 0,
    pending_listings INTEGER DEFAULT 0,
    published_listings INTEGER DEFAULT 0,
    total_inquiries INTEGER DEFAULT 0,
    new_users_today INTEGER DEFAULT 0,
    new_listings_today INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(stat_date)
);

ALTER TABLE public.platform_statistics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view platform statistics"
ON public.platform_statistics
FOR SELECT
USING (public.is_admin(auth.uid()));

-- Function to update platform statistics
CREATE OR REPLACE FUNCTION public.update_platform_statistics()
RETURNS VOID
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
    (SELECT COUNT(*) FROM listings),
    (SELECT COUNT(*) FROM listings WHERE status = 'pending'),
    (SELECT COUNT(*) FROM listings WHERE status = 'published'),
    (SELECT COUNT(*) FROM inquiries),
    (SELECT COUNT(*) FROM profiles WHERE created_at::date = CURRENT_DATE),
    (SELECT COUNT(*) FROM listings WHERE created_at::date = CURRENT_DATE)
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