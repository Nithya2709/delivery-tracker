import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'customer' });

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Name, email and password are required.'); return; }
    const result = await register(form);
    if (result.success) { toast.success('Account created!'); navigate('/'); }
    else toast.error(result.message);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-left">
        <div className="auth-left-title">Join Swift<span>Track</span></div>
        <p className="auth-left-sub">Track every delivery in real time. Full visibility, zero surprises.</p>
        <div className="auth-left-badges">
          <div className="auth-badge-item">
            <div className="auth-badge-num">Free</div>
            <div className="auth-badge-label">To Join</div>
          </div>
          <div className="auth-badge-item">
            <div className="auth-badge-num">Live</div>
            <div className="auth-badge-label">GPS</div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-logo">Swift<span>Track</span></div>
        <p className="auth-subtitle">Create your account to get started</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" name="name" placeholder="Your full name" value={form.name} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" name="password" type="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" name="phone" placeholder="+966 50 123 4567" value={form.phone} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-input" name="role" value={form.role} onChange={handleChange}>
              <option value="customer">Customer</option>
              <option value="courier">Courier</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;