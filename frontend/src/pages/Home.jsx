import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto', padding: '4rem 2rem' }}>
        <h1 style={{ fontSize: '3rem', color: 'var(--primary-color)', marginBottom: '1rem' }}>Welcome to Darshan Ease</h1>
        <p style={{ fontSize: '1.2rem', color: '#555', marginBottom: '2rem' }}>
          Experience smooth, hassle-free temple darshan bookings. Connect with the divine without the wait.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/temples" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
            Book Darshan
          </Link>
          <Link to="/register" className="btn btn-outline" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
            Register as Devotee
          </Link>
        </div>
      </div>
      
      <div className="grid grid-cols-3 mt-4" style={{ marginTop: '4rem' }}>
        <div className="card text-center">
          <h3 className="card-title">Easy Booking</h3>
          <p>Book your preferred darshan slots with just a few clicks.</p>
        </div>
        <div className="card text-center">
          <h3 className="card-title">Real-time Availability</h3>
          <p>Check slot statuses instantly and avoid long queues.</p>
        </div>
        <div className="card text-center">
          <h3 className="card-title">Secure Donations</h3>
          <p>Contribute to your favorite temples securely online.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
