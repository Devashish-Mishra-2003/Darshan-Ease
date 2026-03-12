import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, Landmark, Ticket, LogIn } from 'lucide-react';

const AdminDash = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/users')
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data);
      } catch (err) {
        console.error("Admin fetch error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  if (loading) return <div className="text-center mt-4">Loading Admin Dashboard...</div>;

  return (
    <div>
      <h2 className="mb-4">Admin Dashboard</h2>
      
      {stats && (
        <div className="grid grid-cols-4 mb-4">
          <div className="card text-center" style={{ background: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)' }}>
            <Users size={32} color="#fff" style={{ margin: '0 auto 0.5rem' }} />
            <h3 style={{ color: '#fff', fontSize: '2rem' }}>{stats.totalUsers}</h3>
            <p style={{ color: '#fff', fontWeight: 600 }}>Total Users</p>
          </div>
          <div className="card text-center" style={{ background: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)' }}>
            <Landmark size={32} color="#fff" style={{ margin: '0 auto 0.5rem' }} />
            <h3 style={{ color: '#fff', fontSize: '2rem' }}>{stats.totalTemples}</h3>
            <p style={{ color: '#fff', fontWeight: 600 }}>Registered Temples</p>
          </div>
          <div className="card text-center" style={{ background: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)' }}>
            <Ticket size={32} color="#fff" style={{ margin: '0 auto 0.5rem' }} />
            <h3 style={{ color: '#fff', fontSize: '2rem' }}>{stats.totalBookings}</h3>
            <p style={{ color: '#fff', fontWeight: 600 }}>Total Bookings</p>
          </div>
          <div className="card text-center" style={{ background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' }}>
            <LogIn size={32} color="#fff" style={{ margin: '0 auto 0.5rem' }} />
            <h3 style={{ color: '#fff', fontSize: '2rem' }}>₹{stats.totalDonations}</h3>
            <p style={{ color: '#fff', fontWeight: 600 }}>Total Donations</p>
          </div>
        </div>
      )}

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 className="mb-3">User Management</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '1rem 0.5rem' }}>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '1rem 0.5rem', fontWeight: 500 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '4px', 
                      fontSize: '0.85rem',
                      background: u.role === 'admin' ? '#ffebee' : u.role === 'organizer' ? '#e3f2fd' : '#e8f5e9',
                      color: u.role === 'admin' ? '#c62828' : u.role === 'organizer' ? '#1565c0' : '#2e7d32'
                    }}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDash;
