import {ArrowLeft} from 'lucide-react';
import {Link, Outlet, useLocation} from 'react-router-dom';
import {AuthBrandPanel} from '@/src/components/auth/AuthBrandPanel';
import {APP_ROUTES} from '@/src/config/navigation';

/**
 * Persistent split-screen authentication layout route.
 * Keeps the left cinematic branding panel mounted across /login, /signup,
 * and recovery routes while smoothly fading/sliding the right form panel.
 */
export function AuthLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row bg-[#F8F4EE] text-[#251C21]">
      {/* Left 55% persistent cinematic branding panel */}
      <AuthBrandPanel />

      {/* Right 45% warm ivory authentication panel */}
      <main className="relative flex flex-1 md:w-[54%] lg:w-[45%] flex-col bg-[#F8F4EE] px-5 sm:px-8 lg:px-12 py-7 sm:py-9 lg:py-10">
        {/* Back to home navigation */}
        <div className="flex items-center justify-start">
          <Link
            to={APP_ROUTES.home}
            className="group inline-flex items-center gap-2 rounded-md py-1 pr-2 font-body text-[14px] font-medium text-[#78656E] hover:text-[#681332] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span>Back to home</span>
          </Link>
        </div>

        {/* Vertically centered form container with smooth route transition */}
        <div className="flex flex-1 items-center justify-center py-8 md:py-6">
          <div
            key={location.pathname}
            className="unloop-auth-form-transition w-full max-w-[400px]"
          >
            <Outlet />
          </div>
        </div>

        {/* Mobile footer attribution */}
        <p className="md:hidden pt-4 text-center font-body text-[12px] text-[#78656E]">
          Made by Team NYMOS — Aditya Degree Women’s College
        </p>
      </main>
    </div>
  );
}
