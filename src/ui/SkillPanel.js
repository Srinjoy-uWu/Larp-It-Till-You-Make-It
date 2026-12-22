import { DOMAINS } from '../config/domains.js';

/**
 * Reusable panel displaying individual skills grouped by domain.
 */
export class SkillPanel {
  constructor(parent, gameManager) {
    this.gameManager = gameManager;
    this.isOpen = false;

    this.element = document.createElement('section');
    this.element.className = 'ui-panel is-hidden';
    this.element.setAttribute('aria-label', 'Player Skills');
    this.element.innerHTML = `
      <div class="ui-panel-header">
        <h2>Skills by Domain</h2>
        <button type="button" class="ui-btn ui-btn-sm" data-close>Close</button>
      </div>
      <div class="ui-panel-body" data-body></div>
    `;

    this.body = this.element.querySelector('[data-body]');
    this.element.querySelector('[data-close]').addEventListener('click', () => this.hide());

    this.unsubscribe = this.gameManager.events.on('player:changed', () => {
      if (this.isOpen) this.render();
    });

    parent.appendChild(this.element);
  }

  render() {
    const p = this.gameManager.player.getSnapshot();
    const groups = Object.values(DOMAINS).map((domain) => {
      const avg = this.gameManager.skills.getDomainAverage(domain.id);
      const rows = Object.values(domain.skills)
        .map((skill) => {
          const val = p.skills[domain.id]?.[skill.id] ?? 0;
          return `
            <div class="skill-row">
              <span class="skill-name">${skill.name}</span>
              <div class="skill-bar">
                <div class="skill-bar-fill" style="width:${val}%;background:${domain.color}"></div>
              </div>
              <span class="skill-val">${val}</span>
            </div>
          `;
        })
        .join('');

      return `
        <div class="skill-domain-card">
          <div class="skill-domain-header">
            <strong style="color:${domain.color}">${domain.name}</strong>
            <span>Avg ${avg}</span>
          </div>
          ${rows}
        </div>
      `;
    });

    this.body.innerHTML = `<div class="skill-domains">${groups.join('')}</div>`;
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
