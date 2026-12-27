import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword, responseErrors } from '../api/authApi';
import { AuthCard, AuthLayout, FormError, SubmitButton, TextField } from '../components';
import { AUTH_COPY, AUTH_ROUTES, FIELD_REQUIRED } from '../constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function ForgotPasswordPage() {
  useDocumentTitle('Reset password');
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [result, setResult] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email) { setEmailError(FIELD_REQUIRED.email); return; }
    setEmailError('');
    setError('');
    setPending(true);
    try {
      const response = await forgotPassword(email);
      setResult(response.message);
    } catch (reason) {
      const mapped = responseErrors(reason);
      setEmailError(mapped.fields.email ?? '');
      setError(mapped.message ?? AUTH_COPY.genericError);
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard title={AUTH_COPY.forgot.title} body={AUTH_COPY.forgot.body}>
        {result ? (
          <><p className="auth-success" role="status">{result}</p><p className="auth-footer"><Link to={AUTH_ROUTES.LOGIN}>Back to sign in</Link></p></>
        ) : (
          <form noValidate onSubmit={submit}>
            <TextField label="Email" type="email" autoComplete="email" value={email} error={emailError} onChange={(event) => setEmail(event.target.value)} />
            {error ? <FormError>{error}</FormError> : null}
            <SubmitButton pending={pending}>Send reset link</SubmitButton>
          </form>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
