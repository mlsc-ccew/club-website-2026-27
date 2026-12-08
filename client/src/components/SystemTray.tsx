import volumeIcon from '../assets/icons/volume.svg';
import wifiIcon from '../assets/icons/wifi.svg';
import { useAnimationPreference } from '../hooks/useAnimationPreference';
import { Clock } from './Clock';

export function SystemTray() {
  const { animationEnabled, toggleAnimation } = useAnimationPreference();
  const label = animationEnabled ? 'Animations: On' : 'Animations: Off';

  return (
    <div className="xp-tray" aria-label="System tray">
      <button
        type="button"
        className="xp-tray__anim-btn"
        onClick={toggleAnimation}
        aria-label={label}
        aria-pressed={animationEnabled}
        title={label}
      >
        <svg className="xp-tray__anim-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          {animationEnabled ? (
            <>
              <rect x="3.5" y="2.8" width="3.2" height="10.4" rx="0.8" fill="#ffffff" />
              <rect x="9.3" y="2.8" width="3.2" height="10.4" rx="0.8" fill="#ffffff" />
            </>
          ) : (
            <path d="M4.2 2.8L13 8L4.2 13.2V2.8Z" fill="#ffffff" strokeLinejoin="round" />
          )}
        </svg>
      </button>

      <img
        src={volumeIcon}
        alt="Volume"
        className="xp-tray__icon xp-tray__icon--volume"
        draggable={false}
      />
      <img
        src={wifiIcon}
        alt="Wi-Fi connected"
        className="xp-tray__icon xp-tray__icon--wifi"
        draggable={false}
      />
      <Clock />
    </div>
  );
}
