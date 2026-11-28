// Screenshot staging: play the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot, so each screenshot is what a
// short game really looks like — and the same seed always gives the same frame.
import { STEP, GROUND_Y, TURKEY, KIND, GOAL_METERS } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, SCREEN_WIN } from './render.js';

const JUMP_KINDS = new Set([KIND.FENCE, KIND.HAY, KIND.PUMPKIN, KIND.PUDDLE, KIND.OVEN]);
const SLIDE_KINDS = new Set([KIND.KNIFE, KIND.POT]);
const TURKEY_FRONT = TURKEY.x + TURKEY.width;

/** The autopilot's move for this step: jump the low walls, slide under blades. */
function autopilot(state, careless) {
  if (careless) return { jump: false, slide: false, dash: false };
  let nearest = null;
  for (const item of state.obstacles) {
    if (!item.active) continue;
    if (item.x < TURKEY.x - 120 || item.x > TURKEY_FRONT + 420) continue;
    if (nearest === null || item.x < nearest.x) nearest = item;
  }
  if (nearest === null) return { jump: false, slide: false, dash: false };
  const gap = nearest.x - TURKEY_FRONT;
  if (JUMP_KINDS.has(nearest.kind)) {
    if (gap < 150 && state.grounded) return { jump: true, slide: false, dash: false };
  }
  if (SLIDE_KINDS.has(nearest.kind)) {
    if (gap < 150 && gap > -60 && state.grounded) return { jump: false, slide: true, dash: false };
  }
  return { jump: false, slide: false, dash: false };
}

function runSteps(world, seconds, careless) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, autopilot(world.state, careless));
    if (world.state.gameOver) return events;
  }
  return [];
}

/**
 * Keep playing until the turkey jumps, then let it rise a little: the frame
 * catches it mid-air over an obstacle instead of flat on the ground.
 */
function runUntilAirborne(world, maxSeconds) {
  const maxSteps = Math.floor(maxSeconds / STEP);
  for (let i = 0; i < maxSteps; i += 1) {
    const events = world.step(STEP, autopilot(world.state, false));
    if (world.state.gameOver) return;
    if (events.includes('jump')) break;
  }
  for (let i = 0; i < 12; i += 1) {
    world.step(STEP, { jump: false, slide: false, dash: false });
    if (world.state.gameOver) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * title: fresh world, title screen. play: 16 s of good play. kitchen: run until
 * the kitchen, then 4 s more. end: a careless run that gets caught.
 */
export function stageShot(name, world) {
  world.reset(1);
  if (name === 'play') {
    runSteps(world, 12, false);
    runUntilAirborne(world, 8);
    const over = world.state.gameOver;
    return { screen: over === 'escaped' ? SCREEN_WIN : over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  if (name === 'kitchen') {
    for (let i = 0; i < 60 / STEP; i += 1) {
      world.step(STEP, autopilot(world.state, false));
      if (world.state.gameOver) break;
      if (world.state.distance >= 640) break;
    }
    runSteps(world, 2, false);
    runUntilAirborne(world, 6);
    const over = world.state.gameOver;
    return { screen: over === 'escaped' ? SCREEN_WIN : over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  if (name === 'end') {
    runSteps(world, 600, true);
    return { screen: SCREEN_OVER, best: Math.floor(world.state.score) };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}

void GROUND_Y;
void GOAL_METERS;
