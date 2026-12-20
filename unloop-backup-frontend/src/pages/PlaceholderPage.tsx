import {ArrowLeft} from 'lucide-react';
import {useEffect} from 'react';
import {BrandLogo} from '@/src/components/common/BrandLogo';
import {Button} from '@/src/components/common/Button';
import {Footer} from '@/src/components/layout/Footer';
import {Navbar} from '@/src/components/layout/Navbar';
import {APP_ROUTES} from '@/src/config/navigation';
import type {PlaceholderRouteMeta} from '@/src/types';

interface PlaceholderPageProps {
  meta: PlaceholderRouteMeta;
}

/**
 * Clearly labelled temporary placeholder for routes scheduled in upcoming
 * UNLOOP implementation phases. Does not simulate authentication or AI output.
 */
export function PlaceholderPage({meta}: PlaceholderPageProps) {
  useEffect(() => {
    document.title = meta.title;
    window.scrollTo(0, 0);
  }, [meta.title]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F8F4EE] text-[#251C21]">
      <Navbar />

      <main className="unloop-hero-canvas flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <section
          aria-labelledby="placeholder-heading"
          className="mx-auto w-full max-w-[600px] rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-8 sm:p-11 text-center"
        >
          <div className="mb-6 flex justify-center">
            <BrandLogo variant="navbar" />
          </div>

          <p className="font-body text-[13px] font-medium tracking-[0.08em] text-[#B85C7C]">
            Temporary Route Placeholder · {meta.path}
          </p>

          <h1
            id="placeholder-heading"
            className="mt-3 font-editorial text-[2rem] sm:text-[2.35rem] font-medium leading-tight text-[#251C21]"
          >
            {meta.heading}
          </h1>

          <p className="mt-4 font-body text-[16px] leading-[1.7] text-[#78656E]">
            {meta.description}
          </p>

          <p className="mt-5 pt-5 border-t border-[#E5D5DA]/80 font-body text-[14px] leading-relaxed text-[#5C4A52]">
            {meta.futureCapability}
          </p>

          <div className="mt-8 flex justify-center">
            <Button to={APP_ROUTES.home} variant="primary" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Homepage</span>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
