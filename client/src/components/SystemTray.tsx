import volumeIcon from '../assets/icons/volume.svg';
import wifiIcon from '../assets/icons/wifi.svg';
import { Clock } from './Clock';

export function SystemTray() {
  return (
    <div className="xp-tray" aria-label="System tray">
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
