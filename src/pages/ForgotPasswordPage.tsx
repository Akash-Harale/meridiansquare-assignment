import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { FormInput } from '../components/ui/FormInput';
import { AppButton } from '../components/ui/AppButton';
import { AlertBanner } from '../components/ui/AlertBanner';

type PageState = 'idle' | 'loading' | 'sent';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [pageState, setPageState] = useState<PageState>('idle');
  const [apiError, setApiError] = useState<string | null>(null);

  const validate = (): boolean => {
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setEmailError('Please enter a valid email address.');
      return false;
    }
    setEmailError(undefined);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setPageState('loading');
    setApiError(null);
    // Mock: simulate API call
    await new Promise(r => setTimeout(r, 800));
    setPageState('sent');
  };

  if (pageState === 'sent') {
    return (
      <AuthLayout>
        <div className="text-center">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
            style={{ width: 64, height: 64, background: '#EEF7F2' }}
          >
            <i className="bi bi-envelope-check fs-3 text-success" />
          </div>
          <h1 className="h5 fw-bold mb-2">Check your inbox</h1>
          <p className="text-muted small mb-4">
            If an account exists for{' '}
            <strong className="text-dark">{email}</strong>, you will receive
            a password reset link within a few minutes.
          </p>
          <p className="text-muted small mb-4">
            Didn't receive it? Check your spam folder or{' '}
            <button
              className="btn btn-link btn-sm p-0 text-decoration-none fw-medium"
              onClick={() => setPageState('idle')}
            >
              try a different email
            </button>
            .
          </p>
          <Link to="/login" className="btn btn-outline-primary w-100">
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="text-center mb-4">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
          style={{ width: 56, height: 56, background: '#EEF2F8' }}
        >
          <i className="bi bi-key fs-4 text-primary" />
        </div>
        <h1 className="h5 fw-bold mb-1">Reset your password</h1>
        <p className="text-muted small mb-0">
          Enter your registered email and we'll send you a reset link.
        </p>
      </div>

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
            setEmailError(undefined);
          }}
          error={emailError}
          autoComplete="email"
          leftIcon="bi-envelope"
        />

        <AppButton
          type="submit"
          fullWidth
          loading={pageState === 'loading'}
        >
          Send reset link
        </AppButton>
      </form>

      <div className="text-center mt-4">
        <Link to="/login" className="small text-muted text-decoration-none">
          <i className="bi bi-arrow-left me-1" />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
};
