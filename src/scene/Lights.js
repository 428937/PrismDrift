import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';

export const createLights = scene => {
  const ambient = new THREE.AmbientLight(0x6578b8, 0.55);
  const hemisphere = new THREE.HemisphereLight(0x8deaff, 0x151026, 0.72);
  const sun = new THREE.DirectionalLight(0xffe8d0, 2.1);
  sun.position.set(-12, 24, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(CONFIG.shadows.mapSize, CONFIG.shadows.mapSize);
  sun.shadow.camera.left = -CONFIG.shadows.cameraSize;
  sun.shadow.camera.right = CONFIG.shadows.cameraSize;
  sun.shadow.camera.top = CONFIG.shadows.cameraSize;
  sun.shadow.camera.bottom = -CONFIG.shadows.cameraSize;
  sun.shadow.bias = CONFIG.shadows.bias;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 90;
  scene.add(ambient, hemisphere, sun);
  return { ambient, hemisphere, sun };
};
