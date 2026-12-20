import {useContext} from 'react';
import {AuthContext, type AuthContextValue} from '@/src/context/AuthContext';

/**
 * Accesses the UNLOOP authentication context from any component under AuthProvider.
 */
export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
