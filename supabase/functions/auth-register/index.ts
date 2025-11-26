const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: 'client' | 'driver';
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { email, password, fullName, phone, role }: RegisterRequest = await req.json();

    if (!email || !password || !fullName || !role) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const nameParts = fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const registrationData = {
      email_address: [email],
      password: password,
      first_name: firstName,
      last_name: lastName,
      ...(phone && { phone_number: [phone] }),
      public_metadata: { 
        role: role,
        full_name: fullName,
        ...(phone && { phone: phone })
      }
    };

    const response = await fetch('https://api.picaos.com/v1/passthrough/users', {
      method: 'POST',
      headers: {
        'x-pica-secret': Deno.env.get('PICA_SECRET_KEY') || '',
        'x-pica-connection-key': Deno.env.get('PICA_CLERK_CONNECTION_KEY') || '',
        'x-pica-action-id': 'conn_mod_def::GCT_4OlUshg::VU_wKTJ7RbCaeYvjHd4Izw',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(registrationData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Pica registration error:', errorText);
      
      if (response.status === 422) {
        return new Response(
          JSON.stringify({ error: 'Email already exists or validation failed' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Registration failed' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const userData = await response.json();

    return new Response(
      JSON.stringify({
        message: 'User registered successfully',
        user: {
          id: userData.id,
          email: email,
          fullName: fullName,
          phone: phone,
          role: role,
          clerkId: userData.id
        }
      }),
      {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Registration error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});