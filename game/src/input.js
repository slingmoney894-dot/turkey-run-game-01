// Gobble Dash — keyboard and mouse input, kept in one place.
// The game reads this each frame; nothing else touches the DOM
// events, so the controls stay consistent across screens.
export function makeInput(canvas) {
  const keys = new Set();
  const state = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false, // held
    jumpPressed: false, // true for one frame when pressed
    dashPressed: false,
    pausePressed: false,
    mutePressed: false,
    restartPressed: false,
    clickX: 0,
    clickY: 0,
    clicked: false, // true for one frame when the canvas is clicked
    mouseX: 0,
    mouseY: 0,
  };

  const KEYMAP = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    Space: 'jump',
    ShiftLeft: 'dash',
    ShiftRight: 'dash',
    KeyX: 'dash',
    KeyP: 'pause',
    Escape: 'pause',
    KeyM: 'mute',
    KeyR: 'restart',
    Enter: 'restart',
  };

  function press(action) {
    if (action === 'jump') {
      if (!state.jump) state.jumpPressed = true;
      state.jump = true;
    } else if (action === 'dash') {
      state.dashPressed = true;
    } else if (action === 'pause') {
      state.pausePressed = true;
    } else if (action === 'mute') {
      state.mutePressed = true;
    } else if (action === 'restart') {
      state.restartPressed = true;
    } else if (action) {
      state[action] = true;
    }
  }

  function release(action) {
    if (action === 'jump') state.jump = false;
    else if (action) state[action] = false;
  }

  window.addEventListener('keydown', (event) => {
    const action = KEYMAP[event.code];
    if (!action) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.code);
    press(action);
  });
  window.addEventListener('keyup', (event) => {
    const action = KEYMAP[event.code];
    if (!action) return;
    keys.delete(event.code);
    release(action);
  });
  window.addEventListener('blur', () => {
    keys.clear();
    state.left = state.right = state.up = state.down = state.jump = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    state.clickX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.clickY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    state.mouseX = state.clickX;
    state.mouseY = state.clickY;
    state.clicked = true;
    state.jumpPressed = true;
    state.jump = true;
  });
  canvas.addEventListener('pointerup', () => {
    state.jump = false;
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  // One-frame presses are consumed by the loop after each update.
  state.consumeFrame = function consumeFrame() {
    state.jumpPressed = false;
    state.dashPressed = false;
    state.pausePressed = false;
    state.mutePressed = false;
    state.restartPressed = false;
    state.clicked = false;
  };

  return state;
}
