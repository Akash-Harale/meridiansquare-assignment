import React from 'react';

type AlertVariant = 'success' | 'danger' | 'warning' | 'info';

interface AlertBannerProps {
  variant: AlertVariant;
  message: string;
  onDismiss?: () => void;
}

const ICON_MAP: Record<AlertVariant, string> = {
  success: 'bi-check-circle-fill',
  danger: 'bi-exclamation-triangle-fill',
  warning: 'bi-exclamation-circle-fill',
  info: 'bi-info-circle-fill',
};

/**
 * AlertBanner
 * Standard Bootstrap alert with icon and optional dismiss.
 * Use for API-level feedback (errors, successes) — not form field errors.
 */
export const AlertBanner: React.FC<AlertBannerProps> = ({
  variant,
  message,
  onDismiss,
}) => {
  return (
    <div
      className={`alert alert-${variant} d-flex align-items-start gap-2 mb-3`}
      role="alert"
    >
      <i className={`bi ${ICON_MAP[variant]} flex-shrink-0 mt-1`} />
      <span className="flex-grow-1">{message}</span>
      {onDismiss && (
        <button
          type="button"
          className="btn-close btn-close-sm ms-auto"
          aria-label="Dismiss"
          onClick={onDismiss}
        />
      )}
    </div>
  );
};
