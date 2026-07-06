import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usersApi } from '../api';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';

export default function Search() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const runSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    const res = await usersApi.search(query.trim());
    setResults(res.data);
    setSearched(true);
  };

  const toggleFollow = async (u) => {
    if (u.isFollowedByCurrentUser) {
      await usersApi.unfollow(u.username);
    } else {
      await usersApi.follow(u.username);
    }
    setResults((prev) => prev.map((r) => r.username === u.username ? { ...r, isFollowedByCurrentUser: !r.isFollowedByCurrentUser } : r));
  };

  return (
    <div className="main-column">
      <div className="main-header">Search</div>
      <form onSubmit={runSearch} style={{ padding: 16 }}>
        <input
          className="search-box"
          placeholder="Search people by name or username"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      {searched && results.length === 0 && <div className="empty-state">No users found.</div>}

      {results.map((r) => (
        <div className="suggestion" key={r.username} style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
          <Link to={`/profile/${r.username}`}>
            <Avatar name={r.displayName} color={r.avatarColor} />
          </Link>
          <div className="info">
            <Link to={`/profile/${r.username}`} className="name">{r.displayName}</Link>
            <div className="handle">@{r.username}</div>
          </div>
          {user && user.username !== r.username && (
            <button className={`follow-btn ${r.isFollowedByCurrentUser ? 'following' : ''}`} onClick={() => toggleFollow(r)}>
              {r.isFollowedByCurrentUser ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
