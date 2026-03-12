const express = require('express');
const { getDbConnection } = require('../db');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all users
router.get('/users', authenticate, authorize('admin'), async (req, res) => {
  try {
    const db = await getDbConnection();
    const users = await db.all('SELECT id, name, email, role, created_at FROM users');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get system stats
router.get('/stats', authenticate, authorize('admin'), async (req, res) => {
  try {
    const db = await getDbConnection();
    const usersCount = await db.get('SELECT COUNT(*) as count FROM users');
    const templesCount = await db.get('SELECT COUNT(*) as count FROM temples');
    const bookingsCount = await db.get('SELECT COUNT(*) as count FROM bookings');
    const donationsTotal = await db.get('SELECT SUM(amount) as total FROM donations');

    res.json({
      totalUsers: usersCount.count,
      totalTemples: templesCount.count,
      totalBookings: bookingsCount.count,
      totalDonations: donationsTotal.total || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
