// backend/db.js
const Database = require('better-sqlite3');
const db = new Database('./data.db');

// Create tables if they don't exist
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT
);

CREATE TABLE IF NOT EXISTS flights (
  id TEXT PRIMARY KEY,
  airline TEXT,
  from_city TEXT,
  to_city TEXT,
  depart_time TEXT,
  arrive_time TEXT,
  price INTEGER,
  duration TEXT,
  seats_total INTEGER,
  seats_available INTEGER
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  flight_id TEXT,
  passenger_name TEXT,
  passenger_age INTEGER,
  seat TEXT,
  amount INTEGER,
  created_at TEXT,
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(flight_id) REFERENCES flights(id)
);
`);

// Seed flights if empty
const row = db.prepare('SELECT COUNT(*) as cnt FROM flights').get();
if (row.cnt === 0) {
  const insert = db.prepare(`INSERT INTO flights (id, airline, from_city, to_city, depart_time, arrive_time, price, duration, seats_total, seats_available) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  insert.run('f1','SkyFly','Chennai','Delhi','2025-10-25 06:00','2025-10-25 08:30',4500,'2h30m',180,180);
  insert.run('f2','SkyFly','Chennai','Mumbai','2025-10-25 09:00','2025-10-25 10:30',3000,'1h30m',180,180);
  insert.run('f3','AirSpeed','Bengaluru','Delhi','2025-10-26 14:00','2025-10-26 16:45',5000,'2h45m',200,200);
  console.log('Seeded flights');
}

// Seed sample user if empty (demo only)
const urow = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
if (urow.cnt === 0) {
  const insertUser = db.prepare(`INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)`);
  insertUser.run('u1', 'Demo User', 'demo@example.com', 'password123');
  console.log('Seeded user: demo@example.com / password123');
}

module.exports = db;
