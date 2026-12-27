import { FormEvent, useRef, useState } from 'react';
import styled from 'styled-components';
import { getBearerToken } from '@/services/ApiService';
import { themedPalette } from '@/styles/themes';

const headers = () => ({ Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${getBearerToken()}` });

/** Take a copy of the account's data, or delete the account. Not shown in the demo. */
export default function SettingAccountData() {
  const box = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const download = async () => {
    setError('');
    const response = await fetch('/api/account/data', { headers: headers() });
    if (!response.ok) return setError('Your data could not be prepared. Please try again.');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(await response.blob());
    link.download = 'evenfact-my-data.json';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const remove = async (event: FormEvent) => {
    event.preventDefault();
    if (typed !== 'DELETE') return;
    setBusy(true);
    setError('');
    const response = await fetch('/api/account', { method: 'DELETE', headers: headers(), body: JSON.stringify({ confirm: typed }) });
    if (response.ok) {
      localStorage.clear();
      window.location.assign('/logout');
      return;
    }
    setBusy(false);
    setError('The account could not be deleted. Please try again.');
  };

  return (
    <Wrap>
      <h2>Your data</h2>
      <button type="button" onClick={download}>Download my data</button>
      <button type="button" className="danger" onClick={() => { setTyped(''); box.current?.showModal(); }}>Delete my account</button>
      {error && <p role="alert">{error}</p>}
      <dialog ref={box} aria-labelledby="delete-account-title">
        <form onSubmit={remove}>
          <h3 id="delete-account-title">Delete your account?</h3>
          <p>This removes your account, follows, saved stories and votes now. It cannot be undone.</p>
          <label>Type DELETE to confirm<input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" autoCapitalize="characters" /></label>
          {error && <p role="alert">{error}</p>}
          <div>
            <button type="button" onClick={() => box.current?.close()}>Cancel</button>
            <button type="submit" className="danger" disabled={typed !== 'DELETE' || busy}>Delete account</button>
          </div>
        </form>
      </dialog>
    </Wrap>
  );
}

const Wrap = styled.section`
  margin-top: 36px; border-top: 2px solid ${themedPalette.ink};
  h2 { margin: 20px 0 14px; font-size: 28px; }
  button { min-height: 44px; margin: 0 8px 8px 0; padding: 0 16px; border: 1px solid ${themedPalette.line}; border-radius: 10px; background: transparent; color: ${themedPalette.ink}; font: inherit; font-weight: 700; cursor: pointer; }
  button.danger { border-color: #c0392b; color: #c0392b; }
  button:disabled { opacity: .5; cursor: default; }
  dialog { width: min(100% - 32px, 420px); padding: 20px; border: 1px solid ${themedPalette.line}; border-radius: 16px; background: ${themedPalette.paper}; color: ${themedPalette.ink}; }
  dialog::backdrop { background: rgba(0, 0, 0, .5); }
  h3 { margin: 0 0 8px; }
  label { display: grid; gap: 6px; font-weight: 700; }
  input { min-height: 44px; padding: 0 12px; border: 1px solid ${themedPalette.line}; border-radius: 10px; background: transparent; color: inherit; font: inherit; }
  form > div { display: flex; justify-content: flex-end; margin-top: 16px; }
`;
