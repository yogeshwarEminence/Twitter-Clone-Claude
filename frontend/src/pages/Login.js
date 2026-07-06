import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { APP_NAME, IS_DEV_BRANCH, BRANCH } from '../config';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password');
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
        <div className="subtitle">
          {IS_DEV_BRANCH ? `You're signing in on the ${BRANCH} environment.` : 'Sign in to your account'}
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={submit}>
          <div className="field">
            <label>Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. admin" autoFocus />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button className="primary-btn" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
        </form>

        <div className="auth-switch">
          Don't have an account? <Link to="/register">Sign up</Link>
        </div>
        <div className="auth-switch" style={{ marginTop: 8, fontSize: 12 }}>
          Try admin / Admin@123, or any seeded user with password Password123
        </div>
      </div>
    </div>
  );
}
