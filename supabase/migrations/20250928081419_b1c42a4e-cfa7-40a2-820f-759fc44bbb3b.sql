-- Fix function search path security issues
CREATE OR REPLACE FUNCTION notify_inquiry_status_change()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  -- Notify customer when status changes
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.notifications (user_id, title, message, type, data)
    VALUES (
      NEW.customer_id,
      'Inquiry Status Updated',
      'Your inquiry status has been updated to: ' || NEW.status,
      'inquiry_update',
      jsonb_build_object('inquiry_id', NEW.id, 'new_status', NEW.status)
    );
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION notify_new_inquiry()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  -- Notify listing owner when new inquiry is created
  INSERT INTO public.notifications (user_id, title, message, type, data)
  SELECT 
    l.owner_id,
    'New Inquiry Received',
    'You have received a new inquiry for: ' || l.title,
    'new_inquiry',
    jsonb_build_object('inquiry_id', NEW.id, 'listing_id', NEW.listing_id)
  FROM listings l 
  WHERE l.id = NEW.listing_id;
  
  RETURN NEW;
END;
$$;