// Gobble Dash — the course: distance, stages, spawning, the
// collisions that cost lives, and the score. One update per frame
// moves the world, checks every overlap, and reports what happened.
import { COURSE, LIVES, SCORE, VIEW, TURKEY } from './config.js';
import { makeRng } from './rng.js';
import { makeTurkey, updateTurkey, stumble, turkeyBox } from './turkey.js';
import { makeFarmer, updateFarmer, farmerCaught } from './farmer.js';
import { makeHazards, spawnAhead, prune, hazardBox, isPickup, isHazard, bladeDistance } from './hazards.js';

export function stageAt(distanceM) {
  for (let i = 0; i < COURSE.stages.length; i++) {
    if (distanceM < COURSE.stages[i].toM) return i;
  }
  return COURSE.stages.length - 1;
}

export function makeCourse(seed) {
  return {
    seed,
    rng: makeRng(seed),
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    hazards: makeHazards(),
    worldX: 0, // px scrolled so far
    distanceM: 0,
    score: 0,
    scoreFloat: 0, // exact score; the display floors it (per-frame
    // flooring would silently lose a quarter of the points)
    lives: LIVES,
    time: 0,
    stage: 0,
    stageFlash: 0, // seconds the stage banner shows
    outcome: null, // 'escaped' | 'caught' | null
    events: [], // one-frame event names for sound + feedback
    best: 0,
  };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// One frame of play. `input` is the shared input state, `audio`
// is only used by the caller for events — this returns them.
export function updateCourse(c, input, dt) {
  c.events.length = 0;
  c.time += dt;

  const speed = updateTurkey(c.turkey, input, dt);
  const clean = c.turkey.stumbleTime <= 0;
  const grunted = updateFarmer(c.farmer, dt, clean);
  if (grunted) c.events.push('grunt');

  // Scroll the world and bank the distance.
  const moved = speed * dt;
  c.worldX += moved;
  const prevM = c.distanceM;
  c.distanceM = Math.min(COURSE.lengthM, c.distanceM + moved / COURSE.pxPerM);
  c.scoreFloat += (c.distanceM - prevM) * SCORE.perMetre;
  c.score = Math.floor(c.scoreFloat);

  // Stage changes get a banner.
  const stage = stageAt(c.distanceM);
  if (stage !== c.stage) {
    c.stage = stage;
    c.stageFlash = 2.2;
    c.events.push('stage');
  }
  if (c.stageFlash > 0) c.stageFlash -= dt;

  // Spawn ahead of the camera, then check every overlap.
  const endX = COURSE.lengthM * COURSE.pxPerM;
  spawnAhead(c.hazards, c.rng, c.worldX, c.stage, endX);
  prune(c.hazards, c.worldX);

  const tBox = turkeyBox(c.turkey);
  const screenLeft = c.worldX - TURKEY.x;
  for (const item of c.hazards.list) {
    if (item.taken || item.passed) continue;
    const box = hazardBox(item);
    // Items live in world x; the turkey's box is screen x.
    const worldBox = { x: box.x - screenLeft, y: box.y, w: box.w, h: box.h };
    if (isPickup(item)) {
      if (overlap(tBox, worldBox)) {
        item.taken = true;
        c.scoreFloat += item.kind === 'corn' ? SCORE.corn : SCORE.pie;
        c.score = Math.floor(c.scoreFloat);
        c.events.push(item.kind === 'corn' ? 'pickup' : 'pie');
      }
      continue;
    }
    if (isHazard(item)) {
      if (item.kind === 'knife') {
        // The swinging blade bites along its whole length: measure
        // the turkey's centre against the hook-to-tip segment.
        // The turkey's world x is the distance scrolled so far.
        const cx = c.worldX + c.turkey.width / 2;
        const cy = c.turkey.y + c.turkey.height / 2;
        if (bladeDistance(item, c.time, cx, cy) < 30) {
          hitHazard(c, item);
        }
      } else if (overlap(tBox, worldBox)) {
        hitHazard(c, item);
      }
      // A cleared hazard is one the turkey has fully passed.
      if (item.x + box.w < c.worldX - TURKEY.x + c.turkey.x - c.turkey.width) {
        item.passed = true;
      }
    }
  }

  // Win: the forest gate. Lose: the farmer, or no lives left.
  if (c.distanceM >= COURSE.lengthM) {
    c.outcome = 'escaped';
    c.scoreFloat += SCORE.escapeBonus;
    c.score = Math.floor(c.scoreFloat);
    c.events.push('escaped');
  } else if (farmerCaught(c.farmer) || c.lives <= 0) {
    c.outcome = 'caught';
    c.events.push('caught');
  }
  return c.outcome;
}

function hitHazard(c, item) {
  item.passed = true;
  c.lives -= 1;
  stumble(c.turkey);
  c.events.push('hit');
}

// Where an item sits on screen this frame.
export function screenX(c, worldItemX) {
  return worldItemX - (c.worldX - TURKEY.x);
}

export function progress(c) {
  return c.distanceM / COURSE.lengthM;
}

export function stageName(c) {
  return COURSE.stages[c.stage].name;
}

export function groundY() {
  return VIEW.groundY;
}
