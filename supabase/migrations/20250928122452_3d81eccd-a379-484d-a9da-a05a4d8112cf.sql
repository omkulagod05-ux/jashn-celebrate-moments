-- Make omkulagod05@gmail.com an admin user
-- First, update the profile role to admin
UPDATE public.profiles 
SET role = 'admin'
WHERE user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'omkulagod05@gmail.com'
);

-- Add admin role to user_roles table
INSERT INTO public.user_roles (user_id, role, assigned_by)
SELECT 
  id,
  'admin'::app_role,
  id -- self-assigned for initial admin
FROM auth.users 
WHERE email = 'omkulagod05@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;