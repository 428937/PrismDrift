import test from 'node:test';
import assert from 'node:assert/strict';
import { Run } from '../src/systems/Run.js';
import { CollisionSystem } from '../src/systems/CollisionSystem.js';
import { DEFAULT_SETTINGS, sectors } from '../src/utils/Config.js';

const ship = { position: { x: 5, y: 0, z: 7 } };
const mesh = { position: { x: 0, y: 0, z: 0 } };

test('A swept pickup uses the group and scores once', () => {
  const gem = { kind:'crystal', mesh, previousZ:2, group:{position:{x:5,y:0,z:10}} };
  const system = new CollisionSystem();
  assert.equal(system.update(0.05,ship,[gem]).length,1);
  assert.equal(system.update(0.05,ship,[gem]).length,0);
});

test('Beam edges hit, vertical clearance avoids damage', () => {
  const beam = { kind:'barrier', mesh:{position:{x:0,y:0,z:7}} };
  const system = new CollisionSystem();
  assert.equal(system.update(0,ship,[beam]).length,1);
  assert.equal(system.update(0.1,ship,[beam]).length,0);
  beam.mesh.position.y = 2;
  assert.equal(system.update(2,ship,[beam]).length,0);
});

test('Combo, shield, boost recovery and tour finish', () => {
  const run = new Run(DEFAULT_SETTINGS);
  for (let i=0;i<5;i++) run.collect();
  assert.equal(run.score,1500);
  run.hit();
  assert.equal(run.health,3);
  run.step(5,{boost:true});
  assert.equal(run.chain,0);
  assert.equal(run.energy,0);
  run.step(3,{boost:false});
  assert.ok(run.energy >= 25);
  for (const sector of sectors) run.travel(sector[2]);
  assert.ok(run.won);
});

test('Endless wraps to the first palette without ending', () => {
  const run = new Run({...DEFAULT_SETTINGS, mode:'Endless'});
  for (const sector of sectors) run.travel(sector[2]);
  assert.equal(run.sector,sectors[0]);
  assert.equal(run.won,false);
});
