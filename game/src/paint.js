// Gobble Dash — every pixel of the game is drawn here, with the
// canvas 2D API and nothing else: the farm and kitchen backdrops,
// the turkey, the farmer, the hazards, the HUD and the screens.
// No images, no fonts from the network — the game is fully offline.
import { VIEW, PALETTE, COURSE, FARMER } from './config.js';
import { farmerX } from './farmer.js';
import { screenX, progress, stageName } from './course.js';
import { knifeTip, KINDS } from './hazards.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function outlineText(ctx, s, x, y, size, color, align = 'left') {
  ctx.font = `bold ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(43,26,14,0.85)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// --- backdrop -------------------------------------------------

function drawSky(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.groundY);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.groundY);
  // Low autumn sun.
  ctx.fillStyle = '#fff0b0';
  ellipse(ctx, 830, 90, 44, 44);
  ctx.fillStyle = 'rgba(255,240,176,0.35)';
  ellipse(ctx, 830, 90, 62, 62);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 + time * 12) % 1150) - 90;
    const cy = 60 + i * 46;
    ellipse(ctx, cx, cy, 52, 16);
    ellipse(ctx, cx + 34, cy + 6, 38, 13);
  }
}

function drawFarmyard(ctx, worldX, time) {
  // Rolling hills.
  ctx.fillStyle = '#c98a3f';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, 400 + Math.sin((x + worldX * 0.3) / 160) * 14);
  }
  ctx.lineTo(VIEW.width, VIEW.groundY);
  ctx.lineTo(0, VIEW.groundY);
  ctx.closePath();
  ctx.fill();
  // A red barn sliding past in the distance.
  const barnX = 700 - ((worldX * 0.35) % 1400);
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(barnX, 300, 150, 110);
  ctx.fillStyle = '#7a2a20';
  ctx.beginPath();
  ctx.moveTo(barnX - 12, 302);
  ctx.lineTo(barnX + 75, 248);
  ctx.lineTo(barnX + 162, 302);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(barnX + 62, 340, 26, 70);
  // Fence posts marching past.
  ctx.fillStyle = PALETTE.fence;
  for (let x = -((worldX * 0.6) % 90); x < VIEW.width + 90; x += 90) {
    ctx.fillRect(x, 428, 8, 42);
    ctx.fillRect(x + 8, 436, 82, 6);
    ctx.fillRect(x + 8, 452, 82, 6);
  }
}

function drawBarn(ctx, worldX) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(0, 330, VIEW.width, 140);
  // Timber beams.
  ctx.fillStyle = '#4a2c14';
  for (let x = -((worldX * 0.4) % 130); x < VIEW.width + 130; x += 130) {
    ctx.fillRect(x, 330, 14, 140);
  }
  ctx.fillRect(0, 330, VIEW.width, 12);
  // Hay bales stacked against the wall.
  ctx.fillStyle = PALETTE.hay;
  for (let i = 0; i < 4; i++) {
    const bx = 120 + i * 230 - ((worldX * 0.4) % 230);
    ellipse(ctx, bx, 452, 44, 20);
  }
}

function drawKitchen(ctx, worldX) {
  // Warm tiled wall.
  ctx.fillStyle = PALETTE.kitchenWall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.groundY);
  ctx.strokeStyle = 'rgba(160,120,70,0.5)';
  ctx.lineWidth = 2;
  for (let y = 0; y < VIEW.groundY; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let x = -((worldX * 0.2) % 54); x < VIEW.width; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, VIEW.groundY);
    ctx.stroke();
  }
  // A stove and a dresser sliding past.
  const sx = 620 - ((worldX * 0.3) % 1100);
  ctx.fillStyle = '#5b6068';
  ctx.fillRect(sx, 330, 170, 140);
  ctx.fillStyle = '#2f3338';
  ctx.fillRect(sx + 14, 348, 142, 26);
  ctx.fillStyle = '#ff5a2a';
  ellipse(ctx, sx + 40, 361, 10, 10);
  ellipse(ctx, sx + 130, 361, 10, 10);
  ctx.fillStyle = PALETTE.kitchenTile;
  ctx.fillRect(sx - 260, 380, 120, 90);
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(sx - 260, 380, 120, 10);
}

function drawGround(ctx, worldX) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 10);
  // Scuffed leaves and pebbles rushing past.
  ctx.fillStyle = 'rgba(60,35,10,0.5)';
  for (let i = 0; i < 26; i++) {
    const lx = ((i * 173 + 40) % 1000) - ((worldX * 1.0) % 1000);
    const x = lx < -20 ? lx + 1000 : lx;
    ctx.fillRect(x, VIEW.groundY + 22 + ((i * 37) % 44), 7, 3);
  }
}

// --- characters -----------------------------------------------

function drawTurkey(ctx, t, time) {
  const x = t.x;
  const y = t.y;
  const legSwing = t.onGround ? Math.sin(t.stepPhase * 6) * 7 : 4;
  const bob = t.onGround ? Math.abs(Math.sin(t.stepPhase * 6)) * 2 : 0;

  ctx.save();
  ctx.translate(x, y - bob);

  // Tail feathers, fanned.
  ctx.fillStyle = PALETTE.feather;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(8, 16);
    ctx.rotate(i * 0.32 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-16, -6, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 46);
  ctx.lineTo(24 + legSwing, 54);
  ctx.moveTo(38, 46);
  ctx.lineTo(38 - legSwing, 54);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 32, 28, 30, 24);
  // Wing.
  ctx.fillStyle = PALETTE.turkeyWing;
  ellipse(ctx, 26, 30, 17, 12);
  // Head and neck.
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, 56, 8, 12, 13);
  // Beak.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(66, 4);
  ctx.lineTo(78, 9);
  ctx.lineTo(66, 13);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, 62, 18, 4, 7);
  // Eye.
  ctx.fillStyle = '#1d1206';
  ellipse(ctx, 59, 5, 2.4, 2.4);
  ctx.restore();
}

function drawFarmer(ctx, fx, time, searching) {
  const bob = Math.abs(Math.sin(time * 9)) * 3;
  ctx.save();
  ctx.translate(fx, VIEW.groundY - 92 - bob);
  // Legs mid-stride.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  const swing = Math.sin(time * 9) * 9;
  ctx.beginPath();
  ctx.moveTo(20, 52);
  ctx.lineTo(20 + swing, 88);
  ctx.moveTo(36, 52);
  ctx.lineTo(36 - swing, 88);
  ctx.stroke();
  // Body: shirt and overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, 8, 22, 44, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(12, 40, 36, 18);
  // Arm reaching forward, pitchfork in hand.
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(44, 30);
  ctx.lineTo(62, 22);
  ctx.stroke();
  ctx.strokeStyle = '#8a6b3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(58, 2);
  ctx.lineTo(70, 62);
  ctx.stroke();
  ctx.strokeStyle = '#c9ccd4';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(58 + i * 5, 2);
    ctx.lineTo(58 + i * 5, -12);
    ctx.stroke();
  }
  // Head with a straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 30, 12, 13, 12);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 30, 2, 20, 6);
  ctx.fillRect(18, -12, 24, 12);
  // Searching: a big question mark above his head.
  if (searching) {
    text(ctx, '?', 30, -28, 30, PALETTE.cream, 'center');
  }
  ctx.restore();
}

// --- hazards and pickups --------------------------------------

function drawHazard(ctx, c, item) {
  const x = screenX(c, item.x);
  if (x < -160 || x > VIEW.width + 160) return;
  const k = KINDS[item.kind];
  if (item.kind === 'fence') {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(x, VIEW.groundY - k.h, 6, k.h);
    ctx.fillRect(x + 20, VIEW.groundY - k.h, 6, k.h);
    ctx.fillRect(x - 4, VIEW.groundY - k.h + 8, k.w + 8, 6);
    ctx.fillRect(x - 4, VIEW.groundY - k.h + 26, k.w + 8, 6);
  } else if (item.kind === 'hay') {
    ctx.fillStyle = PALETTE.hay;
    ellipse(ctx, x + k.w / 2, VIEW.groundY - 16, k.w / 2, 18);
    ellipse(ctx, x + k.w / 2, VIEW.groundY - 38, k.w / 2 - 6, 16);
    ctx.strokeStyle = '#b98f2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 6, VIEW.groundY - 16);
    ctx.lineTo(x + k.w - 6, VIEW.groundY - 16);
    ctx.stroke();
  } else if (item.kind === 'oven') {
    ctx.fillStyle = '#3c3f45';
    roundRect(ctx, x, VIEW.groundY - k.h, k.w, k.h, 6);
    ctx.fill();
    ctx.fillStyle = '#22242a';
    ctx.fillRect(x + 10, VIEW.groundY - k.h + 10, k.w - 20, 22);
    // Flames licking out of the oven door.
    const flick = Math.sin(c.time * 11 + item.x) * 4;
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.moveTo(x + 16, VIEW.groundY - k.h + 30);
    ctx.quadraticCurveTo(x + 30, VIEW.groundY - k.h - 6 + flick, x + 44, VIEW.groundY - k.h + 30);
    ctx.quadraticCurveTo(x + 62, VIEW.groundY - k.h - 10 - flick, x + 80, VIEW.groundY - k.h + 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.flameCore;
    ellipse(ctx, x + k.w / 2, VIEW.groundY - k.h + 26, 16, 8);
  } else if (item.kind === 'knife') {
    const tip = knifeTip(item, c.time);
    const px = screenX(c, item.x);
    // Cord from the ceiling down to the hook the blade hangs from.
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 120);
    ctx.stroke();
    ctx.fillStyle = '#3a2a18';
    ellipse(ctx, px, 120, 6, 6);
    // The blade swings around the hook; its point is the tip.
    ctx.save();
    ctx.translate(px, 120);
    ctx.rotate(tip.angle);
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-5, 0, 10, 24);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-8, 24);
    ctx.lineTo(8, 24);
    ctx.lineTo(0, 320);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawPickup(ctx, c, item) {
  if (item.taken) return;
  const x = screenX(c, item.x);
  if (x < -60 || x > VIEW.width + 60) return;
  const bobY = Math.sin(c.time * 4 + item.x) * 4;
  if (item.kind === 'corn') {
    ctx.fillStyle = '#f2c230';
    ellipse(ctx, x + 13, item.y + bobY, 10, 14);
    ctx.strokeStyle = '#c99a1e';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 13 + i * 5, item.y - 10 + bobY);
      ctx.lineTo(x + 13 + i * 5, item.y + 12 + bobY);
      ctx.stroke();
    }
    ctx.fillStyle = '#5da244';
    ctx.beginPath();
    ctx.moveTo(x + 13, item.y + 12 + bobY);
    ctx.lineTo(x + 5, item.y + 24 + bobY);
    ctx.lineTo(x + 21, item.y + 24 + bobY);
    ctx.closePath();
    ctx.fill();
  } else {
    // Pumpkin pie slice.
    ctx.fillStyle = '#d97b2b';
    ctx.beginPath();
    ctx.moveTo(x, item.y + 20 + bobY);
    ctx.lineTo(x + 34, item.y + 20 + bobY);
    ctx.lineTo(x + 30, item.y - 4 + bobY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e3b0';
    ctx.beginPath();
    ctx.moveTo(x + 2, item.y + 18 + bobY);
    ctx.lineTo(x + 32, item.y + 18 + bobY);
    ctx.lineTo(x + 29, item.y - 2 + bobY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ellipse(ctx, x + 24, item.y - 2 + bobY, 6, 4);
  }
}

// --- HUD and screens ------------------------------------------

function drawHud(ctx, c) {
  // Top bar.
  ctx.fillStyle = 'rgba(43,26,14,0.55)';
  ctx.fillRect(0, 0, VIEW.width, 54);
  text(ctx, `SCORE ${c.score}`, 16, 28, 22, PALETTE.cream);
  text(ctx, `${Math.floor(c.distanceM)}m / ${COURSE.lengthM}m`, 300, 28, 22, PALETTE.cream);
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < c.lives ? '#e8452c' : 'rgba(255,255,255,0.25)';
    const hx = 560 + i * 30;
    ctx.beginPath();
    ctx.moveTo(hx, 34);
    ctx.bezierCurveTo(hx - 10, 22, hx - 18, 32, hx, 44);
    ctx.bezierCurveTo(hx + 18, 32, hx + 10, 22, hx, 34);
    ctx.fill();
  }
  // Farmer gap: the closer he is, the redder the bar.
  const gapFrac = Math.min(1, c.farmer.gap / FARMER.maxGap);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 680, 18, 150, 18, 9);
  ctx.fill();
  ctx.fillStyle = gapFrac > 0.45 ? '#5da244' : gapFrac > 0.2 ? '#f2a541' : '#e8452c';
  roundRect(ctx, 680, 18, Math.max(10, 150 * gapFrac), 18, 9);
  ctx.fill();
  text(ctx, 'FARMER', 684, 8, 11, PALETTE.cream);
  text(ctx, stageName(c), 948, 28, 18, PALETTE.cream, 'right');
  // Progress to the forest gate.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(0, 54, VIEW.width, 6);
  ctx.fillStyle = '#5da244';
  ctx.fillRect(0, 54, VIEW.width * progress(c), 6);
  // Stage banner.
  if (c.stageFlash > 0) {
    const a = Math.min(1, c.stageFlash);
    ctx.globalAlpha = a;
    outlineText(ctx, stageName(c), VIEW.width / 2, 120, 44, PALETTE.cream, 'center');
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(43,26,14,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, 'GOBBLE DASH', VIEW.width / 2, 130, 64, '#ffd23e', 'center');
  outlineText(ctx, 'A turkey escape for Thanksgiving', VIEW.width / 2, 185, 24, PALETTE.cream, 'center');
  text(ctx, 'The farmer is coming for dinner. Run for the forest gate,', VIEW.width / 2, 240, 20, PALETTE.cream, 'center');
  text(ctx, 'jump the fences, dodge the knives, and do not get caught.', VIEW.width / 2, 268, 20, PALETTE.cream, 'center');
  text(ctx, 'MOVE  Arrow keys / WASD      JUMP  Space / Click      DASH  Shift / X', VIEW.width / 2, 330, 18, PALETTE.cream, 'center');
  text(ctx, 'M mute      P pause      R restart', VIEW.width / 2, 360, 18, PALETTE.cream, 'center');
  const pulse = 0.65 + Math.sin(Date.now() / 350) * 0.35;
  ctx.globalAlpha = pulse;
  outlineText(ctx, 'PRESS SPACE OR CLICK TO RUN', VIEW.width / 2, 412, 26, '#ffd23e', 'center');
  ctx.globalAlpha = 1;
  if (best > 0) {
    text(ctx, `Best escape so far: ${best}m`, VIEW.width / 2, 478, 18, PALETTE.cream, 'center');
  }
}

function drawEnd(ctx, c, best) {
  const escaped = c.outcome === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(30,90,40,0.5)' : 'rgba(90,20,10,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 150, 64, escaped ? '#8be28b' : '#ff8a7a', 'center');
  text(
    ctx,
    escaped
      ? 'You made it to the forest gate. The turkey lives to gobble another day.'
      : 'The farmer got you. Dinner is served — better luck next run.',
    VIEW.width / 2,
    215,
    20,
    PALETTE.cream,
    'center',
  );
  text(ctx, `SCORE  ${c.score}`, VIEW.width / 2, 280, 28, PALETTE.cream, 'center');
  text(ctx, `DISTANCE  ${Math.floor(c.distanceM)}m of ${COURSE.lengthM}m`, VIEW.width / 2, 318, 22, PALETTE.cream, 'center');
  if (best > 0) text(ctx, `BEST  ${best}m`, VIEW.width / 2, 350, 18, PALETTE.cream, 'center');
  const pulse = 0.65 + Math.sin(Date.now() / 350) * 0.35;
  ctx.globalAlpha = pulse;
  outlineText(ctx, 'PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 420, 24, '#ffd23e', 'center');
  ctx.globalAlpha = 1;
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(43,26,14,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, 'PAUSED', VIEW.width / 2, 250, 48, PALETTE.cream, 'center');
  text(ctx, 'Press P to keep running', VIEW.width / 2, 310, 20, PALETTE.cream, 'center');
}

// --- frame ----------------------------------------------------

export function drawFrame(ctx, game) {
  const c = game.course;
  const stage = c.stage;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (stage === 0) {
    drawSky(ctx, stage, c.time);
    drawFarmyard(ctx, c.worldX, c.time);
  } else if (stage === 1) {
    // Sky above, barn wall below: the open barn doors.
    drawSky(ctx, stage, c.time);
    drawBarn(ctx, c.worldX);
  } else {
    drawKitchen(ctx, c.worldX);
  }
  drawGround(ctx, c.worldX);

  // Forest gate at the end of the course.
  const gateX = screenX(c, COURSE.lengthM * COURSE.pxPerM);
  if (gateX > -80 && gateX < VIEW.width + 80) {
    ctx.fillStyle = '#2f6b2f';
    ctx.fillRect(gateX - 8, 300, 16, 170);
    ctx.fillRect(gateX + 60, 300, 16, 170);
    ctx.fillStyle = '#3f8f3f';
    ctx.fillRect(gateX - 8, 292, 84, 16);
    text(ctx, 'FOREST', gateX + 34, 280, 16, '#e8f5d6', 'center');
  }

  for (const item of c.hazards.list) {
    if (item.kind === 'corn' || item.kind === 'pie') drawPickup(ctx, c, item);
    else drawHazard(ctx, c, item);
  }

  drawFarmer(ctx, farmerX(c.turkey.x, c.farmer.gap), c.time, c.farmer.searching > 0);
  drawTurkey(ctx, c.turkey, c.time);

  if (game.state === 'play' || game.state === 'paused') drawHud(ctx, c);
  if (game.state === 'title') drawTitle(ctx, game.best);
  if (game.state === 'end') drawEnd(ctx, c, game.best);
  if (game.state === 'paused') drawPaused(ctx);
}
