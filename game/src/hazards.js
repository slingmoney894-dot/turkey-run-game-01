// Gobble Dash — obstacles and pickups: fences and hay bales to
// jump, ovens to clear, swinging carving knives to time, and corn
// and pie to grab for points. Everything lives in world x (the
// turkey's screen x plus the distance scrolled).
import { VIEW } from './config.js';
import { range, pick } from './rng.js';

export const KINDS = {
  fence: { w: 26, h: 46, score: 0 },
  hay: { w: 52, h: 58, score: 0 },
  oven: { w: 96, h: 64, score: 0 },
  knife: { w: 30, h: 120, score: 0 },
  corn: { w: 26, h: 30, score: 50 },
  pie: { w: 34, h: 26, score: 120 },
};

// Which hazards a stage may throw at the turkey.
const STAGE_HAZARDS = [
  ['fence', 'hay'], // farmyard
  ['fence', 'hay', 'knife'], // the barn
  ['fence', 'hay', 'knife', 'oven'], // the kitchen
];

export function makeHazards() {
  return { list: [], nextSpawnX: 900 };
}

// Lay down the next stretch of course ahead of the camera.
export function spawnAhead(h, rng, worldX, stageIndex, endX) {
  const kinds = STAGE_HAZARDS[Math.min(stageIndex, 2)];
  while (h.nextSpawnX < worldX + 1400 && h.nextSpawnX < endX) {
    const roll = rng();
    const x = h.nextSpawnX;
    if (roll < 0.62) {
      const kind = pick(rng, kinds);
      h.list.push({ kind, x, passed: false, swing: rng() * Math.PI * 2 });
      h.nextSpawnX = x + range(rng, 260, 430) - stageIndex * 30;
    } else if (roll < 0.85) {
      // A corn cob, sometimes in an arc of three.
      const n = rng() < 0.4 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        h.list.push({ kind: 'corn', x: x + i * 44, y: i === 1 ? VIEW.groundY - 130 : VIEW.groundY - 78, taken: false });
      }
      h.nextSpawnX = x + 200;
    } else {
      h.list.push({ kind: 'pie', x, y: VIEW.groundY - 150, taken: false });
      h.nextSpawnX = x + 320;
    }
  }
}

// The knife swings on its hook at y=120; its blade is 320 long,
// so at rest the point hangs at ground level in the turkey's path.
export function knifeTip(hazard, time) {
  const pivotY = 120;
  const len = 320;
  const angle = Math.sin(time * 2.2 + hazard.swing) * 0.9;
  return {
    x: hazard.x + Math.sin(angle) * len,
    y: pivotY + Math.cos(angle) * len,
    angle,
  };
}

// The hook the blade hangs from (screen y), shared with the painter.
export const KNIFE_PIVOT_Y = 120;

// Distance from a point to the blade segment (hook to tip), in
// world x / screen y. A hit is a distance under the blade's reach.
export function bladeDistance(hazard, time, px, py) {
  const tip = knifeTip(hazard, time);
  const ax = hazard.x;
  const ay = KNIFE_PIVOT_Y;
  const bx = tip.x;
  const by = tip.y;
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

export function hazardBox(hazard) {
  const k = KINDS[hazard.kind];
  if (hazard.kind === 'corn' || hazard.kind === 'pie') {
    return { x: hazard.x, y: hazard.y, w: k.w, h: k.h };
  }
  return { x: hazard.x, y: VIEW.groundY - k.h, w: k.w, h: k.h };
}

export function isPickup(hazard) {
  return hazard.kind === 'corn' || hazard.kind === 'pie';
}

export function isHazard(hazard) {
  return !isPickup(hazard);
}

// Drop everything far behind the camera.
export function prune(h, worldX) {
  h.list = h.list.filter((item) => item.x > worldX - 300);
}
