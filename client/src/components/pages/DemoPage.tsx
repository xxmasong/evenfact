import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import PageTemplate from '@/components/templates/PageTemplate';
import { openDemo } from '@/features/auth/api/authApi';
import { themedPalette } from '@/styles/themes';

export default function DemoPage() {
  const [error, setError] = useState('');
  useEffect(() => {
    let timer = 0;
    const open = () => openDemo().then(() => window.location.assign('/')).catch((e) => {
      setError(e.response?.data?.message || 'The demo could not be opened. Please try again.');
      // Maintenance: keep trying until the nightly reset is over.
      if (e.response?.status === 503) timer = window.setTimeout(open, 30000);
    });
    open();
    return () => window.clearTimeout(timer);
  }, []);
  return <PageTemplate><Wrap role="status"><h1>Opening the live demo…</h1>{error && <><p>{error}</p><Link to="/demo" onClick={() => window.location.reload()}>Try again</Link></>}</Wrap></PageTemplate>;
}
const Wrap = styled.main`
  width: min(100% - 32px, 600px); margin: 64px auto; padding: 24px;
  border-radius: 16px; background: ${themedPalette.soft}; color: ${themedPalette.ink};
  a { color: ${themedPalette.cite}; font-weight: 700; text-decoration: none; }
`;
