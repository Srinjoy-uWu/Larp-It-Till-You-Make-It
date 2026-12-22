import gsap from 'gsap';
import { GAME_CONFIG } from '../../config/gameConfig.js';
import { BedroomScene } from './BedroomScene.js';
import { PROLOGUE_AI_CHAT, PROLOGUE_TRANSITION_LINES } from './prologueDialogue.js';

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

/**
 * Orchestrates Stage B: Prologue — The First LARP.
 * Combines the realistic 3D Three.js BedroomScene with the HTML/CSS
 * Main Menu, Settings, Credits, LARPATHON notification, scripted AI chat,
 * glitch transition, and clean handoff into Level 0 via SceneManager.
 */
export function createPrologueScene({ container, gameManager, sceneManager }) {
  const bedroom = new BedroomScene(container);
  const uiRoot = gameManager.uiRoot;

  let disposed = false;
  let reducedMotion = false;
  let ambientGlow = true;
  let chatTimers = [];

  const root = document.createElement('div');
  root.className = 'prologue-root';
  root.innerHTML = `
    <!-- Scene 1: Main Menu -->
    <div class="prologue-menu" data-view="menu">
      <div class="prologue-title-block">
        <div class="prologue-eyebrow">A SATIRICAL LIFE-SIMULATION RPG</div>
        <h1 class="prologue-title">LARP IT TILL<br />YOU MAKE IT</h1>
        <p class="prologue-tagline">${GAME_CONFIG.tagline}</p>
        <div class="prologue-menu-buttons">
          <button type="button" class="p-btn p-btn-primary" data-action="start">Start Game</button>
          <button type="button" class="p-btn is-hidden" data-action="continue">Continue Save</button>
          <button type="button" class="p-btn" data-action="settings">Settings</button>
          <button type="button" class="p-btn" data-action="credits">Credits</button>
        </div>
      </div>
    </div>

    <!-- Settings Modal -->
    <div class="prologue-modal is-hidden" data-modal="settings">
      <div class="prologue-modal-card">
        <h2>Settings</h2>
        <label class="p-toggle">
          <span>Sound Effects</span>
          <input type="checkbox" data-setting="sound" ${gameManager.audio.muted ? '' : 'checked'} />
        </label>
        <label class="p-toggle">
          <span>Volume</span>
          <input type="range" min="0" max="100" value="${Math.round(gameManager.audio.volume * 100)}" data-setting="volume" />
        </label>
        <label class="p-toggle">
          <span>Ambient LED Glow</span>
          <input type="checkbox" data-setting="glow" checked />
        </label>
        <label class="p-toggle">
          <span>Reduced Motion</span>
          <input type="checkbox" data-setting="motion" />
        </label>
        <div class="p-modal-actions">
          <button type="button" class="p-btn p-btn-danger" data-action="clear-save">Clear Local Save</button>
          <button type="button" class="p-btn" data-close-modal>Close</button>
        </div>
      </div>
    </div>

    <!-- Credits Modal -->
    <div class="prologue-modal is-hidden" data-modal="credits">
      <div class="prologue-modal-card">
        <h2>Credits</h2>
        <div class="credits-list">
          <div><span>Game Title</span><strong>${GAME_CONFIG.title}</strong></div>
          <div><span>Developer A</span><strong>Prologue, Level 0 &amp; Architecture</strong></div>
          <div><span>Developer B</span><strong>Level 1 &amp; Level 2</strong></div>
          <div><span>Tech Stack</span><strong>Three.js · Phaser 3 · GSAP · Vite</strong></div>
        </div>
        <div class="p-modal-actions">
          <button type="button" class="p-btn" data-close-modal>Close</button>
        </div>
      </div>
    </div>

    <!-- Scene 2: LARPATHON Notification & Stats -->
    <div class="larpathon-banner is-hidden" data-view="larpathon">
      <div class="larpathon-kicker">LARPATHON NOTIFICATION</div>
      <div class="larpathon-msg">BUILD SOMETHING REAL.</div>
      <div class="larpathon-stats">
        <span>AURA: <b>0</b></span>
        <span>SKILLS: <b>0</b></span>
        <span>REPUTATION: <b>0</b></span>
      </div>
    </div>

    <!-- Scene 3: Scripted AI Chat Interface -->
    <div class="prologue-chat is-hidden" data-view="chat">
      <div class="chat-header">
        <span>LOCAL AI ASSISTANT</span>
        <button type="button" class="p-link-btn" data-action="skip-chat">Skip</button>
      </div>
      <div class="chat-messages" data-chat-log></div>
      <div class="chat-footer">
        <span class="chat-hint" data-chat-hint>Starting dialogue...</span>
        <button type="button" class="p-btn p-btn-sm p-btn-primary is-hidden" data-action="next-line">Continue</button>
      </div>
    </div>

    <!-- Scene 4: PROJECT INITIALIZED Overlay -->
    <div class="init-banner is-hidden" data-view="init">
      <div class="init-status">PROJECT INITIALIZED</div>
      <div class="init-title">LARP IT TILL YOU MAKE IT</div>
    </div>

    <!-- Glitch layer -->
    <div class="prologue-glitch is-hidden" data-view="glitch"></div>

    <!-- Scene 5: Fade to black + Transition Title Card -->
    <div class="prologue-blackout is-hidden" data-view="blackout">
      <div class="title-card" data-title-card></div>
    </div>
  `;

  uiRoot.appendChild(root);

  const views = {
    menu: root.querySelector('[data-view="menu"]'),
    larpathon: root.querySelector('[data-view="larpathon"]'),
    chat: root.querySelector('[data-view="chat"]'),
    init: root.querySelector('[data-view="init"]'),
    glitch: root.querySelector('[data-view="glitch"]'),
    blackout: root.querySelector('[data-view="blackout"]')
  };

  const settingsModal = root.querySelector('[data-modal="settings"]');
  const creditsModal = root.querySelector('[data-modal="credits"]');
  const continueBtn = root.querySelector('[data-action="continue"]');
  const chatLog = root.querySelector('[data-chat-log]');
  const chatHint = root.querySelector('[data-chat-hint]');
  const titleCard = root.querySelector('[data-title-card]');

  // Show Continue button if a valid Level 0 character save exists
  const savedPlayer = gameManager.player.getState();
  const hasSavedCharacter =
    savedPlayer.meta.characterCreated &&
    savedPlayer.name &&
    savedPlayer.age >= GAME_CONFIG.minPlayerAge;
  if (hasSavedCharacter) {
    continueBtn.classList.remove('is-hidden');
  }

  const clearTimers = () => {
    for (const t of chatTimers) window.clearTimeout(t);
    chatTimers = [];
  };

  const runPrologueSequence = async () => {
    if (disposed) return;
    views.menu.classList.add('is-hidden');
    settingsModal.classList.add('is-hidden');
    creditsModal.classList.add('is-hidden');

    // Scene 2: Camera approaches the desk & monitor
    await bedroom.focusDesk({ instant: reducedMotion });
    if (disposed) return;

    views.larpathon.classList.remove('is-hidden');
    gameManager.audio.playNotification();
    gsap.fromTo(views.larpathon, { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 });
    await wait(reducedMotion ? 900 : 2100);
    if (disposed) return;

    // Scene 3: Scripted AI Conversation
    bedroom.setMonitorMode('chat');
    views.chat.classList.remove('is-hidden');
    gsap.fromTo(views.chat, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 });

    let skipped = false;
    const skipBtn = root.querySelector('[data-action="skip-chat"]');
    const onSkip = () => {
      skipped = true;
    };
    skipBtn.addEventListener('click', onSkip, { once: true });

    chatLog.innerHTML = '';
    for (let i = 0; i < PROLOGUE_AI_CHAT.length; i++) {
      if (disposed || skipped) break;
      const line = PROLOGUE_AI_CHAT[i];
      const bubble = document.createElement('div');
      bubble.className = `chat-bubble is-${line.role}`;
      const label = document.createElement('span');
      label.className = 'chat-role';
      label.textContent = line.role === 'player' ? 'YOU' : 'AI';
      const text = document.createElement('p');
      text.textContent = line.text;
      bubble.append(label, text);
      chatLog.appendChild(bubble);
      chatLog.scrollTop = chatLog.scrollHeight;
      gameManager.audio.playTyping(line.role);
      chatHint.textContent = line.role === 'player' ? 'AI is thinking...' : 'Typing response...';

      await wait(reducedMotion ? 450 : 1250);
    }

    skipBtn.removeEventListener('click', onSkip);
    if (disposed) return;

    chatHint.textContent = 'Connection locked.';
    await wait(reducedMotion ? 350 : 750);
    if (disposed) return;

    // Scene 4: PROJECT INITIALIZED + glow + glitch transition
    views.chat.classList.add('is-hidden');
    views.larpathon.classList.add('is-hidden');
    views.init.classList.remove('is-hidden');
    gsap.fromTo(views.init, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5 });

    bedroom.triggerInitGlow();
    gameManager.audio.playInitSurge();
    await wait(reducedMotion ? 700 : 1500);
    if (disposed) return;

    views.glitch.classList.remove('is-hidden');
    gameManager.audio.playGlitch();
    await wait(reducedMotion ? 300 : 750);
    if (disposed) return;

    // Scene 5: Fade to black + title card -> Level 0
    views.init.classList.add('is-hidden');
    views.glitch.classList.add('is-hidden');
    views.blackout.classList.remove('is-hidden');
    gsap.fromTo(views.blackout, { opacity: 0 }, { opacity: 1, duration: 0.65 });
    await wait(650);
    if (disposed) return;

    for (const item of PROLOGUE_TRANSITION_LINES) {
      if (disposed) return;
      const el = document.createElement('div');
      el.className = item.className;
      el.textContent = item.text;
      titleCard.appendChild(el);
      gsap.fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.55 });
      await wait(reducedMotion ? 450 : 1050);
    }

    await wait(reducedMotion ? 300 : 700);
    if (disposed) return;

    gameManager.player.markPrologueCompleted();
    gameManager.achievements.unlock('first_larp');
    gameManager.saveGame();

    await sceneManager.goTo('level0-create', {}, { fade: true, duration: 0.45 });
  };

  root.addEventListener('click', (event) => {
    const closeBtn = event.target.closest('[data-close-modal]');
    if (closeBtn) {
      settingsModal.classList.add('is-hidden');
      creditsModal.classList.add('is-hidden');
      return;
    }

    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    gameManager.audio.playUiClick();
    const action = btn.dataset.action;

    if (action === 'start') {
      runPrologueSequence();
    } else if (action === 'continue') {
      sceneManager.goTo('level0-campus', { showIntro: false }, { fade: true, duration: 0.4 });
    } else if (action === 'settings') {
      creditsModal.classList.add('is-hidden');
      settingsModal.classList.remove('is-hidden');
    } else if (action === 'credits') {
      settingsModal.classList.add('is-hidden');
      creditsModal.classList.remove('is-hidden');
    } else if (action === 'clear-save') {
      gameManager.resetGame({ clearSave: true });
      continueBtn.classList.add('is-hidden');
      gameManager.events.emit('ui:notify', {
        title: 'Save Cleared',
        body: 'Local progress has been reset.',
        type: 'warning'
      });
    }
  });

  root.querySelector('[data-setting="sound"]').addEventListener('change', (e) => {
    gameManager.audio.setMuted(!e.target.checked);
    if (e.target.checked) gameManager.audio.playUiClick();
  });

  root.querySelector('[data-setting="volume"]').addEventListener('input', (e) => {
    gameManager.audio.setVolume(Number(e.target.value) / 100);
  });

  root.querySelector('[data-setting="glow"]').addEventListener('change', (e) => {
    ambientGlow = e.target.checked;
    bedroom.setAmbientGlow(ambientGlow);
  });

  root.querySelector('[data-setting="motion"]').addEventListener('change', (e) => {
    reducedMotion = e.target.checked;
  });

  return {
    dispose() {
      disposed = true;
      clearTimers();
      root.remove();
      bedroom.dispose();
    }
  };
}
