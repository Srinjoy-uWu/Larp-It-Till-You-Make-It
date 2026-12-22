import './styles/main.css';
import './styles/prologue.css';
import './styles/game.css';

import { GAME_CONFIG } from './config/gameConfig.js';
import { GameManager } from './core/GameManager.js';
import { HUD } from './ui/HUD.js';
import { ProfilePanel } from './ui/ProfilePanel.js';
import { SkillPanel } from './ui/SkillPanel.js';
import { AchievementsPanel } from './ui/AchievementsPanel.js';
import { MapPanel } from './ui/MapPanel.js';
import { MissionsPanel } from './ui/MissionsPanel.js';
import { DialogueBox } from './ui/DialogueBox.js';
import { NotificationManager } from './ui/NotificationManager.js';
import { PauseMenu } from './ui/PauseMenu.js';
import { createFoundationThreeScene } from './scenes/prologue/FoundationThreeScene.js';
import { CharacterCreationScene } from './scenes/level0/CharacterCreationScene.js';
import { CampusScene } from './scenes/level0/CampusScene.js';
import { BuildingInteriorScene } from './scenes/level0/BuildingInteriorScene.js';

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
  const dialogueBox = new DialogueBox(uiRoot);

  const panels = {
    profile: new ProfilePanel(uiRoot, gameManager),
    skills: new SkillPanel(uiRoot, gameManager),
    achievements: new AchievementsPanel(uiRoot, gameManager),
    map: new MapPanel(uiRoot, gameManager),
    missions: new MissionsPanel(uiRoot, gameManager)
  };

  const closeAllPanels = () => {
    for (const panel of Object.values(panels)) {
      panel.hide();
    }
  };

  const openPanel = (name) => {
    const target = panels[name];
    if (!target) return;
    const wasOpen = target.isOpen;
    closeAllPanels();
    if (!wasOpen) target.show();
  };

  new PauseMenu(uiRoot, gameManager, {
    onNotify: (msg, opts) => notifications.show(msg, opts)
  });

  const hud = new HUD(uiRoot, gameManager, {
    onTogglePanel: (panelName) => openPanel(panelName),
    onTogglePause: () => gameManager.togglePause()
  });

  // Controls hint strip for Phaser gameplay scenes
  const controlsHint = document.createElement('div');
  controlsHint.className = 'controls-hint is-hidden';
  controlsHint.textContent = 'WASD / Arrows: Move · E: Interact · ESC: Pause';
  uiRoot.appendChild(controlsHint);

  // Wire scene-driven UI events
  gameManager.uiDialogueOpen = false;
  gameManager.events.on('ui:notify', ({ title, body, type, duration }) => {
    notifications.show(body, { title, type, duration });
  });

  gameManager.events.on('ui:dialogue', ({ speaker, text, choices }) => {
    gameManager.uiDialogueOpen = true;
    dialogueBox.show({
      speaker,
      text,
      choices,
      onContinue: () => {
        gameManager.uiDialogueOpen = false;
      }
    });
  });

  gameManager.events.on('input:escape', () => {
    if (gameManager.uiDialogueOpen) {
      dialogueBox.hide();
      gameManager.uiDialogueOpen = false;
      return;
    }
    const anyOpen = Object.values(panels).some((p) => p.isOpen);
    if (anyOpen) {
      closeAllPanels();
      return;
    }
    gameManager.togglePause();
  });

  gameManager.events.on('scene:changed', ({ sceneKey }) => {
    const inCreate = sceneKey === 'level0-create';
    const inPlayableCampus = sceneKey === 'level0-campus' || sceneKey === 'level0-interior';
    hud.setVisible(!inCreate);
    controlsHint.classList.toggle('is-hidden', !inPlayableCampus);
    if (inCreate) {
      closeAllPanels();
      dialogueBox.hide();
      gameManager.uiDialogueOpen = false;
    }
  });

  gameManager.events.on('game:reset', () => {
    closeAllPanels();
    dialogueBox.hide();
    gameManager.uiDialogueOpen = false;
    gameManager.setPaused(false);
    gameManager.scenes.goTo('level0-create');
  });

  // Register scenes
  gameManager.scenes.register('foundation-three', {
    engine: GAME_CONFIG.engines.THREE,
    levelId: -1,
    create: createFoundationThreeScene
  });

  gameManager.scenes.register('level0-create', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 0,
    sceneClass: CharacterCreationScene
  });

  gameManager.scenes.register('level0-campus', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 0,
    sceneClass: CampusScene
  });

  gameManager.scenes.register('level0-interior', {
    engine: GAME_CONFIG.engines.PHASER,
    levelId: 0,
    sceneClass: BuildingInteriorScene
  });

  // Start Level 0 directly (skip character creation if already saved)
  const player = gameManager.player.getState();
  if (player.meta.characterCreated && player.name && player.age >= GAME_CONFIG.minPlayerAge) {
    gameManager.scenes.goTo('level0-campus', { showIntro: false }, { fade: false });
  } else {
    gameManager.scenes.goTo('level0-create', {}, { fade: false });
  }

  window.__GAME__ = gameManager;
}

bootstrap();
