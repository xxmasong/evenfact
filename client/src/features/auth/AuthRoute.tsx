import { Redirect, useLocation } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import { AUTH_ROUTES } from './constants';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import LoginPage from './pages/LoginPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import SignupPage from './pages/SignupPage';

export default function AuthRoute() {
  const location = useLocation();
  const { user, validating } = useAuth();
  if (!validating && user && !user.demo) return <Redirect to="/" />;
  if (location.pathname === AUTH_ROUTES.SIGNUP) return <SignupPage />;
  if (location.pathname === AUTH_ROUTES.FORGOT) return <ForgotPasswordPage />;
  if (location.pathname === AUTH_ROUTES.RESET) return <ResetPasswordPage />;
  return <LoginPage />;
}
