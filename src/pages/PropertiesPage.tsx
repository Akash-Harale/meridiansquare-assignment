import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppNavbar } from '../components/layout/AppNavbar';
import { PropertyCard } from '../components/property/PropertyCard';
import { FilterPanel } from '../components/property/FilterPanel';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { AlertBanner } from '../components/ui/AlertBanner';
import { fetchProperties } from '../services/mockApi';
import type { Property, PropertyFilters, UserProfile } from '../types';
import { DEFAULT_FILTERS } from '../types';

type SortKey = 'yield_desc' | 'yield_asc' | 'min_inv_asc' | 'newest';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'yield_desc', label: 'Highest yield' },
  { value: 'yield_asc', label: 'Lowest yield' },
  { value: 'min_inv_asc', label: 'Min. investment' },
  { value: 'newest', label: 'Newest first' },
];

function sortProperties(properties: Property[], sort: SortKey): Property[] {
  const sorted = [...properties];
  switch (sort) {
    case 'yield_desc':
      return sorted.sort((a, b) => b.financials.targetYield - a.financials.targetYield);
    case 'yield_asc':
      return sorted.sort((a, b) => a.financials.targetYield - b.financials.targetYield);
    case 'min_inv_asc':
      return sorted.sort(
        (a, b) => a.financials.minimumInvestment - b.financials.minimumInvestment
      );
    case 'newest':
      return sorted.sort(
        (a, b) => new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime()
      );
  }
}

export const PropertiesPage: React.FC = () => {
  const navigate = useNavigate();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<PropertyFilters>({ ...DEFAULT_FILTERS });
  const [sort, setSort] = useState<SortKey>('yield_desc');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const user = useMemo<UserProfile | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('ms_user') ?? 'null');
    } catch {
      return null;
    }
  }, []);

  const loadProperties = useCallback(async (f: PropertyFilters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProperties(f);
      setProperties(res.data);
    } catch {
      setError('Failed to load properties. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce filter changes to avoid thrashing mock API on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => loadProperties(filters), 300);
    return () => clearTimeout(timer);
  }, [filters, loadProperties]);

  const sorted = useMemo(() => sortProperties(properties, sort), [properties, sort]);

  const handleViewDetails = (property: Property) => {
    navigate(`/properties/${property.id}`);
  };

  const isAuthenticated = !!localStorage.getItem('ms_token');

  return (
    <>
      <AppNavbar
        isAuthenticated={isAuthenticated}
        userName={user?.fullName}
      />

      <main className="container-fluid py-4" style={{ maxWidth: 1400 }}>
        {/* Page header */}
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h4 fw-bold mb-1">Investment Opportunities</h1>
            <p className="text-muted small mb-0">
              Regulated, tokenised real-world assets — UAE and GCC
            </p>
          </div>

          {/* Sort + mobile filter toggle */}
          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-outline-secondary btn-sm d-lg-none"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
            >
              <i className="bi bi-funnel me-1" />
              Filters
            </button>

            <select
              className="form-select form-select-sm"
              style={{ width: 'auto' }}
              value={sort}
              onChange={e => setSort(e.target.value as SortKey)}
              aria-label="Sort by"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <AlertBanner
            variant="danger"
            message={error}
            onDismiss={() => setError(null)}
          />
        )}

        {/* Layout: sidebar + grid */}
        <div className="row g-4">
          {/* Filter sidebar */}
          <div
            className={`col-lg-3 ${showMobileFilters ? '' : 'd-none d-lg-block'}`}
          >
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              resultCount={sorted.length}
            />
          </div>

          {/* Property grid */}
          <div className="col-lg-9">
            {loading ? (
              <div className="property-grid">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : sorted.length === 0 ? (
              <div className="text-center py-5">
                <i
                  className="bi bi-building-x text-muted d-block mb-3"
                  style={{ fontSize: '3rem' }}
                />
                <h3 className="h5 fw-bold">No properties match your filters</h3>
                <p className="text-muted small">
                  Try adjusting your search criteria or clearing the filters.
                </p>
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => setFilters({ ...DEFAULT_FILTERS })}
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <>
                <p className="small text-muted mb-3">
                  Showing {sorted.length}{' '}
                  {sorted.length === 1 ? 'opportunity' : 'opportunities'}
                </p>
                <div className="property-grid">
                  {sorted.map(property => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-top mt-5 py-4">
        <div className="container">
          <p className="small text-muted mb-0 text-center">
            <i className="bi bi-exclamation-triangle me-1" />
            Investment in real-world assets carries risk. Past performance does not guarantee
            future returns. MeridianSquare is regulated by the DFSA. For accredited investors only.
          </p>
        </div>
      </footer>
    </>
  );
};
