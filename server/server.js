import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbQueries } from './database.js';
import { registerUser, loginUser, verifyToken, requireRole } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Health check
app.get('/api/health', (req, res) => {
  console.log('Health check endpoint hit');
  res.json({ 
    status: 'Server is running', 
    timestamp: new Date().toISOString(),
    message: 'Backend server is working!'
  });
});

// Simple test endpoint
app.get('/api/test', (req, res) => {
  console.log('Test endpoint hit');
  res.json({ message: 'API connection working!' });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  console.log('Registration request received:', req.body);
  try {
    const { email, password, fullName, phone, role } = req.body;
    
    if (!email || !password || !fullName) {
      console.log('Missing required fields');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    console.log('Attempting to register user:', { email, fullName, role });
    const user = await registerUser(email, password, fullName, phone, role);
    console.log('User registered successfully:', user);
    
    return res.status(201).json({ 
      message: user.requiresApproval 
        ? 'Registration successful! Your driver account is pending admin approval.'
        : 'Registration successful! You can now log in.',
      user 
    });
  } catch (error) {
    console.error('Registration error:', error);
    console.error('Registration error stack:', error.stack);
    
    return res.status(400).json({ 
      error: error.message || 'Registration failed',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  console.log('Login request received:', req.body);
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await loginUser(email, password);
    res.json(result);
  } catch (error) {
    console.error('Login error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Admin approve driver endpoint
app.post('/api/admin/approve-driver/:userId', verifyToken, requireRole(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;
    const { approved } = req.body;
    
    const user = dbQueries.getUserById.get(userId);
    if (!user || user.role !== 'driver') {
      return res.status(400).json({ error: 'Invalid driver' });
    }
    
    dbQueries.updateUserApproval.run(approved ? 1 : 0, userId);
    
    res.json({ 
      message: `Driver ${approved ? 'approved' : 'rejected'} successfully` 
    });
  } catch (error) {
    console.error('Driver approval error:', error);
    res.status(500).json({ error: 'Approval failed' });
  }
});

// Driver routes
app.post('/api/driver/profile', verifyToken, requireRole(['driver']), (req, res) => {
  try {
    const { 
      licenseNumber, vehicleType, vehicleMake, vehicleModel, 
      vehicleYear, vehiclePlate, bio 
    } = req.body;
    
    const result = dbQueries.createDriverProfile.run(
      req.user.userId, licenseNumber, vehicleType, vehicleMake,
      vehicleModel, vehicleYear, vehiclePlate, bio
    );
    
    res.json({ message: 'Driver profile created successfully' });
  } catch (error) {
    console.error('Driver profile creation error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/driver/profile', verifyToken, requireRole(['driver']), (req, res) => {
  try {
    const { 
      licenseNumber, vehicleType, vehicleMake, vehicleModel, 
      vehicleYear, vehiclePlate, bio 
    } = req.body;
    
    // Check if profile exists
    const existingProfile = dbQueries.getDriverProfile.get(req.user.userId);
    
    if (existingProfile) {
      // Update existing profile
      dbQueries.updateDriverProfile.run(
        licenseNumber, vehicleType, vehicleMake, vehicleModel,
        vehicleYear, vehiclePlate, bio, req.user.userId
      );
    } else {
      // Create new profile
      dbQueries.createDriverProfile.run(
        req.user.userId, licenseNumber, vehicleType, vehicleMake,
        vehicleModel, vehicleYear, vehiclePlate, bio
      );
    }
    
    res.json({ message: 'Driver profile updated successfully' });
  } catch (error) {
    console.error('Driver profile update error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/driver/profile', verifyToken, requireRole(['driver']), (req, res) => {
  try {
    const profile = dbQueries.getDriverProfile.get(req.user.userId);
    res.json(profile);
  } catch (error) {
    console.error('Driver profile fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/driver/requests', verifyToken, requireRole(['driver']), (req, res) => {
  try {
    const requests = dbQueries.getActiveTransferRequests.all();
    const sanitizedRequests = requests.map(request => ({
      ...request,
      client_name: 'Client',
    }));
    res.json(sanitizedRequests);
  } catch (error) {
    console.error('Driver requests fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/driver/offers', verifyToken, requireRole(['driver']), (req, res) => {
  try {
    const offers = dbQueries.getDriverOffers.all(req.user.userId);
    res.json(offers);
  } catch (error) {
    console.error('Driver offers fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/driver/offers', verifyToken, requireRole(['driver']), (req, res) => {
  try {
    const { transferRequestId, price, currency = 'EUR', message } = req.body;
    
    const driverProfile = dbQueries.getDriverProfile.get(req.user.userId);
    if (!driverProfile?.is_approved) {
      return res.status(403).json({ error: 'Driver profile not approved' });
    }
    
    const transferRequest = dbQueries.getTransferRequestById.get(transferRequestId);
    if (!transferRequest || transferRequest.status !== 'active') {
      return res.status(400).json({ error: 'Transfer request is no longer available' });
    }
    
    const result = dbQueries.createOffer.run(
      transferRequestId, req.user.userId, price, currency, message
    );
    
    res.json({ message: 'Offer submitted successfully', offerId: result.lastInsertRowid });
  } catch (error) {
    console.error('Offer creation error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/driver/offers/:offerId', verifyToken, requireRole(['driver']), (req, res) => {
  try {
    const { offerId } = req.params;
    
    const offer = dbQueries.getOfferById.get(offerId);
    if (!offer || offer.driver_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (offer.status !== 'pending') {
      return res.status(400).json({ error: 'Cannot delete non-pending offer' });
    }
    
    dbQueries.deleteOffer.run(offerId);
    res.json({ message: 'Offer deleted successfully' });
  } catch (error) {
    console.error('Offer deletion error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Client routes
app.post('/api/client/requests', verifyToken, requireRole(['client']), (req, res) => {
  try {
    const {
      pickupAddress, dropoffAddress, pickupDate, pickupTime,
      passengerCount, vehicleType, flightNumber, childSeat,
      boosterSeat, specialNotes
    } = req.body;
    
    const result = dbQueries.createTransferRequest.run(
      req.user.userId, pickupAddress, dropoffAddress, pickupDate,
      pickupTime, passengerCount, vehicleType, flightNumber,
      childSeat ? 1 : 0, boosterSeat ? 1 : 0, specialNotes
    );
    
    res.json({ 
      message: 'Transfer request created successfully', 
      requestId: result.lastInsertRowid 
    });
  } catch (error) {
    console.error('Transfer request creation error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/client/requests', verifyToken, requireRole(['client']), (req, res) => {
  try {
    const requests = dbQueries.getClientTransferRequests.all(req.user.userId);
    res.json(requests);
  } catch (error) {
    console.error('Client requests fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/client/requests/:requestId/offers', verifyToken, requireRole(['client']), (req, res) => {
  try {
    const { requestId } = req.params;
    
    const request = dbQueries.getTransferRequestById.get(requestId);
    if (!request || request.client_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const offers = dbQueries.getOffersByTransferRequest.all(requestId);
    res.json(offers);
  } catch (error) {
    console.error('Offers fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/client/requests/:requestId/select-offer', verifyToken, requireRole(['client']), (req, res) => {
  try {
    const { requestId } = req.params;
    const { offerId } = req.body;
    
    const request = dbQueries.getTransferRequestById.get(requestId);
    if (!request || request.client_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const offer = dbQueries.getOfferById.get(offerId);
    if (!offer || offer.transfer_request_id !== parseInt(requestId)) {
      return res.status(400).json({ error: 'Invalid offer' });
    }
    
    dbQueries.updateTransferRequestStatus.run('assigned', offerId, requestId);
    dbQueries.updateOfferStatus.run('selected', offerId);
    
    const allOffers = dbQueries.getOffersByTransferRequest.all(requestId);
    allOffers.forEach(o => {
      if (o.id !== parseInt(offerId)) {
        dbQueries.updateOfferStatus.run('rejected', o.id);
      }
    });
    
    res.json({ message: 'Driver selected successfully' });
  } catch (error) {
    console.error('Offer selection error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Admin routes
app.get('/api/admin/users', verifyToken, requireRole(['admin']), (req, res) => {
  try {
    const users = dbQueries.getAllUsers.all();
    res.json(users);
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/admin/pending-drivers', verifyToken, requireRole(['admin']), (req, res) => {
  try {
    const drivers = dbQueries.getPendingDrivers.all();
    res.json(drivers);
  } catch (error) {
    console.error('Admin pending drivers fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/admin/drivers/:driverId/approve', verifyToken, requireRole(['admin']), (req, res) => {
  try {
    const { driverId } = req.params;
    const { approved } = req.body;
    
    dbQueries.updateDriverApproval.run(approved ? 1 : 0, driverId);
    res.json({ message: `Driver ${approved ? 'approved' : 'disapproved'} successfully` });
  } catch (error) {
    console.error('Driver approval error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/admin/requests', verifyToken, requireRole(['admin']), (req, res) => {
  try {
    const requests = dbQueries.getAllTransferRequests.all();
    res.json(requests);
  } catch (error) {
    console.error('Admin requests fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/admin/offers', verifyToken, requireRole(['admin']), (req, res) => {
  try {
    const offers = dbQueries.getAllOffers.all();
    res.json(offers);
  } catch (error) {
    console.error('Admin offers fetch error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Only handle 404 for API routes, ignore all other routes
app.use('/api', (req, res) => {
  console.log(`Unhandled API route: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'API route not found' });
});

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Server accessible at http://localhost:${PORT}`);
  console.log(`🌐 Server accessible at http://127.0.0.1:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔧 Database initialized successfully`);
});

server.on('error', (err) => {
  console.error('❌ Server error:', err);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});