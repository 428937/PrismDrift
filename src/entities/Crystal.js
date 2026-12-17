import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';
import { hslColor } from '../utils/MathUtils.js';

export class Crystal {
  constructor(scene, material, hue = Math.random()) {
    this.group = new THREE.Group();
    this.mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(CONFIG.crystal.radius, 1), material.clone());
    this.mesh.material.color.copy(hslColor(hue));
    this.mesh.material.emissive.copy(hslColor(hue, 0.9, 0.32));
    this.mesh.castShadow = true;
    this.group.add(this.mesh);
    this.light = new THREE.PointLight(hslColor(hue), 2.2, 13, 2);
    this.group.add(this.light);
    this.group.position.set((Math.random() - 0.5) * 13, (Math.random() - 0.5) * 7, -CONFIG.spawn.obstacleDistance);
    scene.add(this.group);
    this.phase = Math.random() * Math.PI * 2;
    this.kind = 'crystal';
    this.radius = CONFIG.crystal.radius;
  }

  update(delta, speed, elapsed) {
    this.group.position.z += speed * delta;
    this.group.rotation.y += delta * 1.4;
    const pulse = 1 + Math.sin(elapsed * CONFIG.crystal.pulseSpeed + this.phase) * 0.14;
    this.group.scale.setScalar(pulse);
    this.light.intensity = 1.7 + pulse * 0.7;
  }

  dispose(scene) {
    scene.remove(this.group);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
