export type CloudLaneId = 'A' | 'B' | 'C';

export interface CloudLaneSpec {
  id: CloudLaneId;
  topVh: number;
  widthVw: number;
  durationSec: number;
  laneOffset: number;
  count: number;
  yOffsetsVh: readonly number[];
}

export const CLOUD_TRAVEL_START_VW = -30;
export const CLOUD_TRAVEL_END_VW = 100;
export const CLOUD_TRAVEL_VW = CLOUD_TRAVEL_END_VW - CLOUD_TRAVEL_START_VW;

/**
 * Desktop 3-lane specification (1600x900 sky band: 2vh..46vh).
 * Max cloud width (24vw) < lane gap (CLOUD_TRAVEL_VW / 2 = 65vw), so clouds in a lane never overlap.
 */
export const DESKTOP_CLOUD_LANES: readonly CloudLaneSpec[] = [
  {
    id: 'A',
    topVh: 3,
    widthVw: 24,
    durationSec: 150,
    laneOffset: 0,
    count: 2,
    yOffsetsVh: [-1, 1.5],
  },
  {
    id: 'B',
    topVh: 19,
    widthVw: 16,
    durationSec: 105,
    laneOffset: 0.25,
    count: 2,
    yOffsetsVh: [-1, 1.5],
  },
  {
    id: 'C',
    topVh: 34,
    widthVw: 10,
    durationSec: 75,
    laneOffset: 0.5,
    count: 2,
    yOffsetsVh: [-1, 1.5],
  },
];

/**
 * Portrait phones (<= 600px wide): max 4 clouds total across lanes A, B, C.
 */
export const MOBILE_PORTRAIT_CLOUD_LANES: readonly CloudLaneSpec[] = [
  {
    id: 'A',
    topVh: 4,
    widthVw: 42,
    durationSec: 90,
    laneOffset: 0,
    count: 1,
    yOffsetsVh: [0],
  },
  {
    id: 'B',
    topVh: 17,
    widthVw: 30,
    durationSec: 65,
    laneOffset: 0.25,
    count: 2,
    yOffsetsVh: [-1, 1.5],
  },
  {
    id: 'C',
    topVh: 29,
    widthVw: 20,
    durationSec: 45,
    laneOffset: 0.5,
    count: 1,
    yOffsetsVh: [0],
  },
];

/**
 * Phone landscape or short screens (height <= 520px): 2 lanes, 1 cloud per lane.
 */
export const MOBILE_LANDSCAPE_CLOUD_LANES: readonly CloudLaneSpec[] = [
  {
    id: 'A',
    topVh: 4,
    widthVw: 24,
    durationSec: 90,
    laneOffset: 0,
    count: 1,
    yOffsetsVh: [0],
  },
  {
    id: 'B',
    topVh: 22,
    widthVw: 16,
    durationSec: 65,
    laneOffset: 0.5,
    count: 1,
    yOffsetsVh: [0],
  },
];

/**
 * Computes negative CSS animation-delay so clouds start evenly spaced across their lane.
 */
export function getCloudDelay(
  lane: Pick<CloudLaneSpec, 'laneOffset' | 'durationSec' | 'count'>,
  index: number,
): number {
  return -(lane.laneOffset + index / lane.count) * lane.durationSec;
}

/**
 * Computes a cloud's left x position (in vw) at time t (seconds) from the same delay formula.
 */
export function getCloudXAtTime(
  lane: Pick<CloudLaneSpec, 'laneOffset' | 'durationSec' | 'count'>,
  index: number,
  timeSec: number,
  travelStartVw = CLOUD_TRAVEL_START_VW,
  travelDistanceVw = CLOUD_TRAVEL_VW,
): number {
  const delaySec = getCloudDelay(lane, index);
  const elapsed = timeSec - delaySec;
  const progress = (((elapsed / lane.durationSec) % 1) + 1) % 1;
  return travelStartVw + progress * travelDistanceVw;
}
