# 🔑 PICA Integration Setup Instructions

## Step 1: Set Environment Variables in Supabase

### Option A: Using Supabase Dashboard (Recommended)
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Settings > Edge Functions**
4. Click **"Environment Variables"** or **"Secrets"**
5. Add these variables:

```
PICA_SECRET_KEY=your_actual_pica_secret_key
PICA_CLERK_CONNECTION_KEY=your_actual_clerk_connection_key
ADMIN_CLERK_ID=your_admin_user_id (optional)
```

### Option B: Using Supabase CLI
If you have Supabase CLI installed:

```bash
# Login to Supabase
supabase login

# Set the secrets
supabase secrets set PICA_SECRET_KEY=your_actual_pica_secret_key
supabase secrets set PICA_CLERK_CONNECTION_KEY=your_actual_clerk_connection_key
supabase secrets set ADMIN_CLERK_ID=your_admin_user_id

# Deploy the functions
supabase functions deploy auth-register
supabase functions deploy auth-login
supabase functions deploy user-lookup
```

## Step 2: Test the Integration

### Testing Registration (Driver)
1. Click "Driver? Sign in here"
2. Click "Register here"
3. Fill out the registration form
4. Check if user is created in your Clerk dashboard

### Testing Registration (Client)  
1. From homepage, fill transfer request
2. Submit form (redirects to registration)
3. Complete client registration
4. Should automatically submit transfer request

### Testing Login
1. Use registered driver/client credentials
2. Should log into appropriate dashboard
3. Admin can still use: `admin@gettransferoffer.com` / `admin123`

## Step 3: Verify in Clerk Dashboard
1. Go to your Clerk dashboard via PICA
2. Check "Users" section
3. Verify new users have correct metadata:
   - `role: "driver"` or `role: "client"`
   - Other profile information

## Step 4: Debug Issues
Check Supabase Edge Function logs:
1. Go to Supabase Dashboard > Edge Functions
2. Click on any function
3. View "Logs" tab for error messages

## 🎯 Expected Behavior After Setup:
✅ Real user registration (no more mock accounts)
✅ Password verification through Clerk
✅ Role-based dashboard routing
✅ Persistent user sessions
✅ Production-ready authentication

## 🔧 Troubleshooting:
- **"Environment variable not found"** → Set PICA keys in Supabase
- **"API connection failed"** → Check PICA key validity
- **"User not found"** → Verify Clerk connection setup
- **CORS errors** → Edge functions handle CORS automatically

Your transfer marketplace now has enterprise-grade authentication! 🚀