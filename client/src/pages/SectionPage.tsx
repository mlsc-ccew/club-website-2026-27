import { useLocation } from 'react-router-dom';
import { Desktop } from '../components/Desktop';
import { DesktopWindowLayout } from '../components/DesktopWindowLayout';
import { EventsWindow } from '../components/Events/EventsWindow';
import type { DesktopWindowConfig, WindowId } from '../config/windows.config';
import { ACHIEVEMENTS_DATA } from '../data/achievements';
import { EVENTS_DATA } from '../data/events';
import { REVIEWS_DATA } from '../data/reviews';
import { TEAM_DATA } from '../data/team';
import { MeetTheTeamPage } from '../components/MeetTheTeam/MeetTheTeam';

interface SectionPageProps {
  config: DesktopWindowConfig;
  isHomeRoute?: boolean;
}

interface HomeRouteState {
  openHome?: boolean;
}

const STATIC_ENTRY_COUNTS: Partial<Record<WindowId, number>> = {
  events: EVENTS_DATA.length,
  achievements: ACHIEVEMENTS_DATA.length,
  team: TEAM_DATA.length,
  reviews: REVIEWS_DATA.length,
};

export function SectionPage({ config, isHomeRoute = false }: SectionPageProps) {
  const location = useLocation();
  const state = location.state as HomeRouteState | null;

  if (isHomeRoute && !state?.openHome) {
    return <Desktop />;
  }

 if (config.id === 'team') {
  return (
    <DesktopWindowLayout config={config}>
      <MeetTheTeamPage embedded />
    </DesktopWindowLayout>
  );
}

  const staticCount = STATIC_ENTRY_COUNTS[config.id];

  return (
    <DesktopWindowLayout
      config={config}
      bodyClassName={config.id === 'events' ? 'events-window-body' : undefined}
    >
      {config.id === 'events' ? (
        <EventsWindow />
      ) : (
        <>
          <h1 className="xp-window__heading">{config.label}</h1>
          <p className="xp-window__text">
            {config.placeholderBody}
            {staticCount !== undefined ? ` (${staticCount} static sample entries loaded)` : ''}
          </p>
        </>
      )}
    </DesktopWindowLayout>
  );
}
