import { ActionType } from 'typesafe-actions';
import * as actions from './actions';
import { AuthUser } from '@/types/user';

export type CoreAction = ActionType<typeof actions>;

export type CoreState = {
  layer: boolean;
  user: AuthUser | null;
};
