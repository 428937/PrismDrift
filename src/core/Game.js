import { Run } from '../systems/Run.js';
import { Track } from '../scene/Track.js';
import { ships } from '../utils/Config.js';
import { CONFIG, DEFAULT_SETTINGS } from '../utils/Config.js';
import { Renderer } from './Renderer.js';
import { buildScene } from '../scene/SceneBuilder.js';
import { CameraRig } from '../scene/CameraRig.js';
import { Player } from '../entities/Player.js';
import { StateMachine } from './StateMachine.js';
import { Loop } from './Loop.js';
import { InputSystem } from '../systems/InputSystem.js';
import { PhysicsSystem } from '../systems/PhysicsSystem.js';
import { SpawnerSystem } from '../systems/SpawnerSystem.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { TweenGroup, Tween } from '../utils/Tween.js';
import { HUD } from '../ui/HUD.js';
import { Menu } from '../ui/Menu.js';
import { GameOver } from '../ui/GameOver.js';

const loadSettings = () => {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem('prism-drift-settings') || '{}') };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export class Game {
  constructor(canvas, overlay, interfaceRoot) {
    this.settings = loadSettings();
    this.renderer = new Renderer(canvas, this.settings);
    const world = buildScene(this.renderer, this.settings);
    Object.assign(this, world);
    this.track = new Track(this.scene);
    this.cameraRig = new CameraRig(this.camera);
    this.player = new Player(this.scene, this.materials);
    this.physics = new PhysicsSystem();
    this.spawner = new SpawnerSystem(this.scene, this.materials);
    this.collision = new CollisionSystem();
    this.audio = new AudioSystem();
    this.particles = new ParticleSystem(this.scene);
    this.tweens = new TweenGroup();
    this.hud = new HUD(interfaceRoot);
    this.menu = new Menu(interfaceRoot, {
      resume: () => this.togglePause(),
      exit: () => this.returnToMenu(),
      start: () => this.start(), settings: value => this.applySettings(value) }, this.settings);
    this.gameOver = new GameOver(interfaceRoot, { restart: () => this.start(), menu: () => this.returnToMenu() });
    this.state = new StateMachine('MENU', next => this.onStateChange(next));
    this.input = new InputSystem(() => this.togglePause());
    this.overlay = overlay;
    this.overlayContext = overlay.getContext('2d');
    this.input.setEnabled(false);
    this.applySettings(this.settings);
    this.blur = () => { if (this.state.is('PLAYING')) this.togglePause(); };
    window.addEventListener('blur', this.blur);
    this.loop = new Loop(delta => this.update(delta), () => this.render());
    this.resize = () => this.onResize();
    window.addEventListener('resize', this.resize);
    this.onResize();
    this.loop.start();
  }

  start() {
    this.audio.initialize();
    this.audio.resume();
    this.spawner.reset();
    this.particles.clear();
    this.player.reset();
    this.player.group.visible = true;
    this.physics.reset();
    this.collision.reset();
    this.run = new Run(this.settings);
    this.tweens.clear();
    this.camera.position.set(0,3.4,17.5);
    this.lights.hemisphere.color.set(this.run.sector[1]);
    this.spawner.spawn(0);
    this.hud.update(this.run, this.physics);
    this.cameraRig.shake = 0;
    this.state.transition('PLAYING');
  }

  togglePause() {
    if (this.state.is('PLAYING')) this.state.transition('PAUSED');
    else if (this.state.is('PAUSED')) {
      this.audio.resume();
      this.state.transition('PLAYING');
    }
  }

  returnToMenu() {
    if (this.state.is('GAME_OVER') || this.state.is('PAUSED')) this.state.transition('MENU');
  }

  onStateChange(next) {
    this.input.setEnabled(next === 'PLAYING');
    this.menu.show(next === 'MENU' || next === 'PAUSED', next === 'PAUSED' ? 'pause' : 'home');
    if (next !== 'PLAYING') this.audio.context?.suspend();
    else this.audio.resume();
    if (next === 'GAME_OVER' || next === 'MENU') this.run.save();
    if (next === 'MENU') {
      this.spawner.reset();
      this.tweens.clear();
      this.particles.clear();
      this.player.reset();
      this.player.group.visible = true;
      this.lights.hemisphere.color.set(0x8deaff);
      this.menu.render();
    }
    this.hud.show(next === 'PLAYING' || next === 'PAUSED');
    if (next !== 'GAME_OVER') this.gameOver.hide();
    if (next === 'GAME_OVER') this.gameOver.show(this.run, this.physics.elapsed);
  }

  applySettings(settings) {
    this.settings = settings;
    this.renderer.setQuality(settings.quality);
    this.renderer.setShadowEnabled(settings.shadows);
    this.audio.volume = settings.volume * 0.003;
    this.materials.ship.color.set(settings.paint);
    this.materials.ship.emissive.set(settings.paint).multiplyScalar(0.14);
    this.materials.thruster.color.set(settings.paint);
    this.player.group.scale.x = ships[settings.ship].wing;
    this.player.agility = ships[settings.ship].agility;
    document.documentElement.style.setProperty('--paint',settings.paint);
    this.camera.fov = settings.fov;
    this.camera.updateProjectionMatrix();
    this.audio.setEnabled(settings.audio);
    this.cameraRig.setSensitivity(settings.sensitivity);
  }

  update(delta) {
    if (this.state.is('MENU')) {
      const time = performance.now() / 1000;
      this.camera.position.set(0, 3, 14);
      this.camera.lookAt(0,0,6);
      this.player.position.set(Math.min(2.7, this.camera.aspect * 1.7), Math.sin(time)*0.22, 7);
      this.player.group.rotation.set(0.15, -0.65 + Math.sin(time*0.6)*0.26, 0.24);
      this.track.update(delta*4, this.settings.paint);
      return;
    }
    if (!this.state.is('PLAYING')) return;
    this.tweens.update(delta);
    this.particles.update(delta);
    const input = this.input.getState();
    const run = this.run;
    const factor = run.step(delta,input);
    this.physics.speed = this.physics.update(delta, this.player, input) * factor;
    const { speed, elapsed } = this.physics;
    this.environment.update(delta, speed);
    this.track.update(delta*speed, run.sector[1]);
    this.lights.hemisphere.color.set(run.sector[1]);
    this.spawner.update(delta, speed, elapsed, Math.max(0.62, this.physics.getSpawnInterval()), run.level);
    const events = this.collision.update(delta, this.player, this.spawner.entities, run.ship.reach);
    for (const event of events) {
      this.handleCollision(event);
      if (!run.health) break;
    }
    this.player.group.visible = !this.collision.hitCooldown || Math.floor(elapsed*12)%2 === 0;
    this.cameraRig.update(delta, this.player);
    if (run.health) run.travel(delta * speed);
    this.hud.update(run, this.physics);
    if (!run.health || run.won) this.state.transition('GAME_OVER');
  }

  handleCollision(event) {
    const entity = event.entity;
    if (event.type === 'collect') {
      const position = entity.group.position.clone();
      this.particles.burst(position, entity.mesh.material.color);
      this.run.collect();
      this.audio.collect();
      this.tweens.add(new Tween({
        from: 1, to: 1.35, duration: 0.2, easing: 'easeOutBack',
        onUpdate: scale => entity.group.scale.setScalar(scale),
        onComplete: () => this.spawner.remove(entity)
      }));
    } else {
      this.run.hit();
      this.audio.hit();
      if (this.settings.shake) this.cameraRig.triggerShake();
      this.spawner.remove(entity);

    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
    const ctx = this.overlayContext;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    if (!this.state.is('PLAYING')) return;
    const { chain, timer, shield, sector } = this.run;
    ctx.strokeStyle = shield ? '#78ffac' : sector[1];
    ctx.lineWidth = 3;
    if (chain) {
      ctx.beginPath();
      ctx.arc(innerWidth / 2, innerHeight * 0.5, 13, -Math.PI/2, Math.PI * (timer/2 - 0.5));
      ctx.stroke();
    }
  }

  onResize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.resize();
    const ratio = Math.min(devicePixelRatio || 1, CONFIG.renderer.maxPixelRatio);
    this.overlay.width = Math.floor(innerWidth * ratio);
    this.overlay.height = Math.floor(innerHeight * ratio);
    this.overlay.style.width = `${innerWidth}px`;
    this.overlay.style.height = `${innerHeight}px`;
    this.overlayContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  dispose() {
    this.loop.stop();
    window.removeEventListener('blur',this.blur);
    this.track.dispose();
    this.lights.sun.shadow.dispose();
    this.input.dispose();
    this.audio.dispose();
    this.spawner.dispose();
    this.particles.clear();
    this.environment.dispose();
    this.player.dispose();
    this.scene.traverse(object => {
      if (object.geometry) object.geometry.dispose();
    });
    for (const texture of this.textures) texture.dispose();
    for (const material of Object.values(this.materials)) material.dispose();
    this.hud.dispose();
    this.menu.dispose();
    this.gameOver.dispose();
    this.renderer.dispose();
    window.removeEventListener('resize', this.resize);
  }
}
