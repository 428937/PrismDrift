import { CONFIG } from '../utils/Config.js';
import { randomRange } from '../utils/MathUtils.js';
import { Asteroid } from '../entities/Asteroid.js';
import { Crystal } from '../entities/Crystal.js';
import { Barrier } from '../entities/Barrier.js';

export class SpawnerSystem {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;
    this.entities = [];
    this.timer = 0;
  }

  update(delta, speed, elapsed, interval) {
    this.timer += delta;
    if (this.timer >= interval && this.entities.length < CONFIG.spawn.maxEntities) {
      this.timer = 0;
      this.spawn();
    }
    for (const entity of this.entities) entity.update(delta, speed, elapsed);
    const expired = this.entities.filter(entity => entity.mesh?.position.z > 22 || entity.group?.position.z > 22);
    for (const entity of expired) this.remove(entity);
  }

  spawn() {
    const roll = Math.random();
    if (roll < CONFIG.spawn.crystalChance) {
      this.entities.push(new Crystal(this.scene, this.materials.crystal));
    } else if (roll < 0.83) {
      this.entities.push(new Asteroid(this.scene, this.materials.asteroid));
    } else {
      this.entities.push(new Barrier(this.scene, this.materials.barrier, randomRange(-1.5, 1.5)));
    }
  }

  remove(entity) {
    entity.dispose(this.scene);
    this.entities = this.entities.filter(item => item !== entity);
  }

  reset() {
    for (const entity of [...this.entities]) this.remove(entity);
    this.timer = 0;
  }

  dispose() {
    this.reset();
  }
}
