import React from 'react';
import type { PropertyFilters, PropertyType, PropertyStatus } from '../../types';
import { DEFAULT_FILTERS } from '../../types';

interface FilterPanelProps {
  filters: PropertyFilters;
  onChange: (filters: PropertyFilters) => void;
  resultCount: number;
}

const PROPERTY_TYPES: { value: PropertyType | ''; label: string }[] = [
  { value: '', label: 'All types' },
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'mixed', label: 'Mixed-Use' },
  { value: 'industrial', label: 'Industrial' },
];

const STATUSES: { value: PropertyStatus | ''; label: string }[] = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'coming_soon', label: 'Coming Soon' },
  { value: 'funded', label: 'Fully Funded' },
];

const YIELD_PRESETS = [
  { label: 'Any', min: 0, max: 20 },
  { label: '5%+', min: 5, max: 20 },
  { label: '7%+', min: 7, max: 20 },
  { label: '9%+', min: 9, max: 20 },
];

const PRICE_RANGE_OPTIONS: { label: string; min: number; max: number }[] = [
  { label: 'Any',          min: 0,          max: 10_000_000 },
  { label: 'Under $1M',    min: 0,          max: 1_000_000  },
  { label: '$1M – $10M',   min: 1_000_000,  max: 10_000_000 },
  { label: '$10M – $50M',  min: 10_000_000, max: 50_000_000 },
  { label: '$50M+',        min: 50_000_000, max: 999_000_000 },
];

const MIN_INVESTMENT_OPTIONS = [
  { label: 'Any', value: 0 },
  { label: '$2,500+', value: 2_500 },
  { label: '$5,000+', value: 5_000 },
  { label: '$10,000+', value: 10_000 },
  { label: '$25,000+', value: 25_000 },
];

/**
 * FilterPanel
 * Left-sidebar filter controls for the property listing page.
 * Controlled component — parent owns filter state.
 */
export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  resultCount,
}) => {
  const set = <K extends keyof PropertyFilters>(key: K, value: PropertyFilters[K]) =>
    onChange({ ...filters, [key]: value });

  const isDirty = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  return (
    <aside className="filter-panel">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="filter-panel__title mb-0">Filters</span>
        {isDirty && (
          <button
            className="btn btn-link btn-sm p-0 text-muted text-decoration-none small"
            onClick={() => onChange({ ...DEFAULT_FILTERS })}
          >
            Clear all
          </button>
        )}
      </div>

      {/* Results count */}
      <p className="small text-muted mb-3">
        {resultCount} {resultCount === 1 ? 'property' : 'properties'} found
      </p>

      <hr className="my-3" />

      {/* Location search */}
      <div className="mb-4">
        <label className="filter-panel__title">Location</label>
        <div className="input-group input-group-sm">
          <span className="input-group-text bg-white">
            <i className="bi bi-search text-muted" style={{ fontSize: '0.75rem' }} />
          </span>
          <input
            type="text"
            className="form-control form-control-sm border-start-0"
            placeholder="City or country…"
            value={filters.location}
            onChange={e => set('location', e.target.value)}
          />
          {filters.location && (
            <button
              className="input-group-text bg-white border-start-0 btn"
              onClick={() => set('location', '')}
            >
              <i className="bi bi-x small text-muted" />
            </button>
          )}
        </div>
      </div>

      {/* Property type */}
      <div className="mb-4">
        <label className="filter-panel__title">Asset type</label>
        <div className="d-flex flex-column gap-1">
          {PROPERTY_TYPES.map(t => (
            <div key={t.value} className="form-check mb-0">
              <input
                className="form-check-input"
                type="radio"
                name="propertyType"
                id={`type-${t.value || 'all'}`}
                checked={filters.type === t.value}
                onChange={() => set('type', t.value)}
              />
              <label
                className="form-check-label small"
                htmlFor={`type-${t.value || 'all'}`}
              >
                {t.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="mb-4">
        <label className="filter-panel__title">Status</label>
        <select
          className="form-select form-select-sm"
          value={filters.status}
          onChange={e => set('status', e.target.value as PropertyStatus | '')}
        >
          {STATUSES.map(s => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Target yield */}
      <div className="mb-4">
        <label className="filter-panel__title">Target yield (p.a.)</label>
        <div className="d-flex flex-wrap gap-1">
          {YIELD_PRESETS.map(p => {
            const active =
              filters.minYield === p.min && filters.maxYield === p.max;
            return (
              <button
                key={p.label}
                className={`btn btn-sm ${
                  active ? 'btn-primary' : 'btn-outline-secondary'
                }`}
                onClick={() => {
                  set('minYield', p.min);
                  onChange({ ...filters, minYield: p.min, maxYield: p.max });
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Total deal size / price range */}
      <div className="mb-4">
        <label className="filter-panel__title">Deal size (total raise)</label>
        <div className="d-flex flex-column gap-1">
          {PRICE_RANGE_OPTIONS.map(opt => {
            const active =
              filters.maxInvestment === opt.max &&
              filters.minInvestment === opt.min;
            return (
              <div key={opt.label} className="form-check mb-0">
                <input
                  className="form-check-input"
                  type="radio"
                  name="priceRange"
                  id={`price-${opt.label}`}
                  checked={active}
                  onChange={() =>
                    onChange({
                      ...filters,
                      minInvestment: opt.min,
                      maxInvestment: opt.max,
                    })
                  }
                />
                <label
                  className="form-check-label small"
                  htmlFor={`price-${opt.label}`}
                >
                  {opt.label}
                </label>
              </div>
            );
          })}
        </div>
      </div>

      {/* Min investment */}
      <div className="mb-3">
        <label className="filter-panel__title">Minimum investment</label>
        <div className="d-flex flex-column gap-1">
          {MIN_INVESTMENT_OPTIONS.map(opt => (
            <div key={opt.value} className="form-check mb-0">
              <input
                className="form-check-input"
                type="radio"
                name="minInvestment"
                id={`inv-${opt.value}`}
                checked={filters.minInvestment === opt.value}
                onChange={() => set('minInvestment', opt.value)}
              />
              <label className="form-check-label small" htmlFor={`inv-${opt.value}`}>
                {opt.label}
              </label>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
