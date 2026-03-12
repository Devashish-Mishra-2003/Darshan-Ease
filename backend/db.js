const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, 'darshan_ease.db');

async function getDbConnection() {
  return open({
    filename: dbPath,
    driver: sqlite3.Database
  });
}

async function initializeDb() {
  const db = await getDbConnection();

  // Create Users Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT CHECK(role IN ('devotee', 'organizer', 'admin')) NOT NULL DEFAULT 'devotee',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Temples Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS temples (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT,
      amenities TEXT,
      organizer_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(organizer_id) REFERENCES users(id)
    )
  `);

  // Create Darshan Slots Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS darshan_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      temple_id INTEGER,
      date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      total_capacity INTEGER NOT NULL,
      available_capacity INTEGER NOT NULL,
      FOREIGN KEY(temple_id) REFERENCES temples(id)
    )
  `);

  // Create Bookings Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      darshan_slot_id INTEGER,
      number_of_devotees INTEGER NOT NULL,
      status TEXT CHECK(status IN ('confirmed', 'cancelled')) DEFAULT 'confirmed',
      total_amount REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(darshan_slot_id) REFERENCES darshan_slots(id)
    )
  `);

  // Create Tickets Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER UNIQUE,
      ticket_number TEXT UNIQUE,
      issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(booking_id) REFERENCES bookings(id)
    )
  `);

  // Create Donations Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS donations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      temple_id INTEGER,
      amount REAL NOT NULL,
      payment_status TEXT DEFAULT 'completed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(temple_id) REFERENCES temples(id)
    )
  `);

  console.log('Database initialized successfully.');
  
  // Create default admin user if it doesn't exist
  const adminExists = await db.get('SELECT * FROM users WHERE email = ?', ['admin@darshanease.com']);
  if (!adminExists) {
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash('admin123', 10);
    await db.run('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', 
      ['System Admin', 'admin@darshanease.com', hashed, 'admin']);
    console.log('Default admin user created: admin@darshanease.com / admin123');
  }

  return db;
}

module.exports = {
  getDbConnection,
  initializeDb
};
