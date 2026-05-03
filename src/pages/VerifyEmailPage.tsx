import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { StepIndicator } from '../components/ui/StepIndicator';
import { OTPInput } from '../components/ui/OTPInput';
import { AppButton } from '../components/ui/AppButton';
import { AlertBanner } from '../components/ui/AlertBanner';
import { verifyOTP, resendOTP } from '../services/mockApi';
import { useCountdown } from '../hooks/useAsync';

const STEPS = [
  { label: 'Account' },
  { label: 'Verify' },
  { label: 'Access' },
];

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds

export const VerifyEmailPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as { email?: string })?.email ?? '';

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { seconds, active: cooldownActive, start: startCooldown } = useCountdown(RESEND_COOLDOWN);

  // Start cooldown on mount (OTP was sent during sign-up)
  useEffect(() => {
    startCooldown();
  }, [startCooldown]);

  // Redirect if no email in state
  useEffect(() => {
    if (!email) navigate('/signup', { replace: true });
  }, [email, navigate]);

  const handleVerify = async () => {
    if (otp.length < OTP_LENGTH) {
      setApiError('Please enter the complete 6-digit code.');
      return;
    }
    setLoading(true);
    setApiError(null);
    try {
      const res = await verifyOTP({ email, otp });
      if (res.success) {
        if (res.token) localStorage.setItem('ms_token', res.token);
        if (res.user) localStorage.setItem('ms_user', JSON.stringify(res.user));
        navigate('/properties', { replace: true });
      } else {
        setApiError(res.message);
        setOtp('');
      }
    } catch {
      setApiError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setApiError(null);
    try {
      const res = await resendOTP(email);
      if (res.success) {
        setSuccessMsg(res.message);
        startCooldown();
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch {
      setApiError('Could not resend the code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const maskedEmail = email.replace(/(.{2}).+(@.+)/, '$1***$2');

  return (
    <AuthLayout>
      <StepIndicator steps={STEPS} currentStep={1} />

      <div className="text-center mb-4">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
          style={{ width: 56, height: 56, background: '#EEF2F8' }}
        >
          <i className="bi bi-envelope-check fs-4 text-primary" />
        </div>
        <h1 className="h5 fw-bold mb-1">Check your email</h1>
        <p className="text-muted small mb-0">
          We sent a 6-digit verification code to
          <br />
          <strong className="text-dark">{maskedEmail}</strong>
        </p>
      </div>

      {apiError && (
        <AlertBanner
          variant="danger"
          message={apiError}
          onDismiss={() => setApiError(null)}
        />
      )}
      {successMsg && (
        <AlertBanner variant="success" message={successMsg} />
      )}

      <div className="mb-4">
        <label className="form-label d-block text-center mb-3">
          Enter verification code
        </label>
        <OTPInput
          length={OTP_LENGTH}
          value={otp}
          onChange={setOtp}
          disabled={loading}
          error={!!apiError}
        />
      </div>

      <AppButton
        fullWidth
        loading={loading}
        disabled={otp.length < OTP_LENGTH}
        onClick={handleVerify}
      >
        Verify email address
      </AppButton>

      <div className="text-center mt-4">
        <p className="text-muted small mb-1">Didn't receive a code?</p>
        {cooldownActive ? (
          <span className="small text-muted">
            Resend available in{' '}
            <strong className="font-mono">{seconds}s</strong>
          </span>
        ) : (
          <AppButton
            variant="link"
            size="sm"
            loading={resending}
            onClick={handleResend}
            className="p-0 text-decoration-none"
          >
            Resend verification code
          </AppButton>
        )}
      </div>

      <div className="divider-text mt-4">
        <span>or</span>
      </div>

      <p className="text-center small text-muted mt-3 mb-0">
        Wrong email?{' '}
        <a
          href="/signup"
          className="fw-medium"
          onClick={e => {
            e.preventDefault();
            navigate('/signup');
          }}
        >
          Go back and change it
        </a>
      </p>

      {/* Dev helper — remove in production */}
      <div className="alert alert-info mt-4 p-2 small">
        <i className="bi bi-info-circle me-1" />
        <strong>Dev note:</strong> Enter any 6 digits to verify. Use <code>000000</code> to simulate an error.
      </div>
    </AuthLayout>
  );
};
