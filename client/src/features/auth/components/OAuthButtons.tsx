interface OAuthButtonsProps {
  mode: 'login' | 'signup';
  onSelect: () => void;
  pending?: boolean;
}

const GoogleMark = () => (
  <svg aria-hidden="true" className="auth-oauth__mark" viewBox="0 0 18 18">
    <text fill="currentColor" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700" x="1" y="14">G</text>
  </svg>
);

export const OAuthButtons = ({ mode, onSelect, pending }: OAuthButtonsProps) => (
  <div className="auth-oauth">
    <button disabled={pending} onClick={onSelect} type="button">
      {pending ? <span className="auth-spinner" aria-hidden="true" /> : <GoogleMark />}
      {mode === 'login' ? 'Continue with' : 'Sign up with'} Google
    </button>
  </div>
);
