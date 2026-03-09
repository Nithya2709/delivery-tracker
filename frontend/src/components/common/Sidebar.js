import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Package, MapPin, User, Plus, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/',            label: 'Home',      Icon: Home    },
  { path: '/shipments',   label: 'Shipments', Icon: Package },
  { path: '/tracking',    label: 'Tracking',  Icon: MapPin  },
  { path: '/profile',     label: 'Profile',   Icon: User    },
];

const Sidebar = () => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const handleLogout = () => {
    logout();
    toast.success('Logged out.');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">Swift<span>Track</span></div>

      <nav className="sidebar-nav">
        {navItems.map(({ path, label, Icon }) => (
          <Link
            key={path}
            to={path}
            className={`sidebar-item ${pathname === path || (path !== '/' && pathname.startsWith(path)) ? 'active' : ''}`}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}

        <Link to="/new-shipment" className="sidebar-item" style={{ marginTop: 8 }}>
          <Plus size={18} />
          New Delivery
        </Link>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div>
            <div className="sidebar-user-name">{user?.name}</div>
            <div className="sidebar-user-role">{user?.role}</div>
          </div>
        </div>
        <button className="sidebar-item" style={{ color: '#ef4444', marginTop: 4 }} onClick={handleLogout}>
          <LogOut size={18} style={{ color: '#ef4444' }} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;