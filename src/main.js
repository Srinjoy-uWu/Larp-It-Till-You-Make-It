import './styles/main.css';
import './styles/prologue.css';
import './styles/game.css';

import { GAME_CONFIG } from './config/gameConfig.js';
import { GameManager } from './core/GameManager.js';
import { HUD } from './ui/HUD.js';
import { ProfilePanel } from './ui/ProfilePanel.js';
import { SkillPanel } from './ui/SkillPanel.js';
import { DialogueBox } from './ui/DialogueBox.js';
import { NotificationManager } from './ui/NotificationManager.js';
import { PauseMenu } from './ui/PauseMenu.js';
import { createFoundationThreeScene } from './scenes/prologue/FoundationThreeScene.js';
import { FoundationPhaserScene } from './scenes/level0/FoundationPhaserScene.js';

function bootstrap() {
  const threeContainer = document.getElementById('three-root');
  const phaserContainer = document.getElementById('phaser-root');
  const uiRoot = document.getElementById('ui-root');
  const transitionOverlay = document.getElementById('transition-overlay');

  const gameManager = new GameManager({
    threeContainer,
    phaserContainer,
    uiRoot,
    transitionOverlay
  });

  // Shared UI components
  const notifications = new NotificationManager(uiRoot);
  const profilePanel = new ProfilePanel(uiRoot, gameManager);
  const skillPanel = new SkillPanel(uiRoot, gameManager);
  const dialogueBox = new DialogueBox(uiRoot);
  new PauseMenu(uiRoot, gameManager, {
    onNotify: (msg, opts) => notifications.show(msg, opts)
  });

  const hud = new HUD(uiRoot, gameManager, {
    onTogglePanel: (panelName) => {
      if (panelName === 'profile') {
        skillPanel.hide();
        profilePanel.toggle();
      } else if (panelName === 'skills') {
        profilePanel.hide();
        skillPanel.toggle();
      }
    },
    onTogglePause: () => gameManager.togglePause()
  });

  gameManager.events.on('input:escape', () => {
    if (profilePanel.isOpen || skillPanel.isOpen) {
      profilePanel.hide();
      skillPanel.hide();
      return;
    }
    gameManager.togglePause();
  });

  // Register foundation probe scenes
  gameManager.scenes.register('foundation-three', {
    engine: GAME_CONFIG.engines.THREE,
    levelId: -1,
    create: createFoundationThreeScene
  });

  gameManager.scenes.register('foundation-phaser', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 0,
    sceneClass: FoundationPhaserScene
  });

  // Temporary Foundation verification bar (replaced once Prologue + Level 0 are wired)
  const bar = document.createElement('div');
  bar.className = 'foundation-bar';
  bar.innerHTML = `
    <span class="foundation-tag">STAGE A FOUNDATION</span>
    <button type="button" class="ui-btn ui-btn-sm ui-btn-primary" data-cmd="three">Three.js (Prologue)</button>
    <button type="button" class="ui-btn ui-btn-sm ui-btn-primary" data-cmd="phaser">Phaser 3 (Level 0+)</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="aura">+5 Aura</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="skill">+10 HTML</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="rep">+5 Rep</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="dialogue">Test Dialogue</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="save">Save</button>
  `;

  bar.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-cmd]');
    if (!btn) return;
    const cmd = btn.dataset.cmd;

    if (cmd === 'three') {
      gameManager.scenes.goTo('foundation-three');
    } else if (cmd === 'phaser') {
      gameManager.scenes.goTo('foundation-phaser');
    } else if (cmd === 'aura') {
      gameManager.aura.add(5, 'Foundation test');
      notifications.show('+5 Aura added to shared state.', { type: 'warning', title: 'Aura' });
    } else if (cmd === 'skill') {
      gameManager.skills.addSkill('webDevelopment', 'html', 10, 'Foundation test');
      notifications.show('+10 HTML skill added (overallSkill recalculated).', {
        type: 'info',
        title: 'Skill'
      });
    } else if (cmd === 'rep') {
      gameManager.reputation.add(5, 'Foundation test');
      notifications.show(
        `+5 Reputation (${gameManager.reputation.getTierLabel()}).`,
        { type: 'success', title: 'Reputation' }
      );
    } else if (cmd === 'dialogue') {
      dialogueBox.show({
        speaker: 'System',
        text: 'Shared DialogueBox is ready. Prologue and Level 0 scenes can call it cleanly.',
        choices: [
          {
            label: 'Nice, let us build!',
            onSelect: () => notifications.show('Dialogue choice triggered.', { type: 'success' })
          },
          {
            label: 'Close',
            onSelect: () => {}
          }
        ]
      });
    } else if (cmd === 'save') {
      const res = gameManager.saveGame();
      notifications.show(
        res.ok ? 'Saved player state to LocalStorage.' : `Save failed: ${res.error}`,
        { type: res.ok ? 'success' : 'error', title: 'SaveSystem' }
      );
    }
  });

  uiRoot.appendChild(bar);
  hud.setVisible(true);

  // Start on the Three.js probe scene
  gameManager.scenes.goTo('foundation-three', {}, { fade: false });

  // Expose for quick console inspection during development
  window.__GAME__ = gameManager;
}

bootstrap();
