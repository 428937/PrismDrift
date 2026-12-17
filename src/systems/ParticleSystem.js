import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';
import { randomUnitVector, randomRange } from '../utils/MathUtils.js';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.bursts = [];
  }

  burst(position, color) {
    const count = CONFIG.particles.count;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const alpha = new Float32Array(count);
    for (let index = 0; index < count; index += 1) {
      positions.set([position.x, position.y, position.z], index * 3);
      velocities.push(randomUnitVector().multiplyScalar(randomRange(2, CONFIG.particles.speed)));
      alpha[index] = 1;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
    const material = new THREE.PointsMaterial({ color, size: 0.22, transparent: true, opacity: 0.95, depthWrite: false });
    const points = new THREE.Points(geometry, material);
    this.scene.add(points);
    this.bursts.push({ points, velocities, age: 0 });
  }

  update(delta) {
    for (const burst of [...this.bursts]) {
      burst.age += delta;
      const positions = burst.points.geometry.attributes.position;
      const alpha = burst.points.geometry.attributes.alpha;
      for (let index = 0; index < positions.count; index += 1) {
        const velocity = burst.velocities[index];
        positions.setXYZ(index,
          positions.getX(index) + velocity.x * delta,
          positions.getY(index) + velocity.y * delta,
          positions.getZ(index) + velocity.z * delta);
        alpha.setX(index, Math.max(0, 1 - burst.age / CONFIG.particles.lifetime));
      }
      positions.needsUpdate = true;
      alpha.needsUpdate = true;
      burst.points.material.opacity = Math.max(0, 1 - burst.age / CONFIG.particles.lifetime);
      if (burst.age >= CONFIG.particles.lifetime) this.remove(burst);
    }
  }

  remove(burst) {
    this.scene.remove(burst.points);
    burst.points.geometry.dispose();
    burst.points.material.dispose();
    this.bursts = this.bursts.filter(item => item !== burst);
  }

  clear() {
    for (const burst of [...this.bursts]) this.remove(burst);
  }
}
