import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { FormField, inputBaseClass } from '../../components/ui/FormField';
import { extractApiError } from '../../lib/api';
import { FIELD_LIMITS } from '../../lib/constants';
import { useAuth } from './AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');

    const nextErrors = {};
    if (name.trim().length < FIELD_LIMITS.NAME_MIN) {
      nextErrors.name = `Name must be at least ${FIELD_LIMITS.NAME_MIN} characters.`;
    }
    if (!email.trim()) {
      nextErrors.email = 'Email is required.';
    }
    if (password.length < FIELD_LIMITS.PASSWORD_MIN) {
      nextErrors.password = `Password must be at least ${FIELD_LIMITS.PASSWORD_MIN} characters.`;
    }
    if (bio.trim().length > FIELD_LIMITS.BIO_MAX) {
      nextErrors.bio = `Bio cannot exceed ${FIELD_LIMITS.BIO_MAX} characters.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        bio: bio.trim(),
      });
      navigate('/gallery', { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to create account.');
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="editorial-container py-12 sm:py-16">
      <div className="max-w-md mx-auto border border-[var(--line)] rounded-[var(--radius-md)] bg-[var(--surface)] p-6 sm:p-8">
        <h1 className="text-3xl font-editorial mb-2">Create account</h1>
        <p className="text-sm text-[var(--muted)] mb-6">
          Set up your artist profile to upload paintings and curate your portfolio.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mb-5 rounded-[var(--radius-sm)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--ink)]"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <FormField
            id="register-name"
            label="Artist name"
            required
            error={fieldErrors.name}
          >
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              maxLength={FIELD_LIMITS.NAME_MAX}
              className={inputBaseClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Elena Vance"
            />
          </FormField>

          <FormField
            id="register-email"
            label="Email"
            required
            error={fieldErrors.email}
          >
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              className={inputBaseClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="artist@example.com"
            />
          </FormField>

          <FormField
            id="register-password"
            label="Password"
            required
            hint={`At least ${FIELD_LIMITS.PASSWORD_MIN} characters`}
            error={fieldErrors.password}
          >
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              className={inputBaseClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
            />
          </FormField>

          <FormField
            id="register-bio"
            label="Short biography"
            hint={`Optional (${bio.length}/${FIELD_LIMITS.BIO_MAX})`}
            error={fieldErrors.bio}
          >
            <textarea
              id="register-bio"
              rows={3}
              maxLength={FIELD_LIMITS.BIO_MAX}
              className={inputBaseClass}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Painter working in oils and watercolor..."
            />
          </FormField>

          <Button type="submit" disabled={submitting} className="w-full mt-2">
            {submitting ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <p className="text-sm text-[var(--muted)] mt-6 pt-5 border-t border-[var(--line)] text-center">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-[var(--accent)] font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
