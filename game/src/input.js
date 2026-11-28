// Keyboard, mouse and touch input. The game reads a fresh snapshot each frame:
// held keys, and edges (pressed this frame) for jump / slide / start / restart.
const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE_KEYS = new Set(['ArrowDown', 'KeyS']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyX']);
const START_KEYS = new Set(['Space', 'Enter', 'KeyR']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);

export function makeInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerJump = false;
  let pointerX = 0;
  let pointerY = 0;

  function onKeyDown(event) {
    if (JUMP_KEYS.has(event.code) || SLIDE_KEYS.has(event.code) || event.code === 'Space') {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  }
  function onKeyUp(event) {
    held.delete(event.code);
  }
  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) * (canvas.width / rect.width);
    pointerY = (event.clientY - rect.top) * (canvas.height / rect.height);
    pointerJump = true;
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    get pointerX() {
      return pointerX;
    },
    get pointerY() {
      return pointerY;
    },
    jumpHeld() {
      for (const code of JUMP_KEYS) if (held.has(code)) return true;
      return false;
    },
    slideHeld() {
      for (const code of SLIDE_KEYS) if (held.has(code)) return true;
      return false;
    },
    dashPressed() {
      for (const code of DASH_KEYS) if (pressed.has(code)) return true;
      return false;
    },
    jumpPressed() {
      for (const code of JUMP_KEYS) if (pressed.has(code)) return true;
      if (pointerJump) return true;
      return false;
    },
    startPressed() {
      for (const code of START_KEYS) if (pressed.has(code)) return true;
      return pointerJump;
    },
    pausePressed() {
      for (const code of PAUSE_KEYS) if (pressed.has(code)) return true;
      return false;
    },
    mutePressed() {
      return pressed.has('KeyM');
    },
    /** Call at the end of each frame: edges live for one frame only. */
    endFrame() {
      pressed.clear();
      pointerJump = false;
    },
  };
}
