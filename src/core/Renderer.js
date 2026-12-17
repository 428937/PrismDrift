import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';

export class Renderer {
  constructor(canvas, settings) {
    this.instance = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.instance.setPixelRatio(Math.min(devicePixelRatio || 1, CONFIG.renderer.maxPixelRatio));
    this.instance.setSize(innerWidth, innerHeight);
    this.instance.outputColorSpace = THREE.SRGBColorSpace;
    this.instance.toneMapping = THREE.ACESFilmicToneMapping;
    this.instance.toneMappingExposure = CONFIG.renderer.exposure;
    this.instance.shadowMap.enabled = settings.shadows;
    this.instance.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  setShadowEnabled(enabled) {
    this.instance.shadowMap.enabled = enabled;
  }

  setQuality(quality) {
    const ratio = quality === 'Low' ? 1 : Math.min(devicePixelRatio || 1, CONFIG.renderer.maxPixelRatio);
    this.instance.setPixelRatio(ratio);
    this.instance.setSize(innerWidth, innerHeight);
  }

  render(scene, camera) {
    this.instance.render(scene, camera);
  }

  resize() {
    this.instance.setSize(innerWidth, innerHeight);
  }

  dispose() {
    this.instance.dispose();
  }
}
