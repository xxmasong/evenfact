import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { resetPassword, responseErrors } from '../api/authApi';
import { AuthCard, AuthLayout, FormError, PasswordField, PasswordStrength, SubmitButton } from '../components';
import { AUTH_COPY, AUTH_ROUTES, FIELD_REQUIRED, isValidPassword } from '../constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function ResetPasswordPage() {
  useDocumentTitle('Choose a new password');
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') ?? '';
  const email = params.get('email') ?? '';
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(!token || !email ? 'This reset link is invalid or has expired.' : '');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const weak = isValidPassword(password, email) ? '' : 'Choose a password that meets every requirement.';
    const mismatch = !confirmation ? FIELD_REQUIRED.confirmation : password !== confirmation ? "Passwords don't match." : '';
    setPasswordError(weak);
    setConfirmError(mismatch);
    if (weak || mismatch || !token || !email) return;
    setPending(true);
    setError('');
    try {
      await resetPassword({ token, email, password, password_confirmation: confirmation });
      setDone(true);
    } catch (reason) {
      const mapped = responseErrors(reason);
      setPasswordError(mapped.fields.password ?? '');
      setConfirmError(mapped.fields.password_confirmation ?? '');
      setError(mapped.message ?? 'This reset link is invalid or has expired.');
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard title={AUTH_COPY.reset.title} body={AUTH_COPY.reset.body}>
        {done ? (
          <><p className="auth-success" role="status">Password updated. You can now sign in.</p><Link className="auth-link-button" to={AUTH_ROUTES.LOGIN}>Sign in</Link></>
        ) : (
          <form noValidate onSubmit={submit}>
            <input type="email" autoComplete="username" value={email} readOnly hidden />
            <PasswordField autoComplete="new-password" value={password} error={passwordError} onChange={(event) => setPassword(event.target.value)} />
            <PasswordStrength password={password} email={email} />
            <PasswordField id="password-confirmation" label="Confirm password" autoComplete="new-password" value={confirmation} error={confirmError} onChange={(event) => setConfirmation(event.target.value)} />
            {error ? <FormError>{error}</FormError> : null}
            <SubmitButton pending={pending}>Update password</SubmitButton>
          </form>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
