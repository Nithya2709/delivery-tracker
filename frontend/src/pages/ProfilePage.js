import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Bell, HelpCircle, LogOut, ChevronRight, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); toast.success('Logged out.'); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>Profile</h1>
      </div>

      <div className="profile-desktop">
        <div>
          <div className="profile-header">
            <div className="profile-avatar">{initials}</div>
            <div className="profile-name">{user?.name}</div>
            <div className="profile-email">{user?.email}</div>
            <span className="profile-role">{user?.role}</span>
          </div>
        </div>

        <div>
          <div className="menu-list">
            <div className="menu-item" onClick={() => navigate('/shipments')}>
              <Package size={18} />
              <span className="menu-item-text">My Shipments</span>
              <ChevronRight size={15} color="var(--text-light)" />
            </div>
            <div className="menu-item" onClick={() => navigate('/new-shipment')}>
              <Package size={18} />
              <span className="menu-item-text">New Delivery</span>
              <ChevronRight size={15} color="var(--text-light)" />
            </div>
            <div className="menu-item">
              <Bell size={18} />
              <span className="menu-item-text">Notifications</span>
              <ChevronRight size={15} color="var(--text-light)" />
            </div>
            <div className="menu-item">
              <Shield size={18} />
              <span className="menu-item-text">Privacy Policy</span>
              <ChevronRight size={15} color="var(--text-light)" />
            </div>
            <div className="menu-item">
              <HelpCircle size={18} />
              <span className="menu-item-text">Help and Support</span>
              <ChevronRight size={15} color="var(--text-light)" />
            </div>
            <div className="menu-item danger" onClick={handleLogout}>
              <LogOut size={18} />
              <span className="menu-item-text">Logout</span>
            </div>
          </div>

          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 12, color: 'var(--text-light)' }}>
            SwiftTrack v1.0.0
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;