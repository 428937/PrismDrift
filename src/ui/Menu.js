import { ships, pace } from '../utils/Config.js';

export class Menu {
  constructor(container, handlers, settings) {
    this.element = document.createElement('section');
    this.element.className = 'screen-panel';
    container.append(this.element);
    this.settings = settings;
    this.handlers = handlers;
    this.render();
  }

  render(page = 'home') {
    const s = this.settings;
    const select = (label, key, values) => `<label>${label}<select data-key="${key}">${values.map(v =>
      `<option ${v === s[key] ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
    const control = (label, key, min, max, step = 1) => `<label>${label}${min === undefined
      ? `<input data-key="${key}" type="checkbox" ${s[key] ? 'checked' : ''}>`
      : `<input data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${s[key]}">`}</label>`;
    const pages = {
      home: `<div class="eyebrow">ORBITAL RACING &nbsp; / &nbsp; 01 — 05</div>
        <h1>PRISM<br><span>DRIFT</span></h1>
        ${select('Flight mode','mode',['Tour','Endless'])}
        ${select('Difficulty','difficulty',Object.keys(pace))}
        <p>${s.mode === 'Tour' ? 'Clear five sectors on three lives.' : 'Fly until your hull gives out.'} Best · ${localStorage.getItem('prism-best-' + s.mode + '-' + s.difficulty) || 0}</p>
        <button class="primary" data-go="start">Launch &nbsp; ↗</button>
        <nav><button data-go="hangar">Hangar</button><button data-go="settings">Settings</button><button data-go="guide">Guide</button></nav>`,
      hangar: `<h2>Hangar</h2>${select('Frame','ship',Object.keys(ships))}
        <p>${{ Vector: 'Balanced handling and boost.', Swift: 'Quick turns, higher fuel use.', Atlas: 'Wide pickup range, slower turns and longer boost.' }[s.ship]}</p>
        <label>Hull & engine<input type="color" data-key="paint" value="${s.paint}"></label>`,
      settings: `<h2>Settings</h2>${select('Graphics','quality',['Low','High'])}
        ${control('Shadows','shadows')}${control('Sound','audio')}${control('Volume','volume',0,100)}
        ${control('Camera shake','shake')}${control('Follow speed','sensitivity',0.5,2,0.1)}
        ${control('Field of view','fov',60,85)}`,
      guide: `<h2>Flight guide</h2><p>WASD or arrows to steer. Hold Space for boost. Release to recharge. P or Esc pauses.</p>
        <p>Fly above or below red lasers. Chain gems within four seconds for up to ×5. Every fifth gem arms one shield.</p>
        <p>PRISM DRIFT · Made with Three.js, GLSL and Web Audio.</p>`,
      pause: '<h2>Paused</h2><button class="primary" data-go="resume">Resume</button><button data-go="exit">End run</button>'
    };
    this.element.innerHTML = pages[page] + (['home','pause'].includes(page) ? '' : '<button data-go="home">Back</button>');
    this.element.onclick = e => {
      const go = e.target.dataset.go;
      if (!go) return;
      if (['start', 'resume', 'exit'].includes(go)) this.handlers[go]();
      else this.render(go);
    };
    this.element.oninput = ({target}) => {
      s[target.dataset.key] = target.type === 'checkbox' ? target.checked :
        target.type === 'range' ? Number(target.value) : target.value;
      localStorage.setItem('prism-drift-settings', JSON.stringify(s));
      this.handlers.settings(s);
      if (target.tagName === 'SELECT') this.render(page);
    };
  }

  show(visible, page) {
    if (visible) this.render(page);
    this.element.classList.toggle('hidden', !visible);
  }

  dispose() { this.element.remove(); }
}
