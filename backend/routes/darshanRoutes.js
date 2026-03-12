const express = require('express');
const { getDbConnection } = require('../db');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get slots for a specific temple
router.get('/temple/:templeId', async (req, res) => {
  try {
    const db = await getDbConnection();
    const slots = await db.all('SELECT * FROM darshan_slots WHERE temple_id = ? ORDER BY date ASC, start_time ASC', [req.params.templeId]);
    res.json(slots);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Organizer/Admin: Add a slot
router.post('/', authenticate, authorize(['organizer', 'admin']), async (req, res) => {
  const { temple_id, date, start_time, end_time, total_capacity } = req.body;
  
  if (!temple_id || !date || !start_time || !end_time || !total_capacity) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const db = await getDbConnection();
    const result = await db.run(
      'INSERT INTO darshan_slots (temple_id, date, start_time, end_time, total_capacity, available_capacity) VALUES (?, ?, ?, ?, ?, ?)',
      [temple_id, date, start_time, end_time, total_capacity, total_capacity]
    );
    res.status(201).json({ message: 'Slot created successfully', id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
