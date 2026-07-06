import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { postsApi } from '../api';

function timeAgo(dateStr) {
  const date = new Date(dateStr);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export default function PostCard({ post, currentUser, onChanged }) {
  const [liked, setLiked] = useState(post.likedByCurrentUser);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [busy, setBusy] = useState(false);

  const toggleLike = async () => {
    if (!currentUser || busy) return;
    setBusy(true);
    try {
      if (liked) {
        await postsApi.unlike(post.id);
        setLiked(false);
        setLikeCount((c) => c - 1);
      } else {
        await postsApi.like(post.id);
        setLiked(true);
        setLikeCount((c) => c + 1);
      }
    } catch (e) {
      // ignore, could show toast
    } finally {
      setBusy(false);
    }
  };

  const canDelete = currentUser && (currentUser.username === post.authorUsername || currentUser.role === 'ADMIN');

  const remove = async () => {
    if (!window.confirm('Delete this post?')) return;
    await postsApi.remove(post.id);
    onChanged && onChanged();
  };

  return (
    <div className="post">
      <Link to={`/profile/${post.authorUsername}`}>
        <Avatar name={post.authorDisplayName} color={post.authorAvatarColor} />
      </Link>
      <div className="post-body">
        <div className="post-header">
          <Link to={`/profile/${post.authorUsername}`} className="display-name">{post.authorDisplayName}</Link>
          <span className="username">@{post.authorUsername}</span>
          <span className="time">· {timeAgo(post.createdAt)}</span>
        </div>
        <div className="post-content">{post.content}</div>
        <div className="post-actions">
          <button className={liked ? 'liked' : ''} onClick={toggleLike}>
            {liked ? '❤️' : '🤍'} {likeCount}
          </button>
          {canDelete && <button onClick={remove}>🗑️ Delete</button>}
        </div>
      </div>
    </div>
  );
}
