import initSqlJs from 'sql.js';
import bcrypt from 'bcryptjs';

// Initialize SQL.js database
let db;
let SQL;

const initializeDatabase = async () => {
  try {
    SQL = await initSqlJs();
    
    // Create in-memory database
    db = new SQL.Database();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON');

  // Create tables
  createTables();
};

const createTables = () => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT,
      role TEXT NOT NULL CHECK (role IN ('client', 'driver', 'admin')) DEFAULT 'client',
      clerk_id TEXT,
      is_active BOOLEAN DEFAULT 1,
      is_approved BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Driver profiles table
  db.run(`
    CREATE TABLE IF NOT EXISTS driver_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      license_number TEXT,
      vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('standard', 'executive', 'van', 'premium')),
      vehicle_make TEXT,
      vehicle_model TEXT,
      vehicle_year INTEGER,
      vehicle_plate TEXT,
      rating DECIMAL(3,2) DEFAULT 0.00,
      total_trips INTEGER DEFAULT 0,
      is_approved BOOLEAN DEFAULT 0,
      profile_photo_url TEXT,
      vehicle_photo_url TEXT,
      bio TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      UNIQUE(user_id)
    )
  `);

  // Offers table (driver bids)
  db.run(`
    CREATE TABLE IF NOT EXISTS offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transfer_request_id INTEGER NOT NULL,
      driver_id INTEGER NOT NULL,
      price DECIMAL(10,2) NOT NULL CHECK (price > 0),
      currency TEXT NOT NULL DEFAULT 'EUR',
      message TEXT,
      status TEXT NOT NULL CHECK (status IN ('pending', 'selected', 'rejected')) DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (transfer_request_id) REFERENCES transfer_requests (id) ON DELETE CASCADE,
      FOREIGN KEY (driver_id) REFERENCES users (id) ON DELETE CASCADE,
      UNIQUE(transfer_request_id, driver_id)
    )
  `);

  // Transfer requests table
  db.run(`
    CREATE TABLE IF NOT EXISTS transfer_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      pickup_address TEXT NOT NULL,
      dropoff_address TEXT NOT NULL,
      pickup_date DATE NOT NULL,
      pickup_time TIME NOT NULL,
      passenger_count INTEGER NOT NULL CHECK (passenger_count > 0),
      vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('standard', 'executive', 'van', 'premium')),
      flight_number TEXT,
      child_seat BOOLEAN DEFAULT 0,
      booster_seat BOOLEAN DEFAULT 0,
      special_notes TEXT,
      status TEXT NOT NULL CHECK (status IN ('active', 'assigned', 'completed', 'cancelled')) DEFAULT 'active',
      selected_offer_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (selected_offer_id) REFERENCES offers (id)
    )
  `);

  // Create indexes for better performance
  db.run(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_transfer_requests_status ON transfer_requests(status)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_transfer_requests_client ON transfer_requests(client_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_offers_transfer ON offers(transfer_request_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_offers_driver ON offers(driver_id)`);

  // Create default admin user
  const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get(['admin@gettransferoffer.com']);
  if (!adminExists || adminExists.length === 0) {
    console.log('🔧 Creating default admin user...');
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    try {
      db.run(`
      INSERT INTO users (email, password_hash, full_name, role) 
      VALUES (?, ?, ?, ?)
      `, ['admin@gettransferoffer.com', hashedPassword, 'Admin User', 'admin']);
      console.log('✅ Default admin user created');
    } catch (error) {
      console.error('❌ Failed to create admin user:', error);
    }
  }
  
  console.log('✅ Database initialization complete');
};

// Helper function to execute prepared statements with sql.js
const prepareStatement = (sql) => {
  return {
    run: (params = []) => {
      try {
        db.run(sql, params);
        return { lastInsertRowid: db.exec("SELECT last_insert_rowid()")[0]?.values[0]?.[0] };
      } catch (error) {
        console.error('SQL Error:', error, 'Query:', sql, 'Params:', params);
        throw error;
      }
    },
    get: (params = []) => {
      try {
        const result = db.exec(sql, params);
        if (result[0] && result[0].values.length > 0) {
          const row = result[0].values[0];
          const columns = result[0].columns;
          const obj = {};
          columns.forEach((col, index) => {
            obj[col] = row[index];
          });
          return obj;
        }
        return null;
      } catch (error) {
        console.error('SQL Error:', error, 'Query:', sql, 'Params:', params);
        throw error;
      }
    },
    all: (params = []) => {
      try {
        const result = db.exec(sql, params);
        if (result[0]) {
          const rows = result[0].values;
          const columns = result[0].columns;
          return rows.map(row => {
            const obj = {};
            columns.forEach((col, index) => {
              obj[col] = row[index];
            });
            return obj;
          });
        }
        return [];
      } catch (error) {
        console.error('SQL Error:', error, 'Query:', sql, 'Params:', params);
        throw error;
      }
    }
  };
};

// Database query functions
const dbQueries = {
  // User operations
  createUser: prepareStatement(`
    INSERT INTO users (email, password_hash, full_name, phone, role, is_approved) 
    VALUES (?, ?, ?, ?, ?, ?)
  `),
  
  getUserByEmail: prepareStatement('SELECT * FROM users WHERE email = ?'),
  
  getUserById: prepareStatement('SELECT * FROM users WHERE id = ?'),
  
  updateUserApproval: prepareStatement(`
    UPDATE users SET is_approved = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `),
  
  getPendingDrivers: prepareStatement(`
    SELECT * FROM users WHERE role = 'driver' AND is_approved = 0 
    ORDER BY created_at DESC
  `),
  
  updateUser: prepareStatement(`
    UPDATE users SET full_name = ?, phone = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `),

  // Driver profile operations
  createDriverProfile: prepareStatement(`
    INSERT INTO driver_profiles (
      user_id, license_number, vehicle_type, vehicle_make, 
      vehicle_model, vehicle_year, vehicle_plate, bio
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `),
  
  getDriverProfile: prepareStatement('SELECT * FROM driver_profiles WHERE user_id = ?'),
  
  getAllDrivers: prepareStatement(`
    SELECT dp.*, u.full_name, u.email, u.phone, u.is_active 
    FROM driver_profiles dp 
    JOIN users u ON dp.user_id = u.id
  `),
  
  updateDriverApproval: prepareStatement(`
    UPDATE driver_profiles SET is_approved = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE user_id = ?
  `),
  
  updateDriverProfile: prepareStatement(`
    UPDATE driver_profiles SET 
    license_number = ?, vehicle_type = ?, vehicle_make = ?, 
    vehicle_model = ?, vehicle_year = ?, vehicle_plate = ?, 
    bio = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE user_id = ?
  `),

  // Transfer request operations
  createTransferRequest: prepareStatement(`
    INSERT INTO transfer_requests (
      client_id, pickup_address, dropoff_address, pickup_date, 
      pickup_time, passenger_count, vehicle_type, flight_number, 
      child_seat, booster_seat, special_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  
  getActiveTransferRequests: prepareStatement(`
    SELECT tr.*, u.full_name as client_name
    FROM transfer_requests tr
    JOIN users u ON tr.client_id = u.id
    WHERE tr.status = 'active'
    ORDER BY tr.created_at DESC
  `),
  
  getClientTransferRequests: prepareStatement(`
    SELECT * FROM transfer_requests 
    WHERE client_id = ? 
    ORDER BY created_at DESC
  `),
  
  getTransferRequestById: prepareStatement('SELECT * FROM transfer_requests WHERE id = ?'),
  
  updateTransferRequestStatus: prepareStatement(`
    UPDATE transfer_requests 
    SET status = ?, selected_offer_id = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `),

  // Offer operations
  createOffer: prepareStatement(`
    INSERT INTO offers (transfer_request_id, driver_id, price, currency, message) 
    VALUES (?, ?, ?, ?, ?)
  `),
  
  getOffersByTransferRequest: prepareStatement(`
    SELECT o.*, u.full_name as driver_name, dp.vehicle_type, dp.vehicle_make, 
           dp.vehicle_model, dp.rating, dp.total_trips
    FROM offers o
    JOIN users u ON o.driver_id = u.id
    LEFT JOIN driver_profiles dp ON u.id = dp.user_id
    WHERE o.transfer_request_id = ?
    ORDER BY o.price ASC
  `),
  
  getDriverOffers: prepareStatement(`
    SELECT o.*, tr.pickup_address, tr.dropoff_address, tr.pickup_date, 
           tr.pickup_time, tr.status as request_status
    FROM offers o
    JOIN transfer_requests tr ON o.transfer_request_id = tr.id
    WHERE o.driver_id = ?
    ORDER BY o.created_at DESC
  `),
  
  updateOfferStatus: prepareStatement(`
    UPDATE offers SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
  `),
  
  getOfferById: prepareStatement('SELECT * FROM offers WHERE id = ?'),
  
  deleteOffer: prepareStatement('DELETE FROM offers WHERE id = ?'),

  // Admin operations
  getAllUsers: prepareStatement(`
    SELECT u.*, dp.vehicle_type, dp.is_approved 
    FROM users u 
    LEFT JOIN driver_profiles dp ON u.id = dp.user_id
    ORDER BY u.created_at DESC
  `),
  
  getAllTransferRequests: prepareStatement(`
    SELECT tr.*, u.full_name as client_name, u.email as client_email
    FROM transfer_requests tr
    JOIN users u ON tr.client_id = u.id
    ORDER BY tr.created_at DESC
  `),
  
  getAllOffers: prepareStatement(`
    SELECT o.*, u.full_name as driver_name, tr.pickup_address, tr.dropoff_address
    FROM offers o
    JOIN users u ON o.driver_id = u.id
    JOIN transfer_requests tr ON o.transfer_request_id = tr.id
    ORDER BY o.created_at DESC
  `)
};

// Initialize the database
await initializeDatabase();

export { db, dbQueries };