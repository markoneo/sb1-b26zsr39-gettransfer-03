// Ultra minimal server for testing
const http = require('http');

console.log('🔧 Starting ultra minimal server...');

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  if (req.url === '/api/health') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({status: 'OK', message: 'Minimal server working!'}));
    return;
  }
  
  if (req.method === 'POST' && req.url === '/api/auth/login') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        console.log('📨 Login request body:', body);
        const data = JSON.parse(body);
        console.log('📧 Login attempt:', data.email);
        
        if (data.email === 'admin@gettransferoffer.com' && data.password === 'admin123') {
          const response = {
            token: 'test-token-123',
            user: {
              id: 1,
              email: data.email,
              fullName: 'Test Admin',
              role: 'admin'
            }
          };
          
          console.log('✅ Login successful, sending response:', response);
          res.writeHead(200, {'Content-Type': 'application/json'});
          res.end(JSON.stringify(response));
        } else {
          console.log('❌ Invalid credentials');
          res.writeHead(400, {'Content-Type': 'application/json'});
          res.end(JSON.stringify({error: 'Invalid credentials'}));
        }
      } catch (error) {
        console.error('❌ Login error:', error);
        res.writeHead(500, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({error: 'Server error: ' + error.message}));
      }
    });
    
    req.on('error', (error) => {
      console.error('❌ Request error:', error);
      res.writeHead(500, {'Content-Type': 'application/json'});
      res.end(JSON.stringify({error: 'Request error: ' + error.message}));
    });
    
    return;
  }
  
  // Default response
  res.writeHead(404, {'Content-Type': 'application/json'});
  res.end(JSON.stringify({error: 'Not found'}));
});

server.on('error', (err) => {
  console.error('❌ Server error:', err);
});

const PORT = 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log('🚀 Ultra minimal server running on port', PORT);
  console.log('🌐 Available at: http://0.0.0.0:3001');
  console.log('🔧 Health check: http://0.0.0.0:3001/api/health');
});

process.on('SIGTERM', () => {
  console.log('📴 Shutting down server...');
  server.close();
});

process.on('SIGINT', () => {
  console.log('📴 Shutting down server...');
  server.close();
});