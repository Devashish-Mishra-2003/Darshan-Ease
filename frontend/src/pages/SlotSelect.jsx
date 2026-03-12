import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const SlotSelect = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [temple, setTemple] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [devoteesCount, setDevoteesCount] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [templeRes, slotsRes] = await Promise.all([
          api.get(`/temples/${id}`),
          api.get(`/darshan-slots/temple/${id}`)
        ]);
        setTemple(templeRes.data);
        setSlots(slotsRes.data);
      } catch (err) {
        setError('Failed to load data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleBooking = async () => {
    if (!selectedSlot) return alert('Please select a slot');
    setBookingLoading(true);
    
    try {
      const res = await api.post('/bookings', {
        darshan_slot_id: selectedSlot.id,
        number_of_devotees: devoteesCount,
        total_amount: 0 // Free booking for basic MVP without full donation integration
      });
      navigate(`/booking/${res.data.booking_id}/confirm`);
    } catch (err) {
      alert(err.response?.data?.error || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="text-center mt-4">Loading slots...</div>;
  if (error) return <div className="error-msg">{error}</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 className="mb-2">{temple?.name} - Darshan Slots</h2>
      <p className="mb-4" style={{ color: '#555' }}>
        Select your preferred date and time for darshan. Please arrive 15 minutes before your scheduled slot.
      </p>

      <div className="grid grid-cols-2 mb-4">
        {slots.length === 0 ? (
          <p>No slots available currently.</p>
        ) : (
          slots.map(slot => (
            <div 
              key={slot.id} 
              className={`card ${selectedSlot?.id === slot.id ? 'active' : ''}`}
              style={{ 
                cursor: 'pointer', 
                border: selectedSlot?.id === slot.id ? '2px solid var(--primary-color)' : '1px solid #ddd',
                opacity: slot.available_capacity < devoteesCount ? 0.5 : 1
              }}
              onClick={() => slot.available_capacity >= devoteesCount && setSelectedSlot(slot)}
            >
              <h4 style={{ color: 'var(--secondary-color)' }}>{slot.date}</h4>
              <p style={{ fontWeight: 600, fontSize: '1.1rem', margin: '0.5rem 0' }}>{slot.start_time} - {slot.end_time}</p>
              <p style={{ fontSize: '0.9rem', color: slot.available_capacity < 10 ? 'red' : 'green' }}>
                {slot.available_capacity} slots available
              </p>
            </div>
          ))
        )}
      </div>

      {selectedSlot && (
        <div className="glass-panel p-4 mt-4" style={{ padding: '2rem' }}>
          <h3>Confirm Selection</h3>
          <p className="mt-2">Date: <strong>{selectedSlot.date}</strong></p>
          <p>Time: <strong>{selectedSlot.start_time} - {selectedSlot.end_time}</strong></p>
          
          <div className="form-group mt-3" style={{ maxWidth: '200px' }}>
            <label>Number of Devotees</label>
            <input 
              type="number" 
              min="1" 
              max={selectedSlot.available_capacity > 10 ? 10 : selectedSlot.available_capacity} 
              className="form-control" 
              value={devoteesCount} 
              onChange={e => setDevoteesCount(parseInt(e.target.value) || 1)}
            />
          </div>

          <button 
            className="btn btn-primary mt-3" 
            onClick={handleBooking}
            disabled={bookingLoading}
          >
            {bookingLoading ? 'Processing...' : 'Confirm Booking'}
          </button>
        </div>
      )}
    </div>
  );
};

export default SlotSelect;
