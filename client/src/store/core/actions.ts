import { deprecated } from 'typesafe-actions';
import { AuthUser } from '@/types/user';

const { createStandardAction } = deprecated;

export const SET_LAYER = 'core/SET_LAYER';
export const SET_USER = 'core/SET_USER';

export const setLayer = createStandardAction(SET_LAYER)<boolean>();
export const setUser = createStandardAction(SET_USER)<AuthUser>();

