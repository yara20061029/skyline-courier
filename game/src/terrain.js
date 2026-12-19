// Terrain: sky, mountains, clouds and the scrolling ground plane.
// Everything is drawn from a seeded tile, so the valley is the same
// every run. The ground uses a strip-by-strip perspective sample
// (a Mode-7 style ground plane), so rings and the runway can be
// projected onto it with the same maths in project().

import { GROUND, SKY, VIEW } from './config.js';
import { mulberry32, range } from './random.js';

const TILE = GROUND.tileSize;
const WORLD = GROUND.worldSize;
const FOCAL = GROUND.focal;

// --- generated art -------------------------------------------------------

function makeTile(seed) {
  const random = mulberry32(seed);
  const tile = document.createElement('canvas');
  tile.width = TILE;
  tile.height = TILE;
  const g = tile.getContext('2d');

  // Meadow base.
  g.fillStyle = '#69a24b';
  g.fillRect(0, 0, TILE, TILE);

  // Patchwork fields: an 8x8 grid, so the seams line up when the tile repeats.
  const fieldColors = ['#7fb069', '#a9c46a', '#d9c26a', '#8fae5d', '#c2b280', '#5d8f4e', '#b5a642'];
  const cell = TILE / 8;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      g.fillStyle = fieldColors[Math.floor(random() * fieldColors.length)];
      g.fillRect(col * cell + 2, row * cell + 2, cell - 4, cell - 4);
      // Plough lines inside some fields.
      if (random() < 0.45) {
        g.strokeStyle = 'rgba(0,0,0,0.10)';
        g.lineWidth = 3;
        for (let x = col * cell + 14; x < (col + 1) * cell - 8; x += 16) {
          g.beginPath();
          g.moveTo(x, row * cell + 6);
          g.lineTo(x, (row + 1) * cell - 6);
          g.stroke();
        }
      }
    }
  }

  // River: a blue band meandering top to bottom, starting and ending at
  // the same x so it joins up when the tile repeats.
  g.strokeStyle = '#4f9fd8';
  g.lineWidth = 64;
  g.lineCap = 'round';
  g.beginPath();
  for (let y = 0; y <= TILE; y += 32) {
    const x = TILE * 0.3 + Math.sin((y / TILE) * Math.PI * 2) * 180;
    if (y === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.strokeStyle = '#8ec8ee';
  g.lineWidth = 44;
  g.stroke();

  // Road: a grey band meandering left to right, also seamless at the edges.
  g.strokeStyle = '#5b5f66';
  g.lineWidth = 26;
  g.beginPath();
  for (let x = 0; x <= TILE; x += 32) {
    const y = TILE * 0.62 + Math.sin((x / TILE) * Math.PI * 2) * 140;
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.strokeStyle = '#f2f5f7';
  g.lineWidth = 3;
  g.setLineDash([26, 30]);
  g.beginPath();
  for (let x = 0; x <= TILE; x += 32) {
    const y = TILE * 0.62 + Math.sin((x / TILE) * Math.PI * 2) * 140;
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.setLineDash([]);

  // Forest clusters.
  for (let i = 0; i < 260; i++) {
    const cx = random() * TILE;
    const cy = random() * TILE;
    const r = range(random, 10, 30);
    g.fillStyle = random() < 0.5 ? '#2f6b34' : '#3d7d3a';
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  }

  // A little town: grey blocks with red roofs.
  const townX = TILE * 0.68;
  const townY = TILE * 0.22;
  for (let i = 0; i < 26; i++) {
    const bx = townX + (random() - 0.5) * 420;
    const by = townY + (random() - 0.5) * 300;
    g.fillStyle = '#8d9299';
    g.fillRect(bx, by, 46, 34);
    g.fillStyle = '#b0492f';
    g.beginPath();
    g.moveTo(bx - 4, by);
    g.lineTo(bx + 23, by - 18);
    g.lineTo(bx + 50, by);
    g.closePath();
    g.fill();
  }

  // A lake.
  g.fillStyle = '#5aa8dd';
  g.beginPath();
  g.ellipse(TILE * 0.78, TILE * 0.85, 190, 120, 0.4, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#8ec8ee';
  g.beginPath();
  g.ellipse(TILE * 0.78, TILE * 0.85, 150, 88, 0.4, 0, Math.PI * 2);
  g.fill();

  return tile;
}

function makeRidge(seed, height, color, jagged) {
  const random = mulberry32(seed);
  const ridge = document.createElement('canvas');
  ridge.width = TILE;
  ridge.height = height;
  const g = ridge.getContext('2d');
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, height);
  let y = height * 0.45;
  for (let x = 0; x <= TILE; x += 32) {
    y += (random() - 0.5) * jagged;
    y = Math.max(height * 0.08, Math.min(height * 0.75, y));
    g.lineTo(x, y);
  }
  g.lineTo(TILE, height);
  g.closePath();
  g.fill();
  // Snow caps on the far ridge.
  if (color === '#7d90b5') {
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (let x = 60; x < TILE; x += 170) {
      const peakY = height * 0.18 + (random() - 0.5) * 30;
      g.beginPath();
      g.moveTo(x - 34, peakY + 26);
      g.lineTo(x, peakY);
      g.lineTo(x + 34, peakY + 26);
      g.closePath();
      g.fill();
    }
  }
  return ridge;
}

// --- world ---------------------------------------------------------------

export class Terrain {
  constructor(seed = 20261219) {
    this.tile = makeTile(seed);
    this.farRidge = makeRidge(seed + 11, 190, '#7d90b5', 46);
    this.nearRidge = makeRidge(seed + 23, 130, '#4c7a4f', 34);
    const random = mulberry32(seed + 37);
    this.clouds = [];
    for (let i = 0; i < 14; i++) {
      this.clouds.push({
        x: random(), // 0..1 wraps with heading
        y: range(random, 0.05, 0.32),
        scale: range(random, 0.6, 1.7),
        speed: range(random, 0.002, 0.008),
        alpha: range(random, 0.5, 0.9),
      });
    }
  }

  horizonY(state, h) {
    // Pitch moves the horizon: nose up, horizon sinks.
    return h * 0.42 + state.pitch * 5;
  }

  drawSky(ctx, w, h, state, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.55);
    grad.addColorStop(0, SKY.top);
    grad.addColorStop(0.6, SKY.mid);
    grad.addColorStop(1, SKY.horizon);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h * 0.55);

    // Sun with a soft glow.
    const sunX = w * SKY.sunX;
    const sunY = h * SKY.sunY;
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
    glow.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
    glow.addColorStop(0.25, 'rgba(255, 226, 140, 0.55)');
    glow.addColorStop(1, 'rgba(255, 226, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.arc(sunX, sunY, SKY.sunRadius, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drift with time and slide with heading.
    for (const cloud of this.clouds) {
      const cx = (((cloud.x + time * cloud.speed - state.heading / 720) % 1) + 1) % 1;
      const x = cx * (w + 320) - 160;
      const y = cloud.y * h;
      const s = cloud.scale;
      ctx.fillStyle = `rgba(255, 255, 255, ${cloud.alpha})`;
      ctx.beginPath();
      ctx.ellipse(x, y, 74 * s, 20 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 44 * s, y + 8 * s, 46 * s, 15 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 48 * s, y + 8 * s, 52 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawRidges(ctx, w, h, state) {
    const hy = this.horizonY(state, h);
    const drawLayer = (ridge, ridgeH, parallax) => {
      const offset = (((state.heading * parallax) / 360) % 1 + 1) % 1;
      const x0 = -offset * TILE * (w / TILE);
      const drawW = w + 4;
      const scale = drawW / TILE;
      const dw = TILE * scale;
      const dh = ridgeH * scale;
      for (let k = -1; k <= 1; k++) {
        ctx.drawImage(ridge, x0 + k * dw, hy - dh + 4, dw, dh);
      }
    };
    drawLayer(this.farRidge, 190, 0.35);
    drawLayer(this.nearRidge, 130, 0.7);
  }

  // Project a world point to the screen. wx: lateral units, wy: ahead
  // distance in units, wz: height in world units (1 unit = 10 ft).
  // Returns null when the point is behind the camera.
  project(wx, wy, wz, state, w, h) {
    const d = wy - state.camY;
    if (d < 8) return null;
    const hy = this.horizonY(state, h);
    const eye = Math.max(60, state.altitude / 10);
    const s = FOCAL / (d + FOCAL);
    const x = w / 2 + (wx - state.camX) * s * (w / 2 / 600);
    const y = hy + (h - hy) * s - wz * s * ((h - hy) / eye);
    return { x, y, s };
  }

  drawGround(ctx, w, h, state) {
    const hy = this.horizonY(state, h);
    const step = 6;
    for (let y = Math.floor(hy); y < h; y += step) {
      const t = (y - hy) / (h - hy);
      if (t <= 0.005) continue;
      const d = FOCAL * (1 - t) / t;
      const t2 = (y + step - hy) / (h - hy);
      const d2 = FOCAL * (1 - t2) / t2;
      // Lateral half-width visible on this row, in world units.
      const halfLateral = 600 * (d + FOCAL) / FOCAL;
      const srcW = (2 * halfLateral / WORLD) * TILE;
      let srcX = (((state.camX - halfLateral) / WORLD) * TILE) % TILE;
      if (srcX < 0) srcX += TILE;
      const srcY = (((state.camY + d) / WORLD) * TILE) % TILE;
      const srcH = Math.max(1, ((d2 - d) / WORLD) * TILE * 0.9 + 1);
      // One row of the tile, stretched across the screen; split it if it wraps.
      if (srcX + srcW <= TILE) {
        ctx.drawImage(this.tile, srcX, srcY, srcW, srcH, 0, y, w, step + 1);
      } else {
        const first = TILE - srcX;
        const w1 = (first / srcW) * w;
        ctx.drawImage(this.tile, srcX, srcY, first, srcH, 0, y, w1, step + 1);
        ctx.drawImage(this.tile, 0, srcY, srcW - first, srcH, w1, y, w - w1, step + 1);
      }
    }
    // Haze where the ground meets the sky, so the join never looks cut.
    const haze = ctx.createLinearGradient(0, hy - 26, 0, hy + 60);
    haze.addColorStop(0, 'rgba(207, 232, 245, 0)');
    haze.addColorStop(0.5, 'rgba(207, 232, 245, 0.55)');
    haze.addColorStop(1, 'rgba(207, 232, 245, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, hy - 26, w, 86);
  }

  drawRunway(ctx, state, w, h, runway) {
    const corners = [
      this.project(runway.x - runway.width / 2, runway.y, 0, state, w, h),
      this.project(runway.x + runway.width / 2, runway.y, 0, state, w, h),
      this.project(runway.x + runway.width / 2, runway.y + runway.length, 0, state, w, h),
      this.project(runway.x - runway.width / 2, runway.y + runway.length, 0, state, w, h),
    ];
    if (corners.some((c) => c === null)) return;
    ctx.fillStyle = '#3a3f47';
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    for (const c of corners.slice(1)) ctx.lineTo(c.x, c.y);
    ctx.closePath();
    ctx.fill();
    // Centreline dashes.
    ctx.strokeStyle = '#f2f5f7';
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 18]);
    ctx.beginPath();
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const nearMid = mid(corners[0], corners[1]);
    const farMid = mid(corners[2], corners[3]);
    ctx.moveTo(nearMid.x, nearMid.y);
    ctx.lineTo(farMid.x, farMid.y);
    ctx.stroke();
    ctx.setLineDash([]);
    // Threshold bars at the near end.
    ctx.fillStyle = '#f2f5f7';
    const tw = Math.abs(corners[1].x - corners[0].x);
    for (let i = 0; i < 4; i++) {
      const bx = corners[0].x + (tw * (i + 0.5)) / 4 - tw * 0.03;
      ctx.fillRect(bx, corners[0].y - 4, tw * 0.06, 4);
    }
    // Edge lights, glowing amber.
    ctx.fillStyle = '#ffd23e';
    ctx.shadowColor = '#ffd23e';
    ctx.shadowBlur = 12;
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const lx = corners[0].x + (corners[3].x - corners[0].x) * t;
      const ly = corners[0].y + (corners[3].y - corners[0].y) * t;
      const rx = corners[1].x + (corners[2].x - corners[1].x) * t;
      const ry = corners[1].y + (corners[2].y - corners[1].y) * t;
      ctx.beginPath();
      ctx.arc(lx, ly, 3.5, 0, Math.PI * 2);
      ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    // Runway number, readable on approach.
    const num = this.project(runway.x, runway.y + runway.length * 0.12, 0, state, w, h);
    if (num && num.s > 0.12) {
      ctx.fillStyle = '#f2f5f7';
      ctx.font = `bold ${Math.max(10, num.s * 60)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('27', num.x, num.y);
    }
  }

  // Draw the whole world behind the aircraft.
  drawWorld(ctx, w, h, state, time) {
    ctx.save();
    // Banking rolls the world a little; the aircraft rolls more.
    // The 1.2x overscan keeps the corners covered when the world rolls.
    ctx.translate(w / 2, h / 2);
    ctx.scale(1.2, 1.2);
    ctx.rotate((-state.bank * 0.45 * Math.PI) / 180);
    ctx.translate(-w / 2, -h / 2);
    this.drawSky(ctx, w, h, state, time);
    this.drawGround(ctx, w, h, state);
    this.drawRidges(ctx, w, h, state);
    ctx.restore();
  }
}

export { VIEW };
