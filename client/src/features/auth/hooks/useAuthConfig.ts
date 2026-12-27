import { useEffect, useState } from 'react';
import { fetchAuthConfig } from '../api/authApi';
import type { AuthConfig } from '../types';

export const useAuthConfig = () => {
  const [config, setConfig] = useState<AuthConfig>({ configured: false });
  useEffect(() => {
    let active = true;
    void fetchAuthConfig().then((next) => active && setConfig(next));
    return () => { active = false; };
  }, []);
  return config;
};
