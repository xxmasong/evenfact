import { useCallback } from 'react';
import { useHistory } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setLayer } from '@/store/core';
import { logout } from '@/services/AuthService';
import useAuth from './useAuth';

export default function useHeader() {
  const dispatch = useDispatch();  
  const history = useHistory();
  const { setUnauthorized } = useAuth();

  const onLogin = useCallback(() => {
    history.push('/login');
  }, [history]);

  const onLogout = useCallback(async () => {
    dispatch(setLayer(true));
    await logout();
    setUnauthorized();
  }, [setUnauthorized]);

  return { 
    onLogin,
    onLogout
  };
}
