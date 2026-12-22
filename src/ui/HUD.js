/**
 * Reusable HUD displaying the shared player snapshot:
 * name, current level, aura, reputation, and derived overallSkill.
 */
export class HUD {
  constructor(parent, gameManager, { onTogglePanel, onTogglePause } = {}) {
    this.gameManager = gameManager;
    this.onTogglePanel = onTogglePanel;
    this.onTogglePause = onTogglePause;

    this.element = document.createElement('header');
    this.element.className = 'game-hud';
    this.element.innerHTML = `
      <div class="hud-identity">
        <span class="hud-name" data-field="name">Unnamed</span>
        <span class="hud-level" data-field="level">Level 0 — The Nobody</span>
      </div>
      <div class="hud-stats">
        <div class="hud-stat">
          <span class="hud-label">AURA</span>
          <span class="hud-value is-aura" data-field="aura">0</span>
        </div>
        <div class="hud-stat">
          <span class="hud-label">REP</span>
          <span class="hud-value is-rep" data-field="reputation">0</span>
        </div>
        <div class="hud-stat">
          <span class="hud-label">SKILL</span>
          <span class="hud-value is-skill" data-field="skill">0</span>
        </div>
      </div>
      <nav class="hud-actions" aria-label="HUD panels">
        <button type="button" class="ui-btn ui-btn-sm" data-action="missions">Missions</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="map">Map</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="achievements">Badges</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="skills">Skills</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="profile">Profile</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="pause">Pause</button>
      </nav>
    `;

    this.fields = {
      name: this.element.querySelector('[data-field="name"]'),
      level: this.element.querySelector('[data-field="level"]'),
      aura: this.element.querySelector('[data-field="aura"]'),
      reputation: this.element.querySelector('[data-field="reputation"]'),
      skill: this.element.querySelector('[data-field="skill"]')
    };

    this.element.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'pause') {
        this.onTogglePause?.();
      } else {
        this.onTogglePanel?.(action);
      }
    });

    this.unsubscribe = this.gameManager.events.on('player:changed', (snapshot) => {
      this.render(snapshot);
    });

    parent.appendChild(this.element);
    this.render(this.gameManager.player.getSnapshot());
  }

  render(player) {
    const levelMeta = this.gameManager.getLevelMetadata(player.currentLevel);
    this.fields.name.textContent = player.name || 'Unnamed';
    this.fields.level.textContent = `${levelMeta.name} — ${levelMeta.subtitle}`;
    this.fields.aura.textContent = String(player.aura);
    this.fields.reputation.textContent = String(player.reputation);
    this.fields.skill.textContent = String(player.overallSkill);
  }

  setVisible(visible) {
    this.element.classList.toggle('is-hidden', !visible);
  }

  destroy() {
    this.unsubscribe?.();
    this.element.remove();
  }
}
