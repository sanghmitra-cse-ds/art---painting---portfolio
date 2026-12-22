import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { FormField, inputBaseClass } from '../../components/ui/FormField';
import { extractApiError } from '../../lib/api';
import { useAuth } from './AuthContext';

export function LoginPage() {
  const { login, sessionNotice, clearSessionNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/gallery';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(e) {
    e.preventDefault();
    clearSessionNotice();
    setErrorMsg('');

    const nextErrors = {};
    if (!email.trim()) nextErrors.email = 'Email is required.';
    if (!password) nextErrors.password = 'Password is required.';
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to sign in.');
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="editorial-container py-12 sm:py-16">
      <div className="max-w-md mx-auto border border-[var(--line)] rounded-[var(--radius-md)] bg-[var(--surface)] p-6 sm:p-8">
        <h1 className="text-3xl font-editorial mb-2">Sign in</h1>
        <p className="text-sm text-[var(--muted)] mb-6">
          Sign in to publish paintings, edit your collection, and join conversations.
        </p>

        {(sessionNotice || errorMsg) && (
          <div
            role="alert"
            className="mb-5 rounded-[var(--radius-sm)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--ink)]"
          >
            {errorMsg || sessionNotice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <FormField id="login-email" label="Email" required error={fieldErrors.email}>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className={inputBaseClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="artist@example.com"
            />
          </FormField>

          <FormField
            id="login-password"
            label="Password"
            required
            error={fieldErrors.password}
          >
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className={inputBaseClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </FormField>

          <Button type="submit" disabled={submitting} className="w-full mt-2">
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <p className="text-sm text-[var(--muted)] mt-6 pt-5 border-t border-[var(--line)] text-center">
          New to the gallery?{' '}
          <Link
            to="/register"
            className="text-[var(--accent)] font-medium hover:underline"
          >
            Create an artist account
          </Link>
        </p>
      </div>
    </section>
  );
}
