import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';
import { lerp } from '../utils/MathUtils.js';

export class CameraRig {
  constructor(camera) {
    this.camera = camera;
    this.target = new THREE.Vector3(0, 4.5, 15);
    this.shake = 0;
    this.sensitivity = CONFIG.camera.sensitivity;
  }

  update(delta, player) {
    const desired = new THREE.Vector3(player.position.x * 0.28, 4.8 + player.position.y * 0.18, 15.5);
    const alpha = 1 - Math.pow(1 - CONFIG.camera.follow, delta * 60);
    this.camera.position.lerp(desired, alpha);
    this.target.set(player.position.x * 0.12, 0.2 + player.position.y * 0.12, -13);
    this.camera.lookAt(this.target);
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - delta);
      const intensity = this.shake / CONFIG.ui.shakeDuration * CONFIG.ui.shakeStrength;
      this.camera.position.x += (Math.random() - 0.5) * intensity;
      this.camera.position.y += (Math.random() - 0.5) * intensity;
    }
  }

  triggerShake() {
    this.shake = CONFIG.ui.shakeDuration;
  }

  setSensitivity(value) {
    this.sensitivity = value;
  }
}
