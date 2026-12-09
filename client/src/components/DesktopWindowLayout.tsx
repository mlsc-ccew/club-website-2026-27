import { type ReactNode, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Desktop } from './Desktop';
import { WindowFrame } from './WindowFrame';
import type { DesktopWindowConfig } from '../config/windows.config';

interface DesktopWindowLayoutProps {
  config: DesktopWindowConfig;
  bodyClassName?: string;
  children?: ReactNode;
}

/**
 * Shared layout for routed sections: renders the desktop behind an XP WindowFrame
 * with minimize, restore (via taskbar), maximize, and close (returns to clean desktop "/").
 */
export function DesktopWindowLayout({ config, bodyClassName, children }: DesktopWindowLayoutProps) {
  const navigate = useNavigate();
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    setIsMinimized(false);
  }, [config.id]);

  const handleClose = () => {
    navigate('/', { replace: true, state: null });
  };

  return (
    <Desktop
      activeWindow={config}
      isWindowMinimized={isMinimized}
      onRestoreWindow={() => setIsMinimized((prev) => !prev)}
    >
      {!isMinimized && (
        <WindowFrame
          title={config.windowTitle}
          icon={config.iconSrc}
          onClose={handleClose}
          onMinimize={() => setIsMinimized(true)}
          bodyClassName={bodyClassName}
        >
          {children ?? (
            <>
              <h1 className="xp-window__heading">{config.label}</h1>
              <p className="xp-window__text">{config.placeholderBody}</p>
            </>
          )}
        </WindowFrame>
      )}
    </Desktop>
  );
}
