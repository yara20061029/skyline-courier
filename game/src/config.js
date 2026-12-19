// Skyline Courier — shared tuning numbers and palette.
// One place for every magic number the other modules use, so the
// dossier outline reads like a spec sheet, not a pile of literals.

export const VIEW = {
  width: 1280,
  height: 720,
};

export const SKY = {
  top: '#1d4e89',
  mid: '#7fb2e0',
  horizon: '#cfe8f5',
  sunX: 0.78,
  sunY: 0.16,
  sunRadius: 34,
};

export const GROUND = {
  tileSize: 2048, // pixels of the generated terrain tile
  worldSize: 6000, // world units the tile spans (1 unit ~ 10 ft)
  focal: 420, // perspective focal length, in world units
  eyeHeight: 260, // camera height above ground, in world units
};

export const PLANE = {
  minSpeed: 70, // knots; below this the wing stops flying
  maxSpeed: 340,
  cruiseSpeed: 210,
  climbRate: 26, // ft/s per degree of pitch, scaled
  turnRate: 0.55, // deg/s of heading per degree of bank, scaled
  maxBank: 42, // degrees
  maxPitchUp: 16,
  maxPitchDown: -12,
  fuelDrain: 0.32, // %/s at full throttle
  fuelPerRing: 6,
  fuelPerCheckpoint: 8,
};

export const MISSIONS = [
  {
    id: 'rings',
    key: '1',
    name: 'Ring Run',
    tag: 'RING RUN',
    brief: 'Fly through all 5 sky rings before the fuel runs out.',
    rings: 5,
    fuel: 100,
    timeLimit: 0,
  },
  {
    id: 'dash',
    key: '2',
    name: 'Canyon Dash',
    tag: 'CANYON DASH',
    brief: 'Race 6 checkpoints against the clock. Each one adds 10 seconds.',
    checkpoints: 6,
    fuel: 100,
    timeLimit: 90,
  },
  {
    id: 'landing',
    key: '3',
    name: 'Home Runway',
    tag: 'HOME RUNWAY',
    brief: 'Line up with runway 27 and put her down gently. Flare before touchdown.',
    fuel: 100,
    timeLimit: 0,
  },
];

export const SCORE = {
  ring: 100,
  checkpoint: 50,
  landing: 500,
  timeBonusPerSecond: 5,
};

export const COLORS = {
  hudGreen: '#8dff9e',
  hudAmber: '#ffc857',
  hudRed: '#ff5d5d',
  hudCyan: '#7fe7ff',
  panel: 'rgba(8, 18, 32, 0.72)',
  panelEdge: 'rgba(127, 231, 255, 0.45)',
  ring: '#ffd23e',
  ringCore: '#fff3b0',
  runway: '#3a3f47',
  runwayMark: '#f2f5f7',
};
