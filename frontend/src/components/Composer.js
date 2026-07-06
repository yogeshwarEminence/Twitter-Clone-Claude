import React, { useState } from 'react';
import Avatar from './Avatar';
import { postsApi } from '../api';

export default function Composer({ user, onPosted }) {
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!content.trim() || busy) return;
    setBusy(true);
    try {
      await postsApi.create(content.trim());
      setContent('');
      onPosted && onPosted();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="composer">
      <Avatar name={user.displayName} color={user.avatarColor} />
      <div style={{ flex: 1 }}>
        <textarea
          placeholder="What's happening?"
          value={content}
          maxLength={280}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="composer-footer">
          <span className="char-count">{content.length}/280</span>
          <button className="post-btn" style={{ width: 'auto', padding: '8px 20px' }} disabled={!content.trim() || busy} onClick={submit}>
            Post
          </button>
        </div>
      </div>
    </div>
  );
}
