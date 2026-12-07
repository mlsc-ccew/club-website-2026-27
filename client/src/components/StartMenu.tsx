import { useEffect, useMemo, useRef, useState } from 'react';
import windowsFlag from '../assets/icons/windows-flag.svg';
import { DESKTOP_WINDOWS, type DesktopWindowConfig, type WindowId } from '../config/windows.config';
import './StartMenu.css';

interface StartMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectWindow: (item: DesktopWindowConfig) => void;
}

/**
 * Exact Start Menu item order (independent of the 2-column desktop icon grid order).
 */
const START_MENU_ORDER: readonly WindowId[] = [
  'home',
  'events',
  'achievements',
  'team',
  'reviews',
  'about',
  'contact',
];

function PixelArrowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 8 10" aria-hidden="true" shapeRendering="crispEdges">
      <polygon points="1,1 7,5 1,9" fill="currentColor" />
    </svg>
  );
}

/**
 * Crisp pixel-art CRT monitor and desktop unit matching the XP welcome panel icon.
 */
function PixelMonitorIcon() {
  return (
    <svg
      className="xp-start-menu__monitor"
      viewBox="0 0 32 32"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {/* CRT outer outline */}
      <rect x="4" y="2" width="24" height="19" fill="#18181b" />
      {/* Bezel highlights and cream casing */}
      <rect x="5" y="3" width="22" height="17" fill="#e6e1d3" />
      <rect x="5" y="3" width="22" height="1" fill="#ffffff" />
      <rect x="5" y="19" width="22" height="1" fill="#b8b2a2" />
      {/* Inner recessed screen frame */}
      <rect x="7" y="5" width="18" height="12" fill="#3f4859" />
      {/* Blue XP display */}
      <rect x="8" y="6" width="16" height="10" fill="#1d6cf5" />
      <rect x="8" y="6" width="14" height="5" fill="#4696ff" />
      <rect x="9" y="7" width="5" height="2" fill="#9bc9ff" />
      <rect x="8" y="14" width="16" height="2" fill="#0d47b8" />
      {/* Monitor power LED */}
      <rect x="23" y="18" width="2" height="1" fill="#22c55e" />
      {/* Neck stand */}
      <rect x="12" y="21" width="8" height="2" fill="#18181b" />
      <rect x="13" y="21" width="6" height="2" fill="#b8b2a2" />
      {/* Horizontal desktop chassis */}
      <rect x="3" y="23" width="26" height="7" fill="#18181b" />
      <rect x="4" y="24" width="24" height="5" fill="#e6e1d3" />
      <rect x="4" y="24" width="24" height="1" fill="#ffffff" />
      <rect x="4" y="28" width="24" height="1" fill="#ada796" />
      {/* Optical / floppy drive slot and status LEDs */}
      <rect x="6" y="26" width="9" height="1" fill="#6b7280" />
      <rect x="21" y="26" width="3" height="1" fill="#3b82f6" />
      <rect x="25" y="26" width="1" height="1" fill="#22c55e" />
    </svg>
  );
}

/**
 * Pixel-art red circular power icon for the Shut Down button.
 */
function PixelPowerIcon() {
  return (
    <svg
      className="xp-start-menu__power-icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {/* Red rounded disc with dark border highlight */}
      <rect x="4" y="1" width="8" height="14" fill="#b91c1c" />
      <rect x="2" y="2" width="12" height="12" fill="#dc2626" />
      <rect x="1" y="4" width="14" height="8" fill="#dc2626" />
      <rect x="4" y="2" width="8" height="2" fill="#ef4444" />
      <rect x="2" y="4" width="2" height="4" fill="#ef4444" />
      {/* Crisp white power glyph: stem + open ring */}
      <rect x="7" y="3" width="2" height="5" fill="#ffffff" />
      <rect x="4" y="5" width="2" height="2" fill="#ffffff" />
      <rect x="10" y="5" width="2" height="2" fill="#ffffff" />
      <rect x="3" y="7" width="2" height="3" fill="#ffffff" />
      <rect x="11" y="7" width="2" height="3" fill="#ffffff" />
      <rect x="4" y="10" width="2" height="2" fill="#ffffff" />
      <rect x="10" y="10" width="2" height="2" fill="#ffffff" />
      <rect x="6" y="11" width="4" height="2" fill="#ffffff" />
    </svg>
  );
}

export function StartMenu({ isOpen, onClose, onSelectWindow }: StartMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [isShutDown, setIsShutDown] = useState(false);

  const orderedItems = useMemo(() => {
    const byId = new Map(DESKTOP_WINDOWS.map((item) => [item.id, item]));
    return START_MENU_ORDER.map((id) => byId.get(id)).filter(
      (item): item is DesktopWindowConfig => item !== undefined,
    );
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsidePointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('.xp-start-button')) return;
      if (menuRef.current && !menuRef.current.contains(target)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointer);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isShutDown) return;

    const handleWakeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        setIsShutDown(false);
      }
    };

    document.addEventListener('keydown', handleWakeKey);
    return () => {
      document.removeEventListener('keydown', handleWakeKey);
    };
  }, [isShutDown]);

  const handleShutDown = () => {
    onClose();
    setIsShutDown(true);
  };

  return (
    <>
      {isOpen && (
        <>
          <div className="xp-start-backdrop" aria-hidden="true" onClick={onClose} />
          <nav
            ref={menuRef}
            className="xp-start-menu"
            aria-label="Start menu"
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
          >
            {/* Blue XP gradient header */}
            <header className="xp-start-menu__header">
              <img
                src={windowsFlag}
                alt=""
                className="xp-start-menu__header-flag"
                draggable={false}
              />
              <span className="xp-start-menu__header-title">Start Menu</span>
            </header>

            {/* Two-column body: navigation items on left, Welcome panel on right */}
            <div className="xp-start-menu__body">
              <ul className="xp-start-menu__list" role="menu">
                {orderedItems.map((item) => (
                  <li key={item.id} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      className="xp-start-menu__item"
                      onClick={() => {
                        onClose();
                        onSelectWindow(item);
                      }}
                    >
                      <img
                        src={item.iconSrc}
                        alt=""
                        className="xp-start-menu__item-icon"
                        draggable={false}
                      />
                      <span className="xp-start-menu__item-label">{item.label}</span>
                      <PixelArrowIcon className="xp-start-menu__arrow" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="xp-start-menu__divider" aria-hidden="true" />

              <aside className="xp-start-menu__right" aria-label="Welcome panel">
                <div className="xp-start-menu__welcome">
                  <PixelMonitorIcon />
                  <h2 className="xp-start-menu__welcome-title">Welcome!</h2>
                  <p className="xp-start-menu__welcome-text">
                    Explore, Join and be a part of our event!
                  </p>
                  <div className="xp-start-menu__right-divider" aria-hidden="true" />
                </div>

                <button type="button" className="xp-start-menu__shutdown" onClick={handleShutDown}>
                  <PixelPowerIcon />
                  <span className="xp-start-menu__shutdown-label">Shut Down</span>
                  <PixelArrowIcon className="xp-start-menu__arrow" />
                </button>
              </aside>
            </div>
          </nav>
        </>
      )}

      {isShutDown && (
        <div
          className="xp-shutdown-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Shutting down MLSC Explorer"
          onClick={() => setIsShutDown(false)}
        >
          <p className="xp-shutdown-overlay__text">MLSC Explorer is shutting down...</p>
          <button
            type="button"
            className="xp-shutdown-overlay__wake"
            onClick={(e) => {
              e.stopPropagation();
              setIsShutDown(false);
            }}
          >
            Turn On
          </button>
        </div>
      )}
    </>
  );
}
