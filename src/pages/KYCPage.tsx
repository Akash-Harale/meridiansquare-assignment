import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppNavbar } from '../components/layout/AppNavbar';
import { KYCStatusCard } from '../components/ui/KYCStatusCard';
import type { UserProfile } from '../types';

/**
 * KYCPage
 * Entry point and status screen for identity verification.
 *
 * Per the assessment brief: "KYC is a third-party embedded flow —
 * do not design full KYC forms." This page therefore:
 *  - Shows the investor's current KYC status via KYCStatusCard
 *  - Simulates launching the third-party KYC iframe/redirect
 *  - Handles the post-KYC callback (status update)
 *
 * In production, `handleStartKYC` would open the provider SDK
 * (e.g. Jumio, Onfido, Sumsub) and listen for their completion webhook.
 */

type SimulatedStatus = 'not_started' | 'pending' | 'approved' | 'rejected';

export const KYCPage: React.FC = () => {
  const navigate = useNavigate();

  const user = useMemo<UserProfile | null>(() => {
    try { return JSON.parse(localStorage.getItem('ms_user') ?? 'null'); }
    catch { return null; }
  }, []);

  // Simulate status cycling for demo purposes
  const [simulatedStatus, setSimulatedStatus] = useState<SimulatedStatus>(
    (user?.kycStatus as SimulatedStatus) ?? 'not_started'
  );
  const [showSDKBanner, setShowSDKBanner] = useState(false);

  const isAuthenticated = !!localStorage.getItem('ms_token');

  const handleStartKYC = () => {
    /**
     * In production this would call:
     *   const token = await fetchKYCToken(userId);
     *   SumsubWebSdk.init(token, { onComplete: handleKYCComplete });
     * or redirect to the provider's hosted page.
     */
    setShowSDKBanner(true);
    // Simulate provider completing after 2s (demo only)
    setTimeout(() => {
      setShowSDKBanner(false);
      setSimulatedStatus('pending');
    }, 2000);
  };

  return (
    <>
      <AppNavbar isAuthenticated={isAuthenticated} userName={user?.fullName} />

      <main className="container py-5" style={{ maxWidth: 720 }}>
        {/* Page header */}
        <div className="mb-4">
          <h1 className="h4 fw-bold mb-1">Identity Verification</h1>
          <p className="text-muted small">
            Required under UAE AML regulations before investing.
          </p>
        </div>

        {/* Simulated third-party SDK banner */}
        {showSDKBanner && (
          <div className="card mb-4 border-primary">
            <div className="card-body d-flex align-items-center gap-3 py-4">
              <div className="spinner-border text-primary flex-shrink-0" role="status">
                <span className="visually-hidden">Loading KYC provider…</span>
              </div>
              <div>
                <p className="fw-semibold mb-1">Connecting to identity verification…</p>
                <p className="text-muted small mb-0">
                  In production, the Onfido / Sumsub SDK would open here as an embedded
                  iframe or modal. This is a simulated transition for the assessment demo.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main status card */}
        <KYCStatusCard
          status={simulatedStatus}
          investorName={user?.fullName}
          onStartKYC={handleStartKYC}
        />

        {/* Demo status switcher — remove in production */}
        <div className="card mt-4 border-warning">
          <div className="card-header bg-warning bg-opacity-10">
            <i className="bi bi-gear me-2" />
            <strong>Demo controls</strong> — remove before production
          </div>
          <div className="card-body">
            <p className="small text-muted mb-2">
              Simulate different KYC outcomes to preview all card states:
            </p>
            <div className="d-flex flex-wrap gap-2">
              {(['not_started', 'pending', 'approved', 'rejected'] as const).map(s => (
                <button
                  key={s}
                  className={`btn btn-sm ${
                    simulatedStatus === s ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setSimulatedStatus(s)}
                >
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Regulatory information accordion */}
        <div className="accordion mt-4" id="kycFAQ">
          {[
            {
              id: 'faq1',
              question: 'Why is identity verification required?',
              answer:
                'MeridianSquare is regulated by the Dubai Financial Services Authority (DFSA). UAE Federal Decree-Law No. 20 of 2018 on Anti-Money Laundering requires all investment platforms to verify investor identities before permitting financial transactions.',
            },
            {
              id: 'faq2',
              question: 'What documents will I need?',
              answer:
                'A valid government-issued photo ID (passport, national ID, or UAE residence visa) and a proof of address document dated within the last 3 months (bank statement or utility bill). All documents must be clear, unobstructed, and unexpired.',
            },
            {
              id: 'faq3',
              question: 'How long does verification take?',
              answer:
                'Automated checks typically complete within minutes. If manual review is required by our compliance team, this may take 1–2 business days. You will be notified by email at each stage.',
            },
            {
              id: 'faq4',
              question: 'Is my data stored securely?',
              answer:
                'All identity documents are processed and stored by our KYC partner in accordance with ISO 27001 and UAE data protection requirements. MeridianSquare does not store raw document images on its own servers.',
            },
          ].map(item => (
            <div className="accordion-item" key={item.id}>
              <h2 className="accordion-header">
                <button
                  className="accordion-button collapsed small fw-semibold"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target={`#${item.id}`}
                >
                  {item.question}
                </button>
              </h2>
              <div id={item.id} className="accordion-collapse collapse" data-bs-parent="#kycFAQ">
                <div className="accordion-body small text-muted">{item.answer}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Back link */}
        <div className="mt-4">
          <button
            className="btn btn-link btn-sm p-0 text-muted text-decoration-none"
            onClick={() => navigate('/properties')}
          >
            <i className="bi bi-arrow-left me-1" />
            Back to opportunities
          </button>
        </div>
      </main>
    </>
  );
};
