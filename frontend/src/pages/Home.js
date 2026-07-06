import React, { useEffect, useState, useCallback } from 'react';
import { postsApi, usersApi } from '../api';
import Composer from '../components/Composer';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const [tab, setTab] = useState('global');
  const [posts, setPosts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const res = tab === 'global' ? await postsApi.globalFeed() : await postsApi.followingFeed();
      setPosts(res.data);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => { loadFeed(); }, [loadFeed]);

  useEffect(() => {
    usersApi.search('a').then((res) => setSuggestions(res.data.slice(0, 5))).catch(() => {});
  }, []);

  const toggleFollow = async (u) => {
    if (u.isFollowedByCurrentUser) {
      await usersApi.unfollow(u.username);
    } else {
      await usersApi.follow(u.username);
    }
    setSuggestions((prev) => prev.map((s) => s.username === u.username ? { ...s, isFollowedByCurrentUser: !s.isFollowedByCurrentUser } : s));
  };

  return (
    <>
      <div className="main-column">
        <div className="main-header">
          Home
          <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 15, fontWeight: 600 }}>
            <span onClick={() => setTab('global')} style={{ cursor: 'pointer', opacity: tab === 'global' ? 1 : 0.5, borderBottom: tab === 'global' ? '3px solid var(--color-primary)' : 'none', paddingBottom: 8 }}>
              For you
            </span>
            <span onClick={() => setTab('following')} style={{ cursor: 'pointer', opacity: tab === 'following' ? 1 : 0.5, borderBottom: tab === 'following' ? '3px solid var(--color-primary)' : 'none', paddingBottom: 8 }}>
              Following
            </span>
          </div>
        </div>

        {user && <Composer user={user} onPosted={loadFeed} />}

        {loading ? (
          <div className="empty-state">Loading posts…</div>
        ) : posts.length === 0 ? (
          <div className="empty-state">Nothing here yet. Be the first to post!</div>
        ) : (
          posts.map((p) => <PostCard key={p.id} post={p} currentUser={user} onChanged={loadFeed} />)
        )}
      </div>

      <div className="right-column">
        <div className="card">
          <div className="card-title">Who to follow</div>
          {suggestions.map((s) => (
            <div className="suggestion" key={s.username}>
              <Link to={`/profile/${s.username}`}>
                <Avatar name={s.displayName} color={s.avatarColor} size="sm" />
              </Link>
              <div className="info">
                <div className="name">{s.displayName}</div>
                <div className="handle">@{s.username}</div>
              </div>
              {user && user.username !== s.username && (
                <button className={`follow-btn ${s.isFollowedByCurrentUser ? 'following' : ''}`} onClick={() => toggleFollow(s)}>
                  {s.isFollowedByCurrentUser ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
