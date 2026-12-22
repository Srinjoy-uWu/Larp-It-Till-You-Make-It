import { CAMPUS_BUILDINGS, CAMPUS_WORLD } from '../scenes/level0/campusData.js';

/**
 * Shared Campus Map panel showing all 11 campus locations and live player dot.
 */
export class MapPanel {
  constructor(parent, gameManager) {
    this.gameManager = gameManager;
    this.isOpen = false;
    this.playerPos = { ...CAMPUS_WORLD.spawn };

    this.element = document.createElement('section');
    this.element.className = 'ui-panel is-hidden';
    this.element.setAttribute('aria-label', 'Campus Map');
    this.element.innerHTML = `
      <div class="ui-panel-header">
        <h2>Campus Map</h2>
        <button type="button" class="ui-btn ui-btn-sm" data-close>Close</button>
      </div>
      <div class="ui-panel-body" data-body></div>
    `;

    this.body = this.element.querySelector('[data-body]');
    this.element.querySelector('[data-close]').addEventListener('click', () => this.hide());

    this.unsubscribe = this.gameManager.events.on('campus:playerMoved', (pos) => {
      this.playerPos = pos;
      if (this.isOpen) this.updatePlayerDot();
    });

    parent.appendChild(this.element);
  }

  render() {
    const pins = CAMPUS_BUILDINGS.map((b) => {
      const left = (b.x / CAMPUS_WORLD.width) * 100;
      const top = (b.y / CAMPUS_WORLD.height) * 100;
      const starter = b.isStarterClub ? 'is-starter' : '';
      return `
        <div class="map-pin ${starter}" style="left:${left}%;top:${top}%;" title="${b.name}">
          <span>${b.shortName}</span>
        </div>
      `;
    }).join('');

    const list = CAMPUS_BUILDINGS.map((b) => {
      return `
        <div class="map-legend-item">
          <span class="map-dot ${b.isStarterClub ? 'is-starter' : ''}"></span>
          <span>${b.name}${b.isStarterClub ? ' (Start Here)' : ''}</span>
        </div>
      `;
    }).join('');

    this.body.innerHTML = `
      <div class="campus-minimap" data-minimap>
        ${pins}
        <div class="map-player-dot" data-player-dot></div>
      </div>
      <div class="map-legend">${list}</div>
    `;
    this.updatePlayerDot();
  }

  updatePlayerDot() {
    const dot = this.body.querySelector('[data-player-dot]');
    if (!dot) return;
    dot.style.left = `${(this.playerPos.x / CAMPUS_WORLD.width) * 100}%`;
    dot.style.top = `${(this.playerPos.y / CAMPUS_WORLD.height) * 100}%`;
  }

  show() {
    this.isOpen = true;
    this.render();
    this.element.classList.remove('is-hidden');
  }

  hide() {
    this.isOpen = false;
    this.element.classList.add('is-hidden');
  }

  toggle() {
    if (this.isOpen) this.hide();
    else this.show();
  }

  destroy() {
    this.unsubscribe?.();
    this.element.remove();
  }
}
