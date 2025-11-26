# Admin Setup Guide

## Creating the First Admin Account

Since this is a fresh installation, you'll need to create the first admin account. There are two ways to do this:

### Method 1: Manual Database Update (Recommended)

1. Register as a regular client through the app
2. Go to your Supabase Dashboard
3. Navigate to: **Table Editor** → **profiles** table
4. Find your user record
5. Update the `role` field from `client` to `admin`
6. Update the `is_approved` field to `true`
7. Sign out and sign back in

### Method 2: SQL Function

You can also use the SQL editor in Supabase Dashboard:

```sql
-- Update an existing user to admin
UPDATE profiles
SET role = 'admin', is_approved = true
WHERE id = 'your-user-id-here';
```

## Authentication Flow Summary

### Client Registration
- Clients can register and are automatically approved
- They can immediately log in and create transfer requests

### Driver Registration
- Drivers can register but are NOT automatically approved
- After registration, they'll see a message: "Registration successful! Your account is pending admin approval."
- They cannot log in until an admin approves their account
- Once approved, they can log in and start bidding on transfer requests

### Admin Login
- Admins can log in like any other user
- They see the Admin Dashboard with:
  - Statistics about users, drivers, and requests
  - List of pending driver approvals
  - Ability to approve or reject driver applications

## Key Features

1. **Automatic Profile Creation**: When a user signs up, a profile is automatically created via database trigger
2. **Driver Approval Workflow**: Drivers must be approved by an admin before they can access the system
3. **Role-Based Access**: Each role (client, driver, admin) has specific permissions and sees different dashboards
4. **Secure RLS Policies**: All database access is protected by Row Level Security policies
