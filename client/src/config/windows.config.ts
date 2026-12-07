import iconAbout from '../assets/icon-about.png';
import iconAchievements from '../assets/icon-achievements.png';
import iconContact from '../assets/icon-contact.png';
import iconEvents from '../assets/icon-events.png';
import iconHome from '../assets/icon-home.png';

export type WindowId = 'home' | 'events' | 'achievements' | 'about' | 'contact';

export interface DesktopWindowConfig {
  id: WindowId;
  label: string;
  route: `/${string}`;
  iconSrc: string;
  windowTitle: string;
  placeholderBody: string;
}

/**
 * Central configuration for desktop icons, Start menu items, and window routes.
 * Add a new section by appending one object here and registering its route in App.tsx.
 */
export const DESKTOP_WINDOWS: DesktopWindowConfig[] = [
  {
    id: 'home',
    label: 'Home',
    route: '/home',
    iconSrc: iconHome,
    windowTitle: 'Home',
    placeholderBody: 'Coming soon',
  },
  {
    id: 'events',
    label: 'Events',
    route: '/events',
    iconSrc: iconEvents,
    windowTitle: 'Events',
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
];
