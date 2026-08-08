'use client';

import { useEffect, useState, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function NavigationProgressBarContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Reset loading state on route change complete
    setIsLoading(false);
    setProgress(100);
    const timer = setTimeout(() => setProgress(0), 400);
    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (anchor && anchor.href && anchor.href.startsWith(window.location.origin)) {
        const targetUrl = new URL(anchor.href);
        const currentUrl = new URL(window.location.href);
        if (targetUrl.pathname !== currentUrl.pathname || targetUrl.search !== currentUrl.search) {
          setIsLoading(true);
          setProgress(35);
          const t1 = setTimeout(() => setProgress(75), 150);
          return () => clearTimeout(t1);
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, []);

  if (!isLoading && progress === 0) return null;

  return (
    <>
      {/* Top Loading Progress Bar */}
      <div 
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-violet-600 via-primary to-sky-400 z-[99999] transition-all duration-300 ease-out pointer-events-none shadow-[0_0_12px_rgba(139,92,246,0.8)]"
        style={{
          width: `${progress || (isLoading ? 75 : 100)}%`,
          opacity: progress === 100 ? 0 : 1,
          transition: progress === 100 ? 'opacity 0.3s ease-out, width 0.1s ease-out' : 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />
      {/* Top Right Floating Spinning Loader */}
      {isLoading && (
        <div className="fixed top-3 right-3 z-[99999] bg-background/90 backdrop-blur-md p-2 rounded-full border border-primary/30 shadow-xl pointer-events-none animate-in fade-in zoom-in-75 duration-150">
          <Loader2 className="w-4 h-4 text-primary animate-spin" />
        </div>
      )}
    </>
  );
}

export function NavigationProgressBar() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressBarContent />
    </Suspense>
  );
}
