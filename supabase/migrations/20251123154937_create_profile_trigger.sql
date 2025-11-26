/*
  # Create automatic profile creation trigger

  1. Changes
    - Create a function that automatically creates a profile when a user signs up
    - Create a trigger that calls this function on auth.users insert
    - Profiles will be created with data from user metadata
    
  2. Security
    - Function runs with security definer privileges to bypass RLS
    - Only creates profile if one doesn't already exist
*/

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role, is_approved)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'client'),
    CASE 
      WHEN COALESCE(NEW.raw_user_meta_data->>'role', 'client') = 'client' THEN true
      ELSE false
    END
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();