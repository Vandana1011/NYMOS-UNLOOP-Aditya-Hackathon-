import {useEffect} from 'react';
import {LoginForm} from '@/src/components/auth/LoginForm';

/**
 * Login route view rendered inside the persistent split-screen AuthLayout.
 */
export function LoginPage() {
  useEffect(() => {
    document.title = 'Log in — UNLOOP';
  }, []);

  return <LoginForm />;
}
