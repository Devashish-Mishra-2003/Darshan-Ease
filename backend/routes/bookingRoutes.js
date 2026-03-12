const express = require('express');
const { getDbConnection } = require('../db');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// Create a booking
router.post('/', authenticate, async (req, res) => {
  const { darshan_slot_id, number_of_devotees, total_amount } = req.body;
  const user_id = req.user.id;

  if (!darshan_slot_id || !number_of_devotees) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const db = await getDbConnection();
    // Start transaction in application logic context (SQLite doesn't natively do this via simple sqlite lib, doing sequentially)
    
    // Check available capacity
    const slot = await db.get('SELECT * FROM darshan_slots WHERE id = ?', [darshan_slot_id]);
    if (!slot) return res.status(404).json({ error: 'Slot not found' });
    if (slot.available_capacity < number_of_devotees) {
      return res.status(400).json({ error: 'Not enough capacity available for this slot' });
    }

    // Insert booking
    const result = await db.run(
      'INSERT INTO bookings (user_id, darshan_slot_id, number_of_devotees, total_amount) VALUES (?, ?, ?, ?)',
      [user_id, darshan_slot_id, number_of_devotees, total_amount || 0]
    );
    const bookingId = result.lastID;

    // Update capacity
    await db.run(
      'UPDATE darshan_slots SET available_capacity = available_capacity - ? WHERE id = ?',
      [number_of_devotees, darshan_slot_id]
    );

    // Create ticket
    const ticketNumber = `TKT-${Math.floor(Math.random() * 1000000)}-${bookingId}`;
    await db.run('INSERT INTO tickets (booking_id, ticket_number) VALUES (?, ?)', [bookingId, ticketNumber]);

    res.status(201).json({ message: 'Booking successful', booking_id: bookingId, ticket: ticketNumber });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Get user's bookings
router.get('/my-bookings', authenticate, async (req, res) => {
  try {
    const db = await getDbConnection();
    const query = `
      SELECT b.*, s.date, s.start_time, s.end_time, t.name as temple_name 
      FROM bookings b 
      JOIN darshan_slots s ON b.darshan_slot_id = s.id 
      JOIN temples t ON s.temple_id = t.id 
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `;
    const bookings = await db.all(query, [req.user.id]);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
