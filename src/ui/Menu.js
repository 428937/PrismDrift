export class Menu {
  constructor(container, handlers, settings) {
    this.container = container;
    this.handlers = handlers;
    this.settings = settings;
    this.element = document.createElement('section');
    this.element.className = 'screen-panel';
    this.renderMain();
    container.append(this.element);
  }

  renderMain() {
    this.element.innerHTML = `
      <div class="eyebrow">A PROCEDURAL ARCADE EXPERIENCE</div>
      <h1>PRISM <span>DRIFT</span></h1>
      <p class="lead">Find the light. Dodge the void.</p>
      <div class="menu-actions">
        <button class="primary" data-action="start">Start run</button>
        <button data-action="settings">Settings</button>
        <button data-action="credits">Credits</button>
      </div>
      <div class="menu-foot">A / D OR ARROWS TO STRAFE · SPACE TO BOOST</div>`;
    this.bind();
  }

  renderSettings() {
    this.element.innerHTML = `
      <div class="eyebrow">SYSTEM CONFIGURATION</div><h2>Settings</h2>
      <label>Graphics quality <select data-setting="quality"><option>Low</option><option>High</option></select></label>
      <label>Shadows <input type="checkbox" data-setting="shadows"></label>
      <label>Audio <input type="checkbox" data-setting="audio"></label>
      <label>Camera sensitivity <input type="range" min="0.5" max="2" step="0.1" data-setting="sensitivity"></label>
      <div class="menu-actions"><button class="primary" data-action="save-settings">Save settings</button><button data-action="back">Back</button></div>`;
    this.element.querySelector('[data-setting="quality"]').value = this.settings.quality;
    this.element.querySelector('[data-setting="shadows"]').checked = this.settings.shadows;
    this.element.querySelector('[data-setting="audio"]').checked = this.settings.audio;
    this.element.querySelector('[data-setting="sensitivity"]').value = this.settings.sensitivity;
    this.bind();
  }

  renderCredits() {
    this.element.innerHTML = `<div class="eyebrow">BUILT FROM THE VOID</div><h2>Credits</h2><p class="lead">PRISM DRIFT is a procedural graphics course project built with three.js.</p><p>Geometry, shaders, textures, sound and motion are generated at runtime.</p><div class="menu-actions"><button data-action="back">Back</button></div>`;
    this.bind();
  }

  bind() {
    this.element.querySelectorAll('[data-action]').forEach(button => {
      button.addEventListener('click', () => this.handle(button.dataset.action));
    });
  }

  handle(action) {
    if (action === 'start') this.handlers.start();
    if (action === 'settings') this.renderSettings();
    if (action === 'credits') this.renderCredits();
    if (action === 'back') this.renderMain();
    if (action === 'save-settings') {
      const read = key => this.element.querySelector(`[data-setting="${key}"]`);
      this.settings = {
        quality: read('quality').value,
        shadows: read('shadows').checked,
        audio: read('audio').checked,
        sensitivity: Number(read('sensitivity').value)
      };
      localStorage.setItem('prism-drift-settings', JSON.stringify(this.settings));
      this.handlers.settings(this.settings);
      this.renderMain();
    }
  }

  show(visible) {
    this.element.classList.toggle('hidden', !visible);
  }

  dispose() {
    this.element.remove();
  }
}
