import './styles/main.css';
import './styles/prologue.css';
import './styles/game.css';
import './styles/level1.css';

import { GAME_CONFIG } from './config/gameConfig.js';
import { GameManager } from './core/GameManager.js';
import { HUD } from './ui/HUD.js';
import { ProfilePanel } from './ui/ProfilePanel.js';
import { SkillPanel } from './ui/SkillPanel.js';
import { MissionLogPanel } from './ui/MissionLogPanel.js';
import { ChallengeOverlay } from './ui/ChallengeOverlay.js';
import { DialogueBox } from './ui/DialogueBox.js';
import { NotificationManager } from './ui/NotificationManager.js';
import { PauseMenu } from './ui/PauseMenu.js';
import { createFoundationThreeScene } from './scenes/prologue/FoundationThreeScene.js';
import { FoundationPhaserScene } from './scenes/level0/FoundationPhaserScene.js';
import { registerLevel1 } from './scenes/level1/level1Bootstrap.js';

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
  const missionPanel = new MissionLogPanel(uiRoot, gameManager);
  const challengeOverlay = new ChallengeOverlay(uiRoot);
  const dialogueBox = new DialogueBox(uiRoot);
  new PauseMenu(uiRoot, gameManager, {
    onNotify: (msg, opts) => notifications.show(msg, opts)
  });

  const openPanel = (panelName) => {
    if (panelName === 'profile') {
      skillPanel.hide();
      missionPanel.hide();
      profilePanel.toggle();
    } else if (panelName === 'skills') {
      profilePanel.hide();
      missionPanel.hide();
      skillPanel.toggle();
    } else if (panelName === 'missions') {
      profilePanel.hide();
      skillPanel.hide();
      missionPanel.toggle();
    }
  };

  const hud = new HUD(uiRoot, gameManager, {
    onTogglePanel: openPanel,
    onTogglePause: () => gameManager.togglePause()
  });

  gameManager.events.on('input:escape', () => {
    if (challengeOverlay.isOpen) {
      challengeOverlay.close();
      return;
    }
    if (dialogueBox.isOpen) {
      dialogueBox.hide();
      return;
    }
    if (profilePanel.isOpen || skillPanel.isOpen || missionPanel.isOpen) {
      profilePanel.hide();
      skillPanel.hide();
      missionPanel.hide();
      return;
    }
    gameManager.togglePause();
  });

  // Register Developer A foundation probe scenes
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

  // Register Developer B Level 1 scenes, missions, and achievements
  registerLevel1(gameManager, {
    notifications,
    dialogueBox,
    challengeOverlay,
    openPanel,
    isAnyPanelOpen: () => profilePanel.isOpen || skillPanel.isOpen || missionPanel.isOpen
  });

  // Compact dev switcher bar (lets both devs test Prologue, Level 0, and standalone Level 1)
  const bar = document.createElement('div');
  bar.className = 'foundation-bar';
  bar.innerHTML = `
    <span class="foundation-tag">DEV SWITCHER</span>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="three">Prologue (3D)</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="phaser">Level 0 (Stub)</button>
    <button type="button" class="ui-btn ui-btn-sm ui-btn-primary" data-cmd="level1">Level 1 (Campus)</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="save">Save</button>
  `;

  const syncActiveBtn = (sceneKey) => {
    bar.querySelectorAll('button[data-cmd]').forEach((b) => b.classList.remove('is-active'));
    const map = {
      'foundation-three': 'three',
      'foundation-phaser': 'phaser',
      'level1-campus': 'level1',
      'level1-competition': 'level1'
    };
    const activeCmd = map[sceneKey];
    if (activeCmd) {
      bar.querySelector(`button[data-cmd="${activeCmd}"]`)?.classList.add('is-active');
    }
  };
  gameManager.events.on('scene:changed', ({ sceneKey }) => syncActiveBtn(sceneKey));

  bar.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-cmd]');
    if (!btn) return;
    const cmd = btn.dataset.cmd;

    if (cmd === 'three') {
      gameManager.scenes.goTo('foundation-three');
    } else if (cmd === 'phaser') {
      gameManager.scenes.goTo('foundation-phaser');
    } else if (cmd === 'level1') {
      gameManager.scenes.goTo('level1-campus');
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

  // Start standalone on Level 1 Campus (Prologue/Level 0 remain accessible via switcher)
  gameManager.scenes.goTo('level1-campus', {}, { fade: false });

  // Expose for quick console inspection during development
  window.__GAME__ = gameManager;
}

bootstrap();
