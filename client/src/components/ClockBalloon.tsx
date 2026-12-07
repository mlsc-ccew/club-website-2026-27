interface ClockBalloonProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Classic Windows XP notification balloon anchored above the system tray clock.
 */
export function ClockBalloon({ isOpen, onClose }: ClockBalloonProps) {
  if (!isOpen) return null;

  return (
    <div
      className="xp-balloon"
      role="status"
      aria-live="polite"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="xp-balloon__close"
        aria-label="Close notification"
        onClick={onClose}
      >
        ×
      </button>
      <div className="xp-balloon__title">MLSC Events</div>
      <div className="xp-balloon__body">Upcoming events coming soon</div>
    </div>
  );
}
