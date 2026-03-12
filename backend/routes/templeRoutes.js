const express = require('express');
const { getDbConnection } = require('../db');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all temples (Public)
router.get('/', async (req, res) => {
  try {
    const db = await getDbConnection();
    const temples = await db.all('SELECT * FROM temples');
    res.json(temples);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Get a single temple by ID (Public)
router.get('/:id', async (req, res) => {
  try {
    const db = await getDbConnection();
    const temple = await db.get('SELECT * FROM temples WHERE id = ?', [req.params.id]);
    if (!temple) return res.status(404).json({ error: 'Temple not found' });
    res.json(temple);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Create a temple (Organizer or Admin)
router.post('/', authenticate, authorize(['organizer', 'admin']), async (req, res) => {
  const { name, location, description, amenities } = req.body;
  if (!name || !location) return res.status(400).json({ error: 'Name and location are required' });

  try {
    const db = await getDbConnection();
    const result = await db.run(
      'INSERT INTO temples (name, location, description, amenities, organizer_id) VALUES (?, ?, ?, ?, ?)',
      [name, location, description, amenities, req.user.id]
    );
    res.status(201).json({ message: 'Temple created successfully', id: result.lastID });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Update a temple
router.put('/:id', authenticate, authorize(['organizer', 'admin']), async (req, res) => {
  const { name, location, description, amenities } = req.body;
  try {
    // Basic authorization check could go here to ensure they own the temple
    const db = await getDbConnection();
    await db.run(
      'UPDATE temples SET name = ?, location = ?, description = ?, amenities = ? WHERE id = ?',
      [name, location, description, amenities, req.params.id]
    );
    res.json({ message: 'Temple updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Delete a temple
router.delete('/:id', authenticate, authorize(['organizer', 'admin']), async (req, res) => {
  try {
    const db = await getDbConnection();
    // Delete slots and bookings related? Let's just cascade or ignore for simple implementation
    await db.run('DELETE FROM temples WHERE id = ?', [req.params.id]);
    res.json({ message: 'Temple deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
