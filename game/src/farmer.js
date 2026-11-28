// Gobble Dash — the farmer: he chases the turkey from behind.
// When the turkey runs clean he falls back; when the turkey
// stumbles he gains. Get too far behind and he stops to search,
// then sprints to close the gap — he corners, he never quits.
import { FARMER } from './config.js';

export function makeFarmer() {
  return {
    gap: FARMER.startGap, // px behind the turkey
    searching: 0, // seconds left of a search pause
    searchTimer: 7, // seconds until the next search, when far behind
    bobPhase: 0,
    gruntAt: 60, // gap below which he grunts a warning
  };
}

// Advance the farmer one frame. `clean` is true while the turkey
// ran without a stumble this frame. Returns true when the farmer
// just started grunting (the loop plays the sound).
export function updateFarmer(f, dt, clean) {
  f.bobPhase += dt * 9;
  let grunted = false;

  if (f.searching > 0) {
    f.searching -= dt;
    if (f.searching <= 0) {
      // The search is over: he spotted the turkey and sprints.
      f.gap = Math.max(FARMER.catchGap + 2, f.gap - FARMER.searchRecover);
      grunted = true;
    }
    return grunted;
  }

  if (clean) {
    // A clean run pulls the turkey ahead, up to the max gap.
    f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.walkGain * dt);
    f.searchTimer -= dt;
    if (f.searchTimer <= 0 && f.gap > 170) {
      f.searching = FARMER.searchPause;
      f.searchTimer = 9;
    }
  } else {
    // A stumble lets him gain fast.
    f.gap = Math.max(FARMER.catchGap, f.gap - FARMER.stumbleGain * dt);
    f.searchTimer = 7;
  }

  if (f.gap < f.gruntAt) {
    f.gruntAt = Math.max(30, f.gap - 25);
    grunted = true;
  } else if (f.gap > 120) {
    f.gruntAt = 60;
  }
  return grunted;
}

export function farmerCaught(f) {
  return f.gap <= FARMER.catchGap;
}

// Where the farmer stands on screen, from the turkey's x and gap.
export function farmerX(turkeyX, gap) {
  return turkeyX - gap - 56;
}
