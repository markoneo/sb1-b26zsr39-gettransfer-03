import express from 'express';
import cors from 'cors';

// Handle any startup errors
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  console.error('Stack:', err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

console.log('🔧 Starting simple server...');
console.log('📦 Node.js version:', process.version);
console.log('📁 Working directory:', process.cwd());

const app = express();
const PORT = 3001;

console.log('⚙️ Setting up middleware...');

// Basic middleware
try {
  app.use(cors({
    origin: true,
    credentials: true
  }));
  app.use(express.json());
  console.log('✅ Middleware configured');
} catch (err) {
  console.error('❌ Middleware error:', err);
}

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  try {
    console.log('✅ Health check requested');
    const response = { 
      status: 'OK',
      timestamp: new Date().toISOString(),
      message: 'Simple server is working!'
    };
    console.log('📤 Health response:', response);
    res.json(response);
  } catch (err) {
    console.error('❌ Health check error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Test login endpoint (no database for now)
app.post('/api/auth/login', (req, res) => {
  try {
    console.log('🔐 Login attempt:', req.body);
    
    const { email, password } = req.body;
    
    // Simple admin check (no database)
    if (email === 'admin@gettransferoffer.com' && password === 'admin123') {
      const response = {
        token: 'fake-token-123',
        user: {
          id: 1,
          email: email,
          fullName: 'Admin User',
          role: 'admin'
        }
      };
      console.log('✅ Login successful, sending:', response);
      res.json(response);
    } else {
      console.log('❌ Login failed for:', email);
      res.status(400).json({ error: 'Invalid credentials' });
    }
  } catch (err) {
    console.error('❌ Login error:', err);
    console.error('Error stack:', err.stack);
    res.status(500).json({ error: 'Login failed: ' + err.message });
  }
});

// Test registration endpoint
app.post('/api/auth/register', (req, res) => {
  try {
    console.log('📝 Registration attempt:', req.body);
    res.json({ message: 'Registration endpoint working - database not connected yet' });
  } catch (err) {
    console.error('❌ Registration error:', err);
    res.status(500).json({ error: 'Registration failed: ' + err.message });
  }
});

// Add a simple test endpoint
app.get('/api/test', (req, res) => {
  try {
    console.log('🧪 Test endpoint hit');
    res.json({ message: 'Test endpoint working!' });
  } catch (err) {
    console.error('❌ Test endpoint error:', err);
    res.status(500).json({ error: err.message });
  }
});
  
// Basic health endpoint without /api prefix
app.get('/health', (req, res) => {
  try {
    res.json({ status: 'Server is alive' });
  } catch (err) {
    console.error('❌ Basic health error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  try {
    res.json({ message: 'Backend server is running!' });
  } catch (err) {
    console.error('❌ Root endpoint error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ Express Error Handler:', err.message);
  console.error('Error stack:', err.stack);
  res.status(500).json({ error: 'Internal server error: ' + err.message });
});

// 404 handler
app.use('*', (req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

// Start server
try {
  console.log(`🔧 Attempting to start server on port ${PORT}...`);
  
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log('='.repeat(50));
    console.log('🚀 SIMPLE SERVER STARTED SUCCESSFULLY');
    console.log('='.repeat(50));
    console.log(`📍 Running on: http://0.0.0.0:${PORT}`);
    console.log(`📍 Also available at: http://127.0.0.1:${PORT}`);
    console.log(`📍 Also available at: http://localhost:${PORT}`);
    console.log(`🔧 Health check: http://127.0.0.1:${PORT}/api/health`);
    console.log('='.repeat(50));
    
    // Test health endpoint immediately
    setTimeout(() => {
      console.log('🧪 Testing server health internally...');
    }, 1000);
  });

  server.on('error', (err) => {
    console.error('❌ Server startup error:', err);
    console.error('Error code:', err.code);
    console.error('Error stack:', err.stack);
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('📴 SIGTERM received, shutting down server...');
    server.close(() => {
      console.log('✅ Server shut down gracefully');
      process.exit(0);
    });
  });
  
  process.on('SIGINT', () => {
    console.log('📴 SIGINT received, shutting down server...');
    server.close(() => {
      console.log('✅ Server shut down gracefully');
      process.exit(0);
    });
  });
  
} catch (startupError) {
  console.error('❌ Failed to start server:', startupError);
  console.error('Startup error stack:', startupError.stack);
  process.exit(1);
}

console.log('🏁 Server initialization complete');