// Gobble Dash — the turkey: physics, jumping, dashing and the
// stumble that lets the farmer close in. The turkey's screen x
// never moves; the world scrolls past it instead.
import { TURKEY, VIEW } from './config.js';

export function makeTurkey() {
  return {
    x: TURKEY.x,
    y: VIEW.groundY - TURKEY.height, // top of the turkey
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    onGround: true,
    dashTime: 0, // seconds of dash left
    dashCooldown: 0,
    stumbleTime: 0, // seconds the turkey is slowed after a hit
    stepPhase: 0, // leg animation phase
    facing: 1,
  };
}

// Advance the turkey one frame. Returns the horizontal speed the
// world should scroll at this frame (px per second).
export function updateTurkey(t, input, dt) {
  if (t.stumbleTime > 0) t.stumbleTime -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;

  // Jump: a fresh press leaves the ground; holding adds lift.
  if (input.jumpPressed && t.onGround) {
    t.vy = TURKEY.jumpVelocity;
    t.onGround = false;
  }
  if (input.jump && !t.onGround && t.vy < 0) {
    t.vy += TURKEY.jumpHoldBoost;
  }

  // Dash: a short burst, then a cooldown.
  if (input.dashPressed && t.dashCooldown <= 0 && t.dashTime <= 0) {
    t.dashTime = TURKEY.dashTime;
    t.dashCooldown = TURKEY.dashCooldown;
  }

  // Gravity and landing.
  t.vy = Math.min(t.vy + TURKEY.gravity, TURKEY.maxFall);
  t.y += t.vy;
  const floor = VIEW.groundY - t.height;
  if (t.y >= floor) {
    t.y = floor;
    t.vy = 0;
    t.onGround = true;
  }

  // Speed: stumble halves it, dash doubles it, left eases it.
  let speed = TURKEY.baseSpeed;
  if (input.right) speed = TURKEY.sprintSpeed;
  if (input.left) speed = TURKEY.easeSpeed;
  if (t.dashTime > 0) {
    speed = TURKEY.dashSpeed;
    t.dashTime -= dt;
  }
  if (t.stumbleTime > 0) speed *= 0.45;

  if (t.onGround) t.stepPhase += dt * (speed / 28);
  return speed;
}

// A hazard hit: lose a life's worth of composure — the turkey
// stumbles and the farmer gains ground.
export function stumble(t, seconds = 0.9) {
  t.stumbleTime = Math.max(t.stumbleTime, seconds);
  t.vy = -6;
  t.onGround = false;
}

export function turkeyBox(t) {
  return { x: t.x + 6, y: t.y + 4, w: t.width - 12, h: t.height - 4 };
}
