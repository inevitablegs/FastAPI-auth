import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profileData = await authAPI.getProfile();
        setProfile(profileData);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to fetch profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    logout();
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>Dashboard</h1>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </header>
        
        <div className="dashboard-content">
          <div className="welcome-section">
            <h2>Welcome!</h2>
            {error && <div className="error-message">{error}</div>}
            {profile && (
              <div className="profile-info">
                <p><strong>Message:</strong> {profile.message}</p>
                <p><strong>User:</strong> {user?.email}</p>
              </div>
            )}
          </div>
          
          <div className="features-section">
            <h3>Available Features</h3>
            <div className="feature-grid">
              <div className="feature-card">
                <h4>Profile Management</h4>
                <p>View and edit your profile information</p>
              </div>
              <div className="feature-card">
                <h4>Security Settings</h4>
                <p>Manage your account security preferences</p>
              </div>
              <div className="feature-card">
                <h4>API Access</h4>
                <p>Access protected API endpoints</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
