import * as THREE from 'three';
import { CONFIG } from '../utils/Config.js';

export class Environment {
  constructor(scene, materials, nebulaTexture) {
    this.scene = scene;
    this.materials = materials;
    this.segments = [];
    const backdrop = new THREE.Mesh(
      new THREE.SphereGeometry(170, 32, 20),
      new THREE.MeshBasicMaterial({ map: nebulaTexture, side: THREE.BackSide, fog: false })
    );
    backdrop.position.z = -35;
    scene.add(backdrop);
    this.backdrop = backdrop;
    this.createCorridor();
    this.createStars();
  }

  createCorridor() {
    for (let index = 0; index < CONFIG.world.segmentCount; index += 1) {
      const group = new THREE.Group();
      group.position.z = -index * CONFIG.world.segmentLength;
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(CONFIG.world.corridorWidth, CONFIG.world.segmentLength),
        this.materials.corridor
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -7;
      floor.receiveShadow = true;
      group.add(floor);
      const grid = new THREE.GridHelper(90, 18, 0x276594, 0x21406a);
      grid.scale.x = CONFIG.world.corridorWidth / 90;
      grid.position.y = -6.99;
      grid.material.transparent = true;
      grid.material.opacity = 0.43;
      group.add(grid);
      for (let side of [-1, 1]) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.18, CONFIG.world.segmentLength),
          new THREE.MeshBasicMaterial({ color: 0x2d8da9 })
        );
        rail.position.set(side * CONFIG.world.corridorWidth / 2, -4.5, 0);
        group.add(rail);
      }
      this.scene.add(group);
      this.segments.push(group);
    }
  }

  createStars() {
    const positions = new Float32Array(900 * 3);
    for (let index = 0; index < 900; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 180;
      positions[index * 3 + 1] = (Math.random() - 0.5) * 110;
      positions[index * 3 + 2] = -Math.random() * 190;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.stars = new THREE.Points(geometry, this.materials.stars);
    this.scene.add(this.stars);
  }

  update(delta, speed) {
    const distance = speed * delta;
    for (const segment of this.segments) {
      segment.position.z += distance;
      if (segment.position.z > CONFIG.world.segmentLength / 2 + 20) {
        segment.position.z -= CONFIG.world.segmentLength * CONFIG.world.segmentCount;
      }
    }
    this.stars.position.z += distance * 0.35;
    if (this.stars.position.z > 90) this.stars.position.z = 0;
  }

  dispose() {
    for (const segment of this.segments) {
      this.scene.remove(segment);
      segment.traverse(disposeObject);
    }
    this.scene.remove(this.stars, this.backdrop);
    disposeObject(this.stars);
    disposeObject(this.backdrop);
    this.segments.length = 0;
  }
}

const disposeObject = object => {
  object.geometry?.dispose();
  if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
  else object.material?.dispose();
};
