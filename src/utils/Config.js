export const CONFIG = Object.freeze({
  renderer: { maxPixelRatio: 2, exposure: 1.15, fogNear: 34, fogFar: 155 },
  camera: { fov: 62, near: 0.1, far: 190, follow: 0.12, sensitivity: 1 },
  world: { laneLimit: 7.2, playerZ: 7, corridorWidth: 22, segmentLength: 90, segmentCount: 4 },
  player: { speed: 27, boostMultiplier: 1.65, lateralSpeed: 13, pitchSpeed: 10, bank: 0.28, hitCooldown: 1.1 },
  spawn: { initialInterval: 1.05, minimumInterval: 0.34, crystalChance: 0.46, obstacleDistance: 105, maxEntities: 42 },
  difficulty: { speedGain: 0.16, spawnGain: 0.012, maximumSpeed: 68 },
  crystal: { radius: 0.82, pulseSpeed: 3.2, value: 100 },
  asteroid: { minRadius: 1.25, maxRadius: 2.25, rotationSpeed: 0.8 },
  barrier: { width: 21, height: 0.75, depth: 0.55, scanSpeed: 1.8 },
  particles: { count: 24, lifetime: 0.72, speed: 8 },
  audio: { masterVolume: 0.16, thrusterFrequency: 62 },
  shadows: { mapSize: 1024, cameraSize: 34, bias: -0.00025 },
  ui: { hudFade: 0.24, shakeDuration: 0.28, shakeStrength: 0.34 }
});

export const DEFAULT_SETTINGS = Object.freeze({
  quality: 'High',
  ship: 'Vector', paint: '#42ecff', mode: 'Tour', difficulty: 'Arcade', shake: true, volume: 55, fov: 62,
  shadows: true,
  audio: true,
  sensitivity: 1
});

export const sectors = [
  ['Ion Pier', '#48efff', 640],
  ['Orchid Rift', '#bf82ff', 780],
  ['Solar Wake', '#ff9945', 920],
  ['Jade Circuit', '#45ffac', 1060],
  ['Nova Core', '#fe527f', 1200]
];

export const ships = {
  Vector: { agility: 1, drain: 28, reach: 2, wing: 1 },
  Swift: { agility: 1.26, drain: 36, reach: 1.85, wing: 0.77 },
  Atlas: { agility: 0.84, drain: 22, reach: 2.65, wing: 1.18 }
};

export const pace = { Casual: 0.8, Arcade: 1, Expert: 1.23 };
