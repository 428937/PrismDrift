import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';
import { createLights } from './Lights.js';
import { Environment } from './Environment.js';
import { createAsteroidTexture, createNebulaTexture } from '../graphics/ProceduralTextures.js';
import { createMaterials } from '../graphics/Materials.js';

export const buildScene = (renderer, settings) => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a19);
  scene.fog = new THREE.Fog(0x090d24, CONFIG.renderer.fogNear, CONFIG.renderer.fogFar);
  const camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, innerWidth / innerHeight, CONFIG.camera.near, CONFIG.camera.far);
  camera.position.set(0, 5, 15);
  const asteroidTexture = createAsteroidTexture(THREE);
  const nebulaTexture = createNebulaTexture(THREE);
  const materials = createMaterials(asteroidTexture);
  const lights = createLights(scene);
  const environment = new Environment(scene, materials, nebulaTexture);
  renderer.setShadowEnabled(settings.shadows);
  return { scene, camera, materials, lights, environment, textures: [asteroidTexture, nebulaTexture] };
};
