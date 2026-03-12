import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get('/bookings/my-bookings');
        setBookings(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  if (loading) return <div className="text-center mt-4">Loading dashboard...</div>;

  return (
    <div>
      <h2 className="mb-4">Hello, {user.name}</h2>
      
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 className="mb-3">My Darshan Bookings</h3>
        
        {bookings.length === 0 ? (
          <div className="text-center" style={{ padding: '2rem 0' }}>
            <p className="mb-3" style={{ color: '#666' }}>You don't have any bookings yet.</p>
            <Link to="/temples" className="btn btn-primary">Book Darshan Now</Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>Temple</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Devotees</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 500 }}>{booking.temple_name}</td>
                    <td>{booking.date}</td>
                    <td>{booking.start_time} - {booking.end_time}</td>
                    <td>{booking.number_of_devotees}</td>
                    <td>
                      <span style={{ 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '4px', 
                        fontSize: '0.85rem',
                        background: booking.status === 'confirmed' ? '#e8f5e9' : '#fde0e0',
                        color: booking.status === 'confirmed' ? '#2e7d32' : '#d32f2f'
                      }}>
                        {booking.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <Link to={`/booking/${booking.id}/confirm`} style={{ color: 'var(--primary-color)', fontWeight: 600, fontSize: '0.9rem' }}>
                        View Ticket
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
