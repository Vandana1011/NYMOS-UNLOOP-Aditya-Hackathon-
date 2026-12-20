/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {BrowserRouter} from 'react-router-dom';
import {AuthProvider} from '@/src/context/AuthContext';
import {InvestigationProvider} from '@/src/context/InvestigationContext';
import {LanguageProvider} from '@/src/context/LanguageContext';
import {AppRoutes} from '@/src/routes/AppRoutes';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <InvestigationProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </InvestigationProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
