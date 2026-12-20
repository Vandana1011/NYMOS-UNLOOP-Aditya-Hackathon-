import {useEffect} from 'react';
import {SignupForm} from '@/src/components/auth/SignupForm';

/**
 * Registration route view rendered inside the persistent split-screen AuthLayout.
 */
export function SignupPage() {
  useEffect(() => {
    document.title = 'Sign up — UNLOOP';
  }, []);

  return <SignupForm />;
}
