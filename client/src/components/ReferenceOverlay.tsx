import { useLocation } from 'react-router-dom';

/**
 * Dev-only alignment helper: renders reference.jpg at 50% opacity when ?overlay=1 is set.
 */
export function ReferenceOverlay() {
  const { search } = useLocation();

  if (!import.meta.env.DEV) return null;

  const params = new URLSearchParams(search);
  if (params.get('overlay') !== '1') return null;

  return (
    <img
      src="/reference.jpg"
      alt=""
      aria-hidden="true"
      className="xp-reference-overlay"
      draggable={false}
    />
  );
}
