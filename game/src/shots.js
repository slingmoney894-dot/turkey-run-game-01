// Gobble Dash — deterministic states for the screenshots.
// ?shot=start shows the title, ?shot=play a mid-run moment, and
// ?shot=end the escaped end screen. Each is built through the
// game's own state, then frozen, so the screenshots are real
// renders of the game's code in a browser.
import { COURSE } from './config.js';
import { makeCourse, stageAt } from './course.js';
import { spawnAhead } from './hazards.js';
import { VIEW } from './config.js';

export function parseShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot || !['start', 'play', 'end'].includes(shot)) return null;
  const seed = Number(params.get('seed') || '1');
  return { shot, seed: Number.isFinite(seed) ? seed : 1 };
}

// Build the course for a shot. The play shot runs a scripted run:
// the turkey jumps at fixed moments, so the frame is always the
// same — mid-jump over a fence, the farmer closing in behind.
export function buildShotCourse(shot, seed) {
  const c = makeCourse(seed);
  if (shot === 'start') {
    return c;
  }
  if (shot === 'play') {
    // A healthy mid-run moment, built through the game's own state:
    // 640m in, in the barn, three lives, the farmer a fair way
    // back, the turkey mid-jump over a fence with corn beyond it.
    c.distanceM = 640;
    c.scoreFloat = 6850;
    c.score = 6850;
    c.lives = 3;
    c.stage = 1;
    c.stageFlash = 0;
    c.worldX = 640 * COURSE.pxPerM;
    c.farmer.gap = 160;
    c.turkey.y = VIEW.groundY - c.turkey.height - 70;
    c.turkey.vy = -6;
    c.turkey.onGround = false;
    c.turkey.stepPhase = 2.4;
    spawnAhead(c.hazards, c.rng, c.worldX, c.stage, COURSE.lengthM * COURSE.pxPerM);
    // A fence right ahead of the turkey to jump, then a corn arc.
    c.hazards.list.push({ kind: 'fence', x: c.worldX + 220, passed: false, swing: 0 });
    c.hazards.list.push({ kind: 'corn', x: c.worldX + 430, y: VIEW.groundY - 78, taken: false });
    c.hazards.list.push({ kind: 'corn', x: c.worldX + 474, y: VIEW.groundY - 130, taken: false });
    c.hazards.list.push({ kind: 'corn', x: c.worldX + 518, y: VIEW.groundY - 78, taken: false });
    return c;
  }
  // End shot: the escaped screen, with a full run behind it.
  c.distanceM = COURSE.lengthM;
  c.scoreFloat = 15240;
  c.score = 15240;
  c.lives = 2;
  c.stage = stageAt(COURSE.lengthM - 1);
  c.outcome = 'escaped';
  c.worldX = COURSE.lengthM * COURSE.pxPerM;
  spawnAhead(c.hazards, c.rng, c.worldX, c.stage, COURSE.lengthM * COURSE.pxPerM);
  return c;
}
