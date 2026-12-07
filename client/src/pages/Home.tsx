import { DesktopWindowLayout } from '../components/DesktopWindowLayout';
import { DESKTOP_WINDOWS } from '../config/windows.config';

const config = DESKTOP_WINDOWS.find((w) => w.id === 'home')!;

export function Home() {
  return (
    <DesktopWindowLayout config={config}>
      <h1 className="xp-window__heading">{config.label}</h1>
      <p className="xp-window__text">{config.placeholderBody}</p>
    </DesktopWindowLayout>
  );
}
