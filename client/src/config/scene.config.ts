import cloud1 from '../assets/scene/cloud-1.png';
import cloud2 from '../assets/scene/cloud-2.png';
import cloud3 from '../assets/scene/cloud-3.png';
import cloud4 from '../assets/scene/cloud-4.png';
import cloud5 from '../assets/scene/cloud-5.png';
import cloud6 from '../assets/scene/cloud-6.png';
import hillsLandscape from '../assets/scene/hills-landscape.png';
import skyLandscape from '../assets/scene/sky-landscape.jpg';
import {
  type CloudLaneId,
  type CloudLaneSpec,
  DESKTOP_CLOUD_LANES,
  getCloudDelay,
  MOBILE_LANDSCAPE_CLOUD_LANES,
  MOBILE_PORTRAIT_CLOUD_LANES,
} from './cloudLanes';

export type SceneViewportMode = 'desktop' | 'mobile-portrait' | 'mobile-landscape';

export interface CloudInstanceConfig {
  id: string;
  laneId: CloudLaneId;
  src: string;
  topVh: number;
  widthVw: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
}

export const SCENE_ASSETS = {
  skyLandscape,
  hillsLandscape,
} as const;

export const SCENE_BREAKPOINTS = {
  mobileMaxWidth: 600,
  landscapeMaxHeight: 520,
} as const;

const LANE_SPRITES: Record<CloudLaneId, readonly string[]> = {
  A: [cloud1, cloud2],
  B: [cloud3, cloud4],
  C: [cloud5, cloud6],
};

const LANE_OPACITY: Record<CloudLaneId, number> = {
  A: 0.96,
  B: 0.92,
  C: 0.88,
};

function buildCloudsFromLanes(lanes: readonly CloudLaneSpec[]): CloudInstanceConfig[] {
  const clouds: CloudInstanceConfig[] = [];

  for (const lane of lanes) {
    const sprites = LANE_SPRITES[lane.id];
    for (let index = 0; index < lane.count; index++) {
      const yOffset = lane.yOffsetsVh[index] ?? 0;
      clouds.push({
        id: `${lane.id}-${index}`,
        laneId: lane.id,
        src: sprites[index],
        topVh: lane.topVh + yOffset,
        widthVw: lane.widthVw,
        durationSec: lane.durationSec,
        delaySec: getCloudDelay(lane, index),
        opacity: LANE_OPACITY[lane.id],
      });
    }
  }

  return clouds;
}

export const CLOUDS_BY_MODE: Record<SceneViewportMode, readonly CloudInstanceConfig[]> = {
  desktop: buildCloudsFromLanes(DESKTOP_CLOUD_LANES),
  'mobile-portrait': buildCloudsFromLanes(MOBILE_PORTRAIT_CLOUD_LANES),
  'mobile-landscape': buildCloudsFromLanes(MOBILE_LANDSCAPE_CLOUD_LANES),
};

export function getAllSceneImageSources(): string[] {
  return Array.from(
    new Set([
      SCENE_ASSETS.skyLandscape,
      SCENE_ASSETS.hillsLandscape,
      ...CLOUDS_BY_MODE.desktop.map((c) => c.src),
    ]),
  );
}
