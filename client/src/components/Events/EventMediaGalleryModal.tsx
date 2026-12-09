import { useEffect, useState } from 'react';
import iconEvents from '../../assets/icon-events.png';
import type { EventItem, EventMedia } from '../../types';
import './EventMediaGalleryModal.css';

interface EventMediaGalleryModalProps {
  event: EventItem;
  onClose: () => void;
}

interface PlaceholderPhoto {
  id: string;
  label: string;
  variant: 'mountain' | 'group' | 'mic';
}

interface PlaceholderVideo {
  id: string;
  label: string;
  variant: 'podium' | 'chart' | 'stage';
}

const DEFAULT_PHOTOS: PlaceholderPhoto[] = [
  { id: 'ph-1', label: 'photo_large_01.bmp', variant: 'mountain' },
  { id: 'ph-2', label: 'photo_group_01.bmp', variant: 'group' },
  { id: 'ph-3', label: 'photo_mic_01.bmp', variant: 'mic' },
  { id: 'ph-4', label: 'photo_mic_02.bmp', variant: 'mic' },
  { id: 'ph-5', label: 'photo_mic_03.bmp', variant: 'mic' },
  { id: 'ph-6', label: 'photo_stage_01.bmp', variant: 'mountain' },
];

const DEFAULT_VIDEOS: PlaceholderVideo[] = [
  { id: 'vid-1', label: 'video_full_01.mpg', variant: 'podium' },
  { id: 'vid-2', label: 'video_pres_01.mpg', variant: 'chart' },
  { id: 'vid-3', label: 'video_stage_01.mpg', variant: 'stage' },
];

function buildEventWebsiteUrl(event: EventItem): string {
  if (event.websiteUrl) {
    return event.websiteUrl;
  }
  const baseTitle = event.title.replace(/\s*\(.+\)$/, '').trim();
  const slug = baseTitle
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `http://www.events.ccoew.mlsc.com/${slug || event.id}`;
}

function PixelPhotoArt({ variant }: { variant: PlaceholderPhoto['variant'] }) {
  if (variant === 'mountain') {
    return (
      <svg viewBox="0 0 32 22" className="emg-thumb-svg" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="32" height="22" fill="#8ec5f8" />
        <rect x="21" y="3" width="4" height="4" fill="#fbbf24" />
        <polygon points="0,18 9,6 18,18" fill="#64748b" />
        <polygon points="10,18 20,5 32,18" fill="#475569" />
        <polygon points="7,9 9,6 11,9" fill="#f8fafc" />
        <polygon points="17,8 20,5 23,8" fill="#f8fafc" />
        <rect x="0" y="17" width="32" height="5" fill="#22c55e" />
        <rect x="0" y="19" width="22" height="3" fill="#2563eb" />
      </svg>
    );
  }
  if (variant === 'group') {
    return (
      <svg viewBox="0 0 32 22" className="emg-thumb-svg" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="32" height="22" fill="#cbd5e1" />
        {/* Back row */}
        <rect x="4" y="4" width="5" height="5" fill="#7c2d12" />
        <rect x="3" y="9" width="7" height="8" fill="#2563eb" />
        <rect x="13" y="2" width="6" height="6" fill="#451a03" />
        <rect x="12" y="8" width="8" height="9" fill="#16a34a" />
        <rect x="23" y="4" width="5" height="5" fill="#facc15" />
        <rect x="22" y="9" width="7" height="8" fill="#dc2626" />
        {/* Front row */}
        <rect x="8" y="8" width="5" height="5" fill="#fdba74" />
        <rect x="7" y="13" width="7" height="9" fill="#0284c7" />
        <rect x="18" y="8" width="5" height="5" fill="#92400e" />
        <rect x="17" y="13" width="7" height="9" fill="#7c3aed" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 22" className="emg-thumb-svg emg-thumb-svg--mic" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="24" height="22" fill="#f5f3ec" />
      <rect x="7" y="3" width="6" height="6" rx="2" fill="#4b5563" />
      <rect x="8" y="4" width="4" height="4" fill="#6b7280" />
      <polygon points="10,9 12,8 18,17 16,18" fill="#1f2937" />
      <rect x="16" y="17" width="3" height="2" fill="#374151" />
    </svg>
  );
}

function PixelVideoArt({ variant }: { variant: PlaceholderVideo['variant'] }) {
  if (variant === 'podium') {
    return (
      <svg viewBox="0 0 32 22" className="emg-thumb-svg" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="32" height="22" fill="#64748b" />
        <rect x="13" y="4" width="6" height="6" fill="#fde68a" />
        <rect x="11" y="10" width="10" height="4" fill="#1e3a8a" />
        <rect x="10" y="13" width="12" height="9" fill="#92400e" />
        <rect x="12" y="15" width="8" height="2" fill="#b45309" />
      </svg>
    );
  }
  if (variant === 'chart') {
    return (
      <svg viewBox="0 0 32 22" className="emg-thumb-svg" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="32" height="22" fill="#94a3b8" />
        <rect x="4" y="3" width="24" height="15" fill="#ffffff" stroke="#334155" strokeWidth="1" />
        <circle cx="11" cy="10" r="4" fill="#16a34a" />
        <path d="M11,10 L11,6 A4,4 0 0,1 15,10 Z" fill="#dc2626" />
        <rect x="17" y="7" width="9" height="2" fill="#475569" />
        <rect x="17" y="11" width="7" height="2" fill="#64748b" />
        <rect x="17" y="14" width="8" height="1" fill="#94a3b8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 22" className="emg-thumb-svg" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="32" height="22" fill="#0f172a" />
      <polygon points="8,0 14,22 4,22" fill="rgba(96, 165, 250, 0.25)" />
      <polygon points="24,0 28,22 18,22" fill="rgba(96, 165, 250, 0.25)" />
      <rect x="13" y="9" width="6" height="8" fill="#1e40af" />
      <rect x="0" y="17" width="32" height="5" fill="#1e293b" />
    </svg>
  );
}

export function EventMediaGalleryModal({ event, onClose }: EventMediaGalleryModalProps) {
  const [selectedPreview, setSelectedPreview] = useState<{
    kind: 'photo' | 'video';
    label: string;
    url?: string;
  } | null>(null);
  const [websiteNotice, setWebsiteNotice] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (selectedPreview) {
          setSelectedPreview(null);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose, selectedPreview]);

  const realPhotos: EventMedia[] = (event.media ?? []).filter((m) => m.type === 'photo');
  const realVideos: EventMedia[] = (event.media ?? []).filter((m) => m.type === 'video');
  const websiteUrl = buildEventWebsiteUrl(event);

  const handleVisitWebsite = () => {
    if (event.websiteUrl) {
      window.open(event.websiteUrl, '_blank', 'noopener,noreferrer');
      setWebsiteNotice(null);
    } else {
      setWebsiteNotice(`Website coming soon: ${websiteUrl}`);
    }
  };

  return (
    <div
      className="emg-overlay"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <section
        className="emg-window"
        role="dialog"
        aria-modal="true"
        aria-label={`Event Media Gallery - ${event.title}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="xp-window__titlebar emg-titlebar">
          <div className="xp-window__title-left">
            <img src={iconEvents} alt="" className="xp-window__icon" draggable={false} />
            <span className="xp-window__title">Event Media Gallery</span>
          </div>
          <div className="xp-window__controls">
            <button
              type="button"
              className="xp-window__btn is-close"
              aria-label="Close Event Media Gallery"
              onClick={onClose}
            >
              ×
            </button>
          </div>
        </header>

        <div className="emg-body">
          {/* Event Photos */}
          <div className="emg-section">
            <h2 className="emg-section__label">Event Photos</h2>
            <div className="emg-scrollbox">
              <div className="emg-photos-grid">
                {realPhotos.length > 0
                  ? realPhotos.map((photo, idx) => {
                      const label = photo.label ?? `photo_${String(idx + 1).padStart(2, '0')}.jpg`;
                      return (
                        <button
                          key={`${photo.url}-${idx}`}
                          type="button"
                          className="emg-item"
                          onClick={() =>
                            setSelectedPreview({ kind: 'photo', label, url: photo.url })
                          }
                        >
                          <div className="emg-thumb emg-thumb--photo">
                            <img src={photo.url} alt={label} className="emg-thumb-img" />
                          </div>
                          <span className="emg-item__label">{label}</span>
                        </button>
                      );
                    })
                  : DEFAULT_PHOTOS.map((photo) => (
                      <button
                        key={photo.id}
                        type="button"
                        className="emg-item"
                        onClick={() => setSelectedPreview({ kind: 'photo', label: photo.label })}
                      >
                        <div className="emg-thumb emg-thumb--photo">
                          <PixelPhotoArt variant={photo.variant} />
                        </div>
                        <span className="emg-item__label">{photo.label}</span>
                      </button>
                    ))}
              </div>
            </div>
          </div>

          {/* Event Videos */}
          <div className="emg-section">
            <h2 className="emg-section__label">Event Videos</h2>
            <div className="emg-scrollbox">
              <div className="emg-videos-grid">
                {realVideos.length > 0
                  ? realVideos.map((video, idx) => {
                      const label = video.label ?? `video_${String(idx + 1).padStart(2, '0')}.mp4`;
                      return (
                        <button
                          key={`${video.url}-${idx}`}
                          type="button"
                          className="emg-item"
                          onClick={() =>
                            setSelectedPreview({ kind: 'video', label, url: video.url })
                          }
                        >
                          <div className="emg-thumb emg-thumb--video">
                            <video src={video.url} className="emg-thumb-img" muted playsInline />
                            <span className="emg-play-badge" aria-hidden="true">
                              ▶
                            </span>
                          </div>
                          <span className="emg-item__label">{label}</span>
                        </button>
                      );
                    })
                  : DEFAULT_VIDEOS.map((video) => (
                      <button
                        key={video.id}
                        type="button"
                        className="emg-item"
                        onClick={() => setSelectedPreview({ kind: 'video', label: video.label })}
                      >
                        <div className="emg-thumb emg-thumb--video">
                          <PixelVideoArt variant={video.variant} />
                          <span className="emg-play-badge" aria-hidden="true">
                            ▶
                          </span>
                        </div>
                        <span className="emg-item__label">{video.label}</span>
                      </button>
                    ))}
              </div>
            </div>
          </div>

          {/* Inline preview banner when a photo/video is clicked */}
          {selectedPreview && (
            <div className="emg-preview-bar" role="status">
              <span className="emg-preview-bar__text">
                {selectedPreview.url ? (
                  <a href={selectedPreview.url} target="_blank" rel="noopener noreferrer">
                    Open {selectedPreview.label}
                  </a>
                ) : (
                  `Previewing placeholder ${selectedPreview.kind}: ${selectedPreview.label}`
                )}
              </span>
              <button
                type="button"
                className="emg-preview-bar__close"
                onClick={() => setSelectedPreview(null)}
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Event Website */}
          <div className="emg-section">
            <h2 className="emg-section__label">Event Website</h2>
            <div className="emg-address-row">
              <label htmlFor="emg-website-address" className="emg-address-label">
                Address
              </label>
              <input
                id="emg-website-address"
                type="text"
                readOnly
                value={websiteUrl}
                className="emg-address-input"
                onFocus={(e) => e.currentTarget.select()}
              />
            </div>

            <div className="emg-visit-row">
              <button type="button" className="emg-visit-btn" onClick={handleVisitWebsite}>
                <svg viewBox="0 0 16 16" className="emg-visit-icon" aria-hidden="true">
                  <rect x="1" y="2" width="14" height="12" fill="#e2e8f0" stroke="#334155" />
                  <rect x="2" y="3" width="12" height="2" fill="#2563eb" />
                  <circle cx="8" cy="10" r="3" fill="#0ea5e9" stroke="#0369a1" strokeWidth="0.8" />
                </svg>
                <span>Visit Event Website</span>
              </button>
            </div>

            {websiteNotice && (
              <p className="emg-website-notice" role="status">
                {websiteNotice}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
