/**
 * Reusable retro RPG HUD with horizontal pixel stat bars (Aura, Rep, Skill),
 * festive Christmas fairy lights, and a live Music toggle button.
 */
export class HUD {
  constructor(parent, gameManager, { onTogglePanel, onTogglePause } = {}) {
    this.gameManager = gameManager;
    this.onTogglePanel = onTogglePanel;
    this.onTogglePause = onTogglePause;

    this.element = document.createElement('header');
    this.element.className = 'game-hud';
    this.element.innerHTML = `
      <div class="xmas-lights" aria-hidden="true"></div>
      <div class="hud-identity">
        <span class="hud-name" data-field="name">Unnamed</span>
        <span class="hud-level" data-field="level">Level 0 — The Nobody</span>
      </div>
      <div class="hud-stats">
        <div class="hud-stat">
          <div class="hud-stat-top">
            <span class="hud-label">AURA</span>
            <span class="hud-value is-aura" data-field="aura">0</span>
          </div>
          <div class="hud-bar"><div class="hud-bar-fill is-aura" data-bar="aura"></div></div>
        </div>
        <div class="hud-stat">
          <div class="hud-stat-top">
            <span class="hud-label">REP</span>
            <span class="hud-value is-rep" data-field="reputation">0</span>
          </div>
          <div class="hud-bar"><div class="hud-bar-fill is-rep" data-bar="reputation"></div></div>
        </div>
        <div class="hud-stat">
          <div class="hud-stat-top">
            <span class="hud-label">SKILL</span>
            <span class="hud-value is-skill" data-field="skill">0</span>
          </div>
          <div class="hud-bar"><div class="hud-bar-fill is-skill" data-bar="skill"></div></div>
        </div>
      </div>
      <nav class="hud-actions" aria-label="HUD panels">
        <button type="button" class="ui-btn ui-btn-sm" data-action="music" title="Toggle Christmas Music">♪ ON</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="missions">Missions</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="map">Map</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="achievements">Badges</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="skills">Skills</button>
        <button type="button" class="ui-btn ui-btn-sm" data-action="profile">Profile</button>
        <button type="button" class="ui-btn ui-btn-sm ui-btn-xmas" data-action="pause">Pause</button>
      </nav>
    `;

    this.fields = {
      name: this.element.querySelector('[data-field="name"]'),
      level: this.element.querySelector('[data-field="level"]'),
      aura: this.element.querySelector('[data-field="aura"]'),
      reputation: this.element.querySelector('[data-field="reputation"]'),
      skill: this.element.querySelector('[data-field="skill"]')
    };

    this.bars = {
      aura: this.element.querySelector('[data-bar="aura"]'),
      reputation: this.element.querySelector('[data-bar="reputation"]'),
      skill: this.element.querySelector('[data-bar="skill"]')
    };

    this.musicBtn = this.element.querySelector('button[data-action="music"]');

    this.element.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      this.gameManager.audio?.playUiClick();
      const action = btn.dataset.action;
      if (action === 'music') {
        const muted = this.gameManager.audio?.toggleMusic();
        this.syncMusicBtn(muted);
      } else if (action === 'pause') {
        this.onTogglePause?.();
      } else {
        this.gameManager.audio?.playPanelOpen();
        this.onTogglePanel?.(action);
      }
    });

    this.unsubscribe = this.gameManager.events.on('player:changed', (snapshot) => {
      this.render(snapshot);
    });
    this.unsubAudio = this.gameManager.events.on('audio:changed', ({ muted, musicMuted }) => {
      this.syncMusicBtn(muted || musicMuted);
    });

    parent.appendChild(this.element);
    this.syncMusicBtn(this.gameManager.audio?.muted || this.gameManager.audio?.musicMuted);
    this.render(this.gameManager.player.getSnapshot());
  }

  syncMusicBtn(isOff) {
    if (!this.musicBtn) return;
    this.musicBtn.textContent = isOff ? '♪ OFF' : '♪ ON';
    this.musicBtn.classList.toggle('is-muted', Boolean(isOff));
  }

  render(player) {
    const levelMeta = this.gameManager.getLevelMetadata(player.currentLevel);
    this.fields.name.textContent = `🎄 ${player.name || 'Unnamed'}`;
    this.fields.level.textContent = `${levelMeta.name} — ${levelMeta.subtitle}`;
    this.fields.aura.textContent = String(player.aura);
    this.fields.reputation.textContent = String(player.reputation);
    this.fields.skill.textContent = String(player.overallSkill);

    this.bars.aura.style.width = `${Math.max(0, Math.min(100, player.aura))}%`;
    this.bars.reputation.style.width = `${Math.max(0, Math.min(100, player.reputation))}%`;
    this.bars.skill.style.width = `${Math.max(0, Math.min(100, player.overallSkill))}%`;
  }

  setVisible(visible) {
    this.element.classList.toggle('is-hidden', !visible);
  }

  destroy() {
    this.unsubscribe?.();
    this.unsubAudio?.();
    this.element.remove();
  }
}
