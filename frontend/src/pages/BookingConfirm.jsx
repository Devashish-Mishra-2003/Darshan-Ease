import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { CheckCircle } from 'lucide-react';

const BookingConfirm = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const res = await api.get(`/tickets/${id}`);
        setTicket(res.data);
      } catch (err) {
        setError('Failed to load booking details.');
      } finally {
        setLoading(false);
      }
    };
    fetchTicket();
  }, [id]);

  if (loading) return <div className="text-center mt-4">Loading booking confirmation...</div>;
  if (error) return <div className="error-msg">{error}</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <div className="glass-panel card text-center">
        <CheckCircle size={64} color="green" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ color: 'green' }}>Booking Confirmed!</h2>
        <p className="mb-4">Your darshan slot has been successfully booked.</p>

        <div style={{ background: '#f9f9f9', padding: '1.5rem', borderRadius: '8px', textAlign: 'left', border: '1px dashed #ccc' }}>
          <h3 className="mb-3 text-center" style={{ borderBottom: '1px solid #ddd', paddingBottom: '0.5rem' }}>E-Ticket</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <p style={{ fontSize: '0.9rem', color: '#666' }}>Ticket Number</p>
              <p style={{ fontWeight: 700 }}>{ticket.ticket_number}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.9rem', color: '#666' }}>Temple</p>
              <p style={{ fontWeight: 600 }}>{ticket.temple_name}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.9rem', color: '#666' }}>Date</p>
              <p style={{ fontWeight: 600 }}>{ticket.date}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.9rem', color: '#666' }}>Time</p>
              <p style={{ fontWeight: 600 }}>{ticket.start_time}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.9rem', color: '#666' }}>Devotees</p>
              <p style={{ fontWeight: 600 }}>{ticket.number_of_devotees}</p>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
               <p style={{ fontSize: '0.9rem', color: '#666' }}>Location</p>
               <p style={{ fontWeight: 600 }}>{ticket.location}</p>
            </div>
          </div>
        </div>

        <div className="mt-4" style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <Link to="/dashboard" className="btn btn-outline">Go to Dashboard</Link>
          <button className="btn btn-primary" onClick={() => window.print()}>Print Ticket</button>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirm;
