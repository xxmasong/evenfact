import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { authenticate, responseErrors } from '../api/authApi';
import { AuthCard, AuthLayout, DemoButton, FormError, NotConfiguredNotice, OAuthButtons, OrDivider, PasswordField, PasswordStrength, SubmitButton, TextField } from '../components';
import { AUTH_COPY, AUTH_ROUTES, FIELD_REQUIRED, isValidPassword } from '../constants';
import { useAuthConfig } from '../hooks/useAuthConfig';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { FieldErrors } from '../types';

export default function SignupPage() {
  useDocumentTitle('Create account');
  const config = useAuthConfig();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<FieldErrors>({});

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: FieldErrors = {};
    if (!name.trim()) next.name = FIELD_REQUIRED.name;
    if (!email) next.email = FIELD_REQUIRED.email;
    if (!isValidPassword(password, email)) next.password = 'Choose a password that meets every requirement.';
    if (!confirmation) next.password_confirmation = FIELD_REQUIRED.confirmation;
    else if (password !== confirmation) next.password_confirmation = "Passwords don't match.";
    setFields(next);
    if (Object.keys(next).length) return;
    setPending(true);
    setError('');
    try {
      await authenticate('register', { name: name.trim(), email, password, password_confirmation: confirmation });
      window.location.assign('/account?welcome=1');
    } catch (reason) {
      const mapped = responseErrors(reason);
      setFields(mapped.fields);
      setError(mapped.message ?? AUTH_COPY.genericError);
      setPending(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard title={AUTH_COPY.signup.title} body={AUTH_COPY.signup.body}>
        <NotConfiguredNotice configured={config.configured}>
          <OAuthButtons mode="signup" onGoogle={() => setError('Google sign-in is not available yet.')} />
          <OrDivider />
        </NotConfiguredNotice>
        <form noValidate onSubmit={submit}>
          <TextField label="Name" autoComplete="name" value={name} error={fields.name} onChange={(event) => setName(event.target.value)} />
          <TextField label="Email" type="email" autoComplete="email" value={email} error={fields.email} onChange={(event) => setEmail(event.target.value)} />
          <PasswordField autoComplete="new-password" value={password} error={fields.password} onChange={(event) => setPassword(event.target.value)} />
          <PasswordStrength password={password} email={email} />
          <PasswordField id="password-confirmation" label="Confirm password" autoComplete="new-password" value={confirmation} error={fields.password_confirmation} onChange={(event) => setConfirmation(event.target.value)} />
          {error ? <FormError>{error}</FormError> : null}
          <SubmitButton pending={pending}>Create account</SubmitButton>
        </form>
        <DemoButton onError={setError} />
        <p className="auth-footer">Already have an account? <Link to={AUTH_ROUTES.LOGIN}>Sign in</Link></p>
      </AuthCard>
    </AuthLayout>
  );
}
