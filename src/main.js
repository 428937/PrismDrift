import { Game } from './core/Game.js';
import './styles/main.css';

const canvas = document.querySelector('#game-canvas');
const overlay = document.querySelector('#overlay-canvas');
const interfaceRoot = document.querySelector('#interface');

try {
  const game = new Game(canvas, overlay, interfaceRoot);
  window.addEventListener('beforeunload', () => game.dispose(), { once: true });
} catch (error) {
  interfaceRoot.innerHTML = `<section class="screen-panel"><h2>Unable to start PRISM DRIFT</h2><p>${error.message}</p></section>`;
  console.error(error);
}
