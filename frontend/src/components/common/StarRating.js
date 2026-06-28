import React from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, max = 5, size = 14, showNumber = true }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} size={size} fill={i < Math.round(rating) ? '#f4c542' : 'none'} color={i < Math.round(rating) ? '#f4c542' : '#d1d0e8'} />
      ))}
      {showNumber && <span style={{ fontSize: 13, color: 'var(--ink-faint)', marginLeft: 4 }}>{rating?.toFixed(1) || '0.0'}</span>}
    </span>
  );
}
