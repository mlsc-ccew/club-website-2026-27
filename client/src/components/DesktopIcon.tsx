import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type Ref,
  useEffect,
  useRef,
} from 'react';
import type { DesktopWindowConfig } from '../config/windows.config';

interface DesktopIconProps {
  item: DesktopWindowConfig;
  isSelected: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  onSelect: (id: DesktopWindowConfig['id']) => void;
  onOpen: (item: DesktopWindowConfig) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

const TOUCH_OPEN_DELAY_MS = 150;

export function DesktopIcon({
  item,
  isSelected,
  buttonRef,
  onSelect,
  onOpen,
  onKeyDown,
}: DesktopIconProps) {
  const tapTimerRef = useRef<number | undefined>(undefined);
  const lastPointerTypeRef = useRef<string>('mouse');

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== undefined) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    lastPointerTypeRef.current = event.pointerType;
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    if (lastPointerTypeRef.current === 'touch') {
      // Briefly show XP selection highlight before opening on single touch tap
      onSelect(item.id);
      if (tapTimerRef.current !== undefined) {
        window.clearTimeout(tapTimerRef.current);
      }
      tapTimerRef.current = window.setTimeout(() => {
        onOpen(item);
      }, TOUCH_OPEN_DELAY_MS);
      return;
    }

    onSelect(item.id);
  };

  const handleDoubleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (lastPointerTypeRef.current === 'touch') return;
    onOpen(item);
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`xp-desktop-icon${isSelected ? ' is-selected' : ''}`}
      data-icon-id={item.id}
      aria-label={`Open ${item.label}`}
      aria-pressed={isSelected}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="xp-desktop-icon__art">
        <img src={item.iconSrc} alt="" className="xp-desktop-icon__img" draggable={false} />
      </span>
      <span className="xp-desktop-icon__label">{item.label}</span>
    </button>
  );
}
