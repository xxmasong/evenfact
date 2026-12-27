import { useState } from 'react';
import { openDemo, responseErrors } from '../api/authApi';

export const DemoButton = ({ onError }: { onError: (message: string) => void }) => {
  const [pending, setPending] = useState(false);
  const open = async () => {
    setPending(true);
    onError('');
    try {
      await openDemo();
      window.location.assign('/');
    } catch (reason) {
      setPending(false);
      onError(responseErrors(reason).message ?? 'The live demo could not be opened. Please try again.');
    }
  };
  return (
    <button className="auth-demo" type="button" disabled={pending} onClick={open} aria-busy={pending}>
      {pending ? <span className="auth-spinner" aria-hidden="true" /> : null}
      Try the live demo
    </button>
  );
};
