import React from 'react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  leftIcon?: string; // Bootstrap Icons class, e.g. "bi-envelope"
}

/**
 * FormInput
 * Standardised Bootstrap form field — label + input + validation feedback.
 * Consistent across all forms; prevents one-off styling divergence.
 */
export const FormInput: React.FC<FormInputProps> = ({
  label,
  id,
  error,
  hint,
  leftIcon,
  className = '',
  ...inputProps
}) => {
  const inputClasses = [
    'form-control',
    leftIcon ? 'ps-4' : '',
    error ? 'is-invalid' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>

      {leftIcon ? (
        <div className="input-group">
          <span className="input-group-text bg-white border-end-0">
            <i className={`bi ${leftIcon} text-muted`} />
          </span>
          <input
            id={id}
            className={`form-control border-start-0 ${error ? 'is-invalid' : ''}`}
            aria-describedby={hint ? `${id}-hint` : undefined}
            {...inputProps}
          />
          {error && <div className="invalid-feedback">{error}</div>}
        </div>
      ) : (
        <>
          <input
            id={id}
            className={inputClasses}
            aria-describedby={hint ? `${id}-hint` : undefined}
            {...inputProps}
          />
          {error && <div className="invalid-feedback">{error}</div>}
        </>
      )}

      {hint && !error && (
        <div id={`${id}-hint`} className="form-text text-muted">
          {hint}
        </div>
      )}
    </div>
  );
};
