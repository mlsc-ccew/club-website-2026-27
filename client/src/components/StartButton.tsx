import windowsFlag from '../assets/icons/windows-flag.svg';

interface StartButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function StartButton({ isOpen, onToggle }: StartButtonProps) {
  return (
    <button
      type="button"
      className={`xp-start-button${isOpen ? ' is-open' : ''}`}
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-label="Open Start menu"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
    >
      <img src={windowsFlag} alt="" className="xp-start-button__flag" draggable={false} />
      <span className="xp-start-button__text">Start</span>
    </button>
  );
}
