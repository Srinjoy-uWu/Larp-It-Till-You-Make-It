import Phaser from 'phaser';
import { GAME_CONFIG } from '../../config/gameConfig.js';
import { ensurePixelTextures } from './pixelTextures.js';

/**
 * LEVEL 0 — SCENE 1: CHARACTER CREATION
 *
 * Uses a cozy pixel-art Phaser backdrop with an accessible HTML form overlay
 * for entering Player Name and Age (>= 18 required).
 * All stats initialize to 0 and are saved to LocalStorage via SaveSystem.
 */
export class CharacterCreationScene extends Phaser.Scene {
  constructor() {
    super('level0-create');
    this.formOverlay = null;
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
  }

  create() {
    ensurePixelTextures(this);
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor('#0d1624');

    // Tiled grass & walkway pixel backdrop
    for (let x = 0; x < width; x += 32) {
      for (let y = 0; y < height; y += 32) {
        const isPath = Math.abs(x - width / 2) < 96 && y > height * 0.4;
        this.add.image(x + 16, y + 16, isPath ? 'tile_path' : 'tile_grass');
      }
    }

    // Ambient campus trees around frame
    const treePositions = [
      [110, 140], [220, 260], [1160, 140], [1050, 290],
      [140, 560], [1140, 560], [320, 110], [960, 110]
    ];
    for (const [tx, ty] of treePositions) {
      this.add.image(tx, ty, 'prop_tree').setScale(1.8);
    }

    // Dimmer so the pixel-RPG creation card pops crisply
    this.add.rectangle(width / 2, height / 2, width, height, 0x050914, 0.62);

    // Animated character preview sprite
    const preview = this.add.image(width / 2, 130, 'char_player').setScale(3.2);
    this.tweens.add({
      targets: preview,
      y: 122,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.mountForm();

    this.events.once('shutdown', () => this.unmountForm());
    this.events.once('destroy', () => this.unmountForm());
  }

  mountForm() {
    this.unmountForm();

    const existing = this.gameManager.player.getSnapshot();
    const overlay = document.createElement('div');
    overlay.className = 'char-create-overlay';
    overlay.innerHTML = `
      <form class="pixel-card char-create-card" novalidate>
        <div class="pixel-kicker">LEVEL 0 — THE NOBODY</div>
        <h1>Create Your Character</h1>
        <p class="pixel-sub">Every legend starts with zero skills and questionable confidence.</p>

        <div class="char-field">
          <label for="player-name">Character Name</label>
          <input id="player-name" name="name" type="text" maxlength="24" placeholder="e.g. Alex" value="${existing.name || ''}" autocomplete="off" required />
        </div>

        <div class="char-field">
          <label for="player-age">Age (minimum ${GAME_CONFIG.minPlayerAge})</label>
          <input id="player-age" name="age" type="number" min="1" max="120" placeholder="18" value="${existing.age >= 18 ? existing.age : ''}" required />
        </div>

        <div class="char-error is-hidden" data-error role="alert"></div>

        <div class="char-stats-preview">
          <div><span>AURA</span><strong>0</strong></div>
          <div><span>REPUTATION</span><strong>0</strong></div>
          <div><span>ACTUAL SKILL</span><strong>0</strong></div>
          <div><span>ACHIEVEMENTS</span><strong>0</strong></div>
        </div>

        <button type="submit" class="ui-btn ui-btn-primary char-submit">Enter College Campus</button>
      </form>
    `;

    const form = overlay.querySelector('form');
    const nameInput = overlay.querySelector('#player-name');
    const ageInput = overlay.querySelector('#player-age');
    const errorEl = overlay.querySelector('[data-error]');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorEl.classList.add('is-hidden');

      const name = nameInput.value.trim();
      const age = Number(ageInput.value);

      if (!name) {
        errorEl.textContent = 'Please enter a character name.';
        errorEl.classList.remove('is-hidden');
        nameInput.focus();
        return;
      }

      if (!Number.isFinite(age) || age < GAME_CONFIG.minPlayerAge) {
        errorEl.textContent = `You must be at least ${GAME_CONFIG.minPlayerAge} years old to continue.`;
        errorEl.classList.remove('is-hidden');
        ageInput.focus();
        return;
      }

      // Reset stats to 0 while keeping fresh profile, guaranteeing clean Level 0 start
      this.gameManager.player.reset();
      const res = this.gameManager.player.setProfile({ name, age });
      if (!res.ok) {
        errorEl.textContent = res.error;
        errorEl.classList.remove('is-hidden');
        return;
      }

      this.gameManager.achievements.unlock('college_newcomer');
      this.gameManager.saveGame();
      this.unmountForm();

      // Enter the single unified pixel-art college campus directly
      const targetScene = this.sceneManager.registry.has('level1-campus')
        ? 'level1-campus'
        : 'level0-campus';
      await this.sceneManager.goTo(targetScene, {
        showIntro: true,
        focusDomain: 'webDevelopment'
      });
    });

    this.gameManager.uiRoot.appendChild(overlay);
    this.formOverlay = overlay;
    window.setTimeout(() => nameInput.focus(), 50);
  }

  unmountForm() {
    if (this.formOverlay) {
      this.formOverlay.remove();
      this.formOverlay = null;
    }
  }
}
