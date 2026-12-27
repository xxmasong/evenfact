import styled from 'styled-components';
import PageTemplate from '@/components/templates/PageTemplate';
import SettingAccountData from '@/components/organisms/setting/SettingAccountData';
import SettingRowsContainer from '@/components/organisms/setting/SettingRowsContainer';
import media from '@/styles/media';
import { themedPalette } from '@/styles/themes';
import SettingUserProfileContainer from '../organisms/setting/SettingUserProfileContainer';
import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import useAuth from '@/hooks/useAuth';
import useReader from '@/hooks/useReader';
import { AccountVote, votes, VotesResponse } from '@/services/VoteService';

export type SettingPageProps = {};

function SettingPage() {
  const { user } = useAuth();
  const { follows, saved } = useReader();
  const location = useLocation();
  const [calls, setCalls] = useState<VotesResponse | null>(null);
  useEffect(() => { votes().then(setCalls); }, []);
  const welcome = new URLSearchParams(location.search).get('welcome') === '1';
  return (
    <SettingTemplate>
      <main>
        <h1>Your account</h1>
        <p className="lede">Your reading preferences and activity.</p>
        {welcome && <Info><b>Welcome to Novum.</b><span><Link to="/account">Follow topics</Link>, <Link to="/saved">save stories</Link>, and <Link to="/record">call a forecast</Link> to make Novum yours.</span></Info>}
        {user?.demo ? <Info><b>Demo account.</b><span>Changes reset every night at midnight Philippine time. <Link to="/signup">Create your own account</Link>.</span></Info> : <SettingUserProfileContainer />}
        <SettingRowsContainer />
        <Activity>
          <h2>Your activity</h2>
          <div className="counts"><span><b>{follows.length}</b> follows</span><Link to="/saved"><b>{saved.length}</b> saved</Link></div>
          {calls && calls.summary.settled > 0
            ? <p>{calls.summary.correct} of {calls.summary.settled} settled calls right · {calls.summary.open} pending</p>
            : <p>No settled calls yet. {calls?.summary.open || 0} pending.</p>}
          {calls?.data.length ? <ul>{calls.data.map((vote: AccountVote) => <li key={vote.forecast_id}><Link to={`/forecast/${vote.forecast_id}`}>{vote.question}</Link><span>{vote.choice === 'yes' ? 'Yes' : 'No'}{vote.correct === null ? ' · pending' : vote.correct ? ' · right' : ' · wrong'}</span></li>)}</ul>
            : <p className="empty">You haven’t made a call yet. <Link to="/record">See open forecasts</Link>.</p>}
        </Activity>
        {!user?.demo && <SettingAccountData />}
      </main>
    </SettingTemplate>
  );
}

export const SettingTemplate = styled(PageTemplate)`
  main {
    width: 100%;
    max-width: 824px;
    margin: 0 auto;
    padding: 32px 28px 64px;
    ${media.phone} {
      padding: 16px 16px 48px;
    }
  }
  h1 {
    margin: 0 0 6px;
    font-size: 48px;
    letter-spacing: -0.03em;
    ${media.phone} {
      font-size: 34px;
    }
  }
  .lede {
    margin: 0 0 20px;
    padding-bottom: 16px;
    border-bottom: 2px solid ${themedPalette.ink};
    color: ${themedPalette.mute};
    font-size: 15px;
  }
`;

const Info = styled.aside`
  display: grid; gap: 4px; margin: 0 0 20px; padding: 16px; border-radius: 12px;
  background: ${themedPalette.soft}; color: ${themedPalette.ink2};
  a { color: ${themedPalette.cite}; text-decoration: none; font-weight: 700; }
`;
const Activity = styled.section`
  margin-top: 36px; border-top: 2px solid ${themedPalette.ink};
  h2 { margin: 20px 0 14px; font-size: 28px; }
  .counts { display: flex; flex-wrap: wrap; gap: 12px; }
  .counts > * { padding: 12px 16px; border-radius: 12px; background: ${themedPalette.soft}; color: ${themedPalette.ink}; text-decoration: none; }
  ul { list-style: none; margin: 16px 0 0; padding: 0; }
  li { display: grid; gap: 4px; padding: 12px 0; border-top: 1px solid ${themedPalette.line}; }
  li a, .empty a { color: ${themedPalette.cite}; text-decoration: none; font-weight: 700; }
  li span { color: ${themedPalette.mute}; font-size: 13px; text-transform: capitalize; }
`;

export default SettingPage;
