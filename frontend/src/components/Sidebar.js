import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import { APP_NAME, IS_DEV_BRANCH, BRANCH } from '../config';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="logo-dot">𝕏</div>
        <div>
          <div className="brand-name">{APP_NAME}</div>
          {IS_DEV_BRANCH && <span className="branch-badge">DEV BRANCH</span>}
        </div>
      </div>

      <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
        🏠 <span className="label">Home</span>
      </Link>
      <Link to="/search" className={`nav-link ${isActive('/search') ? 'active' : ''}`}>
        🔍 <span className="label">Search</span>
      </Link>
      {user && (
        <Link to={`/profile/${user.username}`} className={`nav-link ${location.pathname === `/profile/${user.username}` ? 'active' : ''}`}>
          👤 <span className="label">Profile</span>
        </Link>
      )}

      <button className="post-btn" onClick={() => navigate('/')}>
        Post
      </button>

      {user && (
        <div className="sidebar-footer" onClick={logout} title="Log out">
          <Avatar name={user.displayName} color={user.avatarColor} size="sm" />
          <div className="info" style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.displayName} {user.role === 'ADMIN' && <span className="admin-tag">ADMIN</span>}
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>@{user.username} · Log out</div>
          </div>
        </div>
      )}

      {!IS_DEV_BRANCH ? null : (
        <div style={{ fontSize: 11, color: 'var(--color-text-muted)', padding: '8px 12px' }}>
          branch: {BRANCH}
        </div>
      )}
    </aside>
  );
}
