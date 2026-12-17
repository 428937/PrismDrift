import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';

export class Barrier {
  constructor(scene, material, lane = 0) {
    this.mesh = new THREE.Mesh(
      new THREE.BoxGeometry(CONFIG.barrier.width, CONFIG.barrier.height, CONFIG.barrier.depth),
      material
    );
    this.mesh.position.set(lane, 0.4, -CONFIG.spawn.obstacleDistance);
    this.mesh.userData.clipping = true;
    scene.add(this.mesh);
    this.kind = 'barrier';
    this.radius = 1.4;
  }

  update(delta, speed, elapsed) {
    this.mesh.position.z += speed * delta;
    this.mesh.material.uniforms.uTime.value = elapsed * CONFIG.barrier.scanSpeed;
  }

  dispose(scene) {
    scene.remove(this.mesh);
    this.mesh.geometry.dispose();
  }
}
