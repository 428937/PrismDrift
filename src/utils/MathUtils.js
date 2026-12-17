import * as THREE from 'three';

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const lerp = (start, end, alpha) => start + (end - start) * alpha;
export const randomRange = (min, max, random = Math.random) => min + (max - min) * random();
export const randomUnitVector = (random = Math.random) => {
  const z = randomRange(-1, 1, random);
  const angle = randomRange(0, Math.PI * 2, random);
  const radius = Math.sqrt(1 - z * z);
  return new THREE.Vector3(radius * Math.cos(angle), z, radius * Math.sin(angle));
};
export const smoothstep = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
export const randomLanePosition = (limit, random = Math.random) => randomRange(-limit, limit, random);
export const hslColor = (hue, saturation = 0.85, lightness = 0.58) =>
  new THREE.Color().setHSL(((hue % 1) + 1) % 1, saturation, lightness);
