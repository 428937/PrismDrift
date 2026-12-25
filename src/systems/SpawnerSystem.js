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
    this.wave = 0;
    this.timer = 0;
  }

  update(delta, speed, elapsed, interval, level) {
    this.timer += delta;
    if (this.timer >= interval && this.entities.length < CONFIG.spawn.maxEntities) {
      this.timer = 0;
      this.spawn(level);
    }
    for (const entity of this.entities) {
      entity.previousZ = (entity.group ?? entity.mesh).position.z;
      if (!entity.collected) entity.update(delta, speed, elapsed);
    }
    const expired = this.entities.filter(entity => entity.mesh?.position.z > 22 || entity.group?.position.z > 22);
    for (const entity of expired) this.remove(entity);
  }

  spawn(level) {
    const wave = this.wave++;
    const lane = Math.round(randomRange(-1, 1)) * 5;
    const place = (item, x, y, offset = 0) => {
      (item.group ?? item.mesh).position.set(x, y, -CONFIG.spawn.obstacleDistance - offset);
      this.entities.push(item);
    };
    const rock = (x, y) => place(new Asteroid(this.scene, this.materials.asteroid), x, y);
    if (wave % 3 === 0) {
      const y = wave ? randomRange(-2, 3) : 0;
      for (let i = 0; i < 3; i++) {
        place(new Crystal(this.scene, this.materials.crystal), wave ? lane : 0, y, i * 5);
      }
    } else if (wave % 5 === 2 || (level === 2 && wave % 2)) {
      place(new Barrier(this.scene, this.materials.barrier), 0, randomRange(-1.6, 2.6));
    } else {
      rock(lane, randomRange(-2, 3));
      if (level >= 1 && (level >= 3 || wave % 2)) rock(lane === 5 ? -5 : 5, 1);
      if (level >= 4 && wave % 4 === 0) rock(lane === 0 ? -5 : 0, -2);
    }
  }

  remove(entity) {
    entity.dispose(this.scene);
    this.entities = this.entities.filter(item => item !== entity);
  }

  reset() {
    this.wave = 0;
    for (const entity of [...this.entities]) this.remove(entity);
    this.timer = 0;
  }

  dispose() {
    this.reset();
  }
}
