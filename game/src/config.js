// Gobble Dash — tuning constants for the turkey escape.
// One place for every number the game balances on, so a tweak
// here retunes the whole run without touching the logic.
export const VIEW = { width: 960, height: 540, groundY: 470 };

export const COURSE = {
  lengthM: 1200, // metres from the farm gate to the forest gate
  pxPerM: 24, // world pixels per metre
  stages: [
    { name: 'FARMYARD', fromM: 0, toM: 400 },
    { name: 'THE BARN', fromM: 400, toM: 800 },
    { name: 'THE KITCHEN', fromM: 800, toM: 1200 },
  ],
};

export const TURKEY = {
  x: 260, // fixed screen x; the world scrolls past
  width: 64,
  height: 52,
  gravity: 0.9,
  jumpVelocity: -16.5,
  jumpHoldBoost: -0.55, // extra lift while the jump key is held
  maxFall: 18,
  baseSpeed: 300, // world px per second at a steady run
  sprintSpeed: 430, // holding right
  easeSpeed: 210, // holding left
  dashSpeed: 640, // burst while dashing
  dashTime: 0.28, // seconds a dash lasts
  dashCooldown: 1.1, // seconds before the next dash
};

export const FARMER = {
  startGap: 150, // px behind the turkey at the start
  catchGap: 8, // gap at or below this means caught
  maxGap: 230, // the turkey can never pull further ahead
  walkGain: 26, // px per second the farmer gains while the turkey runs clean
  stumbleGain: 52, // px the farmer gains when the turkey stumbles
  searchPause: 1.6, // seconds the farmer stops to look around when far behind
  searchRecover: 90, // px the farmer closes after a search
};

export const LIVES = 3;

export const SCORE = {
  perMetre: 10,
  corn: 50,
  pie: 120,
  escapeBonus: 2000,
};

export const PALETTE = {
  skyTop: '#f7c873',
  skyMid: '#f2a65a',
  skyLow: '#e07b39',
  ground: '#8a5a2b',
  groundTop: '#b07a3e',
  barnRed: '#a63d2f',
  kitchenWall: '#e8d9b0',
  kitchenTile: '#c96f4a',
  turkeyBody: '#8d5a2b',
  turkeyWing: '#6f4420',
  turkeyHead: '#a9743f',
  turkeyBeak: '#e8a13a',
  wattle: '#c0392b',
  feather: '#5d3a1a',
  farmerShirt: '#4a7fb5',
  farmerOveralls: '#3b5bdb',
  farmerHat: '#d9a441',
  farmerSkin: '#e8b98a',
  flame: '#ff7b24',
  flameCore: '#ffd23e',
  knifeBlade: '#d7dee8',
  knifeHandle: '#4a2f1d',
  hay: '#e0b64f',
  fence: '#7a4a22',
  text: '#2b1a0e',
  cream: '#fff3d6',
};
