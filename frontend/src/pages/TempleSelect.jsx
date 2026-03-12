import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { MapPin } from 'lucide-react';

const TempleSelect = () => {
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTemples = async () => {
      try {
        const res = await api.get('/temples');
        setTemples(res.data);
      } catch (err) {
        setError('Failed to load temples.');
      } finally {
        setLoading(false);
      }
    };
    fetchTemples();
  }, []);

  if (loading) return <div className="text-center mt-4">Loading temples...</div>;
  if (error) return <div className="error-msg">{error}</div>;

  return (
    <div>
      <h2 className="mb-4 text-center">Select a Temple</h2>
      {temples.length === 0 ? (
        <p className="text-center">No temples available at the moment.</p>
      ) : (
        <div className="grid grid-cols-3">
          {temples.map(temple => (
            <div key={temple.id} className="card glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <h3 className="card-title">{temple.name}</h3>
              <p style={{ color: '#666', marginBottom: '1rem', flex: 1 }}>{temple.description || 'A serene place for worship and peace.'}</p>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.9rem', color: '#555' }}>
                <MapPin size={16} /> {temple.location}
              </div>
              
              <Link to={`/temples/${temple.id}/slots`} className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
                View Darshan Slots
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TempleSelect;
