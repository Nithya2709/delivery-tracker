import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const NewShipmentPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    item_name: '',
    from_address: '',
    from_city: '',
    to_address: '',
    to_city: '',
    weight: '',
    quantity: '1',
    order_cost: '',
    estimated_delivery: '',
  });

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.item_name || !form.from_city || !form.to_city) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post('/shipments', form);
      toast.success(`Shipment created! ID: ${data.booking_id}`);
      navigate('/shipments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create shipment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page fade-in">
      <div className="page-header">
        <button className="icon-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>New Delivery</h1>
        <div style={{ width: 40 }} />
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{
          background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
          padding: 20, border: '1px solid var(--border)', marginBottom: 16
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 14, color: 'var(--text-secondary)' }}>
            Package Details
          </div>
          <div className="form-group">
            <label className="form-label">Item Name *</label>
            <input className="form-input" name="item_name" placeholder="e.g. Mac Mini M4 Pro" value={form.item_name} onChange={handleChange} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Weight (kg)</label>
              <input className="form-input" name="weight" type="number" step="0.1" placeholder="0.0" value={form.weight} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input className="form-input" name="quantity" type="number" min="1" placeholder="1" value={form.quantity} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Order Cost ($)</label>
            <input className="form-input" name="order_cost" type="number" step="0.01" placeholder="0.00" value={form.order_cost} onChange={handleChange} />
          </div>
        </div>

        <div style={{
          background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
          padding: 20, border: '1px solid var(--border)', marginBottom: 16
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 14, color: 'var(--text-secondary)' }}>
            Pickup Location
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" name="from_address" placeholder="Street address" value={form.from_address} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">City *</label>
            <input className="form-input" name="from_city" placeholder="e.g. Diriyah, Riyadh" value={form.from_city} onChange={handleChange} />
          </div>
        </div>

        <div style={{
          background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
          padding: 20, border: '1px solid var(--border)', marginBottom: 16
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 14, color: 'var(--text-secondary)' }}>
            Delivery Location
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" name="to_address" placeholder="Street address" value={form.to_address} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">City *</label>
            <input className="form-input" name="to_city" placeholder="e.g. Jawhra, Jeddah" value={form.to_city} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Estimated Delivery Date</label>
            <input className="form-input" name="estimated_delivery" type="date" value={form.estimated_delivery} onChange={handleChange} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
          {loading ? 'Creating...' : 'Create Shipment'}
        </button>
      </form>
    </div>
  );
};

export default NewShipmentPage;
