import { useEffect, useRef } from 'react';
import { DESKTOP_WINDOWS, type DesktopWindowConfig } from '../config/windows.config';

interface StartMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRoute: (route: DesktopWindowConfig['route']) => void;
}

export function StartMenu({ isOpen, onClose, onSelectRoute }: StartMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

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

  if (!isOpen) return null;

  return (
    <>
      <div className="xp-start-backdrop" aria-hidden="true" onClick={onClose} />
      <nav
        ref={menuRef}
        className="xp-start-menu"
        aria-label="Start menu"
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="xp-start-menu__header">
          <div className="xp-start-menu__avatar" aria-hidden="true">
            XP
          </div>
          <div>
            <div className="xp-start-menu__title">MLSC Explorer</div>
            <div className="xp-start-menu__subtitle">CCEW Pune</div>
          </div>
        </div>

        <ul className="xp-start-menu__list" role="menu">
          {DESKTOP_WINDOWS.map((item) => (
            <li key={item.id} role="none">
              <button
                type="button"
                role="menuitem"
                className="xp-start-menu__item"
                onClick={() => {
                  onClose();
                  onSelectRoute(item.route);
                }}
              >
                <img src={item.iconSrc} alt="" draggable={false} />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="xp-start-menu__footer">MLSC CCEW</div>
      </nav>
    </>
  );
}
