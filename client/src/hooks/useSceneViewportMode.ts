import { useEffect, useState } from 'react';
import { SCENE_BREAKPOINTS, type SceneViewportMode } from '../config/scene.config';

function detectSceneViewportMode(): SceneViewportMode {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerHeight <= SCENE_BREAKPOINTS.landscapeMaxHeight) {
    return 'mobile-landscape';
  }
  if (window.innerWidth <= SCENE_BREAKPOINTS.mobileMaxWidth) {
    return 'mobile-portrait';
  }
  return 'desktop';
}

export function useSceneViewportMode(): SceneViewportMode {
  const [mode, setMode] = useState<SceneViewportMode>(() => detectSceneViewportMode());

  useEffect(() => {
    const landscapeQuery = window.matchMedia(
      `(max-height: ${SCENE_BREAKPOINTS.landscapeMaxHeight}px)`,
    );
    const portraitQuery = window.matchMedia(`(max-width: ${SCENE_BREAKPOINTS.mobileMaxWidth}px)`);

    const updateMode = () => setMode(detectSceneViewportMode());
    landscapeQuery.addEventListener('change', updateMode);
    portraitQuery.addEventListener('change', updateMode);

    return () => {
      landscapeQuery.removeEventListener('change', updateMode);
      portraitQuery.removeEventListener('change', updateMode);
    };
  }, []);

  return mode;
}
