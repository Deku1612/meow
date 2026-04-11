import React from 'react';
import { FiStar } from 'react-icons/fi';

const StarRating = ({ rating, numReviews, size = 14, showCount = true }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={star <= Math.round(rating) ? '#f59e0b' : 'none'}
          stroke={star <= Math.round(rating) ? '#f59e0b' : '#d1d5db'}
          strokeWidth="2"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
      {showCount && numReviews !== undefined && (
        <span className="text-xs text-gray-400 ml-1">({numReviews})</span>
      )}
    </div>
  );
};

export default StarRating;
