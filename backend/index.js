// backend/index.js
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Simple login (demo: plaintext password)
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ id: user.id, name: user.name, email: user.email });
});

// Get flights (optional query ?from=...&to=...)
app.get('/api/flights', (req, res) => {
  const { from, to } = req.query;
  let rows;
  if (from && to) {
    rows = db.prepare('SELECT * FROM flights WHERE lower(from_city) = lower(?) AND lower(to_city) = lower(?)').all(from, to);
  } else {
    rows = db.prepare('SELECT * FROM flights').all();
  }
  res.json(rows);
});

// Get one flight
app.get('/api/flights/:id', (req, res) => {
  const flight = db.prepare('SELECT * FROM flights WHERE id = ?').get(req.params.id);
  if (!flight) return res.status(404).json({ error: 'Flight not found' });
  res.json(flight);
});

// Create booking (decrement seats_available)
app.post('/api/bookings', (req, res) => {
  const { user_id, flight_id, passenger_name, passenger_age } = req.body;
  const flight = db.prepare('SELECT * FROM flights WHERE id = ?').get(flight_id);
  if (!flight) return res.status(400).json({ error: 'Flight not found' });
  if (flight.seats_available <= 0) return res.status(400).json({ error: 'No seats available' });

  const bookingId = uuidv4();
  const insert = db.prepare(`INSERT INTO bookings (id, user_id, flight_id, passenger_name, passenger_age, seat, amount, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

  const seatNumber = flight.seats_total - flight.seats_available + 1;
  const amount = flight.price;
  const now = new Date().toISOString();

  const tx = db.transaction(() => {
    insert.run(bookingId, user_id, flight_id, passenger_name, passenger_age, `S${seatNumber}`, amount, now);
    db.prepare('UPDATE flights SET seats_available = seats_available - 1 WHERE id = ?').run(flight_id);
  });
  tx();

  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  res.json(booking);
});

// List bookings for user (query: ?user_id=...)
app.get('/api/bookings', (req, res) => {
  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });
  const rows = db.prepare('SELECT b.*, f.airline, f.from_city, f.to_city, f.depart_time FROM bookings b JOIN flights f ON b.flight_id = f.id WHERE b.user_id = ?').all(user_id);
  res.json(rows);
});

// Ticket details
app.get('/api/bookings/:id/ticket', (req, res) => {
  const id = req.params.id;
  const booking = db.prepare('SELECT b.*, f.airline, f.from_city, f.to_city, f.depart_time, f.arrive_time FROM bookings b JOIN flights f ON b.flight_id = f.id WHERE b.id = ?').get(id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  res.json(booking);
});

// Health
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
