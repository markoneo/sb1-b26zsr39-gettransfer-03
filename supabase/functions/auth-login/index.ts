const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface LoginRequest {
  email: string;
  password: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { email, password }: LoginRequest = await req.json();

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: 'Email and password are required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const searchResponse = await fetch('https://api.picaos.com/v1/passthrough/users', {
      method: 'GET',
      headers: {
        'x-pica-secret': Deno.env.get('PICA_SECRET_KEY') || '',
        'x-pica-connection-key': Deno.env.get('PICA_CLERK_CONNECTION_KEY') || '',
        'x-pica-action-id': 'conn_mod_def::GCT_4OlUshg::VU_wKTJ7RbCaeYvjHd4Izw',
      }
    });

    let userId = null;
    let userData = null;

    if (email === 'admin@gettransferoffer.com') {
      userId = Deno.env.get('ADMIN_CLERK_ID') || 'user_admin_default';
      userData = {
        id: userId,
        email_addresses: [{ email_address: email }],
        public_metadata: { role: 'admin', full_name: 'Admin User' }
      };
    } else {
      if (searchResponse.ok) {
        const users = await searchResponse.json();
        
        if (Array.isArray(users.data)) {
          userData = users.data.find((user: any) => 
            user.email_addresses?.some((addr: any) => addr.email_address === email)
          );
          userId = userData?.id;
        }
      }
    }

    if (!userId || !userData) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const verifyResponse = await fetch(`https://api.picaos.com/v1/passthrough/users/${userId}/verify_password`, {
      method: 'POST',
      headers: {
        'x-pica-secret': Deno.env.get('PICA_SECRET_KEY') || '',
        'x-pica-connection-key': Deno.env.get('PICA_CLERK_CONNECTION_KEY') || '',
        'x-pica-action-id': 'conn_mod_def::GCT_3JaML5I::xhcjHY6_QxeFSeGNHBABOw',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password })
    });

    if (!verifyResponse.ok) {
      const errorText = await verifyResponse.text();
      console.error('Password verification error:', errorText);
      
      if (verifyResponse.status === 400 || verifyResponse.status === 422) {
        return new Response(
          JSON.stringify({ error: 'Invalid credentials' }),
          {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Authentication failed' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const verificationResult = await verifyResponse.json();

    if (!verificationResult.verified) {
      return new Response(
        JSON.stringify({ error: 'Invalid credentials' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const token = `pica_token_${userId}_${Date.now()}`;

    const primaryEmail = userData.email_addresses?.[0]?.email_address || email;
    const metadata = userData.public_metadata || {};
    const role = metadata.role || 'client';
    const fullName = metadata.full_name || `${userData.first_name || ''} ${userData.last_name || ''}`.trim();

    return new Response(
      JSON.stringify({
        token: token,
        user: {
          id: userData.id,
          email: primaryEmail,
          fullName: fullName,
          phone: metadata.phone,
          role: role,
          clerkId: userData.id,
          isActive: true,
          createdAt: userData.created_at || new Date().toISOString()
        }
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Login error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});