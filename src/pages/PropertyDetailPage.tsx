import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AppNavbar } from '../components/layout/AppNavbar';
import { FinancialSummaryCard } from '../components/property/FinancialSummaryCard';
import { DocumentList } from '../components/ui/DocumentList';
import { AlertBanner } from '../components/ui/AlertBanner';
import { fetchPropertyById } from '../services/mockApi';
import type { Property, UserProfile } from '../types';
import type { DocumentItem } from '../components/ui/DocumentList';

function fmt(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toLocaleString()}`;
}

const MOCK_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-001',
    name: 'Investment Memorandum',
    type: 'pdf',
    size: '2.4 MB',
    uploadedAt: '2024-11-01T09:00:00Z',
    downloadUrl: '#',
  },
  {
    id: 'doc-002',
    name: 'Asset Valuation Report',
    type: 'pdf',
    size: '1.1 MB',
    uploadedAt: '2024-11-01T09:00:00Z',
    downloadUrl: '#',
  },
  {
    id: 'doc-003',
    name: 'Regulatory Disclosure Statement',
    type: 'pdf',
    size: '340 KB',
    uploadedAt: '2024-11-01T09:00:00Z',
    downloadUrl: '#',
  },
  {
    id: 'doc-004',
    name: 'Token Subscription Agreement',
    type: 'pdf',
    size: '890 KB',
    uploadedAt: '2024-11-05T09:00:00Z',
    restricted: true,  // requires KYC
  },
  {
    id: 'doc-005',
    name: 'Financial Audit Report (EY, Q4 2024)',
    type: 'pdf',
    size: '3.2 MB',
    uploadedAt: '2024-12-01T09:00:00Z',
    restricted: true,  // requires KYC
  },
];

export const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const user = useMemo<UserProfile | null>(() => {
    try { return JSON.parse(localStorage.getItem('ms_user') ?? 'null'); }
    catch { return null; }
  }, []);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchPropertyById(id)
      .then(res => {
        if (res.success && res.data) setProperty(res.data);
        else setError('Property not found.');
      })
      .catch(() => setError('Failed to load property.'))
      .finally(() => setLoading(false));
  }, [id]);

  const isAuthenticated = !!localStorage.getItem('ms_token');

  if (loading) {
    return (
      <>
        <AppNavbar isAuthenticated={isAuthenticated} userName={user?.fullName} />
        <div className="container py-5 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </>
    );
  }

  if (error || !property) {
    return (
      <>
        <AppNavbar isAuthenticated={isAuthenticated} userName={user?.fullName} />
        <div className="container py-5">
          <AlertBanner variant="danger" message={error ?? 'Property not found.'} />
          <Link to="/properties" className="btn btn-outline-primary btn-sm mt-2">
            ← Back to listings
          </Link>
        </div>
      </>
    );
  }

  const financialMetrics = [
    { label: 'Target Yield', value: `${property.financials.targetYield}%`, trend: 'positive' as const, icon: 'bi-graph-up' },
    { label: 'Target IRR', value: `${property.financials.targetIRR}%`, trend: 'positive' as const, icon: 'bi-bar-chart' },
    { label: 'Minimum Investment', value: fmt(property.financials.minimumInvestment), icon: 'bi-currency-dollar' },
    { label: 'Hold Period', value: property.financials.holdPeriod, icon: 'bi-clock' },
    { label: 'Total Raise', value: fmt(property.financials.totalFundingTarget), icon: 'bi-bank' },
    { label: 'Funded', value: `${property.financials.fundedPercentage}%`, icon: 'bi-pie-chart' },
  ];

  return (
    <>
      <AppNavbar isAuthenticated={isAuthenticated} userName={user?.fullName} />

      <div className="container py-4" style={{ maxWidth: 1100 }}>
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item">
              <Link to="/properties">Opportunities</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {property.title}
            </li>
          </ol>
        </nav>

        {/* Hero image */}
        <div
          className="rounded overflow-hidden mb-4 position-relative"
          style={{ height: 320 }}
        >
          <img
            src={property.imageUrl}
            alt={property.title}
            className="w-100 h-100"
            style={{ objectFit: 'cover' }}
          />
          <div
            className="position-absolute bottom-0 start-0 w-100 p-4"
            style={{
              background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%)',
            }}
          >
            <h1 className="text-white h4 fw-bold mb-1">{property.title}</h1>
            <p className="text-white-50 mb-0 small d-flex align-items-center gap-2">
              <i className="bi bi-geo-alt" />
              {property.location.city}, {property.location.country}
              <span className="badge bg-white text-dark ms-2">
                {property.tokenSymbol}
              </span>
            </p>
          </div>
        </div>

        <div className="row g-4">
          {/* Left: overview + docs */}
          <div className="col-lg-8">
            {/* Tags */}
            <div className="d-flex flex-wrap gap-1 mb-3">
              {property.tags.map(tag => (
                <span key={tag} className="badge bg-light text-secondary border">
                  {tag}
                </span>
              ))}
            </div>

            {/* Description */}
            <div className="card mb-4">
              <div className="card-header">Overview</div>
              <div className="card-body">
                <p className="mb-0" style={{ lineHeight: 1.75 }}>
                  {property.description}
                </p>
              </div>
            </div>

            {/* Documents */}
            <DocumentList
              title="Documents"
              documents={MOCK_DOCUMENTS}
              showDate
              onDownload={doc => console.info('Download requested:', doc.name)}
            />
          </div>

          {/* Right: financials + CTA */}
          <div className="col-lg-4">
            <FinancialSummaryCard
              title="Financial Highlights"
              metrics={financialMetrics}
              footer={
                <span>
                  <i className="bi bi-shield-check me-1 text-success" />
                  Audited by Ernst &amp; Young, Q4 2024
                </span>
              }
            />

            {/* Funding progress */}
            <div className="card mt-3">
              <div className="card-body">
                <div className="d-flex justify-content-between mb-2">
                  <span className="small fw-semibold">Funding progress</span>
                  <span className="small fw-bold text-primary">
                    {property.financials.fundedPercentage}%
                  </span>
                </div>
                <div className="progress mb-2" style={{ height: 8, borderRadius: 99 }}>
                  <div
                    className="progress-bar bg-primary"
                    style={{ width: `${property.financials.fundedPercentage}%` }}
                  />
                </div>
                <p className="small text-muted mb-3">
                  {fmt((property.financials.totalFundingTarget * property.financials.fundedPercentage) / 100)}{' '}
                  raised of {fmt(property.financials.totalFundingTarget)}
                </p>

                <button
                  className="btn btn-primary w-100 mb-2"
                  disabled={property.status === 'funded'}
                  onClick={() => {
                    if (!isAuthenticated) navigate('/login');
                  }}
                >
                  {property.status === 'funded'
                    ? 'Fully Funded'
                    : isAuthenticated
                    ? 'Invest Now'
                    : 'Sign in to Invest'}
                  {property.status !== 'funded' && <i className="bi bi-arrow-right ms-2" />}
                </button>

                <p className="text-muted small text-center mb-0">
                  <i className="bi bi-shield-lock me-1" />
                  Transactions are secured and DFSA-regulated
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
