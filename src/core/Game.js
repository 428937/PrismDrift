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
    this.cameraRig = new CameraRig(this.camera);
    this.player = new Player(this.scene, this.materials);
    this.physics = new PhysicsSystem();
    this.spawner = new SpawnerSystem(this.scene, this.materials);
    this.collision = new CollisionSystem();
    this.audio = new AudioSystem();
    this.particles = new ParticleSystem(this.scene);
    this.tweens = new TweenGroup();
    this.hud = new HUD(interfaceRoot);
    this.menu = new Menu(interfaceRoot, { start: () => this.start(), settings: value => this.applySettings(value) }, this.settings);
    this.gameOver = new GameOver(interfaceRoot, { restart: () => this.start(), menu: () => this.returnToMenu() });
    this.state = new StateMachine('MENU', next => this.onStateChange(next));
    this.input = new InputSystem(() => this.togglePause());
    this.overlay = overlay;
    this.overlayContext = overlay.getContext('2d');
    this.score = 0;
    this.health = 3;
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
    this.physics.reset();
    this.collision.reset();
    this.score = 0;
    this.health = 3;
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
    this.menu.show(next === 'MENU');
    this.hud.show(next === 'PLAYING' || next === 'PAUSED');
    if (next !== 'GAME_OVER') this.gameOver.hide();
    if (next === 'GAME_OVER') this.gameOver.show(this.score, this.physics.elapsed);
  }

  applySettings(settings) {
    this.settings = settings;
    this.renderer.setQuality(settings.quality);
    this.renderer.setShadowEnabled(settings.shadows);
    this.audio.setEnabled(settings.audio);
    this.cameraRig.setSensitivity(settings.sensitivity);
  }

  update(delta) {
    this.tweens.update(delta);
    this.particles.update(delta);
    if (!this.state.is('PLAYING')) return;
    const input = this.input.getState();
    const speed = this.physics.update(delta, this.player, input);
    this.environment.update(delta, speed);
    this.spawner.update(delta, speed, this.physics.elapsed, this.physics.getSpawnInterval());
    const events = this.collision.update(delta, this.player, this.spawner.entities);
    for (const event of events) this.handleCollision(event);
    this.cameraRig.update(delta, this.player);
    this.hud.update({ score: this.score, elapsed: this.physics.elapsed, health: this.health, speed });
    this.materials.barrier.uniforms.uTime.value = this.physics.elapsed;
  }

  handleCollision(event) {
    const entity = event.entity;
    if (event.type === 'collect') {
      const position = entity.group.position.clone();
      this.particles.burst(position, entity.mesh.material.color);
      this.score += CONFIG.crystal.value;
      this.audio.collect();
      this.tweens.add(new Tween({
        from: 1, to: 1.35, duration: 0.2, easing: 'easeOutBack',
        onUpdate: scale => entity.group.scale.setScalar(scale),
        onComplete: () => this.spawner.remove(entity)
      }));
    } else {
      this.health -= 1;
      this.audio.hit();
      this.cameraRig.triggerShake();
      this.spawner.remove(entity);
      if (this.health <= 0) this.state.transition('GAME_OVER');
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
    this.drawOverlay();
  }

  drawOverlay() {
    const context = this.overlayContext;
    context.clearRect(0, 0, this.overlay.width, this.overlay.height);
    if (this.state.is('PAUSED')) {
      context.fillStyle = 'rgba(4, 7, 22, 0.55)';
      context.fillRect(0, 0, this.overlay.width, this.overlay.height);
      context.fillStyle = '#ffffff';
      context.font = '700 28px system-ui';
      context.textAlign = 'center';
      context.fillText('PAUSED', this.overlay.width / 2, this.overlay.height / 2);
      context.font = '13px system-ui';
      context.fillText('PRESS P OR ESC TO RESUME', this.overlay.width / 2, this.overlay.height / 2 + 28);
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
