import React from 'react';

export default function SkeletonCard({ count = 3 }) {
  return (
    <div className="grid-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card card-stack">
          <div className="skeleton" style={{ width: '45%', height: '22px' }} />
          <div className="skeleton" style={{ width: '85%', height: '28px' }} />
          <div className="skeleton" style={{ width: '100%', height: '54px' }} />
          <div className="skeleton" style={{ width: '38%', height: '38px' }} />
        </div>
      ))}
    </div>
  );
}
