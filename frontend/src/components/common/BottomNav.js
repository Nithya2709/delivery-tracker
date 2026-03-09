import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Package, MapPin, User, Plus } from 'lucide-react';

const BottomNav = () => {
  const { pathname } = useLocation();

  return (
    <nav className="bottom-nav">
      <Link to="/" className={`nav-item ${pathname === '/' ? 'active' : ''}`}>
        <Home size={20} />
        Home
      </Link>
      <Link to="/shipments" className={`nav-item ${pathname === '/shipments' ? 'active' : ''}`}>
        <Package size={20} />
        Shipment
      </Link>
      <button className="nav-center-btn" onClick={() => window.location.href = '/new-shipment'}>
        <Plus size={22} />
      </button>
      <Link to="/tracking" className={`nav-item ${pathname.startsWith('/tracking') ? 'active' : ''}`}>
        <MapPin size={20} />
        Tracking
      </Link>
      <Link to="/profile" className={`nav-item ${pathname === '/profile' ? 'active' : ''}`}>
        <User size={20} />
        Profile
      </Link>
    </nav>
  );
};

export default BottomNav;