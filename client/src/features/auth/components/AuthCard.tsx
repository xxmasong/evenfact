export const AuthCard = ({ title, body, children }: { title: string; body: string; children: React.ReactNode }) => (
  <section className="auth-card">
    <h1>{title}</h1>
    <p className="auth-card-body">{body}</p>
    {children}
  </section>
);
