import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { usersApi, postsApi } from '../api';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [profileRes, postsRes] = await Promise.all([
        usersApi.profile(username),
        postsApi.userPosts(username),
      ]);
      setProfile(profileRes.data);
      setPosts(postsRes.data);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => { load(); }, [load]);

  const toggleFollow = async () => {
    if (!profile || busy) return;
    setBusy(true);
    try {
      if (profile.isFollowedByCurrentUser) {
        await usersApi.unfollow(profile.username);
      } else {
        await usersApi.follow(profile.username);
      }
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="main-column">
        <div className="main-header">Profile</div>
        <div className="empty-state">Loading…</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="main-column">
        <div className="main-header">Profile</div>
        <div className="empty-state">User not found.</div>
      </div>
    );
  }

  const isMe = currentUser && currentUser.username === profile.username;

  return (
    <div className="main-column">
      <div className="main-header">{profile.displayName}</div>
      <div className="profile-header">
        <Avatar name={profile.displayName} color={profile.avatarColor} />
        <div className="name-row">
          {profile.displayName}
          {profile.role === 'ADMIN' && <span className="admin-tag">ADMIN</span>}
        </div>
        <div style={{ color: 'var(--color-text-muted)' }}>@{profile.username}</div>
        {profile.bio && <div className="profile-bio">{profile.bio}</div>}
        <div className="profile-stats">
          <span><b>{profile.postCount}</b> Posts</span>
          <span><b>{profile.followingCount}</b> Following</span>
          <span><b>{profile.followerCount}</b> Followers</span>
        </div>
        {!isMe && currentUser && (
          <button
            className={`follow-btn ${profile.isFollowedByCurrentUser ? 'following' : ''}`}
            style={{ marginTop: 12 }}
            onClick={toggleFollow}
            disabled={busy}
          >
            {profile.isFollowedByCurrentUser ? 'Following' : 'Follow'}
          </button>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">No posts yet.</div>
      ) : (
        posts.map((p) => <PostCard key={p.id} post={p} currentUser={currentUser} onChanged={load} />)
      )}
    </div>
  );
}
