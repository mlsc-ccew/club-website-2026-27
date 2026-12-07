import type { CSSProperties } from 'react';
import { CLOUDS_BY_MODE, type SceneViewportMode } from '../../config/scene.config';

interface CloudsProps {
  mode: SceneViewportMode;
}

export function Clouds({ mode }: CloudsProps) {
  const clouds = CLOUDS_BY_MODE[mode];

  return (
    <div className="xp-scene-clouds" aria-hidden="true">
      {clouds.map((cloud) => {
        const style = {
          top: `${cloud.topVh}vh`,
          width: `${cloud.widthVw}vw`,
          opacity: cloud.opacity,
          '--cloud-duration': `${cloud.durationSec}s`,
          '--cloud-delay': `${cloud.delaySec}s`,
        } as CSSProperties;

        return (
          <img
            key={cloud.id}
            src={cloud.src}
            alt=""
            className="xp-cloud"
            style={style}
            draggable={false}
          />
        );
      })}
    </div>
  );
}
