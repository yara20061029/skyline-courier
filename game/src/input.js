// Input: keyboard for flying, mouse and touch for menus.
// Arrow keys / WASD pitch and bank, W/S or Shift/Ctrl work the throttle,
// P pauses, R restarts, M returns to the menu, 1/2/3 pick a mission.

export class Input {
  constructor(canvas, hooks) {
    this.keys = new Set();
    this.hooks = hooks; // { onMission, onRestart, onMenu, onPause, onUnlock }
    this.mouse = { x: 0, y: 0, clicked: false };
    this.touch = { active: false, dx: 0, dy: 0 };

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      this.keys.add(e.key.toLowerCase());
      this.hooks.onUnlock();
      if (e.key === '1' || e.key === '2' || e.key === '3') this.hooks.onMission(Number(e.key));
      if (e.key.toLowerCase() === 'r') this.hooks.onRestart();
      if (e.key.toLowerCase() === 'm') this.hooks.onMenu();
      if (e.key.toLowerCase() === 'p') this.hooks.onPause();
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
      this.mouse.clicked = true;
      this.hooks.onUnlock();
    });
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    });
  }

  consumeClick() {
    const clicked = this.mouse.clicked;
    this.mouse.clicked = false;
    return clicked;
  }

  get pitchInput() {
    // Up / W climbs, Down / S descends.
    if (this.keys.has('arrowup') || this.keys.has('w')) return 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) return -1;
    return 0;
  }

  get bankInput() {
    if (this.keys.has('arrowleft') || this.keys.has('a')) return -1;
    if (this.keys.has('arrowright') || this.keys.has('d')) return 1;
    return 0;
  }

  get throttleInput() {
    if (this.keys.has('shift')) return 1;
    if (this.keys.has('control')) return -1;
    return 0;
  }

  // On-screen throttle for mouse/touch pilots: hold the right side up.
  get throttleTouch() {
    return this.touch.active && this.mouse.y < 200 ? 1 : 0;
  }
}
