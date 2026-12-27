export const OAuthButtons = ({ mode, onGoogle }: { mode: 'login' | 'signup'; onGoogle: () => void }) => (
  <div className="auth-oauth">
    <button type="button" onClick={onGoogle}>
      <svg viewBox="0 0 18 18" aria-hidden="true"><text x="1" y="14" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700">G</text></svg>
      {mode === 'login' ? 'Continue with Google' : 'Sign up with Google'}
    </button>
  </div>
);
