import React from 'react';

interface Metric {
  label: string;
  value: string;
  subtext?: string;
  trend?: 'positive' | 'negative' | 'neutral';
  icon?: string;
}

interface FinancialSummaryCardProps {
  title: string;
  metrics: Metric[];
  footer?: React.ReactNode;
}

/**
 * FinancialSummaryCard
 * Reusable card for displaying a grid of financial KPIs.
 * Used on property detail, portfolio dashboard, and investor overview pages.
 */
export const FinancialSummaryCard: React.FC<FinancialSummaryCardProps> = ({
  title,
  metrics,
  footer,
}) => {
  return (
    <div className="card">
      <div className="card-header">{title}</div>
      <div className="card-body p-0">
        <div className="row g-0">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={`col-6 p-3 ${
                index % 2 === 0 && index !== metrics.length - 1
                  ? 'border-end'
                  : ''
              } ${index < metrics.length - 2 ? 'border-bottom' : ''}`}
            >
              <div className="financial-highlight">
                <span className="financial-highlight__label d-flex align-items-center gap-1">
                  {metric.icon && <i className={`bi ${metric.icon}`} />}
                  {metric.label}
                </span>
                <span
                  className={[
                    'financial-highlight__value',
                    metric.trend === 'positive'
                      ? 'financial-highlight__value--positive'
                      : '',
                    metric.trend === 'negative'
                      ? 'financial-highlight__value--negative'
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {metric.value}
                </span>
                {metric.subtext && (
                  <span className="small text-muted" style={{ fontSize: '0.75rem' }}>
                    {metric.subtext}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {footer && (
          <div className="px-3 py-2 border-top bg-light rounded-bottom small text-muted">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
