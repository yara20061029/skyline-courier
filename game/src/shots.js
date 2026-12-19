// Screenshot presets: fixed, deterministic frames for the entry's
// screenshots (?shot=start|play|ring|land&seed=1). Each one sets the
// aircraft, the mission and the camera, then the game draws exactly
// one frame — so the screenshots are real renders of this code.

import { Mission, missionById } from './missions.js';

export function shotPreset(name, seed) {
  const base = {
    camX: 0,
    camY: 0,
    altitude: 2400,
    heading: 0,
    pitch: 2,
    bank: 0,
    speed: 210,
    throttle: 62,
    fuel: 82,
    damage: 8,
    verticalSpeed: 120,
    mouseX: -1,
    mouseY: -1,
  };

  if (name === 'start') {
    return { mode: 'title', state: { ...base, camY: 1200, altitude: 2600, speed: 190, planeScale: 0.85, planeYOffset: 70 }, mission: null };
  }

  if (name === 'play') {
    const mission = new Mission(missionById('rings'), seed);
    return {
      mode: 'flying',
      state: { ...base, camY: 1500, bank: -14, pitch: 3, speed: 225, throttle: 70 },
      mission,
    };
  }

  if (name === 'ring') {
    const mission = new Mission(missionById('rings'), seed);
    const ring = mission.targets[0];
    return {
      mode: 'flying',
      state: {
        ...base,
        camX: ring.x - 170,
        camY: ring.y - 480,
        altitude: ring.z * 10 - 250,
        bank: 6,
        pitch: 1,
        speed: 235,
        throttle: 74,
        fuel: 76,
      },
      mission,
    };
  }

  if (name === 'land') {
    const mission = new Mission(missionById('landing'), seed);
    return {
      mode: 'flying',
      state: {
        ...base,
        camX: 260,
        camY: mission.runway.y - 800,
        altitude: 300,
        pitch: -3,
        bank: -3,
        speed: 140,
        throttle: 30,
        fuel: 41,
        verticalSpeed: -480,
      },
      mission,
    };
  }

  return null;
}
