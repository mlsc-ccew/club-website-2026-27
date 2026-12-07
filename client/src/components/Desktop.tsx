import { type KeyboardEvent, type ReactNode, useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DESKTOP_WINDOWS, type DesktopWindowConfig, type WindowId } from '../config/windows.config';
import { DesktopIcon } from './DesktopIcon';
import { ReferenceOverlay } from './ReferenceOverlay';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';

interface DesktopProps {
  activeWindow?: DesktopWindowConfig;
  isWindowMinimized?: boolean;
  onRestoreWindow?: () => void;
  children?: ReactNode;
}

export function Desktop({
  activeWindow,
  isWindowMinimized = false,
  onRestoreWindow,
  children,
}: DesktopProps) {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<WindowId | null>(null);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleOpenRoute = useCallback(
    (route: DesktopWindowConfig['route']) => {
      setStartMenuOpen(false);
      navigate(route);
    },
    [navigate],
  );

  const handleDesktopClick = () => {
    setSelectedId(null);
    setStartMenuOpen(false);
  };

  const handleIconKeyDown = (index: number, item: DesktopWindowConfig) => {
    return (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        const nextIndex = (index + 1) % DESKTOP_WINDOWS.length;
        setSelectedId(DESKTOP_WINDOWS[nextIndex].id);
        iconRefs.current[nextIndex]?.focus();
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const prevIndex = (index - 1 + DESKTOP_WINDOWS.length) % DESKTOP_WINDOWS.length;
        setSelectedId(DESKTOP_WINDOWS[prevIndex].id);
        iconRefs.current[prevIndex]?.focus();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        handleOpenRoute(item.route);
      } else if (event.key === 'Escape') {
        setSelectedId(null);
      }
    };
  };

  return (
    <main className="xp-desktop" onClick={handleDesktopClick}>
      <div className="xp-wallpaper" aria-hidden="true" />

      <div className="xp-icon-grid" role="region" aria-label="Desktop icons">
        {DESKTOP_WINDOWS.map((item, index) => (
          <DesktopIcon
            key={item.id}
            item={item}
            isSelected={selectedId === item.id}
            buttonRef={(el) => {
              iconRefs.current[index] = el;
            }}
            onSelect={(id) => {
              setSelectedId(id);
              setStartMenuOpen(false);
            }}
            onOpen={handleOpenRoute}
            onKeyDown={handleIconKeyDown(index, item)}
          />
        ))}
      </div>

      {children}

      <StartMenu
        isOpen={startMenuOpen}
        onClose={() => setStartMenuOpen(false)}
        onSelectRoute={handleOpenRoute}
      />

      <Taskbar
        startMenuOpen={startMenuOpen}
        onToggleStartMenu={() => setStartMenuOpen((prev) => !prev)}
        activeWindow={activeWindow}
        isMinimized={isWindowMinimized}
        onRestoreWindow={onRestoreWindow}
      />

      <ReferenceOverlay />
    </main>
  );
}
