import { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import PageTemplate from '@/components/templates/PageTemplate';
import { openDemo } from '@/features/auth/api/authApi';
import { themedPalette } from '@/styles/themes';

/** Ticked for this browser session only. */
const AGREED = 'novum_demo_terms';

export default function DemoPage() {
  const [agreed, setAgreed] = useState(() => sessionStorage.getItem(AGREED) === '1');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const agree = (next: boolean) => {
    setAgreed(next);
    if (next) sessionStorage.setItem(AGREED, '1');
    else sessionStorage.removeItem(AGREED);
  };

  const open = async () => {
    if (!agreed) return;
    setPending(true);
    setError('');
    try {
      await openDemo();
      window.location.assign('/');
    } catch (e: any) {
      setPending(false);
      setError(e.response?.data?.message || 'The demo could not be opened. Please try again.');
    }
  };

  return (
    <PageTemplate>
      <Wrap>
        <h1>Demo terms</h1>
        <ul>
          <li>This is a shared public demo of Novum, provided by Xen IT Systems.</li>
          <li>The news stories are real public reporting from the outlets shown. The demo account&apos;s saved stories, follows and votes are sample data, reset every night at 12:00 AM (Philippine time).</li>
          <li>Other visitors can see and change anything you enter. Don&apos;t enter personal, financial or confidential information.</li>
          <li>The demo is provided &quot;as is&quot;, without warranty, and may be unavailable at any time.</li>
          <li>Features that send email, contact other people or move money are switched off.</li>
        </ul>
        <label>
          <input type="checkbox" checked={agreed} onChange={(event) => agree(event.target.checked)} />
          <span>I have read and agree to the Demo Terms of Use</span>
        </label>
        <Link to="/demo/terms">Read the full Demo Terms of Use</Link>
        <a href="/privacy">Privacy Policy</a>
        {error && <p role="alert">{error}</p>}
        <button key={String(agreed)} type="button" disabled={!agreed || pending} aria-busy={pending} onClick={open}>
          {pending ? 'Opening…' : 'Open the demo'}
        </button>
      </Wrap>
    </PageTemplate>
  );
}

const Wrap = styled.main`
  width: min(100% - 32px, 600px); margin: 40px auto 64px; color: ${themedPalette.ink};
  h1 { margin: 0 0 16px; font-size: 32px; }
  ul { margin: 0 0 20px; padding: 20px 20px 20px 38px; border-radius: 16px; background: ${themedPalette.soft}; line-height: 1.55; }
  li + li { margin-top: 8px; }
  label { display: flex; align-items: center; gap: 12px; min-height: 44px; font-weight: 700; cursor: pointer; }
  input { flex: none; width: 22px; height: 22px; accent-color: ${themedPalette.ink}; }
  a { margin-right: 16px; display: inline-flex; align-items: center; min-height: 44px; color: ${themedPalette.cite}; font-weight: 700; text-decoration: none; }
  button {
    display: block; width: 100%; min-height: 46px; margin-top: 12px; border: 1px solid ${themedPalette.ink};
    border-radius: 10px; background: ${themedPalette.ink}; color: ${themedPalette.paper};
    font: inherit; font-weight: 700; cursor: pointer;
  }
  button:disabled { opacity: .45; cursor: default; }
`;
