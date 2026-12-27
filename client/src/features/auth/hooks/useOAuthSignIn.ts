import { useCallback, useEffect, useRef, useState } from 'react';
import { exchangeFirebaseToken, responseErrors } from '../api/authApi';
import { AUTH_COPY } from '../constants';
import { useAuthConfig } from './useAuthConfig';

const SILENT = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];
const MESSAGES: Record<string, string> = {
  'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups and try again.',
  'auth/account-exists-with-different-credential': 'That email already uses a different sign-in method.',
  'auth/network-request-failed': 'No connection. Check your network and try again.',
  'auth/unauthorized-domain': 'This sign-in is not ready on this site yet. Use email for now.',
  'auth/operation-not-allowed': 'This sign-in is not ready yet. Use email for now.',
};

/** The sign-in library is only downloaded once the site has its keys. */
const load = async (config: { apiKey: string; authDomain: string; projectId: string; appId: string }) => {
  const [{ getApps, initializeApp }, auth] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
  const app = getApps()[0] ?? initializeApp(config);
  return { auth, instance: auth.getAuth(app) };
};

/** Google popup sign-in followed by the Evenfact token exchange. */
export const useOAuthSignIn = (onSuccess: () => void) => {
  const config = useAuthConfig();
  const sdk = useRef<Promise<Awaited<ReturnType<typeof load>>> | null>(null);
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!config.configured) return;
    const { apiKey, authDomain, projectId, appId } = config;
    sdk.current = load({ apiKey, authDomain, projectId, appId });
    sdk.current.catch(() => { sdk.current = null; });
  }, [config]);

  const signIn = useCallback(async () => {
    setError('');
    setNote('');
    if (!config.configured || !sdk.current) {
      setNote('Google sign-in is coming soon. Use email for now.');
      return;
    }
    setPending(true);
    try {
      const { auth, instance } = await sdk.current;
      const { user } = await auth.signInWithPopup(instance, new auth.GoogleAuthProvider());
      await exchangeFirebaseToken(await user.getIdToken(true));
      onSuccess();
    } catch (reason: any) {
      setPending(false);
      if (SILENT.includes(reason?.code)) return;
      setError(MESSAGES[reason?.code] ?? responseErrors(reason).message ?? AUTH_COPY.genericError);
    }
  }, [config, onSuccess]);

  return { pending, note, error, signIn };
};
