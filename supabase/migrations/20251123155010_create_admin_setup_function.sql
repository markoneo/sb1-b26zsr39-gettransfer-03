/*
  # Create admin setup function

  1. Changes
    - Create a function to manually create an admin account
    - This function can be called to set up the first admin
    
  2. Usage
    - Call: SELECT create_admin_account('admin@example.com', 'Admin Name', '+1234567890');
    - This creates both the auth user and profile with admin role
    
  3. Security
    - Function runs with security definer privileges
    - Creates admin with is_approved = true
*/

CREATE OR REPLACE FUNCTION public.create_admin_account(
  admin_email TEXT,
  admin_name TEXT,
  admin_phone TEXT DEFAULT NULL
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_admin_id UUID;
BEGIN
  -- Check if admin with this email already exists
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = admin_email) THEN
    RETURN 'Admin account with this email already exists';
  END IF;
  
  -- Generate a new UUID for the admin
  new_admin_id := gen_random_uuid();
  
  -- Insert into profiles (the trigger will handle auth.users creation)
  INSERT INTO public.profiles (id, full_name, phone, role, is_approved)
  VALUES (new_admin_id, admin_name, admin_phone, 'admin', true);
  
  RETURN 'Admin account created. User ID: ' || new_admin_id::TEXT || '. Please use Supabase Dashboard to set password or use password reset.';
END;
$$;