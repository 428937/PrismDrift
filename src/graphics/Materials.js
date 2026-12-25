import * as THREE from 'three';
import { barrierFragmentShader, barrierVertexShader } from './Shaders.js';

export const createMaterials = (asteroidTexture) => ({
  ship: new THREE.MeshStandardMaterial({ color: 0x9eeeff, metalness: 0.35, roughness: 0.24, emissive: 0x092c4b }),
  wing: new THREE.MeshStandardMaterial({ color: 0x293e72, emissive: 0x111f38, metalness: 0.78, roughness: 0.3 }),
  thruster: new THREE.MeshBasicMaterial({ color: 0x5effef, transparent: true, opacity: 0.9 }),
  asteroid: new THREE.MeshStandardMaterial({ map: asteroidTexture, roughness: 0.92, metalness: 0.08 }),
  crystal: new THREE.MeshStandardMaterial({ color: 0x55ffe0, emissive: 0x0aa995, emissiveIntensity: 0.88, flatShading: true, metalness: 0.28, roughness: 0.18 }),
  barrier: new THREE.ShaderMaterial({
    vertexShader: barrierVertexShader,
    fragmentShader: barrierFragmentShader,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false
  }),
  corridor: new THREE.MeshStandardMaterial({ color: 0x111b38, metalness: 0.6, roughness: 0.55, side: THREE.DoubleSide }),
  stars: new THREE.PointsMaterial({ color: 0x9bcaff, size: 0.16, transparent: true, opacity: 0.8 })
});
