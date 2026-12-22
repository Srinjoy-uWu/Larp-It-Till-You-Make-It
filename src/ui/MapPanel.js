import {
  CAMPUS_BUILDINGS,
  CAMPUS_SIZE,
  SPORTS_GROUND_RECT
} from '../data/level1/campusLayout.js';

/**
 * Shared unified Campus Map panel showing the exact same pixel-art college
 * layout, live player dot, and active mission waypoint pin.
 */
export class MapPanel {
  constructor(parent, gameManager) {
    this.gameManager = gameManager;
    this.isOpen = false;
    this.playerPos = { x: CAMPUS_SIZE.width / 2, y: CAMPUS_SIZE.height / 2 };
    this.waypoint = gameManager.activeWaypoint || null;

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

    this.unsubMove = this.gameManager.events.on('campus:playerMoved', (pos) => {
      this.playerPos = pos;
      if (this.isOpen) this.updateDots();
    });

    this.unsubWaypoint = this.gameManager.events.on('waypoint:changed', (wp) => {
      this.waypoint = wp;
      if (this.isOpen) this.updateDots();
    });

    parent.appendChild(this.element);
  }

  render() {
    const locations = [
      ...CAMPUS_BUILDINGS.map((b) => ({
        id: b.id,
        name: b.label,
        shortName: b.label.replace(' Club', '').replace('Central ', ''),
        x: b.x,
        y: b.y,
        color: b.accent || '#38bdf8',
        isStarter: b.id === 'webdev_club',
        isFinale: Boolean(b.isFinale)
      })),
      {
        id: SPORTS_GROUND_RECT.id,
        name: SPORTS_GROUND_RECT.label,
        shortName: 'Sports',
        x: SPORTS_GROUND_RECT.x + SPORTS_GROUND_RECT.w / 2,
        y: SPORTS_GROUND_RECT.y + SPORTS_GROUND_RECT.h / 2,
        color: SPORTS_GROUND_RECT.accent || '#facc15',
        isStarter: false,
        isFinale: false
      }
    ];

    const pins = locations
      .map((loc) => {
        const left = (loc.x / CAMPUS_SIZE.width) * 100;
        const top = (loc.y / CAMPUS_SIZE.height) * 100;
        const cls = loc.isStarter ? 'is-starter' : loc.isFinale ? 'is-finale' : '';
        return `
          <div class="map-pin ${cls}" style="left:${left}%;top:${top}%;" title="${loc.name}">
            <span>${loc.shortName}</span>
          </div>
        `;
      })
      .join('');

    const list = locations
      .map((loc) => {
        const tag = loc.isStarter ? ' (Start Here)' : loc.isFinale ? ' (Finale)' : '';
        return `
          <div class="map-legend-item">
            <span class="map-dot" style="background:${loc.color}"></span>
            <span>${loc.name}${tag}</span>
          </div>
        `;
      })
      .join('');

    this.body.innerHTML = `
      <div class="campus-minimap" data-minimap>
        ${pins}
        <div class="map-waypoint-dot is-hidden" data-waypoint-dot></div>
        <div class="map-player-dot" data-player-dot></div>
      </div>
      <div class="map-legend">${list}</div>
    `;
    this.updateDots();
  }

  updateDots() {
    const playerDot = this.body.querySelector('[data-player-dot]');
    if (playerDot) {
      playerDot.style.left = `${(this.playerPos.x / CAMPUS_SIZE.width) * 100}%`;
      playerDot.style.top = `${(this.playerPos.y / CAMPUS_SIZE.height) * 100}%`;
    }

    const wpDot = this.body.querySelector('[data-waypoint-dot]');
    if (wpDot) {
      if (this.waypoint) {
        wpDot.style.left = `${(this.waypoint.x / CAMPUS_SIZE.width) * 100}%`;
        wpDot.style.top = `${(this.waypoint.y / CAMPUS_SIZE.height) * 100}%`;
        wpDot.style.background = this.waypoint.color || '#f5a623';
        wpDot.title = this.waypoint.title || this.waypoint.label || 'Tracked Mission';
        wpDot.classList.remove('is-hidden');
      } else {
        wpDot.classList.add('is-hidden');
      }
    }
  }

  show() {
    this.isOpen = true;
    this.waypoint = this.gameManager.activeWaypoint || null;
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
    this.unsubMove?.();
    this.unsubWaypoint?.();
    this.element.remove();
  }
}
