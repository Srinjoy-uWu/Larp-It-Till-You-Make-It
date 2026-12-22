import './styles/main.css';
import './styles/prologue.css';
import './styles/game.css';
import './styles/level1.css';
import './styles/retroTheme.css';

import { GAME_CONFIG } from './config/gameConfig.js';
import { GameManager } from './core/GameManager.js';
import { HUD } from './ui/HUD.js';
import { ProfilePanel } from './ui/ProfilePanel.js';
import { SkillPanel } from './ui/SkillPanel.js';
import { AchievementsPanel } from './ui/AchievementsPanel.js';
import { MapPanel } from './ui/MapPanel.js';
import { MissionLogPanel } from './ui/MissionLogPanel.js';
import { ChallengeOverlay } from './ui/ChallengeOverlay.js';
import { DialogueBox } from './ui/DialogueBox.js';
import { NotificationManager } from './ui/NotificationManager.js';
import { PauseMenu } from './ui/PauseMenu.js';
import { createPrologueScene } from './scenes/prologue/PrologueController.js';
import { CharacterCreationScene } from './scenes/level0/CharacterCreationScene.js';
import { CampusScene } from './scenes/level0/CampusScene.js';
import { BuildingInteriorScene } from './scenes/level0/BuildingInteriorScene.js';
import { registerLevel1 } from './scenes/level1/level1Bootstrap.js';
import { registerLevel2 } from './scenes/level2/level2Bootstrap.js';

function bootstrap() {
  document.addEventListener('keydown', (e) => {
    if (e.target.matches?.('input, textarea')) e.stopPropagation();
  });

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
  const challengeOverlay = new ChallengeOverlay(uiRoot);

  // Unified panels map (Developer A's panels + Developer B's MissionLogPanel checklist/tabs)
  const panels = {
    profile: new ProfilePanel(uiRoot, gameManager),
    skills: new SkillPanel(uiRoot, gameManager),
    achievements: new AchievementsPanel(uiRoot, gameManager),
    map: new MapPanel(uiRoot, gameManager),
    missions: new MissionLogPanel(uiRoot, gameManager)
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

  const isAnyPanelOpen = () => Object.values(panels).some((p) => p.isOpen);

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

  // Festive Christmas pixel snow overlay (active everywhere except realistic 3D Prologue)
  const snowLayer = document.createElement('div');
  snowLayer.className = 'xmas-snow is-hidden';
  snowLayer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 36; i += 1) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    const size = i % 3 === 0 ? 5 : 3;
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${(i * 29) % 100}%`;
    flake.style.animationDuration = `${7 + (i % 6) * 2.1}s`;
    flake.style.animationDelay = `-${(i * 1.3) % 12}s`;
    snowLayer.appendChild(flake);
  }
  uiRoot.appendChild(snowLayer);

  // Start cozy looping Christmas music on first user gesture (safe for browser autoplay rules)
  const unlockMusic = () => {
    gameManager.audio?.startMusic();
    window.removeEventListener('pointerdown', unlockMusic);
    window.removeEventListener('keydown', unlockMusic);
  };
  window.addEventListener('pointerdown', unlockMusic, { once: true });
  window.addEventListener('keydown', unlockMusic, { once: true });

  // Wire shared scene-driven UI events (Prologue, Level 0, Level 1, Level 2)
  gameManager.uiDialogueOpen = false;
  gameManager.events.on('ui:notify', ({ title, body, type, duration }) => {
    if (type === 'success') gameManager.audio.playReward();
    else if (type === 'error') gameManager.audio.playError();
    else gameManager.audio.playNotification();
    notifications.show(body, { title, type, duration });
  });

  gameManager.events.on('ui:dialogue', ({ speaker, role, text, pages, choices, onContinue }) => {
    gameManager.audio.playDialogue();
    gameManager.uiDialogueOpen = true;
    const wrappedChoices = Array.isArray(choices)
      ? choices.map((c) => ({
          ...c,
          onSelect: () => {
            gameManager.uiDialogueOpen = false;
            c.onSelect?.();
          }
        }))
      : null;
    dialogueBox.show({
      speaker,
      role,
      text,
      pages,
      choices: wrappedChoices,
      onContinue: () => {
        gameManager.uiDialogueOpen = false;
        onContinue?.();
      }
    });
  });

  gameManager.events.on('input:escape', () => {
    if (challengeOverlay.isOpen) {
      challengeOverlay.close();
      return;
    }
    if (gameManager.uiDialogueOpen || dialogueBox.isOpen) {
      dialogueBox.hide();
      gameManager.uiDialogueOpen = false;
      return;
    }
    if (isAnyPanelOpen()) {
      closeAllPanels();
      return;
    }
    gameManager.togglePause();
  });

  // Compact dev switcher bar (Prologue -> Character Creation -> Unified Campus -> National L2)
  const bar = document.createElement('div');
  bar.className = 'foundation-bar';
  bar.innerHTML = `
    <span class="foundation-tag">JUDGE SKIP</span>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="prologue">Prologue (3D)</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="create">Character</button>
    <button type="button" class="ui-btn ui-btn-sm ui-btn-primary" data-cmd="campus">Campus</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="level2">National (L2)</button>
    <button type="button" class="ui-btn ui-btn-sm" data-cmd="save">Save</button>
  `;

  const syncActiveBtn = (sceneKey) => {
    bar.querySelectorAll('button[data-cmd]').forEach((b) => b.classList.remove('is-active'));
    const map = {
      prologue: 'prologue',
      'level0-create': 'create',
      'level0-campus': 'campus',
      'level0-interior': 'campus',
      'level1-campus': 'campus',
      'level1-competition': 'campus',
      'level2-hub': 'level2',
      'finale-aura-farmer': 'level2'
    };
    const activeCmd = map[sceneKey];
    if (activeCmd) {
      bar.querySelector(`button[data-cmd="${activeCmd}"]`)?.classList.add('is-active');
    }
  };

  bar.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-cmd]');
    if (!btn) return;
    gameManager.audio.playUiClick();
    const cmd = btn.dataset.cmd;

    if (cmd === 'prologue') {
      gameManager.scenes.goTo('prologue');
    } else if (cmd === 'create') {
      gameManager.scenes.goTo('level0-create');
    } else if (cmd === 'campus') {
      gameManager.scenes.goTo('level1-campus');
    } else if (cmd === 'level2') {
      gameManager.scenes.goTo('level2-hub');
    } else if (cmd === 'save') {
      const res = gameManager.saveGame();
      notifications.show(
        res.ok ? 'Saved player state to LocalStorage.' : `Save failed: ${res.error}`,
        { type: res.ok ? 'success' : 'error', title: 'SaveSystem' }
      );
    }
  });

  uiRoot.appendChild(bar);

  gameManager.events.on('scene:changed', ({ sceneKey }) => {
    syncActiveBtn(sceneKey);
    const inPrologue = sceneKey === 'prologue';
    const inCreate = sceneKey === 'level0-create';
    const inPlayableCampus =
      sceneKey === 'level0-campus' ||
      sceneKey === 'level0-interior' ||
      sceneKey === 'level1-campus' ||
      sceneKey === 'level1-lab' ||
      sceneKey === 'level2-hub';

    hud.setVisible(!inPrologue && !inCreate);
    snowLayer.classList.toggle('is-hidden', inPrologue);
    controlsHint.classList.toggle('is-hidden', !inPlayableCampus);
    if (inPrologue || inCreate) {
      closeAllPanels();
      dialogueBox.hide();
      challengeOverlay.close();
      gameManager.uiDialogueOpen = false;
    }
  });

  gameManager.events.on('game:reset', () => {
    closeAllPanels();
    dialogueBox.hide();
    challengeOverlay.close();
    gameManager.uiDialogueOpen = false;
    gameManager.setPaused(false);
    gameManager.scenes.goTo('level0-create');
  });

  // Register Developer A scenes (3D Prologue + Level 0)
  gameManager.scenes.register('prologue', {
    engine: GAME_CONFIG.engines.THREE,
    levelId: -1,
    create: createPrologueScene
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

  // Register Developer B scenes (Level 1 Campus + Championship Finale)
  // Bridges uiHelpers to shared ui:notify / ui:dialogue event bus contracts.
  registerLevel1(gameManager, {
    notifications: {
      show: (body, opts = {}) =>
        gameManager.events.emit('ui:notify', {
          body,
          title: opts.title,
          type: opts.type,
          duration: opts.duration
        })
    },
    dialogueBox,
    challengeOverlay,
    openPanel,
    isAnyPanelOpen
  });

  // Register Level 2 — National Level & AURA FARMER Finale
  registerLevel2(gameManager);

  // Launch into Developer A's 3D Prologue main menu (offers Continue if saved;
  // Dev Switcher lets both developers jump straight to Level 0 or Level 1).
  gameManager.scenes.goTo('prologue', {}, { fade: false });

  window.__GAME__ = gameManager;
}

bootstrap();
