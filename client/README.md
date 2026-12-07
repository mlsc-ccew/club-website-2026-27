# MLSC Client — Windows XP Desktop Experience

Frontend for the Microsoft Learn Student Club (CCEW Pune) website built with Vite, React, TypeScript, and plain CSS.

## Running Standalone

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Where Assets Live

All local assets live inside `client/src/assets/` (and the dev-only reference overlay lives in `client/public/reference.jpg`):

- `src/assets/wallpaper-landscape.jpg` — Pixel Bliss landscape wallpaper (also used on portrait viewports with `background-position: 30% bottom` until a dedicated portrait wallpaper is added).
- `src/assets/icon-home.png` — Home desktop icon.
- `src/assets/icon-events.png` — Events desktop icon.
- `src/assets/icon-achievements.png` — Achievements desktop icon.
- `src/assets/icon-about.png` — About Us desktop icon.
- `src/assets/icon-contact.png` — Contact Us desktop icon.
- `src/assets/icons/` — Small inline UI glyphs (`windows-flag.svg`, `volume.svg`, `wifi.svg`).
- `src/assets/cursors/` — Pixel-art mouse cursors (`xp-arrow.svg`, `xp-pointer.svg`, active only on pointer-fine hover devices).
- `public/reference.jpg` — Dev-only 16:9 reference image used by `?overlay=1`.

## How to Add a New Desktop Icon and Window

1. **Add a transparent PNG icon** into `src/assets/` (e.g., `icon-gallery.png`).
2. **Register the section in `src/config/windows.config.ts`:**
   - Add the id to the `WindowId` union (`'home' | ... | 'gallery'`).
   - Import the PNG (`import iconGallery from '../assets/icon-gallery.png';`) and add an entry to `DESKTOP_WINDOWS`:
     ```ts
     {
       id: 'gallery',
       label: 'Gallery',
       route: '/gallery',
       iconSrc: iconGallery,
       windowTitle: 'Gallery',
       placeholderBody: 'Coming soon',
     }
     ```
   This single edit adds the icon to both the desktop column and the Start menu.
3. **Create a page component** in `src/pages/Gallery.tsx` wrapping your content in `DesktopWindowLayout`.
4. **Register the route** in `src/App.tsx`:
   ```tsx
   <Route path="/gallery" element={<Gallery />} />
   ```

## Alignment Helper (`?overlay=1`)

In development mode (`npm run dev`), append `?overlay=1` to any URL (for example `http://localhost:5173/?overlay=1`) to render `public/reference.jpg` at 50% opacity (`pointer-events: none; object-fit: fill`) over the viewport for pixel-by-pixel alignment checks.
