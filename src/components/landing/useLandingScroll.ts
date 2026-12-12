import { useState, useEffect } from 'react';

export interface ScrollState {
  scrollY: number;
  progress: number; // 0 to 1 over scrollable height
  direction: 'up' | 'down' | 'idle';
  isScrolled: boolean; // true if scrolled > 20px
  reducedMotion: boolean;
}

export function useLandingScroll(containerId = 'landing-scroll-container') {
  const [scrollState, setScrollState] = useState<ScrollState>({
    scrollY: 0,
    progress: 0,
    direction: 'idle',
    isScrolled: false,
    reducedMotion: false,
  });

  useEffect(() => {
    // Check reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateReducedMotion = () => {
      setScrollState((prev) => ({ ...prev, reducedMotion: mediaQuery.matches }));
    };
    updateReducedMotion();
    mediaQuery.addEventListener('change', updateReducedMotion);

    const container = document.getElementById(containerId) || window;
    let lastScrollY = 0;
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          let currentY = 0;
          let maxScroll = 1;

          if (container instanceof HTMLElement) {
            currentY = container.scrollTop;
            maxScroll = Math.max(container.scrollHeight - container.clientHeight, 1);
          } else {
            currentY = window.scrollY;
            maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
          }

          const progress = Math.min(Math.max(currentY / maxScroll, 0), 1);
          const direction = currentY > lastScrollY ? 'down' : currentY < lastScrollY ? 'up' : 'idle';

          setScrollState((prev) => ({
            ...prev,
            scrollY: currentY,
            progress,
            direction,
            isScrolled: currentY > 25,
          }));

          lastScrollY = currentY;
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    // Trigger initial check
    handleScroll();

    return () => {
      mediaQuery.removeEventListener('change', updateReducedMotion);
      container.removeEventListener('scroll', handleScroll);
    };
  }, [containerId]);

  return scrollState;
}
