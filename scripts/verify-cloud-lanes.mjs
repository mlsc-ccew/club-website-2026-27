import {
  CLOUD_TRAVEL_VW,
  DESKTOP_CLOUD_LANES,
  getCloudXAtTime,
} from '../client/src/config/cloudLanes.ts';

const SAMPLE_TIMES = [0, 10, 20, 30, 40, 50, 60];

function isVisible(xVw, widthVw) {
  return xVw + widthVw > 0 && xVw < 100;
}

function circularGapVw(x1, x2) {
  const diff = Math.abs(x1 - x2);
  return Math.min(diff, CLOUD_TRAVEL_VW - diff);
}

let allChecksPassed = true;
const rows = [];

for (const t of SAMPLE_TIMES) {
  const frameClouds = [];

  for (const lane of DESKTOP_CLOUD_LANES) {
    const laneXs = [];
    for (let index = 0; index < lane.count; index++) {
      const x = getCloudXAtTime(lane, index, t);
      laneXs.push(x);
      frameClouds.push({
        t,
        lane: lane.id,
        cloud: `${lane.id}${index + 1}`,
        x: Math.round(x * 10) / 10,
        end: Math.round((x + lane.widthVw) * 10) / 10,
        width: lane.widthVw,
        visible: isVisible(x, lane.widthVw),
      });
      rows.push({
        t: `${t}s`,
        lane: lane.id,
        cloud: `${lane.id}${index + 1}`,
        x_vw: `${(Math.round(x * 10) / 10).toFixed(1)}vw`,
        visible: isVisible(x, lane.widthVw),
      });
    }

    // (a) Check 2 clouds in the same lane are always 65vw apart
    const gap = Math.round(circularGapVw(laneXs[0], laneXs[1]) * 10) / 10;
    if (Math.abs(gap - 65) > 0.05) {
      console.error(`FAIL (a) t=${t}s Lane ${lane.id} gap=${gap}vw (expected 65vw)`);
      allChecksPassed = false;
    }

    // (b) Check no overlap in same lane
    const minInterval = Math.min(
      Math.abs(laneXs[0] - laneXs[1]),
      CLOUD_TRAVEL_VW - Math.abs(laneXs[0] - laneXs[1]),
    );
    if (minInterval <= lane.widthVw) {
      console.error(`FAIL (b) t=${t}s Lane ${lane.id} overlap detected`);
      allChecksPassed = false;
    }

    // (d) Check no lane is empty
    const laneVisibleCount = laneXs.filter((x) => isVisible(x, lane.widthVw)).length;
    if (laneVisibleCount === 0) {
      console.error(`FAIL (d) t=${t}s Lane ${lane.id} is empty!`);
      allChecksPassed = false;
    }
  }

  // (c) Check 3..5 visible clouds and spread across left (<33.3), middle (33.3..66.6), right (>66.6)
  const visible = frameClouds.filter((c) => c.visible);
  const hasLeft = visible.some((c) => c.x + c.width / 2 < 33.3);
  const hasMid = visible.some((c) => {
    const cx = c.x + c.width / 2;
    return cx >= 33.3 && cx <= 66.6;
  });
  const hasRight = visible.some((c) => c.x + c.width / 2 > 66.6);

  if (visible.length < 3 || visible.length > 5) {
    console.error(`FAIL (c) t=${t}s visible=${visible.length} (expected 3..5)`);
    allChecksPassed = false;
  }
  if (!hasLeft || !hasMid || !hasRight) {
    console.error(
      `FAIL (c) t=${t}s thirds coverage left=${hasLeft} mid=${hasMid} right=${hasRight}`,
    );
    allChecksPassed = false;
  }
}

console.table(rows);
console.log('ALL_CHECKS_PASSED:', allChecksPassed);
if (!allChecksPassed) process.exitCode = 1;
