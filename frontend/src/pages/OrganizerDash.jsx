import React, { useState, useEffect } from 'react';
import api from '../services/api';

const OrganizerDash = () => {
  const [temples, setTemples] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [newSlot, setNewSlot] = useState({ 
    temple_id: '', date: '', start_time: '', end_time: '', total_capacity: '' 
  });
  const [slotLoading, setSlotLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [templeRes, bookingRes] = await Promise.all([
        api.get('/organizer/temples'),
        api.get('/organizer/bookings')
      ]);
      setTemples(templeRes.data);
      if (templeRes.data.length > 0) {
        setNewSlot(prev => ({ ...prev, temple_id: templeRes.data[0].id }));
      }
      setBookings(bookingRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setSlotLoading(true);
    try {
      await api.post('/darshan-slots', newSlot);
      alert('Slot added successfully');
      setNewSlot({ ...newSlot, date: '', start_time: '', end_time: '', total_capacity: '' });
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add slot');
    } finally {
      setSlotLoading(false);
    }
  };

  if (loading) return <div className="text-center mt-4">Loading Organizer Dashboard...</div>;

  return (
    <div>
      <h2 className="mb-4">Organizer Dashboard</h2>
      
      <div className="grid grid-cols-2">
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 className="mb-3">My Temples</h3>
          {temples.length === 0 ? <p>No temples registered.</p> : (
            <ul>
              {temples.map(t => (
                <li key={t.id} className="mb-2" style={{ listStyle: 'none', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px' }}>
                  <strong>{t.name}</strong> - {t.location}
                </li>
              ))}
            </ul>
          )}

          <hr style={{ margin: '2rem 0', border: 'none', borderTop: '1px solid #ddd' }} />
          
          <h3 className="mb-3">Add Darshan Slot</h3>
          <form onSubmit={handleAddSlot}>
            <div className="form-group">
              <label>Select Temple</label>
              <select 
                className="form-control" 
                value={newSlot.temple_id} 
                onChange={e => setNewSlot({...newSlot, temple_id: e.target.value})} 
                required
              >
                {temples.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            
            <div className="grid grid-cols-2 mb-2" style={{ gap: '1rem' }}>
              <div className="form-group mb-0">
                <label>Date</label>
                <input type="date" className="form-control" value={newSlot.date} onChange={e => setNewSlot({...newSlot, date: e.target.value})} required />
              </div>
              <div className="form-group mb-0">
                <label>Capacity</label>
                <input type="number" className="form-control" value={newSlot.total_capacity} onChange={e => setNewSlot({...newSlot, total_capacity: e.target.value})} required />
              </div>
            </div>
            
            <div className="grid grid-cols-2 mb-3" style={{ gap: '1rem' }}>
              <div className="form-group mb-0">
                <label>Start Time</label>
                <input type="time" className="form-control" value={newSlot.start_time} onChange={e => setNewSlot({...newSlot, start_time: e.target.value})} required />
              </div>
              <div className="form-group mb-0">
                <label>End Time</label>
                <input type="time" className="form-control" value={newSlot.end_time} onChange={e => setNewSlot({...newSlot, end_time: e.target.value})} required />
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary" disabled={slotLoading || temples.length===0}>
              {slotLoading ? 'Adding...' : 'Add Slot'}
            </button>
          </form>
        </div>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 className="mb-3">Recent Bookings</h3>
          {bookings.length === 0 ? <p>No bookings yet.</p> : (
            <div style={{ overflowY: 'auto', maxHeight: '500px' }}>
              {bookings.map(b => (
                <div key={b.id} style={{ padding: '1rem', border: '1px solid #eee', borderRadius: '8px', marginBottom: '1rem', background: '#fff' }}>
                  <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <strong style={{ color: 'var(--primary-color)' }}>{b.devotee_name}</strong>
                    <span>{b.number_of_devotees} Devotees</span>
                  </p>
                  <p style={{ fontSize: '0.9rem', color: '#555' }}>Temple: {b.temple_name}</p>
                  <p style={{ fontSize: '0.9rem', color: '#555' }}>Slot: {b.date} | {b.start_time} - {b.end_time}</p>
                  <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.5rem' }}>Email: {b.devotee_email}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizerDash;
