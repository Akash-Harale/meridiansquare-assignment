import React from 'react';
import type { Property, PropertyStatus, PropertyType } from '../../types';

interface PropertyCardProps {
  property: Property;
  onViewDetails?: (property: Property) => void;
}

const STATUS_CONFIG: Record<
  PropertyStatus,
  { label: string; badgeClass: string }
> = {
  active: { label: 'Active', badgeClass: 'bg-success' },
  funded: { label: 'Fully Funded', badgeClass: 'bg-secondary' },
  coming_soon: { label: 'Coming Soon', badgeClass: 'bg-warning text-dark' },
  closed: { label: 'Closed', badgeClass: 'bg-danger' },
};

const TYPE_LABEL: Record<PropertyType, string> = {
  residential: 'Residential',
  commercial: 'Commercial',
  mixed: 'Mixed-Use',
  industrial: 'Industrial',
};

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

/**
 * PropertyCard
 * Displays a single investment property in the listing grid.
 * Stateless — all data and callbacks are props.
 */
export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onViewDetails,
}) => {
  const { label: statusLabel, badgeClass } = STATUS_CONFIG[property.status];
  const isFunded = property.status === 'funded';
  const isComingSoon = property.status === 'coming_soon';

  return (
    <div className="card h-100 d-flex flex-column">
      {/* Image */}
      <div className="position-relative overflow-hidden" style={{ height: 200 }}>
        <img
          src={property.imageUrl}
          alt={property.title}
          className="w-100 h-100"
          style={{ objectFit: 'cover', transition: 'transform 0.4s ease' }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLImageElement).style.transform = 'scale(1.04)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLImageElement).style.transform = 'scale(1)';
          }}
          loading="lazy"
        />

        {/* Status badge */}
        <span
          className={`badge position-absolute top-0 end-0 m-2 ${badgeClass}`}
        >
          {statusLabel}
        </span>

        {/* Type badge */}
        <span className="badge bg-dark bg-opacity-75 position-absolute top-0 start-0 m-2">
          {TYPE_LABEL[property.type]}
        </span>
      </div>

      <div className="card-body d-flex flex-column gap-0 p-3">
        {/* Title + location */}
        <div className="mb-2">
          <h2 className="h6 fw-bold mb-1 lh-sm" style={{ fontSize: '0.9375rem' }}>
            {property.title}
          </h2>
          <p className="text-muted small mb-0 d-flex align-items-center gap-1">
            <i className="bi bi-geo-alt" />
            {property.location.city}, {property.location.country}
          </p>
        </div>

        {/* Financial highlights row */}
        <div className="d-flex gap-3 mb-3 py-2 border-top border-bottom">
          <div className="financial-highlight flex-fill">
            <span className="financial-highlight__label">Target Yield</span>
            <span className="financial-highlight__value financial-highlight__value--positive">
              {property.financials.targetYield}%
            </span>
          </div>
          <div className="financial-highlight flex-fill">
            <span className="financial-highlight__label">Min. Investment</span>
            <span className="financial-highlight__value">
              {formatCurrency(property.financials.minimumInvestment)}
            </span>
          </div>
          <div className="financial-highlight flex-fill">
            <span className="financial-highlight__label">Hold Period</span>
            <span className="financial-highlight__value">
              {property.financials.holdPeriod}
            </span>
          </div>
        </div>

        {/* Funding progress */}
        {!isComingSoon && (
          <div className="mb-3">
            <div className="d-flex justify-content-between mb-1">
              <span className="small text-muted">Funding progress</span>
              <span
                className={`small fw-semibold ${
                  isFunded ? 'text-success' : 'text-primary'
                }`}
              >
                {property.financials.fundedPercentage}%
              </span>
            </div>
            <div className="progress" style={{ height: 6, borderRadius: 99 }}>
              <div
                className={`progress-bar ${isFunded ? 'bg-success' : 'bg-primary'}`}
                role="progressbar"
                style={{ width: `${property.financials.fundedPercentage}%` }}
                aria-valuenow={property.financials.fundedPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
            <p className="small text-muted mt-1 mb-0">
              {formatCurrency(
                (property.financials.totalFundingTarget *
                  property.financials.fundedPercentage) /
                  100
              )}{' '}
              raised of {formatCurrency(property.financials.totalFundingTarget)}
            </p>
          </div>
        )}

        {/* Tags */}
        <div className="d-flex flex-wrap gap-1 mb-3">
          {property.tags.slice(0, 3).map(tag => (
            <span key={tag} className="badge bg-light text-secondary border">
              {tag}
            </span>
          ))}
        </div>

        {/* Token symbol */}
        <p className="small text-muted mb-3 mt-auto d-flex align-items-center gap-1">
          <i className="bi bi-hexagon" />
          Token:{' '}
          <code className="text-primary fw-semibold">{property.tokenSymbol}</code>
        </p>

        {/* CTA */}
        <button
          className={`btn w-100 ${
            isFunded
              ? 'btn-outline-secondary'
              : isComingSoon
              ? 'btn-outline-primary'
              : 'btn-primary'
          }`}
          onClick={() => onViewDetails?.(property)}
          disabled={isFunded}
        >
          {isFunded
            ? 'Fully Funded'
            : isComingSoon
            ? 'Register Interest'
            : 'View Opportunity'}
          {!isFunded && <i className="bi bi-arrow-right ms-2" />}
        </button>
      </div>
    </div>
  );
};
