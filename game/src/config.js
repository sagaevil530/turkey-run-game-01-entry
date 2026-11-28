// Turkey Run — shared constants: the field, the turkey, the stages of the escape.
// Every number the world, the renderer and the autopilot agree on lives here.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const STEP = 1 / 60;
export const GOAL_METERS = 1000;
export const PIXELS_PER_METER = 12;

// The turkey's body. Standing hitbox is tall; sliding is low and wide.
export const TURKEY = {
  x: 220,
  width: 64,
  height: 76,
  slideWidth: 84,
  slideHeight: 42,
  jumpVelocity: -1150,
  gravity: 2400,
  maxFall: 1500,
};

export const RUN = {
  baseSpeed: 310,
  speedPerMeter: 0.32,
  maxSpeed: 640,
  stumbleSlow: 0.55,
  stumbleTime: 0.9,
  invulnerableTime: 1.6,
  startLives: 3,
};

// The escape runs through three places, each harder than the last.
export const STAGES = [
  { name: 'Farmyard', from: 0, to: 300, sky: ['#f7b733', '#fcdd6a'], ground: '#8a6b3d' },
  { name: 'Barnyard', from: 300, to: 600, sky: ['#e8894a', '#f2b879'], ground: '#7a5230' },
  { name: 'Kitchen', from: 600, to: 1000, sky: ['#c96f4a', '#e8a06a'], ground: '#6b4a2f' },
];

// What the turkey can run into, and what it can eat.
export const KIND = {
  FENCE: 'fence',
  HAY: 'hay',
  PUMPKIN: 'pumpkin',
  PUDDLE: 'puddle',
  KNIFE: 'knife',
  OVEN: 'oven',
  POT: 'pot',
  CORN: 'corn',
  GOLD_CORN: 'goldcorn',
  PIE: 'pie',
};

export const POINTS = { corn: 10, goldcorn: 50, pie: 25, meter: 1 };

// Autumn palette, shared by every drawing.
export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b4420',
  turkeyFeather: '#a06a35',
  turkeyTail: '#c98a3f',
  turkeyRed: '#d43d2a',
  turkeyBeak: '#e8a13c',
  farmerShirt: '#4a7fb5',
  farmerOveralls: '#3b5a8a',
  farmerHat: '#d9b64a',
  farmerSkin: '#e8b88a',
  barn: '#a83c2a',
  barnRoof: '#7a2a1e',
  leaf: '#d97b2f',
  leafGold: '#e8b13c',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#4a3226',
  ovenBody: '#5a5a62',
  ovenDoor: '#2e2e34',
  flame: '#ff7b24',
  flameCore: '#ffd23c',
  corn: '#ffd23c',
  cornHusk: '#4f9e4d',
};
