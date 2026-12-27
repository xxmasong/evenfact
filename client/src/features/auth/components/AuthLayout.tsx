import { Link } from 'react-router-dom';
import { AUTH_COPY } from '../constants';
import '../styles.css';

export const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <main className="auth-page">
    <section className="auth-main">
      <Link className="auth-brand" to="/" aria-label="Evenfact home"><span>E</span>Evenfact</Link>
      <div className="auth-content">{children}</div>
      <small>© 2026 Evenfact</small>
    </section>
    <aside className="auth-panel">
      <div className="auth-panel-copy">
        <h2>{AUTH_COPY.panelTitle}</h2>
        <p>{AUTH_COPY.panelBody}</p>
      </div>
      <article className="auth-story-mock" aria-label="Example Evenfact story card">
        <div><span>WORLD</span><small>4 sources</small></div>
        <h3>Coastal cities agree on a shared resilience plan</h3>
        <p>Officials outlined a joint timetable, with funding details expected after the next council meetings.</p>
        <ul><li><i>A</i>Northstar Press</li><li><i>H</i>Harbor Ledger</li><li><i>M</i>Meridian News</li></ul>
        <footer><span>Brief with citations</span><span>Forecast · 68%</span></footer>
      </article>
    </aside>
  </main>
);
