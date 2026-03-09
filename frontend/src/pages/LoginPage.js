import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) { toast.success('Welcome back!'); navigate('/'); }
    else toast.error(result.message);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-left">
        <div className="auth-left-title">Swift<span>Track</span></div>
        <p className="auth-left-sub">Real-time delivery tracking for your packages, anywhere in the world.</p>
        <div className="auth-left-badges">
          <div className="auth-badge-item">
            <div className="auth-badge-num">99%</div>
            <div className="auth-badge-label">On Time</div>
          </div>
          <div className="auth-badge-item">
            <div className="auth-badge-num">24/7</div>
            <div className="auth-badge-label">Support</div>
          </div>
          <div className="auth-badge-item">
            <div className="auth-badge-num">Live</div>
            <div className="auth-badge-label">Tracking</div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-logo">Swift<span>Track</span></div>
        <p className="auth-subtitle">Sign in to manage your deliveries</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" name="email" type="email"
              placeholder="you@example.com" value={form.email} onChange={handleChange} autoComplete="email" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" name="password" type="password"
              placeholder="Your password" value={form.password} onChange={handleChange} autoComplete="current-password" />
          </div>

          <div style={{ marginBottom: 20, marginTop: 4 }}>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', background: 'var(--bg)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 14px' }}>
              Demo: <strong>ahmad@example.com</strong> / <strong>password</strong>
            </p>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          No account? <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;