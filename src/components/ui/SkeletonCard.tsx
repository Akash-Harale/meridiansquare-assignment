import React from 'react';

/**
 * SkeletonCard
 * Placeholder shown while property data is loading.
 * Matches the exact dimensions of PropertyCard to prevent layout shift.
 */
export const SkeletonCard: React.FC = () => {
  return (
    <div className="card">
      <div className="skeleton" style={{ height: '200px', borderRadius: '0' }} />
      <div className="card-body">
        <div className="skeleton mb-2" style={{ height: '1.25rem', width: '70%' }} />
        <div className="skeleton mb-3" style={{ height: '0.875rem', width: '45%' }} />
        <div className="d-flex gap-3 mb-3">
          {[1, 2, 3].map(i => (
            <div key={i} style={{ flex: 1 }}>
              <div className="skeleton mb-1" style={{ height: '0.625rem', width: '60%' }} />
              <div className="skeleton" style={{ height: '1rem', width: '80%' }} />
            </div>
          ))}
        </div>
        <div className="skeleton" style={{ height: '0.5rem', borderRadius: '99px' }} />
        <div className="skeleton mt-3" style={{ height: '38px' }} />
      </div>
    </div>
  );
};
