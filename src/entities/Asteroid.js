import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';
import { randomRange, randomUnitVector } from '../utils/MathUtils.js';

export class Asteroid {
  constructor(scene, material, random = Math.random) {
    const radius = randomRange(CONFIG.asteroid.minRadius, CONFIG.asteroid.maxRadius, random);
    const geometry = new THREE.IcosahedronGeometry(radius, 1);
    const positions = geometry.attributes.position;
    for (let index = 0; index < positions.count; index += 1) {
      const factor = 1 + 0.16 * Math.sin(positions.getX(index)*7 + positions.getY(index)*3 + positions.getZ(index)*5);
      positions.setXYZ(index, positions.getX(index) * factor, positions.getY(index) * factor, positions.getZ(index) * factor);
    }
    geometry.computeVertexNormals();
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.position.set(randomRange(-7, 7, random), randomRange(-3.5, 4.2, random), -CONFIG.spawn.obstacleDistance);
    this.axis = randomUnitVector(random);
    this.spin = randomRange(0.25, CONFIG.asteroid.rotationSpeed, random);
    this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.axis);
    scene.add(this.mesh);
    this.radius = radius;
    this.kind = 'asteroid';
  }

  update(delta, speed) {
    this.mesh.position.z += speed * delta;
    this.mesh.rotateOnAxis(this.axis, this.spin * delta);
  }

  dispose(scene) {
    scene.remove(this.mesh);
    this.mesh.geometry.dispose();
  }
}
