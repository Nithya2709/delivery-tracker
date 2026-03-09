import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Settings, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import ShipmentCard from '../components/common/ShipmentCard';

const HomePage = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [shipRes, notifRes] = await Promise.all([
          API.get('/shipments'),
          API.get('/shipments/notifications')
        ]);
        setShipments(shipRes.data);
        setUnreadCount(notifRes.data.filter(n => !n.is_read).length);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = shipments.filter(s =>
    searchQuery === '' ||
    s.booking_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.item_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const current = filtered.filter(s => !['delivered', 'cancelled'].includes(s.status));
  const recent = filtered.filter(s => ['delivered', 'cancelled'].includes(s.status));

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div className="header-location">
          <div>
            <div className="label">Delivery to</div>
            <div className="address">11/2 Diriyah, Riyadh</div>
          </div>
        </div>
        <div className="header-actions">
          <Link to="/profile" className="icon-btn" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Bell size={18} />
            {unreadCount > 0 && <span className="badge" />}
          </Link>
        </div>
      </div>

      <div className="search-bar">
        <Search size={16} color="var(--text-light)" />
        <input
          placeholder="Search shipments..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="quick-actions">
        <Link to="/new-shipment" className="action-card primary">
          <div className="action-label">New<br />Delivery</div>
          <div className="action-icon">🚛</div>
        </Link>
        <Link to="/tracking" className="action-card">
          <div className="action-label">Track<br />Package</div>
          <div className="action-icon">📦</div>
        </Link>
      </div>

      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : (
        <>
          {current.length > 0 && (
            <div>
              <div className="section-header">
                <div className="section-title">Current Shipment</div>
                <Link to="/shipments" className="see-all">See All</Link>
              </div>
              {current.slice(0, 2).map(s => (
                <ShipmentCard key={s.id} shipment={s} />
              ))}
            </div>
          )}

          {recent.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div className="section-header">
                <div className="section-title">Recent Shipment</div>
                <Link to="/shipments" className="see-all">See All</Link>
              </div>
              {recent.slice(0, 3).map(s => (
                <ShipmentCard key={s.id} shipment={s} />
              ))}
            </div>
          )}

          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <div className="empty-state-title">No shipments found</div>
              <div className="empty-state-text">
                {searchQuery ? 'Try a different search.' : 'Create your first delivery to get started.'}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HomePage;
