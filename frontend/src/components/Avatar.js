import React from 'react';

export default function Avatar({ name, color, size = 'md' }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  return (
    <div className={`avatar ${size === 'sm' ? 'sm' : ''}`} style={{ background: color || '#536471' }}>
      {initial}
    </div>
  );
}
