// Skyline Courier — the game loop, flight physics and screen flow.
// Title (autopilot valley) -> flying (one of three missions) ->
// paused / finished. In ?shot= mode it draws one fixed frame.

import { Terrain } from './terrain.js';
import { drawPlane } from './plane.js';
import { Sound } from './audio.js';
import { Input } from './input.js';
import { Mission, missionByKey } from './missions.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { shotPreset } from './shots.js';
import { MISSIONS, PLANE, COLORS } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261219);
const shotName = params.get('shot');

const terrain = new Terrain(seed);
const sound = new Sound();

let screen = 'title'; // title | flying | paused | end
let mission = null;
let time = 0;
let lastTs = 0;

function freshState() {
  return {
    camX: 0,
    camY: 0,
    altitude: 2400,
    heading: 0,
    pitch: 0,
    bank: 0,
    speed: 0,
    throttle: 0,
    fuel: 100,
    damage: 0,
    verticalSpeed: 0,
    mouseX: -1,
    mouseY: -1,
    titleCards: [],
    planeScale: 1,
    planeYOffset: 0,
  };
}

let state = freshState();

function startMission(def) {
  mission = new Mission(def, seed + Math.floor(Math.random() * 100000));
  state = freshState();
  state.throttle = 62;
  state.speed = 150;
  if (def.id === 'landing') state.altitude = 1100;
  screen = 'flying';
  statusLine.textContent = `${def.name}: ${def.brief}`;
  sound.unlock();
}

const input = new Input(canvas, {
  onUnlock: () => sound.unlock(),
  onMission: (key) => {
    const def = missionByKey(key);
    if (def && (screen === 'title' || screen === 'end')) startMission(def);
  },
  onRestart: () => {
    if (screen === 'flying' || screen === 'end' || screen === 'paused') {
      startMission(mission ? mission.def : MISSIONS[0]);
    }
  },
  onMenu: () => {
    screen = 'title';
    mission = null;
    state = freshState();
  },
  onPause: () => {
    if (screen === 'flying') screen = 'paused';
    else if (screen === 'paused') screen = 'flying';
  },
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function update(dt) {
  if (screen === 'title') {
    // Autopilot valley tour behind the menu.
    state.camY += 150 * dt;
    state.bank = Math.sin(time * 0.25) * 12;
    state.heading += state.bank * 0.02 * dt;
    state.speed = 190;
    state.throttle = 55;
    state.altitude = 2600 + Math.sin(time * 0.2) * 120;
    state.pitch = 1;
    state.planeScale = 0.85;
    state.planeYOffset = 70;
    return;
  }
  if (screen !== 'flying' || !mission || mission.finished) return;

  // Throttle: Shift/Ctrl nudge, otherwise hold.
  state.throttle = Math.max(0, Math.min(100, state.throttle + input.throttleInput * 40 * dt));
  const targetSpeed = PLANE.minSpeed + (state.throttle / 100) * (PLANE.maxSpeed - PLANE.minSpeed);
  state.speed += (targetSpeed - state.speed) * Math.min(1, 0.5 * dt);

  // Pitch and bank ease toward the keys.
  const targetPitch = input.pitchInput * (input.pitchInput > 0 ? PLANE.maxPitchUp : -PLANE.maxPitchDown);
  state.pitch += (targetPitch - state.pitch) * Math.min(1, 3 * dt);
  const targetBank = input.bankInput * PLANE.maxBank;
  state.bank += (targetBank - state.bank) * Math.min(1, 3.5 * dt);

  // Stall: too slow and nose-high, the wing gives up and the nose drops.
  if (state.speed < 95 && state.pitch > 4) {
    state.pitch = 2;
    if (Math.floor(time * 2) !== Math.floor((time - dt) * 2)) sound.warning();
  }

  state.heading = (state.heading + state.bank * PLANE.turnRate * (state.speed / 200) * dt + 360) % 360;
  state.verticalSpeed = state.speed * 1.6878 * Math.sin((state.pitch * Math.PI) / 180) * 60; // ft/min
  state.altitude += state.speed * 1.6878 * Math.sin((state.pitch * Math.PI) / 180) * dt;
  state.camX += Math.sin((state.bank * Math.PI) / 180) * state.speed * 0.9 * dt;
  state.camY += state.speed * 0.9 * dt;

  // Fuel: throttle drinks it; empty tanks end the sortie.
  state.fuel -= PLANE.fuelDrain * (0.4 + state.throttle / 100) * dt;
  if (state.fuel <= 0) {
    state.fuel = 0;
    mission.finish('out-of-fuel', 'Tanks dry — the valley keeps the parcels this time.');
  }

  mission.update(dt, state, sound);

  // Ground contact.
  if (state.altitude <= 0) {
    state.altitude = 0;
    if (!mission.finished) {
      mission.finish('crashed', 'You kissed the valley floor. The courier walks home.');
      sound.thud();
    }
  }

  sound.setEngine(state.throttle, state.speed);

  if (mission.finished) {
    screen = 'end';
    statusLine.textContent = mission.message;
    if (mission.result === 'complete') sound.fanfare();
  }
}

function drawRing(ctx, w, h, ring, isNext) {
  const p = terrain.project(ring.x, ring.y, ring.z, state, w, h);
  if (!p || p.s < 0.03) return;
  const hy = terrain.horizonY(state, h);
  const eye = Math.max(60, state.altitude / 10);
  const rx = ring.radius * p.s * (w / 2 / 600);
  const ry = ring.radius * p.s * ((h - hy) / eye);
  if (rx < 2 || ry < 2) return;
  const pulse = isNext ? 0.75 + 0.25 * Math.sin(time * 5) : 0.55;
  ctx.save();
  ctx.strokeStyle = isNext ? COLORS.ring : 'rgba(255, 210, 62, 0.75)';
  ctx.globalAlpha = pulse;
  ctx.shadowColor = COLORS.ring;
  ctx.shadowBlur = 18;
  ctx.lineWidth = Math.max(2, rx * 0.09);
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = COLORS.ringCore;
  ctx.lineWidth = Math.max(1, rx * 0.03);
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, rx * 0.82, ry * 0.82, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  terrain.drawWorld(ctx, w, h, state, time);

  // Title: dim the valley, then the jet, then the menu cards on top.
  if (screen === 'title') {
    ctx.fillStyle = 'rgba(6, 16, 28, 0.4)';
    ctx.fillRect(0, 0, w, h);
    drawPlane(ctx, w, h, state, time);
    drawTitle(ctx, w, h, state);
    return;
  }

  if (mission && mission.def.id === 'landing' && mission.runway) {
    terrain.drawRunway(ctx, state, w, h, mission.runway);
  }
  if (mission && screen !== 'title') {
    mission.targets.forEach((ring, i) => {
      if (!ring.passed && ring.y > state.camY - 100) {
        drawRing(ctx, w, h, ring, i === mission.targetIndex);
      }
    });
  }

  drawPlane(ctx, w, h, state, time);

  if (screen === 'end' && mission) {
    drawEnd(ctx, w, h, mission);
  } else if (screen === 'paused') {
    ctx.fillStyle = 'rgba(6, 16, 28, 0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#eaf6ff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', w / 2, h / 2);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('P — keep flying      M — menu', w / 2, h / 2 + 36);
  } else if (mission) {
    drawHud(ctx, w, h, state, mission);
  }
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  time += dt;
  state.mouseX = input.mouse.x;
  state.mouseY = input.mouse.y;
  if (input.consumeClick() && screen === 'title') {
    const card = state.titleCards.find(
      (c) => state.mouseX >= c.x && state.mouseX <= c.x + c.w && state.mouseY >= c.y && state.mouseY <= c.y + c.h,
    );
    if (card) startMission(card.mission);
  }
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Screenshot mode: one deterministic frame, no loop, no sound.
if (shotName) {
  const preset = shotPreset(shotName, seed);
  if (preset) {
    screen = preset.mode === 'title' ? 'title' : 'flying';
    state = { ...freshState(), ...preset.state };
    mission = preset.mission;
    time = 12;
    draw();
    document.title = `Skyline Courier — shot ${shotName}`;
  }
} else {
  requestAnimationFrame(frame);
}
