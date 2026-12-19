// Missions: three sorties with different goals, so flying is a set
// of decisions (throttle, line, fuel) rather than one straight line.
// Rings and checkpoints are world objects the terrain projector
// places on screen; the runway is a fixed strip on the ground.

import { MISSIONS, PLANE, SCORE } from './config.js';
import { mulberry32, range } from './random.js';

export function missionById(id) {
  return MISSIONS.find((m) => m.id === id);
}

export function missionByKey(key) {
  return MISSIONS.find((m) => m.key === String(key));
}

// A ring hovers in the air ahead of the aircraft.
export function makeRing(x, y, zUnits, radius = 55) {
  return { x, y, z: zUnits, radius, passed: false };
}

export class Mission {
  constructor(def, seed = 20261219) {
    this.def = def;
    this.random = mulberry32(seed + def.name.length * 131);
    this.time = 0;
    this.timeLeft = def.timeLimit || 0;
    this.score = 0;
    this.targets = [];
    this.targetIndex = 0;
    this.runway = null;
    this.finished = false;
    this.result = null; // 'complete' | 'crashed' | 'out-of-fuel'
    this.message = '';
    this.landed = false;

    if (def.id === 'rings' || def.id === 'dash') {
      const count = def.rings || def.checkpoints;
      let y = 2400;
      let x = 0;
      let z = 240;
      for (let i = 0; i < count; i++) {
        y += range(this.random, 1400, 2200);
        x += range(this.random, -700, 700);
        x = Math.max(-1400, Math.min(1400, x));
        z = Math.max(120, Math.min(380, z + range(this.random, -70, 70)));
        this.targets.push(makeRing(x, y, z, def.id === 'rings' ? 55 : 70));
      }
    }
    if (def.id === 'landing') {
      // Runway 27 sits 9000 units ahead, dead on the centreline.
      this.runway = { x: 0, y: 9000, length: 1200, width: 130 };
    }
  }

  get nextTarget() {
    return this.targets[this.targetIndex] || null;
  }

  get targetsLeft() {
    return this.targets.length - this.targetIndex;
  }

  update(dt, state, sound) {
    if (this.finished) return;
    this.time += dt;
    if (this.timeLeft > 0) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.finish('out-of-fuel', 'Out of time — the sky keeps the parcels.');
        return;
      }
    }

    const target = this.nextTarget;
    if (target && state.camY >= target.y - 30) {
      // The aircraft just flew past the ring plane: judge the pass.
      const dx = Math.abs(state.camX - target.x);
      const dz = Math.abs(state.altitude / 10 - target.z);
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < target.radius) {
        target.passed = true;
        this.targetIndex++;
        const gain = this.def.id === 'rings' ? SCORE.ring : SCORE.checkpoint;
        this.score += gain;
        state.fuel = Math.min(100, state.fuel + (this.def.id === 'rings' ? PLANE.fuelPerRing : PLANE.fuelPerCheckpoint));
        if (this.def.id === 'dash') this.timeLeft += 10;
        if (this.def.id === 'rings') sound.ring();
        else sound.checkpoint();
        if (this.targetIndex >= this.targets.length) {
          const bonus = this.def.id === 'dash' ? Math.round(this.timeLeft) * SCORE.timeBonusPerSecond : 0;
          this.score += bonus;
          this.finish('complete', bonus > 0 ? `All checkpoints! Time bonus +${bonus}.` : 'All rings flown — clean run!');
        }
      } else {
        // Missed it: the ring is behind now, move on without the points.
        this.targetIndex++;
        if (this.targetIndex >= this.targets.length) {
          this.finish('complete', 'Course finished — some rings missed, but you came home.');
        }
      }
    }

    if (this.def.id === 'landing' && this.runway) {
      const d = this.runway.y - state.camY;
      if (d < 0 && !this.landed) {
        // We have flown past the threshold: judge the landing.
        this.landed = true;
        const lateral = Math.abs(state.camX - this.runway.x);
        const vspeed = -state.verticalSpeed; // ft/min descending, positive
        if (lateral < this.runway.width / 2 && state.speed < 175 && vspeed < 900 && state.altitude < 60) {
          const fuelBonus = Math.round(state.fuel) * 2;
          this.score += SCORE.landing + fuelBonus;
          this.finish('complete', `Touchdown on 27! Landing +${SCORE.landing}, fuel bonus +${fuelBonus}.`);
          sound.fanfare();
        } else if (lateral >= this.runway.width / 2) {
          this.finish('crashed', 'You missed the runway — the parcels are in a field.');
        } else if (vspeed >= 900) {
          this.finish('crashed', `Too hard — ${Math.round(vspeed)} ft/min down. The gear gave up.`);
        } else {
          this.finish('crashed', 'Too fast over the threshold — you ran out of runway.');
        }
      }
    }
  }

  finish(result, message) {
    this.finished = true;
    this.result = result;
    this.message = message;
  }
}
