import type { DesktopWindowConfig } from '../config/windows.config';
import { StartButton } from './StartButton';
import { SystemTray } from './SystemTray';

interface TaskbarProps {
  startMenuOpen: boolean;
  onToggleStartMenu: () => void;
  activeWindow?: DesktopWindowConfig;
  isMinimized?: boolean;
  onRestoreWindow?: () => void;
}

export function Taskbar({
  startMenuOpen,
  onToggleStartMenu,
  activeWindow,
  isMinimized = false,
  onRestoreWindow,
}: TaskbarProps) {
  return (
    <footer
      className="xp-taskbar"
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="xp-taskbar__left">
        <StartButton isOpen={startMenuOpen} onToggle={onToggleStartMenu} />

        {activeWindow && (
          <div className="xp-taskbar__tasks">
            <button
              type="button"
              className={`xp-taskbar__window-btn${!isMinimized ? ' is-active' : ''}`}
              onClick={onRestoreWindow}
              aria-label={`Toggle ${activeWindow.label} window`}
              title={activeWindow.windowTitle}
            >
              <img src={activeWindow.iconSrc} alt="" draggable={false} />
              <span>{activeWindow.label}</span>
            </button>
          </div>
        )}
      </div>

      <SystemTray />
    </footer>
  );
}
