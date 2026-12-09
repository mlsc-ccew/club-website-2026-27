import { useEffect, useMemo, useState } from 'react';
import iconEvents from '../../assets/icon-events.png';
import { EVENTS_DATA } from '../../data/events';
import type { EventItem } from '../../types';
import { EventMediaGalleryModal } from './EventMediaGalleryModal';
import './EventsWindow.css';

type EventCategory = 'upcoming' | 'past' | 'all';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatEventDate(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'TBA';
  }
  const [year, month, day] = date.split('-').map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

function splitEventTitle(title: string): { main: string; sub?: string } {
  const match = title.match(/^(.+?)\s*(\(.+\))$/);
  if (match) {
    return { main: match[1].trim(), sub: match[2].trim() };
  }
  return { main: title };
}

function getShortTrackLabel(title: string): string {
  return splitEventTitle(title).main;
}

function PixelGrassArtwork() {
  return (
    <svg
      viewBox="0 0 16 18"
      className="events-player__pixel-art"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Top grass cap */}
      <rect x="0" y="0" width="16" height="4" fill="#4f9d32" />
      <rect x="1" y="1" width="2" height="2" fill="#6bc445" />
      <rect x="5" y="0" width="3" height="2" fill="#6bc445" />
      <rect x="10" y="1" width="2" height="2" fill="#6bc445" />
      <rect x="13" y="0" width="2" height="3" fill="#3a7d22" />
      {/* Overhanging grass pixels */}
      <rect x="0" y="4" width="3" height="2" fill="#4f9d32" />
      <rect x="3" y="4" width="2" height="1" fill="#6bc445" />
      <rect x="5" y="4" width="3" height="3" fill="#4f9d32" />
      <rect x="8" y="4" width="2" height="2" fill="#3a7d22" />
      <rect x="10" y="4" width="2" height="3" fill="#4f9d32" />
      <rect x="12" y="4" width="4" height="2" fill="#3a7d22" />
      <rect x="1" y="6" width="2" height="1" fill="#3a7d22" />
      <rect x="6" y="7" width="1" height="1" fill="#3a7d22" />
      {/* Dirt body */}
      <rect x="0" y="6" width="16" height="12" fill="#7c5338" />
      <rect x="0" y="6" width="3" height="1" fill="#4f9d32" />
      <rect x="5" y="6" width="2" height="1" fill="#4f9d32" />
      <rect x="10" y="6" width="2" height="1" fill="#4f9d32" />
      {/* Dirt speckles */}
      <rect x="2" y="9" width="2" height="2" fill="#5e3d28" />
      <rect x="7" y="10" width="2" height="1" fill="#9a6b4c" />
      <rect x="12" y="8" width="2" height="2" fill="#5e3d28" />
      <rect x="4" y="13" width="3" height="2" fill="#5e3d28" />
      <rect x="9" y="12" width="2" height="2" fill="#9a6b4c" />
      <rect x="1" y="15" width="2" height="2" fill="#9a6b4c" />
      <rect x="12" y="14" width="3" height="2" fill="#5e3d28" />
      <rect x="7" y="16" width="2" height="1" fill="#492e1d" />
    </svg>
  );
}

export function EventsWindow() {
  const [category, setCategory] = useState<EventCategory>('upcoming');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  const visibleEvents: EventItem[] = useMemo(() => {
    if (category === 'all') {
      return EVENTS_DATA;
    }
    return EVENTS_DATA.filter((event) => event.type === category);
  }, [category]);

  const safeIndex = visibleEvents.length > 0 ? Math.min(selectedIndex, visibleEvents.length - 1) : 0;
  const currentEvent = visibleEvents[safeIndex];

  useEffect(() => {
    if (!isPlaying || isGalleryOpen || visibleEvents.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % visibleEvents.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPlaying, isGalleryOpen, visibleEvents.length]);

  const handleCategoryChange = (nextCategory: EventCategory) => {
    setCategory(nextCategory);
    setSelectedIndex(0);
    setIsGalleryOpen(false);
  };

  const handlePrev = () => {
    if (visibleEvents.length === 0) return;
    setSelectedIndex((prev) => (prev - 1 + visibleEvents.length) % visibleEvents.length);
  };

  const handleNext = () => {
    if (visibleEvents.length === 0) return;
    setSelectedIndex((prev) => (prev + 1) % visibleEvents.length);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setSelectedIndex(0);
    setIsGalleryOpen(false);
  };

  const handleEject = () => {
    setIsPlaying(false);
    const nextCategory: EventCategory = category === 'upcoming' ? 'past' : 'upcoming';
    handleCategoryChange(nextCategory);
  };

  const titleParts = currentEvent ? splitEventTitle(currentEvent.title) : null;

  return (
    <div className="events-player">
      <header className="events-player__header">
        <img
          src={iconEvents}
          alt=""
          className="events-player__header-icon"
          draggable={false}
        />
        <div className="events-player__header-text">
          <h1 className="events-player__title">Events</h1>
          <p className="events-player__subtitle">
            Explore our upcoming events and relive the past ones!
          </p>
        </div>
      </header>

      <div className="events-player__divider" role="separator" />

      <div className="events-player__main">
        {/* Left: CRT / Dot-Matrix Display */}
        <section className="events-player__screen-bezel" aria-label="Event display screen">
          <div className="events-player__screen">
            {!currentEvent ? (
              <div className="events-player__screen-empty">
                <p>NO EVENTS FOUND</p>
              </div>
            ) : (
              <>
                <div className="events-player__screen-top">
                  <h2 className="events-player__screen-title">
                    <span>{titleParts?.main.toUpperCase()}</span>
                    {titleParts?.sub && (
                      <span className="events-player__screen-sub">{titleParts.sub}</span>
                    )}
                  </h2>
                  <p className="events-player__screen-desc">{currentEvent.description}</p>
                </div>

                <div className="events-player__screen-bottom">
                  <p className="events-player__screen-meta">
                    {formatEventDate(currentEvent.date)} | CCOEW
                  </p>
                  <button
                    type="button"
                    className="events-player__cta"
                    onClick={() => setIsGalleryOpen(true)}
                  >
                    Learn More
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Right: Media Player Controls, Track List, and Club Banner */}
        <section className="events-player__controls-col" aria-label="Event player controls">
          <div className="events-player__transport" role="toolbar" aria-label="Playback controls">
            <button
              type="button"
              className="events-player__btn"
              onClick={handlePrev}
              aria-label="Previous event"
              title="Previous event"
            >
              <svg viewBox="0 0 16 16" className="events-player__btn-icon" aria-hidden="true">
                <rect x="2" y="3" width="2" height="10" fill="currentColor" />
                <polygon points="9,3 4,8 9,13" fill="currentColor" />
                <polygon points="14,3 9,8 14,13" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              className={`events-player__btn${isPlaying ? ' is-pressed' : ''}`}
              onClick={() => setIsPlaying(true)}
              aria-label="Auto-cycle events"
              aria-pressed={isPlaying}
              title="Play (auto-cycle)"
            >
              <svg viewBox="0 0 16 16" className="events-player__btn-icon" aria-hidden="true">
                <polygon points="4,3 13,8 4,13" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              className={`events-player__btn${!isPlaying ? ' is-pressed' : ''}`}
              onClick={() => setIsPlaying(false)}
              aria-label="Pause auto-cycle"
              aria-pressed={!isPlaying}
              title="Pause"
            >
              <svg viewBox="0 0 16 16" className="events-player__btn-icon" aria-hidden="true">
                <rect x="4" y="3" width="3" height="10" fill="currentColor" />
                <rect x="9" y="3" width="3" height="10" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              className="events-player__btn"
              onClick={handleStop}
              aria-label="Stop and reset to first event"
              title="Stop"
            >
              <svg viewBox="0 0 16 16" className="events-player__btn-icon" aria-hidden="true">
                <rect x="4" y="4" width="8" height="8" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              className="events-player__btn"
              onClick={handleNext}
              aria-label="Next event"
              title="Next event"
            >
              <svg viewBox="0 0 16 16" className="events-player__btn-icon" aria-hidden="true">
                <polygon points="2,3 7,8 2,13" fill="currentColor" />
                <polygon points="7,3 12,8 7,13" fill="currentColor" />
                <rect x="12" y="3" width="2" height="10" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              className="events-player__btn"
              onClick={handleEject}
              aria-label="Switch between upcoming and past events"
              title="Switch category (Upcoming / Past)"
            >
              <svg viewBox="0 0 16 16" className="events-player__btn-icon" aria-hidden="true">
                <polygon points="8,3 3,9 13,9" fill="currentColor" />
                <rect x="3" y="11" width="10" height="2" fill="currentColor" />
              </svg>
            </button>
          </div>

          <div className="events-player__meta-row">
            <div className="events-player__artwork">
              {currentEvent?.coverImage ? (
                <img
                  src={currentEvent.coverImage}
                  alt={currentEvent.title}
                  className="events-player__artwork-img"
                />
              ) : (
                <PixelGrassArtwork />
              )}
            </div>

            <div className="events-player__selectors">
              <div className="events-player__field">
                <label htmlFor="events-artist-select" className="events-player__label">
                  Artist:
                </label>
                <select
                  id="events-artist-select"
                  className="events-player__select"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as EventCategory)}
                >
                  <option value="upcoming">MLSC CCOEW</option>
                  <option value="past">Past Events</option>
                  <option value="all">All Events</option>
                </select>
              </div>

              <div className="events-player__field events-player__field--track">
                <span className="events-player__label" id="events-track-label">
                  Track:
                </span>
                <div className="events-player__track-group">
                  <div className="events-player__track-header">
                    <span>
                      {category === 'upcoming'
                        ? 'Other Artists'
                        : category === 'past'
                          ? 'Archive'
                          : 'All Tracks'}
                    </span>
                    <span className="events-player__dropdown-arrow" aria-hidden="true">
                      ▼
                    </span>
                  </div>
                  <ul
                    className="events-player__track-list"
                    role="listbox"
                    aria-labelledby="events-track-label"
                  >
                    {visibleEvents.map((event, index) => {
                      const isSelected = index === safeIndex;
                      return (
                        <li key={event.id} role="option" aria-selected={isSelected}>
                          <button
                            type="button"
                            className={`events-player__track-item${isSelected ? ' is-selected' : ''}`}
                            onClick={() => {
                              setSelectedIndex(index);
                            }}
                            title={event.title}
                          >
                            {index + 1}. {getShortTrackLabel(event.title)}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="events-player__banner">
            <p className="events-player__banner-title">MLSC • CCOEW</p>
            <p className="events-player__banner-sub">Learn. Build. Grow. Together.</p>
          </div>
        </section>
      </div>

      {isGalleryOpen && currentEvent && (
        <EventMediaGalleryModal
          event={currentEvent}
          onClose={() => setIsGalleryOpen(false)}
        />
      )}
    </div>
  );
}
