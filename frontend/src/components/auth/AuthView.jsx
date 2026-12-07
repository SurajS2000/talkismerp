import { useState } from 'react';
import { authApi } from '../../api/client';
import { AlertBanner } from '../ui/AlertBanner';
import { PasswordInput } from '../ui/PasswordInput';

export function AuthView({ onAuthenticated }) {
  const [step, setStep] = useState('email'); // 'email' | 'login' | 'setup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      if (step === 'email') {
        const result = await authApi.checkEmail(email);
        setEmail(result.email);
        setPassword('');
        setStep(result.requiresPasswordSetup ? 'setup' : 'login');
      } else if (step === 'setup') {
        const result = await authApi.setupPassword(email, password);
        onAuthenticated(result.token, result.user);
      } else {
        const result = await authApi.login(email, password);
        onAuthenticated(result.token, result.user);
      }
    } catch (err) {
      if (err?.data?.requiresPasswordSetup) {
        setStep('setup');
        setPassword('');
      }
      setErrorMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="main-content" className="auth-shell">
      <section className="auth-showcase" aria-label="Talkism ERP overview">
        <div className="showcase-top">
          <div className="showcase-brand">
            <span className="brand-mark" aria-hidden="true" style={{ background: '#2ea473', color: '#0d1612' }}>
              TE
            </span>
            <span>Talkism ERP</span>
          </div>
          <span className="showcase-badge">JWT · MongoDB</span>
        </div>

        <div className="showcase-copy">
          <div className="showcase-eyebrow">Workforce &amp; Role Portal</div>
          <p className="showcase-title">
            People records, kept <em>remarkably</em> clear.
          </p>
          <p className="showcase-lead">
            A focused directory for Administrators to onboard staff by email and edit records inline, paired with a
            self-service profile portal for every employee.
          </p>
        </div>

        <div className="showcase-steps">
          <div>
            <div className="showcase-step-num">01 / ADMIN</div>
            <div className="showcase-step-title">Register by email</div>
            <p className="showcase-step-desc">Add employees with their email ID and edit rows directly in place.</p>
          </div>
          <div>
            <div className="showcase-step-num">02 / ONBOARD</div>
            <div className="showcase-step-title">First-login setup</div>
            <p className="showcase-step-desc">Employees claim their account by setting a password on first login.</p>
          </div>
          <div>
            <div className="showcase-step-num">03 / PROFILE</div>
            <div className="showcase-step-title">Self-service edits</div>
            <p className="showcase-step-desc">Authenticated employees inspect and update their details anytime.</p>
          </div>
        </div>
      </section>

      <section className="auth-panel" aria-labelledby="auth-heading">
        <div className="auth-box">
          <div className="auth-box-header">
            <span className="auth-step-pill">
              {step === 'setup'
                ? '02 · FIRST LOGIN SETUP'
                : step === 'login'
                  ? '02 · VERIFY PASSWORD'
                  : '01 · WORK EMAIL'}
            </span>
            <h1 id="auth-heading" tabIndex={-1}>
              {step === 'setup'
                ? 'Create your password'
                : step === 'login'
                  ? 'Welcome back'
                  : 'Sign in to workspace'}
            </h1>
            <p>
              {step === 'setup'
                ? 'Your administrator registered this email. Choose a password to activate your account.'
                : step === 'login'
                  ? 'Enter your account password to open your portal.'
                  : 'Enter your Admin email or the Employee email provided by your Admin.'}
            </p>
          </div>

          <AlertBanner type="error" message={errorMessage} />

          <form className="form-stack" onSubmit={handleSubmit} aria-labelledby="auth-heading">
            <div className="field">
              <label htmlFor="login-email">
                Work email <span aria-hidden="true">*</span>
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={email}
                readOnly={step !== 'email'}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                placeholder="name@talkism.erp"
                enterKeyHint={step === 'email' ? 'next' : 'done'}
                required
              />
            </div>

            {step === 'login' && (
              <PasswordInput
                id="login-password"
                name="password"
                label="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                autoComplete="current-password"
                autoFocus
              />
            )}

            {step === 'setup' && (
              <PasswordInput
                id="setup-password"
                name="password"
                label="New password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                autoComplete="new-password"
                hint="Use at least 8 characters."
                minLength={8}
                autoFocus
              />
            )}

            <div className="button-row" style={{ marginBlockStart: '0.25rem' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={submitting}>
                {submitting
                  ? 'Checking...'
                  : step === 'email'
                    ? 'Continue'
                    : step === 'setup'
                      ? 'Activate & Sign In'
                      : 'Sign In'}
              </button>

              {step !== 'email' && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setEmail('');
                    setPassword('');
                    setStep('email');
                    setErrorMessage('');
                  }}
                >
                  Change email
                </button>
              )}
            </div>
          </form>

          <details className="demo-drawer">
            <summary>Quick access credentials</summary>
            <div className="demo-credentials">
              <div className="demo-cred-row">
                <span>Admin</span>
                <code>admin@talkism.erp / Admin@1234</code>
              </div>
              <div className="demo-cred-row">
                <span>Sample Employee</span>
                <code>aarav@talkism.erp</code>
              </div>
              <div className="button-row">
                <button
                  type="button"
                  className="btn-secondary btn-compact"
                  onClick={() => {
                    setEmail('admin@talkism.erp');
                    setPassword('');
                    setStep('login');
                    setErrorMessage('');
                  }}
                >
                  Use Admin email
                </button>
                <button
                  type="button"
                  className="btn-ghost btn-compact"
                  onClick={() => {
                    setEmail('aarav@talkism.erp');
                    setPassword('');
                    setStep('email');
                    setErrorMessage('');
                  }}
                >
                  Try Employee email
                </button>
              </div>
            </div>
          </details>
        </div>
      </section>
    </main>
  );
}
