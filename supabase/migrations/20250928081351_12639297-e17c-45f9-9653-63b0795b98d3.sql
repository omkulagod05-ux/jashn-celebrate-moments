-- Enable realtime for inquiries table
ALTER TABLE public.inquiries REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.inquiries;

-- Create notifications table for real-time notifications
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  read BOOLEAN NOT NULL DEFAULT false,
  data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for notifications
CREATE POLICY "Users can view their own notifications" 
ON public.notifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" 
ON public.notifications 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Enable realtime for notifications
ALTER TABLE public.notifications REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Create chat messages table
CREATE TABLE public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inquiry_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  read_by_recipient BOOLEAN NOT NULL DEFAULT false
);

-- Enable RLS on chat messages
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Create policies for chat messages
CREATE POLICY "Users can view chat messages for their inquiries" 
ON public.chat_messages 
FOR SELECT 
USING (
  sender_id = auth.uid() OR 
  auth.uid() IN (
    SELECT customer_id FROM inquiries WHERE id = chat_messages.inquiry_id
    UNION
    SELECT owner_id FROM listings WHERE id IN (
      SELECT listing_id FROM inquiries WHERE id = chat_messages.inquiry_id
    )
  )
);

CREATE POLICY "Users can insert chat messages for their inquiries" 
ON public.chat_messages 
FOR INSERT 
WITH CHECK (
  sender_id = auth.uid() AND
  auth.uid() IN (
    SELECT customer_id FROM inquiries WHERE id = chat_messages.inquiry_id
    UNION
    SELECT owner_id FROM listings WHERE id IN (
      SELECT listing_id FROM inquiries WHERE id = chat_messages.inquiry_id
    )
  )
);

-- Enable realtime for chat messages
ALTER TABLE public.chat_messages REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;

-- Function to create notification when inquiry status changes
CREATE OR REPLACE FUNCTION notify_inquiry_status_change()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

-- Create trigger for inquiry status changes
CREATE TRIGGER inquiry_status_notification
AFTER UPDATE ON public.inquiries
FOR EACH ROW
EXECUTE FUNCTION notify_inquiry_status_change();

-- Function to create notification when new inquiry is created
CREATE OR REPLACE FUNCTION notify_new_inquiry()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

-- Create trigger for new inquiries
CREATE TRIGGER new_inquiry_notification
AFTER INSERT ON public.inquiries
FOR EACH ROW
EXECUTE FUNCTION notify_new_inquiry();