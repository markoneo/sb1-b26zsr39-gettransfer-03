/*
  # Add function to promote user to admin

  1. Changes
    - Create a function that allows promoting a user to admin role
    - Only works if no admin exists yet (first admin setup)
    - After first admin exists, only admins can promote others
    
  2. Security
    - Checks if any admin exists before allowing promotion
    - Updates both role and approval status
*/

CREATE OR REPLACE FUNCTION public.promote_to_admin(user_id_to_promote UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  admin_count INTEGER;
  current_user_id UUID;
  current_user_role TEXT;
BEGIN
  -- Get the current user's ID from auth
  current_user_id := auth.uid();
  
  -- Check if there are any existing admins
  SELECT COUNT(*) INTO admin_count
  FROM public.profiles
  WHERE role = 'admin';
  
  -- If no admins exist, allow anyone to become admin (first admin setup)
  IF admin_count = 0 THEN
    UPDATE public.profiles
    SET role = 'admin', is_approved = true, updated_at = now()
    WHERE id = user_id_to_promote;
    
    RETURN 'User promoted to admin successfully (first admin setup)';
  END IF;
  
  -- Otherwise, check if current user is an admin
  SELECT role INTO current_user_role
  FROM public.profiles
  WHERE id = current_user_id;
  
  IF current_user_role != 'admin' THEN
    RETURN 'ERROR: Only admins can promote users to admin role';
  END IF;
  
  -- Promote the user
  UPDATE public.profiles
  SET role = 'admin', is_approved = true, updated_at = now()
  WHERE id = user_id_to_promote;
  
  RETURN 'User promoted to admin successfully';
END;
$$;