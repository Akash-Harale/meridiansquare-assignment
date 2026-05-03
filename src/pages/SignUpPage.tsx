import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { StepIndicator } from '../components/ui/StepIndicator';
import { FormInput } from '../components/ui/FormInput';
import { AppButton } from '../components/ui/AppButton';
import { AlertBanner } from '../components/ui/AlertBanner';
import { signUp } from '../services/mockApi';
import type { SignUpPayload } from '../types';

const STEPS = [
  { label: 'Account' },
  { label: 'Verify' },
  { label: 'Access' },
];

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  country?: string;
}

function validateForm(payload: SignUpPayload): FormErrors {
  const errors: FormErrors = {};
  if (!payload.fullName.trim()) errors.fullName = 'Full name is required.';
  if (!payload.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
    errors.email = 'Please enter a valid email address.';
  if (payload.password.length < 8)
    errors.password = 'Password must be at least 8 characters.';
  if (!payload.country) errors.country = 'Please select your country.';
  return errors;
}

const COUNTRIES = [
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'QA', name: 'Qatar' },
  { code: 'KW', name: 'Kuwait' },
  { code: 'BH', name: 'Bahrain' },
  { code: 'OM', name: 'Oman' },
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'IN', name: 'India' },
  { code: 'SG', name: 'Singapore' },
];

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState<SignUpPayload>({
    fullName: '',
    email: '',
    password: '',
    country: '',
    investorType: 'individual',
    agreedToTerms: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (field: keyof SignUpPayload) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const value =
      e.target.type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : e.target.value;
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
    setApiError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    if (!form.agreedToTerms) {
      setApiError('You must agree to the Terms of Service to continue.');
      return;
    }
    setLoading(true);
    try {
      const res = await signUp(form);
      if (res.success) {
        // Pass email to OTP page via navigation state
        navigate('/verify-email', { state: { email: form.email } });
      } else {
        setApiError(res.message);
      }
    } catch {
      setApiError('Unable to create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <StepIndicator steps={STEPS} currentStep={0} />

      <h1 className="h5 fw-bold mb-1">Create your investor account</h1>
      <p className="text-muted small mb-4">
        Already have an account?{' '}
        <Link to="/login" className="fw-medium">
          Sign in
        </Link>
      </p>

      {apiError && (
        <AlertBanner
          variant="danger"
          message={apiError}
          onDismiss={() => setApiError(null)}
        />
      )}

      <form onSubmit={handleSubmit} noValidate>
        <FormInput
          id="fullName"
          label="Full legal name"
          type="text"
          placeholder="As it appears on your passport"
          value={form.fullName}
          onChange={set('fullName')}
          error={errors.fullName}
          autoComplete="name"
          leftIcon="bi-person"
        />

        <FormInput
          id="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
          autoComplete="email"
          leftIcon="bi-envelope"
        />

        {/* Password with toggle */}
        <div className="mb-3">
          <label htmlFor="password" className="form-label">
            Password
          </label>
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">
              <i className="bi bi-lock text-muted" />
            </span>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className={`form-control border-start-0 border-end-0 ${
                errors.password ? 'is-invalid' : ''
              }`}
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={set('password')}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="input-group-text bg-white border-start-0"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} text-muted`} />
            </button>
            {errors.password && (
              <div className="invalid-feedback">{errors.password}</div>
            )}
          </div>
        </div>

        {/* Country */}
        <div className="mb-3">
          <label htmlFor="country" className="form-label">
            Country of residence
          </label>
          <select
            id="country"
            className={`form-select ${errors.country ? 'is-invalid' : ''}`}
            value={form.country}
            onChange={set('country')}
          >
            <option value="">Select country…</option>
            {COUNTRIES.map(c => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.country && (
            <div className="invalid-feedback">{errors.country}</div>
          )}
        </div>

        {/* Investor type */}
        <div className="mb-3">
          <label className="form-label">Investor type</label>
          <div className="d-flex gap-3">
            {(['individual', 'institutional'] as const).map(type => (
              <div key={type} className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="investorType"
                  id={`type-${type}`}
                  value={type}
                  checked={form.investorType === type}
                  onChange={set('investorType')}
                />
                <label className="form-check-label" htmlFor={`type-${type}`}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Terms */}
        <div className="mb-4">
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              id="agreedToTerms"
              checked={form.agreedToTerms}
              onChange={set('agreedToTerms')}
            />
            <label className="form-check-label small" htmlFor="agreedToTerms">
              I agree to the{' '}
              <Link to="/terms" className="fw-medium">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="fw-medium">
                Privacy Policy
              </Link>
              . I confirm I am an accredited investor or qualify under applicable regulations.
            </label>
          </div>
        </div>

        <AppButton type="submit" fullWidth loading={loading}>
          Create account
        </AppButton>
      </form>

      <p className="text-muted small text-center mt-4 mb-0">
        <i className="bi bi-shield-lock me-1" />
        Your data is encrypted and processed in accordance with UAE PDPL and applicable regulations.
      </p>
    </AuthLayout>
  );
};
