import { useEffect, useRef, useState } from 'react';
import { ClockBalloon } from './ClockBalloon';

function formatClockTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function Clock() {
  const [timeText, setTimeText] = useState<string>(() => formatClockTime(new Date()));
  const [balloonOpen, setBalloonOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Align updates to the exact start of each minute
  useEffect(() => {
    let intervalId: number | undefined;
    const update = () => setTimeText(formatClockTime(new Date()));

    const now = new Date();
    const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    const timeoutId = window.setTimeout(() => {
      update();
      intervalId = window.setInterval(update, 60_000);
    }, msToNextMinute);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, []);

  // Auto-dismiss after 4s, or close on outside click / Escape
  useEffect(() => {
    if (!balloonOpen) return;

    const autoDismissId = window.setTimeout(() => {
      setBalloonOpen(false);
    }, 4000);

    const handleOutsidePointer = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setBalloonOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setBalloonOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointer);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(autoDismissId);
      document.removeEventListener('pointerdown', handleOutsidePointer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [balloonOpen]);

  return (
    <div ref={containerRef} className="xp-clock-wrap">
      <button
        type="button"
        className="xp-clock-btn"
        aria-expanded={balloonOpen}
        aria-label={`System clock ${timeText}. Activate for upcoming events notice`}
        onClick={(e) => {
          e.stopPropagation();
          setBalloonOpen((prev) => !prev);
        }}
      >
        {timeText}
      </button>

      <ClockBalloon isOpen={balloonOpen} onClose={() => setBalloonOpen(false)} />
    </div>
  );
}
