const express = require('express');
const { getDbConnection } = require('../db');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// Get ticket details
router.get('/:bookingId', authenticate, async (req, res) => {
  try {
    const db = await getDbConnection();
    const query = `
      SELECT t.*, b.number_of_devotees, s.date, s.start_time, temp.name as temple_name, temp.location
      FROM tickets t
      JOIN bookings b ON t.booking_id = b.id
      JOIN darshan_slots s ON b.darshan_slot_id = s.id
      JOIN temples temp ON s.temple_id = temp.id
      WHERE t.booking_id = ?
    `;
    const ticket = await db.get(query, [req.params.bookingId]);
    
    // Check if user owns booking or is admin/organizer (for simplicity, only user ownership checked)
    const booking = await db.get('SELECT user_id FROM bookings WHERE id = ?', [req.params.bookingId]);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.user_id !== req.user.id && req.user.role === 'devotee') {
       return res.status(403).json({ error: 'Not authorized to view this ticket' });
    }

    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
