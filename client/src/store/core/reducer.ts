import { createReducer } from 'typesafe-actions';
import { CoreState, CoreAction } from './types';
import {
  SET_LAYER,
  SET_USER,
} from './actions';

const initialState: CoreState = {
  layer: false,
  user: null,
};

const core = createReducer<CoreState, CoreAction>(initialState, {
  [SET_LAYER]: (state, action) => ({
    ...state,
    layer: action.payload,
  }),
  [SET_USER]: (state, action) => ({
    ...state,
    user: action.payload,
  }),
});

export default core;
