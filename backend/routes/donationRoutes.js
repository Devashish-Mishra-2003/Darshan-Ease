const express = require('express');
const { getDbConnection } = require('../db');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// Make a donation
router.post('/', authenticate, async (req, res) => {
  const { temple_id, amount } = req.body;
  
  if (!temple_id || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid temple_id and amount are required' });
  }

  try {
    const db = await getDbConnection();
    const result = await db.run(
      'INSERT INTO donations (user_id, temple_id, amount) VALUES (?, ?, ?)',
      [req.user.id, temple_id, amount]
    );
    res.status(201).json({ message: 'Donation successful', id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
