import React from 'react';
import { Link } from 'react-router-dom';

const statusSteps = ['pending', 'on_process', 'transit', 'delivered'];
const itemEmojis = {
  'mac mini': '🖥️', 'macbook': '💻', 'iphone': '📱', 'drone': '🚁',
  'speaker': '🔊', 'headphone': '🎧', 'watch': '⌚', 'camera': '📷',
  'default': '📦'
};

const getItemEmoji = (name) => {
  if (!name) return itemEmojis.default;
  const lower = name.toLowerCase();
  for (const [key, emoji] of Object.entries(itemEmojis)) {
    if (lower.includes(key)) return emoji;
  }
  return itemEmojis.default;
};

const getStatusIndex = (status) => statusSteps.indexOf(status);

const ShipmentCard = ({ shipment }) => {
  const statusIdx = getStatusIndex(shipment.status);

  return (
    <Link to={`/tracking/${shipment.booking_id}`} className="shipment-card fade-in">
      <div className="shipment-card-top">
        <div className="shipment-card-info">
          <div className="item-avatar">{getItemEmoji(shipment.item_name)}</div>
          <div>
            <div className="shipment-id">ID: {shipment.booking_id}</div>
            <div className="shipment-item-name">{shipment.item_name}</div>
          </div>
        </div>
        <span className={`status-badge status-${shipment.status}`}>
          {shipment.status === 'on_process' ? 'On Process' : shipment.status.charAt(0).toUpperCase() + shipment.status.slice(1)}
        </span>
      </div>

      {shipment.status !== 'delivered' && shipment.status !== 'cancelled' && (
        <div className="progress-track">
          {statusSteps.map((step, i) => (
            <React.Fragment key={step}>
              <div className={`progress-dot ${i < statusIdx ? 'done' : i === statusIdx ? 'active' : ''}`} />
              {i < statusSteps.length - 1 && (
                <div className={`progress-line ${i < statusIdx ? 'done' : i === statusIdx ? 'active' : ''}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      <div className="shipment-route">
        <div className="route-from">
          <div className="route-label">{shipment.from_city}</div>
          <div>{shipment.created_at ? new Date(shipment.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}</div>
        </div>
        <div className="route-to">
          <div className="route-label">{shipment.to_city}</div>
          <div>{shipment.estimated_delivery ? new Date(shipment.estimated_delivery).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'TBD'}</div>
        </div>
      </div>
    </Link>
  );
};

export default ShipmentCard;
