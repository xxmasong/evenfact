import { destroy, get, put } from './ApiService';

export type VoteChoice = 'yes' | 'no';
export type AccountVote = {
  forecast_id: number;
  choice: VoteChoice;
  question: string;
  deadline_at: string;
  status: string;
  correct: boolean | null;
  voted_at: string;
};
export type VotesResponse = {
  data: AccountVote[];
  summary: { total: number; open: number; settled: number; correct: number };
};

export async function votes(): Promise<VotesResponse | null> {
  try {
    const response = await get('/api/account/votes');
    return response.status === 200 ? response.data : null;
  } catch { return null; }
}

export async function callForecast(id: number, choice: VoteChoice) {
  const response = await put(`/api/account/votes/${id}`, { choice });
  return response.data?.data;
}

export async function undoCall(id: number) {
  return destroy(`/api/account/votes/${id}`);
}
