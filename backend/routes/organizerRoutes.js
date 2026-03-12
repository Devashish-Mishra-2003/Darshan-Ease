const express = require('express');
const { getDbConnection } = require('../db');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get temples managed by this organizer
router.get('/temples', authenticate, authorize('organizer'), async (req, res) => {
  try {
    const db = await getDbConnection();
    const temples = await db.all('SELECT * FROM temples WHERE organizer_id = ?', [req.user.id]);
    res.json(temples);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Get bookings for temples managed by this organizer
router.get('/bookings', authenticate, authorize('organizer'), async (req, res) => {
  try {
    const db = await getDbConnection();
    const query = `
      SELECT b.*, u.name as devotee_name, u.email as devotee_email, s.date, s.start_time, t.name as temple_name 
      FROM bookings b
      JOIN darshan_slots s ON b.darshan_slot_id = s.id
      JOIN temples t ON s.temple_id = t.id
      JOIN users u ON b.user_id = u.id
      WHERE t.organizer_id = ?
      ORDER BY b.created_at DESC
    `;
    const bookings = await db.all(query, [req.user.id]);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
