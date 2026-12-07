import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SOURCE_PATH = path.join(ROOT_DIR, 'client', 'src', 'assets', 'source', 'MLSC_LOGO.jpg');
const OUTPUT_PATH = path.join(ROOT_DIR, 'client', 'src', 'assets', 'logo-mlsc.png');

const WHITE_THRESHOLD = 228;
const MAX_CHROMA_SPREAD = 26;

function isNearWhite(r, g, b) {
  const min = Math.min(r, g, b);
  const max = Math.max(r, g, b);
  return min >= WHITE_THRESHOLD && max - min <= MAX_CHROMA_SPREAD;
}

async function prepareLogo() {
  const { data, info } = await sharp(SOURCE_PATH)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const total = width * height;
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x, y) => {
    const idx = y * width + x;
    if (isBg[idx]) return;
    const p = idx * channels;
    if (isNearWhite(data[p], data[p + 1], data[p + 2])) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(width - 1, y);
  }

  // BFS flood-fill from image edges so interior white text ("Microsoft", "CCEW") stays opaque
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueueIfBg(x - 1, y);
    if (x + 1 < width) enqueueIfBg(x + 1, y);
    if (y > 0) enqueueIfBg(x, y - 1);
    if (y + 1 < height) enqueueIfBg(x, y + 1);
  }

  // Clear exterior background pixels
  for (let i = 0; i < total; i++) {
    if (isBg[i]) {
      const p = i * channels;
      data[p] = 0;
      data[p + 1] = 0;
      data[p + 2] = 0;
      data[p + 3] = 0;
    }
  }

  // De-fringe 1px anti-aliased boundary pixels adjacent to exterior background
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (isBg[idx]) continue;

      const touchesBg =
        isBg[idx - 1] ||
        isBg[idx + 1] ||
        isBg[idx - width] ||
        isBg[idx + width] ||
        isBg[idx - width - 1] ||
        isBg[idx - width + 1] ||
        isBg[idx + width - 1] ||
        isBg[idx + width + 1];

      if (!touchesBg) continue;

      const p = idx * channels;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];

      // Estimate foreground coverage from how close the lightest channel is to white vs shield blue
      // Pure shield border blue has r ~ 0..10, g ~ 115..125, b ~ 212..220; white mix lifts r toward 255
      const minChannel = Math.min(r, g, b);
      if (minChannel > 12) {
        const bgBlend = Math.min(1, minChannel / 245);
        const alpha = Math.max(0.05, 1 - bgBlend);
        data[p] = Math.max(0, Math.min(255, Math.round((r - 255 * bgBlend) / alpha)));
        data[p + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * bgBlend) / alpha)));
        data[p + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * bgBlend) / alpha)));
        data[p + 3] = Math.round(alpha * 255);
      }
    }
  }

  const result = await sharp(data, { raw: { width, height, channels } })
    .trim({ threshold: 10 })
    .png({ compressionLevel: 9 })
    .toFile(OUTPUT_PATH);

  console.log(
    `Prepared ${path.relative(ROOT_DIR, OUTPUT_PATH)}: ${result.width}x${result.height} (${result.size} bytes)`,
  );
}

prepareLogo().catch((err) => {
  console.error('Failed to prepare logo:', err);
  process.exit(1);
});
