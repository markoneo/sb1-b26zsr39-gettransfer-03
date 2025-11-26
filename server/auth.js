import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { dbQueries } from './database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

// Register user
export const registerUser = async (email, password, fullName, phone, role = 'client') => {
  console.log('📝 Starting registration for:', email, 'Role:', role);
  
  try {
    // Check if user already exists
    const existingUser = dbQueries.getUserByEmail.get([email]);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password and create user locally first
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Auto-approve clients, require admin approval for drivers
    const isApproved = role === 'client' ? 1 : 0;

    const result = dbQueries.createUser.run([
      email, 
      passwordHash, 
      fullName, 
      phone, 
      role,
      isApproved
    ]);
    
    const userId = result.lastInsertRowid;
    console.log('✅ User created with ID:', userId);
    
    if (role === 'driver') {
      console.log('👤 Driver registered - pending admin approval');
    }

    return {
      id: userId,
      email,
      fullName,
      phone,
      role,
      requiresApproval: role === 'driver' && !isApproved
    };
  } catch (error) {
    console.error('❌ Registration error details:', error);
    throw error;
  }
};

// Login user
export const loginUser = async (email, password) => {
  console.log('🔐 Starting login for:', email);
  
  try {
    // Get user by email
    const user = dbQueries.getUserByEmail.get(email);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    console.log('👤 Found user locally');

    // Check if user is active
    if (!user.is_active) {
      throw new Error('Account is deactivated');
    }

    // Check if driver is approved
    if (user.role === 'driver' && !user.is_approved) {
      throw new Error('Your driver account is pending admin approval');
    }

    // Verify password locally
    console.log('🔐 Verifying password...');
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }


    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('✅ Login successful for:', email);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        role: user.role
      }
    };
  } catch (error) {
    console.error('❌ Login failed for:', email, 'Error:', error.message);
    throw error;
  }
};

// Verify JWT token middleware
export const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

// Check role middleware
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
};