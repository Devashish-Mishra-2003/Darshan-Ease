import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TempleSelect from './pages/TempleSelect';
import SlotSelect from './pages/SlotSelect';
import BookingConfirm from './pages/BookingConfirm';
import AdminDash from './pages/AdminDash';
import OrganizerDash from './pages/OrganizerDash';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;

  return children;
};

function App() {
  const { loading } = useContext(AuthContext);

  if (loading) return <div className="app-container"><div className="main-content">Loading Darshan Ease...</div></div>;

  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Devotee Routes (also accessible by others for testing) */}
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/temples" element={<PrivateRoute><TempleSelect /></PrivateRoute>} />
            <Route path="/temples/:id/slots" element={<PrivateRoute><SlotSelect /></PrivateRoute>} />
            <Route path="/booking/:id/confirm" element={<PrivateRoute><BookingConfirm /></PrivateRoute>} />

            {/* Organizer Routes */}
            <Route path="/organizer" element={<PrivateRoute allowedRoles={['organizer', 'admin']}><OrganizerDash /></PrivateRoute>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<PrivateRoute allowedRoles={['admin']}><AdminDash /></PrivateRoute>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
