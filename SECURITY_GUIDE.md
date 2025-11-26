# 🔒 How to Safely Add Your PICA API Keys

## ❌ NEVER SHARE API KEYS!
- Don't share keys in chat/email
- Don't commit keys to version control  
- Don't share keys with anyone (including AI)

## ✅ How to Add Keys Safely:

### Step 1: Open the .env file
Click on the `.env` file in the file explorer

### Step 2: Replace the placeholder text
```bash
# Replace this line:
PICA_SECRET_KEY=your_actual_pica_secret_key_here

# With your real key (example format):
PICA_SECRET_KEY=pk_live_1234567890abcdef...

# Replace this line:  
PICA_CLERK_CONNECTION_KEY=your_actual_pica_clerk_connection_key_here

# With your real connection key (example format):
PICA_CLERK_CONNECTION_KEY=conn_1234567890abcdef...
```

### Step 3: Save the file
The servers will automatically restart and load your keys

### Step 4: Test registration
Try registering a new driver/client - should create real Clerk users!

## 🎯 Your .env file should look like:
```bash
# PICA Integration Environment Variables  
PICA_SECRET_KEY=pk_live_your_actual_key_here
PICA_CLERK_CONNECTION_KEY=conn_your_actual_connection_key_here

# JWT Secret for local tokens
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

## 🔍 Where to Find Your Keys:
1. Go to your PICA dashboard
2. Navigate to API Keys or Connections section
3. Copy your Secret Key and Connection Key
4. Paste them into the .env file

Remember: Keep your keys private and secure! 🔒