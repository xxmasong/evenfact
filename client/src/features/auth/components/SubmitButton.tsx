export const SubmitButton = ({ pending, children }: { pending: boolean; children: React.ReactNode }) => (
  <button className="auth-submit" type="submit" disabled={pending} aria-busy={pending}>
    {pending ? <span className="auth-spinner" aria-hidden="true" /> : null}
    <span>{children}</span>
  </button>
);
