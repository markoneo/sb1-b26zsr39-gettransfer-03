const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",  
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// Helper function to find user by email
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { email } = await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'Email is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Get user list from Clerk via Pica
    const response = await fetch('https://api.picaos.com/v1/passthrough/users', {
      method: 'GET',
      headers: {
        'x-pica-secret': Deno.env.get('PICA_SECRET_KEY') || '',
        'x-pica-connection-key': Deno.env.get('PICA_CLERK_CONNECTION_KEY') || '',
        'x-pica-action-id': 'conn_mod_def::GCT_4OlUshg::VU_wKTJ7RbCaeYvjHd4Izw',
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch users from Clerk');
    }

    const result = await response.json();
    const users = result.data || result;

    // Find user by email
    let foundUser = null;
    if (Array.isArray(users)) {
      foundUser = users.find((user: any) => 
        user.email_addresses?.some((addr: any) => addr.email_address === email)
      );
    }

    if (!foundUser) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    return new Response(
      JSON.stringify({ user: foundUser }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('User lookup error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});