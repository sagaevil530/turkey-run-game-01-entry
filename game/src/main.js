// Turkey Run — the game loop: screens, input, sound and the fixed-step update.
// Open with ?shot=title|play|kitchen|end to stage one frame for a screenshot.
import { VIEW, STEP } from './config.js';
import { makeWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, SCREEN_WIN } from './world.js';
import { render, SCREEN_TITLE as R_TITLE, SCREEN_PLAY as R_PLAY, SCREEN_OVER as R_OVER, SCREEN_WIN as R_WIN } from './render.js';
import { makeInput } from './input.js';
import { sfx } from './audio.js';
import { stageShot } from './autopilot.js';

const BEST_KEY = 'turkey-run-best-score';

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(Math.floor(score)));
  } catch {
    // Private mode or no storage: the score just is not kept.
  }
}

function playEvents(events) {
  for (const event of events) {
    if (event === 'jump') sfx.jump();
    else if (event === 'slide') sfx.slide();
    else if (event === 'corn' || event === 'pie') sfx.corn();
    else if (event === 'gold') sfx.gold();
    else if (event === 'hit' || event === 'burn') sfx.stumble();
    else if (event === 'dash') sfx.slide();
    else if (event === 'stage') sfx.gobble();
  }
}

function main() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const status = document.getElementById('status');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  const input = makeInput(canvas);
  const world = makeWorld(1);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 1) || 1;

  // Screenshot mode: stage one frame synchronously and draw it, no loop.
  if (shot) {
    world.reset(seed);
    const staged = stageShot(shot, world);
    world.state.best = staged.best;
    const screen = staged.screen === SCREEN_TITLE ? R_TITLE
      : staged.screen === SCREEN_PLAY ? R_PLAY
      : staged.screen === SCREEN_WIN ? R_WIN : R_OVER;
    render(ctx, screen, world.state, false);
    document.title = `Turkey Run — ${shot}`;
    return;
  }

  let screen = SCREEN_TITLE;
  let paused = false;
  let last = performance.now();
  let accumulator = 0;
  world.state.best = loadBest();

  function setStatus(text) {
    if (status) status.textContent = text;
  }

  function startRun() {
    world.reset((Math.random() * 0xffffffff) >>> 0);
    world.state.best = loadBest();
    screen = SCREEN_PLAY;
    sfx.unlock();
    sfx.gobble();
    sfx.startMusic();
    setStatus('Running! Jump the fences, slide under the knives, reach the woods.');
  }

  function endRun(won) {
    screen = won ? SCREEN_WIN : SCREEN_OVER;
    const score = Math.floor(world.state.score);
    if (score > loadBest()) saveBest(score);
    world.state.best = Math.max(loadBest(), score);
    sfx.stopMusic();
    if (won) sfx.escaped();
    else sfx.caught();
    setStatus(won
      ? `Escaped! Score ${score}. Press R to run again.`
      : `Caught! Score ${score}. Press R to run again.`);
  }

  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (input.mutePressed()) {
      const muted = sfx.toggleMute();
      setStatus(muted ? 'Sound off.' : 'Sound on.');
    }
    if (input.pausePressed() && screen === SCREEN_PLAY) {
      paused = !paused;
      setStatus(paused ? 'Paused.' : 'Running!');
    }
    if (screen === SCREEN_TITLE) {
      if (input.startPressed()) startRun();
    } else if (screen === SCREEN_PLAY && !paused) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const events = world.step(STEP, {
          jump: input.jumpPressed() || input.jumpHeld(),
          slide: input.slideHeld(),
          dash: input.dashPressed(),
        });
        playEvents(events);
        if (world.state.gameOver) {
          endRun(world.state.gameOver === 'escaped');
          break;
        }
      }
    } else if (screen === SCREEN_OVER || screen === SCREEN_WIN) {
      if (input.startPressed()) startRun();
    }
    render(ctx, screen, world.state, paused);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  // Fit the 1280x720 canvas into the window, keeping its shape.
  function fit() {
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  }
  window.addEventListener('resize', fit);
  fit();
  setStatus('Turkey Run: press Space or click to start.');
  requestAnimationFrame(frame);
}

main();
