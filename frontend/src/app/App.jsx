import { BrowserRouter } from 'react-router-dom';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { AuthProvider } from '../features/auth/AuthContext';
import { AppRoutes } from './routes';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-[var(--page)] text-[var(--ink)]">
          <SiteHeader />
          <main className="flex-1">
            <AppRoutes />
          </main>
          <SiteFooter />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
