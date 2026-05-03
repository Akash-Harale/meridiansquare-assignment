import React from 'react';
import { Link } from 'react-router-dom';

type KYCStatus = 'not_started' | 'pending' | 'approved' | 'rejected';

interface KYCStatusCardProps {
  status: KYCStatus;
  /** Investor's full name — displayed in the card header */
  investorName?: string;
  /** Called when user clicks "Start Verification" or "Retry" */
  onStartKYC?: () => void;
}

interface StatusConfig {
  label: string;
  badgeClass: string;
  icon: string;
  heading: string;
  body: string;
  ctaLabel?: string;
  ctaVariant?: string;
  alertVariant?: string;
}

const STATUS_CONFIG: Record<KYCStatus, StatusConfig> = {
  not_started: {
    label: 'Not Started',
    badgeClass: 'bg-secondary',
    icon: 'bi-person-badge',
    heading: 'Identity verification required',
    body:
      'To access investment opportunities, we are required by UAE regulations (CBUAE / DFSA) to verify your identity. The process takes approximately 3–5 minutes and is handled by our KYC partner.',
    ctaLabel: 'Start Verification',
    ctaVariant: 'btn-primary',
    alertVariant: 'alert-info',
  },
  pending: {
    label: 'Under Review',
    badgeClass: 'bg-warning text-dark',
    icon: 'bi-hourglass-split',
    heading: 'Your documents are under review',
    body:
      'We have received your submission and our compliance team is reviewing your documents. This typically takes 1–2 business days. You will be notified by email once a decision is made.',
    alertVariant: 'alert-warning',
  },
  approved: {
    label: 'Approved',
    badgeClass: 'bg-success',
    icon: 'bi-patch-check-fill',
    heading: 'Identity verified',
    body:
      'Your identity has been verified and your account is fully activated. You can now browse and invest in available opportunities.',
    alertVariant: 'alert-success',
  },
  rejected: {
    label: 'Action Required',
    badgeClass: 'bg-danger',
    icon: 'bi-exclamation-octagon',
    heading: 'Verification unsuccessful',
    body:
      'We were unable to verify your identity with the documents provided. This may be due to document quality or a mismatch with our records. Please re-submit with clear, valid documents.',
    ctaLabel: 'Re-submit Documents',
    ctaVariant: 'btn-danger',
    alertVariant: 'alert-danger',
  },
};

/**
 * KYCStatusCard
 * Displays the investor's current KYC/identity verification status.
 * KYC itself is a third-party embedded flow — this card shows status only
 * and provides an entry point to that external flow via onStartKYC callback.
 *
 * Covers: not_started | pending | approved | rejected
 */
export const KYCStatusCard: React.FC<KYCStatusCardProps> = ({
  status,
  onStartKYC,
}) => {
  const config = STATUS_CONFIG[status];

  const STEPS: { label: string; done: boolean }[] = [
    { label: 'Account created', done: true },
    { label: 'Email verified', done: true },
    {
      label: 'Identity verified',
      done: status === 'approved',
    },
    {
      label: 'Investment access',
      done: status === 'approved',
    },
  ];

  return (
    <div className="card">
      {/* Header */}
      <div className="card-header d-flex align-items-center justify-content-between">
        <span>KYC / Identity Verification</span>
        <span className={`badge ${config.badgeClass}`}>{config.label}</span>
      </div>

      <div className="card-body">
        {/* Status alert */}
        <div className={`alert ${config.alertVariant ?? 'alert-secondary'} d-flex gap-3 align-items-start`}>
          <i className={`bi ${config.icon} fs-4 flex-shrink-0 mt-1`} />
          <div>
            <p className="fw-semibold mb-1" style={{ fontSize: '0.9375rem' }}>
              {config.heading}
            </p>
            <p className="mb-0 small">{config.body}</p>
          </div>
        </div>

        {/* Onboarding checklist */}
        <div className="mb-4">
          <p className="small fw-semibold text-muted mb-2" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.6875rem' }}>
            Account progress
          </p>
          <ol className="list-unstyled mb-0">
            {STEPS.map((step, i) => (
              <li key={step.label} className="d-flex align-items-center gap-2 py-1">
                <span
                  className={`d-flex align-items-center justify-content-center rounded-circle flex-shrink-0 ${
                    step.done ? 'bg-success text-white' : 'bg-light text-muted border'
                  }`}
                  style={{ width: 22, height: 22, fontSize: '0.6875rem' }}
                >
                  {step.done ? (
                    <i className="bi bi-check" style={{ fontSize: '0.75rem' }} />
                  ) : (
                    i + 1
                  )}
                </span>
                <span
                  className={`small ${step.done ? 'text-success fw-medium' : 'text-muted'}`}
                >
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* CTA — only shown for actionable statuses */}
        {config.ctaLabel && onStartKYC && (
          <button
            className={`btn ${config.ctaVariant ?? 'btn-primary'} w-100`}
            onClick={onStartKYC}
          >
            <i className="bi bi-arrow-right-circle me-2" />
            {config.ctaLabel}
          </button>
        )}

        {status === 'approved' && (
          <Link to="/properties" className="btn btn-primary w-100">
            <i className="bi bi-building me-2" />
            Browse Opportunities
          </Link>
        )}

        {/* Regulatory note */}
        <p className="text-muted small text-center mt-3 mb-0">
          <i className="bi bi-shield-lock me-1" />
          Verification is required under UAE AML/CFT regulations (Federal Decree-Law No. 20 of 2018).
        </p>
      </div>
    </div>
  );
};
