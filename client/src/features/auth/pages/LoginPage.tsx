import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { authenticate, responseErrors } from '../api/authApi';
import { AuthCard, AuthLayout, FormError, LegalLine, OAuthButtons, OrDivider, PasswordField, SubmitButton, TextField } from '../components';
import { AUTH_COPY, AUTH_ROUTES, FIELD_REQUIRED } from '../constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useOAuthSignIn } from '../hooks/useOAuthSignIn';
import type { FieldErrors } from '../types';

const openApp = () => window.location.assign('/');

export default function LoginPage() {
  useDocumentTitle('Sign in');
  const oauth = useOAuthSignIn(openApp);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<FieldErrors>({});

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: FieldErrors = {};
    if (!email) next.email = FIELD_REQUIRED.email;
    if (!password) next.password = FIELD_REQUIRED.password;
    setFields(next);
    if (Object.keys(next).length) return;
    setPending(true);
    setError('');
    try {
      await authenticate('login', { email, password });
      window.location.assign('/');
    } catch (reason) {
      const mapped = responseErrors(reason);
      setFields(mapped.fields);
      setError(mapped.message ?? 'That email and password do not match.');
      setPending(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard title={AUTH_COPY.login.title} body={AUTH_COPY.login.body}>
        <OAuthButtons mode="login" onSelect={oauth.signIn} pending={oauth.pending} />
        {oauth.note ? <p className="auth-success" role="status">{oauth.note}</p> : null}
        {oauth.error ? <FormError>{oauth.error}</FormError> : null}
        <OrDivider />
        <form noValidate onSubmit={submit}>
          <TextField label="Email" type="email" autoComplete="email" value={email} error={fields.email} onChange={(event) => setEmail(event.target.value)} />
          <PasswordField autoComplete="current-password" value={password} error={fields.password} action={<Link to={AUTH_ROUTES.FORGOT}>Forgot password?</Link>} onChange={(event) => setPassword(event.target.value)} />
          {error ? <FormError>{error}</FormError> : null}
          <SubmitButton pending={pending}>Sign in</SubmitButton>
        </form>
        <LegalLine />
        <p className="auth-footer">New to Evenfact? <Link to={AUTH_ROUTES.SIGNUP}>Create an account</Link></p>
      </AuthCard>
    </AuthLayout>
  );
}
