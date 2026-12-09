import { type ReactNode, useEffect, useState } from 'react';

interface WindowFrameProps {
  title: string;
  icon?: string;
  onClose: () => void;
  onMinimize?: () => void;
  bodyClassName?: string;
  children: ReactNode;
}

/**
 * Reusable Windows XP-style window frame for section windows and future dialogs.
 */
export function WindowFrame({
  title,
  icon,
  onClose,
  onMinimize,
  bodyClassName,
  children,
}: WindowFrameProps) {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="xp-window-layer" onClick={(e) => e.stopPropagation()}>
      <section
        className={`xp-window${isMaximized ? ' is-maximized' : ''}`}
        role="dialog"
        aria-label={title}
      >
        <header className="xp-window__titlebar">
          <div className="xp-window__title-left">
            {icon && <img src={icon} alt="" className="xp-window__icon" draggable={false} />}
            <span className="xp-window__title">{title}</span>
          </div>

          <div className="xp-window__controls">
            <button
              type="button"
              className="xp-window__btn xp-window__btn--min"
              aria-label="Minimize window"
              onClick={onMinimize ?? onClose}
            >
              _
            </button>
            <button
              type="button"
              className="xp-window__btn xp-window__btn--max"
              aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
              onClick={() => setIsMaximized((prev) => !prev)}
            >
              □
            </button>
            <button
              type="button"
              className="xp-window__btn is-close"
              aria-label="Close window"
              onClick={onClose}
            >
              ×
            </button>
          </div>
        </header>

        <div className={`xp-window__body${bodyClassName ? ` ${bodyClassName}` : ''}`}>{children}</div>
      </section>
    </div>
  );
}
