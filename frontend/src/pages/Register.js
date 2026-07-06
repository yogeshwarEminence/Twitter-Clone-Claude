import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { APP_NAME, IS_DEV_BRANCH } from '../config';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', displayName: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>
          {APP_NAME}
          {IS_DEV_BRANCH && <span className="branch-badge">DEV BRANCH</span>}
        </h1>
        <div className="subtitle">Create your account</div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={submit}>
          <div className="field">
            <label>Display name</label>
            <input value={form.displayName} onChange={update('displayName')} placeholder="Jane Doe" />
          </div>
          <div className="field">
            <label>Username</label>
            <input value={form.username} onChange={update('username')} placeholder="janedoe" required />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={update('email')} placeholder="jane@example.com" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={update('password')} placeholder="At least 6 characters" required />
          </div>
          <button className="primary-btn" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
        </form>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
