import {useEffect} from 'react';
import {PreviewBanner} from '@/src/components/preview/PreviewBanner';
import {WelcomeExperience} from '@/src/pages/WelcomePage';

/**
 * Development-only preview wrapper for the animated welcome screen.
 * Reuses the exact WelcomeExperience and original UNLOOP logo sequence
 * without creating fake authentication or fake user names.
 */
export function PreviewWelcomePage() {
  useEffect(() => {
    document.title = 'Welcome Preview — UNLOOP';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F8F4EE]">
      <PreviewBanner />
      <div className="flex-1">
        <WelcomeExperience
          userDisplayName={null}
          forceReplay
          actionTo="/preview/investigation"
        />
      </div>
    </div>
  );
}
