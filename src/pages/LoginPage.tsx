import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { FormInput } from '../components/ui/FormInput';
import { AppButton } from '../components/ui/AppButton';
import { AlertBanner } from '../components/ui/AlertBanner';
import { login } from '../services/mockApi';

interface FormErrors {
  email?: string;
  password?: string;
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from ?? '/properties';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      errs.email = 'Please enter a valid email address.';
    if (!password) errs.password = 'Password is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError(null);
    try {
      const res = await login({ email, password });
      if (res.success) {
        if (res.token) localStorage.setItem('ms_token', res.token);
        if (res.user) localStorage.setItem('ms_user', JSON.stringify(res.user));
        navigate(from, { replace: true });
      } else {
        setApiError(res.message);
      }
    } catch {
      setApiError('Unable to sign in. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="h5 fw-bold mb-1">Sign in to your account</h1>
      <p className="text-muted small mb-4">
        Don't have an account?{' '}
        <Link to="/signup" className="fw-medium">
          Get started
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
          id="email"
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={e => {
            setEmail(e.target.value);
            setErrors(p => ({ ...p, email: undefined }));
            setApiError(null);
          }}
          error={errors.email}
          autoComplete="email"
          leftIcon="bi-envelope"
        />

        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <label htmlFor="password" className="form-label mb-0">
              Password
            </label>
            <Link to="/forgot-password" className="small fw-medium">
              Forgot password?
            </Link>
          </div>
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
              placeholder="Enter your password"
              value={password}
              onChange={e => {
                setPassword(e.target.value);
                setErrors(p => ({ ...p, password: undefined }));
                setApiError(null);
              }}
              autoComplete="current-password"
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

        <AppButton type="submit" fullWidth loading={loading}>
          Sign in
        </AppButton>
      </form>

      <div className="divider-text mt-4 mb-4">
        <span>Secure sign-in</span>
      </div>

      <div className="d-flex align-items-center justify-content-center gap-3 text-muted small">
        <span className="d-flex align-items-center gap-1">
          <i className="bi bi-shield-check text-success" />
          256-bit encryption
        </span>
        <span>·</span>
        <span className="d-flex align-items-center gap-1">
          <i className="bi bi-bank text-primary" />
          DFSA regulated
        </span>
      </div>

      {/* Dev helper */}
      <div className="alert alert-info mt-4 p-2 small">
        <i className="bi bi-info-circle me-1" />
        <strong>Dev note:</strong> Any email + any password works. Use password <code>wrong</code> to simulate an error.
      </div>
    </AuthLayout>
  );
};
