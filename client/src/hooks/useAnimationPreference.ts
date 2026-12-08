import { useCallback, useEffect, useState } from 'react';

const ANIMATION_STORAGE_KEY = 'animationEnabled';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Resolves initial animation state: saved user choice overrides OS reduced-motion setting.
 */
function getInitialAnimationEnabled(): boolean {
  if (typeof window === 'undefined') return true;

  try {
    const saved = window.localStorage.getItem(ANIMATION_STORAGE_KEY);
    if (saved !== null) {
      return saved === 'true';
    }
  } catch {
    // Ignore storage access restrictions and fall back to media query.
  }

  return !(window.matchMedia && window.matchMedia(REDUCED_MOTION_QUERY).matches);
}

/**
 * Manages global desktop animation state, root `no-animation` class, and localStorage persistence.
 */
export function useAnimationPreference() {
  const [animationEnabled, setAnimationEnabled] = useState<boolean>(getInitialAnimationEnabled);

  useEffect(() => {
    document.documentElement.classList.toggle('no-animation', !animationEnabled);
  }, [animationEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const handleMediaChange = (event: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem(ANIMATION_STORAGE_KEY) !== null) return;
      } catch {
        // Ignore storage access errors.
      }
      setAnimationEnabled(!event.matches);
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  const toggleAnimation = useCallback(() => {
    setAnimationEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(ANIMATION_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors.
      }
      return next;
    });
  }, []);

  return { animationEnabled, toggleAnimation };
}
