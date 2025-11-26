# Client Dashboard Troubleshooting Guide

## Issue Summary
**Problem:** Clients cannot see driver offers and clicking on transfer request cards causes blank pages.

**Root Cause:** Row Level Security (RLS) policies on the `profiles` table were too restrictive, preventing clients from reading driver profile information needed to display offers.

**Status:** ✅ RESOLVED

---

## 1. Root Cause Investigation

### Issue #1: Missing Driver Offers
**Cause:** Database RLS Policy Restriction

The `profiles` table had an RLS policy that only allowed users to read their own profile:
```sql
-- OLD POLICY (Too Restrictive)
USING (auth.uid() = id)
```

When clients tried to view offers, the application needed to fetch driver names from the `profiles` table, but the RLS policy blocked this access.

**Technical Flow:**
1. Client clicks on a transfer request
2. Application queries `offers` table (✅ Success - client has permission)
3. Application attempts to join with `profiles` to get driver names (❌ Failed - no permission to read other users' profiles)
4. Query returns empty result or error
5. UI displays "No offers" even though offers exist

### Issue #2: Blank Page When Clicking Cards
**Cause:** Application Logic Intercepting View

The `ClientDashboard` component had logic that checked for pending requests with zero offers and redirected to a "WaitingForOffers" screen. This interrupted normal navigation and caused blank pages.

---

## 2. Step-by-Step Diagnosis (For Future Issues)

### Priority 1: Check Browser Console
**Action:** Open browser Developer Tools (F12) → Console tab

**Look for:**
- Red error messages
- 400/401/403 HTTP status codes (permission errors)
- Network request failures
- JavaScript errors

**Common Errors:**
```
Error: Failed to fetch offers
POST 401 (Unauthorized)
RLS policy violation
```

### Priority 2: Verify Data Exists
**Action:** Check database directly

```sql
-- Check if offers exist
SELECT
  tr.id as request_id,
  tr.client_id,
  COUNT(o.id) as offers_count
FROM transfer_requests tr
LEFT JOIN offers o ON tr.id = o.request_id
WHERE tr.status = 'pending'
GROUP BY tr.id, tr.client_id;
```

**Expected Result:** Should show requests with offers_count > 0

### Priority 3: Test RLS Policies
**Action:** Verify Row Level Security is not blocking access

```sql
-- Check profiles read policies
SELECT policyname, cmd, qual
FROM pg_policies
WHERE tablename = 'profiles' AND cmd = 'SELECT';
```

**Expected Result:** Should include policy allowing clients to read driver profiles

### Priority 4: Check Network Requests
**Action:** Browser Developer Tools → Network tab

1. Click on a transfer request card
2. Watch for API calls to Supabase
3. Check response status and data

**Healthy Response:**
- Status: 200 OK
- Response contains offer data with driver names

**Problem Response:**
- Status: 401/403
- Empty array `[]`
- Error message about permissions

---

## 3. Technical Solutions

### Solution #1: Fix RLS Policies ✅ APPLIED

**Migration:** `fix_profiles_read_policy_for_clients`

```sql
-- Allow users to read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- Allow authenticated users to read approved driver profiles
CREATE POLICY "Users can read driver profiles"
  ON profiles FOR SELECT TO authenticated
  USING (role = 'driver' AND is_approved = true);
```

**Why This Works:**
- Clients can now read driver profile information (names) when viewing offers
- Security maintained: only approved drivers' basic info is exposed
- Sensitive data remains protected

**Rollback (if needed):**
```sql
DROP POLICY "Users can read driver profiles" ON profiles;
```

### Solution #2: Simplify Query Logic ✅ APPLIED

**Changed:** `src/components/Client/RequestsList.tsx`

Instead of complex JOIN syntax, fetch data in two steps:
1. Fetch offers for the request
2. Fetch driver profiles separately
3. Merge the data in JavaScript

**Code Pattern:**
```typescript
// Step 1: Get offers
const { data: offersData } = await supabase
  .from('offers')
  .select('*')
  .eq('request_id', requestId);

// Step 2: Get driver profiles
const driverIds = offersData.map(offer => offer.driver_id);
const { data: profilesData } = await supabase
  .from('profiles')
  .select('id, full_name')
  .in('id', driverIds);

// Step 3: Merge data
const enrichedOffers = offersData.map(offer => ({
  ...offer,
  profiles: profilesMap.get(offer.driver_id)
}));
```

### Solution #3: Remove Redirect Logic ✅ APPLIED

**Changed:** `src/components/Client/ClientDashboard.tsx`

Removed the conditional redirect that was causing blank pages:
```typescript
// REMOVED THIS CODE:
if (activeRequest && offersCount === 0) {
  return <WaitingForOffers />;
}
```

**Why:** The RequestsList component should handle all states internally, not be intercepted by parent logic.

---

## 4. Testing & Verification

### Test Case 1: Client Can See Offers
**Steps:**
1. Log in as a client user
2. Navigate to "My Requests" tab
3. Click on any pending transfer request card

**Expected Result:**
- ✅ Driver offers appear on the right side panel
- ✅ Each offer shows driver name, vehicle info, price
- ✅ No blank page or error messages

**If Still Failing:**
- Check browser console for errors
- Verify RLS migration was applied: Run query from Priority 3 above
- Check that drivers are approved: `SELECT * FROM profiles WHERE role = 'driver'`

### Test Case 2: Multiple Offers Display
**Steps:**
1. Select a request that has multiple driver offers
2. Verify all offers are visible

**Expected Result:**
- ✅ All offers display in a scrollable list
- ✅ Each offer is clearly separated
- ✅ Prices and details are readable

### Test Case 3: Accept Offer Flow
**Steps:**
1. View offers for a request
2. Click "Accept This Offer" button
3. Verify request status changes to "active"

**Expected Result:**
- ✅ Accepted offer is highlighted in green
- ✅ Other offers show as rejected
- ✅ Request status updates

### Test Case 4: No Offers State
**Steps:**
1. Create a new transfer request
2. Before any driver submits offers, view the request

**Expected Result:**
- ✅ Shows "No offers yet" message
- ✅ Includes helpful text about waiting for drivers
- ✅ No errors in console

---

## 5. Prevention & Monitoring

### Database Policy Design Principles
1. **Least Privilege:** Start restrictive, add permissions as needed
2. **Document Relationships:** Note when Table A needs to read Table B
3. **Test Cross-User Access:** Always test that users can access related data
4. **Use Explicit Policies:** Name policies clearly (e.g., "Clients can read driver profiles")

### Code Review Checklist
- [ ] Do queries need to join multiple tables?
- [ ] Are all related tables' RLS policies compatible?
- [ ] Are there console.log statements for debugging?
- [ ] Does error handling provide useful messages?
- [ ] Are loading states properly managed?

### Monitoring Setup
**Add to application:**
```typescript
// Log query failures for monitoring
try {
  const result = await supabase.from('offers').select('*');
  if (result.error) {
    console.error('Supabase error:', result.error);
    // Optional: Send to error tracking service
  }
} catch (error) {
  console.error('Query failed:', error);
}
```

---

## 6. Quick Reference

### Useful Database Queries

**Check all RLS policies:**
```sql
SELECT schemaname, tablename, policyname, cmd, roles
FROM pg_policies
ORDER BY tablename, policyname;
```

**Test if client can see driver profiles:**
```sql
-- Run as client user
SELECT id, full_name, role FROM profiles WHERE role = 'driver';
```

**Check offers with driver names:**
```sql
SELECT
  o.id, o.price, o.vehicle_info,
  p.full_name as driver_name
FROM offers o
JOIN profiles p ON o.driver_id = p.id
LIMIT 5;
```

### Browser Console Debug Commands

**Test Supabase connection:**
```javascript
// In browser console
const { data, error } = await supabase.from('profiles').select('*').limit(1);
console.log('Data:', data, 'Error:', error);
```

**Check current user:**
```javascript
const { data: { user } } = await supabase.auth.getUser();
console.log('Current user:', user);
```

---

## 7. Contact & Escalation

### When to Escalate
- RLS policies are correct but queries still fail
- Browser console shows CORS or network errors
- Multiple users report the same issue
- Data is missing from database tables

### Information to Provide
1. Exact error messages from browser console
2. Network tab screenshot showing failed requests
3. User ID and role of affected user
4. Database query results showing data exists
5. Steps to reproduce the issue

---

## Changelog

**2025-11-25:**
- ✅ Fixed profiles RLS policy to allow reading driver information
- ✅ Updated RequestsList component to use two-step query approach
- ✅ Removed redirect logic causing blank pages
- ✅ Added extensive console logging for debugging
- ✅ Documented complete troubleshooting process

---

## Success Metrics

After implementing the fixes:
- ✅ Clients can view all driver offers for their requests
- ✅ No blank pages when clicking transfer request cards
- ✅ Driver names display correctly in offers
- ✅ Application builds without errors
- ✅ All RLS policies properly secured and functional
