import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import ShipmentCard from '../components/common/ShipmentCard';
import { Link } from 'react-router-dom';

const FILTERS = ['all', 'pending', 'on_process', 'transit', 'delivered', 'cancelled'];

const ShipmentsPage = () => {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    API.get('/shipments')
      .then(res => setShipments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = activeFilter === 'all'
    ? shipments
    : shipments.filter(s => s.status === activeFilter);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>My Shipments</h1>
        <Link to="/new-shipment" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: 13 }}>
          + New
        </Link>
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 20, paddingBottom: 4 }}>
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            style={{
              padding: '7px 14px',
              borderRadius: 50,
              border: '1px solid',
              borderColor: activeFilter === f ? 'var(--text-primary)' : 'var(--border)',
              background: activeFilter === f ? 'var(--text-primary)' : 'var(--bg-card)',
              color: activeFilter === f ? 'white' : 'var(--text-secondary)',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-body)',
              transition: 'all 0.2s ease',
            }}
          >
            {f === 'on_process' ? 'In Process' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : filtered.length > 0 ? (
        filtered.map(s => <ShipmentCard key={s.id} shipment={s} />)
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <div className="empty-state-title">No shipments here</div>
          <div className="empty-state-text">
            {activeFilter === 'all' ? 'Create your first shipment.' : `No ${activeFilter} shipments found.`}
          </div>
        </div>
      )}
    </div>
  );
};

export default ShipmentsPage;
