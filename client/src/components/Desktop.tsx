import { type KeyboardEvent, type ReactNode, useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DESKTOP_GRID_ROWS,
  DESKTOP_WINDOWS,
  type DesktopWindowConfig,
  LANDSCAPE_MOBILE_GRID_ROWS,
  LANDSCAPE_MOBILE_MAX_HEIGHT,
  type WindowId,
} from '../config/windows.config';
import { AboutUsWindow } from './AboutUs/AboutUsWindow';
import { DesktopIcon } from './DesktopIcon';
import { Logo } from './Logo/Logo';
import { ReferenceOverlay } from './ReferenceOverlay';
import { ReviewsWindow } from './Reviews/ReviewsWindow';
import { Scene } from './Scene/Scene';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';

interface DesktopProps {
  activeWindow?: DesktopWindowConfig;
  isWindowMinimized?: boolean;
  onRestoreWindow?: () => void;
  children?: ReactNode;
}

function getNextColumnGridIndex(
  current: number,
  key: string,
  total: number,
  rows: number,
): number | null {
  const col = Math.floor(current / rows);
  const row = current % rows;
  const colStart = col * rows;
  const colLen = Math.min(rows, total - colStart);

  if (key === 'ArrowDown') {
    return colStart + ((row + 1) % colLen);
  }
  if (key === 'ArrowUp') {
    return colStart + ((row - 1 + colLen) % colLen);
  }

  if (key === 'ArrowRight' || key === 'ArrowLeft') {
    const dir = key === 'ArrowRight' ? 1 : -1;
    const numCols = Math.ceil(total / rows);
    for (let step = 1; step < numCols; step++) {
      const nextCol = (col + dir * step + numCols) % numCols;
      const candidate = nextCol * rows + row;
      if (candidate < total) return candidate;
    }
    return null;
  }

  return null;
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
  const [isReviewsOpen, setIsReviewsOpen] = useState(false);
  const [isReviewsMinimized, setIsReviewsMinimized] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isAboutMinimized, setIsAboutMinimized] = useState(false);
  const [activeLocalWindow, setActiveLocalWindow] = useState<'reviews' | 'about' | null>(null);
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reviewsWindowConfig = DESKTOP_WINDOWS.find((item) => item.id === 'reviews');
  const aboutWindowConfig = DESKTOP_WINDOWS.find((item) => item.id === 'about');

  const handleOpenWindow = useCallback(
    (item: DesktopWindowConfig) => {
      setStartMenuOpen(false);
      if (item.id === 'reviews') {
        setIsReviewsOpen(true);
        setIsReviewsMinimized(false);
        setIsAboutMinimized(true);
        setActiveLocalWindow('reviews');
        return;
      }
      if (item.id === 'about') {
        setIsAboutOpen(true);
        setIsAboutMinimized(false);
        setIsReviewsMinimized(true);
        setActiveLocalWindow('about');
        return;
      }
      if (item.route === '/') {
        navigate('/', { state: { openHome: true } });
        return;
      }
      navigate(item.route);
    },
    [navigate],
  );

  const handleDesktopClick = () => {
    setSelectedId(null);
    setStartMenuOpen(false);
  };

  const handleIconKeyDown = (index: number, item: DesktopWindowConfig) => {
    return (event: KeyboardEvent<HTMLButtonElement>) => {
      const rows =
        window.innerHeight <= LANDSCAPE_MOBILE_MAX_HEIGHT
          ? LANDSCAPE_MOBILE_GRID_ROWS
          : DESKTOP_GRID_ROWS;
      const nextIndex = getNextColumnGridIndex(index, event.key, DESKTOP_WINDOWS.length, rows);

      if (nextIndex !== null) {
        event.preventDefault();
        setSelectedId(DESKTOP_WINDOWS[nextIndex].id);
        iconRefs.current[nextIndex]?.focus();
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        handleOpenWindow(item);
      } else if (event.key === 'Escape') {
        setSelectedId(null);
      }
    };
  };

  return (
    <main className="xp-desktop" onClick={handleDesktopClick}>
      <Scene />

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
            onOpen={handleOpenWindow}
            onKeyDown={handleIconKeyDown(index, item)}
          />
        ))}
      </div>

      <Logo />

      {children}

      {isReviewsOpen && (
        <ReviewsWindow
          isMinimized={isReviewsMinimized}
          onClose={() => {
            setIsReviewsOpen(false);
            setIsReviewsMinimized(false);
            setActiveLocalWindow(isAboutOpen ? 'about' : null);
          }}
          onMinimize={() => setIsReviewsMinimized(true)}
        />
      )}

      {isAboutOpen && (
        <AboutUsWindow
          isMinimized={isAboutMinimized}
          onClose={() => {
            setIsAboutOpen(false);
            setIsAboutMinimized(false);
            setActiveLocalWindow(isReviewsOpen ? 'reviews' : null);
          }}
          onMinimize={() => setIsAboutMinimized(true)}
        />
      )}

      <StartMenu
        isOpen={startMenuOpen}
        onClose={() => setStartMenuOpen(false)}
        onSelectWindow={handleOpenWindow}
      />

      <Taskbar
        startMenuOpen={startMenuOpen}
        onToggleStartMenu={() => setStartMenuOpen((prev) => !prev)}
        activeWindow={
          activeLocalWindow === 'about'
            ? aboutWindowConfig
            : activeLocalWindow === 'reviews'
              ? reviewsWindowConfig
              : activeWindow
        }
        isMinimized={
          activeLocalWindow === 'about'
            ? isAboutMinimized
            : activeLocalWindow === 'reviews'
              ? isReviewsMinimized
              : isWindowMinimized
        }
        onRestoreWindow={
          activeLocalWindow === 'about'
            ? () => setIsAboutMinimized((prev) => !prev)
            : activeLocalWindow === 'reviews'
              ? () => setIsReviewsMinimized((prev) => !prev)
              : onRestoreWindow
        }
      />

      <ReferenceOverlay />
    </main>
  );
}
