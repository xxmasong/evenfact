import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { post } from '@/services/ApiService';
import media from '@/styles/media';
import { themedPalette } from '@/styles/themes';

interface Person { id: string; name: string; initial: string; color: string; page: string }

const INTERVAL = 15000;
const SHOWN = 3;

/** A random id for this browser tab's visit; nothing about the person. */
const visitorId = () => {
  let id = sessionStorage.getItem('evenfact_visitor');
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem('evenfact_visitor', id);
  }
  return id;
};

/** Avatars of the other people looking at the same shared account. */
export default function HeaderPresence() {
  const { pathname } = useLocation();
  const [people, setPeople] = useState<Person[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const beat = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const response = await post('/api/account/presence', { visitor: visitorId(), page: pathname });
        if (active) setPeople(response.data.data);
      } catch {
        // Includes the nightly maintenance window.
        if (active) setPeople([]);
      }
    };
    beat();
    const timer = window.setInterval(beat, INTERVAL);
    document.addEventListener('visibilitychange', beat);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', beat);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  if (!people.length) return null;
  const extra = people.length - SHOWN;

  return (
    <Wrap ref={ref} data-presence={people.length > 1 ? 'many' : 'one'}>
      <Stack
        type="button"
        aria-expanded={open}
        aria-label={`${people.length} other ${people.length === 1 ? 'person is' : 'people are'} here`}
        onClick={() => setOpen((value) => !value)}
      >
        {people.slice(0, SHOWN).map((person) => (
          <Avatar key={person.id} style={{ background: person.color }} role="img" aria-label={`${person.name} is viewing ${person.page}`} title={person.name}>
            {person.initial}
          </Avatar>
        ))}
        {extra > 0 && <More>+{extra}</More>}
      </Stack>
      {open && (
        <List aria-label="Also here">
          {people.map((person) => (
            <li key={person.id}>
              <Avatar style={{ background: person.color }} aria-hidden="true">{person.initial}</Avatar>
              <span><b>{person.name}</b><small>viewing {person.page} · now</small></span>
            </li>
          ))}
        </List>
      )}
    </Wrap>
  );
}

const Wrap = styled.div`
  display: flex;
`;
const Stack = styled.button`
  display: flex; align-items: center; min-height: 44px; margin: 0; padding: 0 4px; border: 0;
  background: transparent; color: ${themedPalette.ink}; cursor: pointer;
  > * + * { margin-left: -8px; }
`;
const Avatar = styled.span`
  display: grid; flex: none; width: 32px; height: 32px; place-items: center; border-radius: 50%;
  border: 2px solid ${themedPalette.paper}; box-sizing: border-box; color: #fff; font-size: 13px; font-weight: 700; line-height: 1;
  ${media.phone} { width: 28px; height: 28px; font-size: 12px; }
`;
const More = styled(Avatar)`
  position: relative; background: ${themedPalette.soft}; color: ${themedPalette.ink}; font-size: 11px;
  ${media.phone} { font-size: 11px; }
`;
const List = styled.ul`
  position: absolute; top: 100%; right: 0; z-index: 1000; width: 250px; max-height: 60vh; overflow-y: auto;
  margin: 6px 0 0; padding: 6px 0; list-style: none; border: 1px solid ${themedPalette.line}; border-radius: 14px;
  background: ${themedPalette.paper}; color: ${themedPalette.ink}; box-shadow: 0 12px 32px rgba(0, 0, 0, .18);
  li { display: flex; align-items: center; gap: 10px; padding: 8px 12px; }
  b { display: block; font-size: 14px; }
  small { display: block; color: ${themedPalette.mute}; font-size: 12px; }
`;
