import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { ArrowLeft, Phone, MessageCircle, MoreVertical } from 'lucide-react';
import API from '../utils/api';
import socket from '../utils/socket';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl:       require('leaflet/dist/images/marker-icon.png'),
  shadowUrl:     require('leaflet/dist/images/marker-shadow.png'),
});

const courierIcon = new L.DivIcon({
  html: `<div style="background:#1a1a1a;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)">🚚</div>`,
  className: '', iconSize: [36, 36], iconAnchor: [18, 18],
});

const destIcon = new L.DivIcon({
  html: `<div style="background:#ff5733;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(255,87,51,0.5)"></div>`,
  className: '', iconSize: [16, 16], iconAnchor: [8, 8],
});

const STEPS = ['pending', 'on_process', 'transit', 'delivered'];

const TrackingPage = () => {
  const { bookingId: paramId } = useParams();
  const navigate = useNavigate();
  const [bookingId, setBookingId] = useState(paramId || '');
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(!!paramId);
  const [courierPos, setCourierPos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { if (paramId) fetchShipment(paramId); }, [paramId]);

  useEffect(() => {
    if (!shipment) return;
    socket.connect();
    socket.emit('track_shipment', shipment.booking_id);
    socket.on('courier_location', data => {
      if (data.bookingId === shipment.booking_id) setCourierPos([data.latitude, data.longitude]);
    });
    return () => { socket.off('courier_location'); };
  }, [shipment]);

  const fetchShipment = async id => {
    setLoading(true); setError('');
    try { const { data } = await API.get(`/shipments/${id}`); setShipment(data); }
    catch { setError('Shipment not found. Check the booking ID.'); }
    finally { setLoading(false); }
  };

  const mapCenter = () => {
    if (courierPos) return courierPos;
    const pts = routePoints();
    if (pts.length) return pts[pts.length - 1];
    return [24.6877, 46.5665];
  };

  const routePoints = () => {
    if (!shipment?.tracking_events) return [];
    return shipment.tracking_events.filter(e => e.latitude && e.longitude)
      .map(e => [parseFloat(e.latitude), parseFloat(e.longitude)]);
  };

  const statusIdx = shipment ? STEPS.indexOf(shipment.status) : -1;

  if (!paramId) return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>Track Package</h1>
      </div>
      <div style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>Enter your booking ID to track your delivery.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <input className="form-input" placeholder="e.g. H314315796" value={bookingId}
            onChange={e => setBookingId(e.target.value.toUpperCase())} style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={() => navigate(`/tracking/${bookingId}`)} disabled={!bookingId.trim()}>
            Track
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) return <div className="page"><div className="loader"><div className="spinner" /></div></div>;

  if (error) return (
    <div className="page fade-in">
      <button onClick={() => navigate('/tracking')} className="icon-btn" style={{ marginBottom: 20 }}><ArrowLeft size={18} /></button>
      <div className="empty-state">
        <div className="empty-state-icon">🔍</div>
        <div className="empty-state-title">Not Found</div>
        <div className="empty-state-text">{error}</div>
      </div>
    </div>
  );

  const pts = routePoints();

  return (
    <div className="tracking-fullscreen">
      {/* Map side */}
      <div className="tracking-map-side" style={{ flex: 1, position: 'relative' }}>
        {/* Map header overlay */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 500,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '48px 16px 16px',
          background: 'linear-gradient(to bottom, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0) 100%)',
        }}>
          <button className="icon-btn" onClick={() => navigate(-1)} style={{ background: 'white', border: '1px solid var(--border)' }}>
            <ArrowLeft size={18} />
          </button>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>Location Tracking</span>
          <button className="icon-btn" style={{ background: 'white', border: '1px solid var(--border)' }}>
            <MoreVertical size={18} />
          </button>
        </div>

        <MapContainer center={mapCenter()} zoom={12}
          style={{ height: '100%', width: '100%', minHeight: 280 }} zoomControl={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
          {pts.length > 1 && <Polyline positions={pts} color="#1a1a1a" weight={3} dashArray="8,6" opacity={0.6} />}
          {courierPos && <Marker position={courierPos} icon={courierIcon}><Popup>Courier is here</Popup></Marker>}
          {pts.length > 0 && <Marker position={pts[pts.length - 1]} icon={destIcon}><Popup>Destination</Popup></Marker>}
        </MapContainer>
      </div>

      {/* Detail panel side */}
      <div className="tracking-panel-side">
        <div className="detail-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>
                Booking Id:
              </div>
              <div className="booking-id">{shipment.booking_id}</div>
            </div>
            <span className={`status-badge status-${shipment.status}`} style={{ marginTop: 8 }}>
              {shipment.status === 'on_process' ? 'On Process' : shipment.status.charAt(0).toUpperCase() + shipment.status.slice(1)}
            </span>
          </div>

          {/* Progress steps */}
          <div style={{ display: 'flex', gap: 6, margin: '14px 0' }}>
            {STEPS.map((step, i) => (
              <React.Fragment key={step}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                  background: statusIdx >= i ? '#22c55e' : 'rgba(255,255,255,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {statusIdx >= i && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{
                    flex: 1, height: 2, marginTop: 9, borderRadius: 1,
                    background: statusIdx > i ? '#22c55e' : 'rgba(255,255,255,0.15)',
                  }} />
                )}
              </React.Fragment>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Created</div>
              <div style={{ fontSize: 12, color: 'white', fontWeight: 600 }}>
                {new Date(shipment.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Estimated</div>
              <div style={{ fontSize: 12, color: 'white', fontWeight: 600 }}>
                {shipment.estimated_delivery
                  ? new Date(shipment.estimated_delivery).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                  : 'TBD'}
              </div>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-item"><div className="detail-label">From</div><div className="detail-value">{shipment.from_city}</div></div>
            <div className="detail-item"><div className="detail-label">To</div><div className="detail-value">{shipment.to_city}</div></div>
            <div className="detail-item"><div className="detail-label">Customer</div><div className="detail-value">{shipment.customer_name}</div></div>
            <div className="detail-item"><div className="detail-label">Order Cost</div><div className="detail-value">${shipment.order_cost || '---'}</div></div>
            <div className="detail-item"><div className="detail-label">Quantity</div><div className="detail-value">{shipment.quantity} Box</div></div>
            <div className="detail-item"><div className="detail-label">Weight</div><div className="detail-value">{shipment.weight ? `${shipment.weight} Kg` : '---'}</div></div>
          </div>

          {shipment.courier_name && (
            <div className="courier-row">
              <div className="courier-info">
                <div className="courier-avatar">{shipment.courier_name[0]}</div>
                <div>
                  <div className="courier-name">{shipment.courier_name}</div>
                  <div className="courier-role">Courier</div>
                </div>
              </div>
              <div className="courier-actions">
                <button className="action-circle call"><Phone size={16} /></button>
                <button className="action-circle chat"><MessageCircle size={16} /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackingPage;