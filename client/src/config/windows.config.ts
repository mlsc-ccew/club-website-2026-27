import iconAbout from '../assets/icon-about.png';
import iconAchievements from '../assets/icon-achievements.png';
import iconContact from '../assets/icon-contact.png';
import iconEvents from '../assets/icon-events.png';
import iconHome from '../assets/icon-home.png';
import iconReviews from '../assets/icon-reviews.png';
import iconTeam from '../assets/icon-team.png';

export type WindowId =
  'home' | 'events' | 'achievements' | 'about' | 'contact' | 'team' | 'reviews';

export interface DesktopWindowConfig {
  id: WindowId;
  label: string;
  route: `/${string}`;
  iconSrc: string;
  windowTitle: string;
  placeholderBody: string;
}

export const DESKTOP_GRID_ROWS = 4;
export const LANDSCAPE_MOBILE_GRID_ROWS = 3;
export const LANDSCAPE_MOBILE_MAX_HEIGHT = 520;

/**
 * Single source of truth for desktop icons, Start menu entries, and window routes.
 */
export const DESKTOP_WINDOWS: DesktopWindowConfig[] = [
  {
    id: 'home',
    label: 'Home',
    route: '/',
    iconSrc: iconHome,
    windowTitle: 'Home',
    placeholderBody: 'Coming soon',
  },
  {
    id: 'events',
    label: 'Events',
    route: '/events',
    iconSrc: iconEvents,
    windowTitle: 'Events - MLSC CCOEW',
    placeholderBody: 'Coming soon',
  },
  {
    id: 'achievements',
    label: 'Achievements',
    route: '/achievements',
    iconSrc: iconAchievements,
    windowTitle: 'Achievements',
    placeholderBody: 'Coming soon',
  },
  {
    id: 'about',
    label: 'About Us',
    route: '/about',
    iconSrc: iconAbout,
    windowTitle: 'About Us',
    placeholderBody: 'Coming soon',
  },
  {
    id: 'contact',
    label: 'Contact Us',
    route: '/contact',
    iconSrc: iconContact,
    windowTitle: 'Contact Us',
    placeholderBody: 'Coming soon',
  },
  {
    id: 'team',
    label: 'Meet the Team',
    route: '/team',
    iconSrc: iconTeam,
    windowTitle: 'Meet the Team',
    placeholderBody: 'Coming soon',
  },
  {
    id: 'reviews',
    label: 'Reviews',
    route: '/reviews',
    iconSrc: iconReviews,
    windowTitle: 'Reviews',
    placeholderBody: 'Coming soon',
  },
];
