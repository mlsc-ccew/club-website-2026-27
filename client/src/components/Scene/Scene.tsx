import { useEffect, useState } from 'react';
import { getAllSceneImageSources } from '../../config/scene.config';
import { useSceneViewportMode } from '../../hooks/useSceneViewportMode';
import { Clouds } from './Clouds';
import './Scene.css';

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function Scene() {
  const mode = useSceneViewportMode();
  const [isReady, setIsReady] = useState(false);
  const [isPaused, setIsPaused] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  useEffect(() => {
    let active = true;
    Promise.all(getAllSceneImageSources().map(preloadImage)).then(() => {
      if (active) setIsReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPaused(document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const sceneClasses = ['xp-scene', isReady ? 'is-ready' : '', isPaused ? 'is-paused' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={sceneClasses} aria-hidden="true">
      <div className="xp-scene__layers">
        <div className="xp-scene-sky" />
        <Clouds mode={mode} />
        <div className="xp-scene-hills" />
      </div>
    </div>
  );
}
