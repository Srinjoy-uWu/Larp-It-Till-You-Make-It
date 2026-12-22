import gsap from 'gsap';
import { GAME_CONFIG } from '../config/gameConfig.js';

/**
 * Coordinates hybrid Three.js (Prologue) and Phaser 3 (Level 0+) scenes.
 *
 * Scene Registration Contract:
 *
 * 1. Three.js scene entry:
 *    sceneManager.register('prologue-demo', {
 *      engine: 'three',
 *      levelId: -1,
 *      create: ({ container, gameManager, sceneManager, payload }) => ({
 *        dispose() { ... } // optional cleanup hook
 *      })
 *    });
 *
 * 2. Phaser 3 scene entry:
 *    sceneManager.register('level0-demo', {
 *      engine: 'phaser',
 *      levelId: 0,
 *      sceneClass: MyPhaserScene // must extend Phaser.Scene
 *    });
 *
 * Phaser scenes receive `{ gameManager, sceneManager, payload }` via `init(data)`.
 */
export class SceneManager {
  constructor({ threeContainer, phaserContainer, transitionOverlay, gameManager, eventBus }) {
    this.threeContainer = threeContainer;
    this.phaserContainer = phaserContainer;
    this.transitionOverlay = transitionOverlay;
    this.gameManager = gameManager;
    this.events = eventBus;

    this.registry = new Map();
    this.currentSceneKey = null;
    this.currentEngine = null;
    this.activeThreeInstance = null;
    this.phaserGame = null;
    this.isTransitioning = false;
  }

  register(key, definition) {
    if (!key || !definition || !definition.engine) {
      throw new Error('[SceneManager] Scene requires a key and engine ("three" | "phaser").');
    }
    this.registry.set(key, { key, ...definition });
  }

  getRegisteredScenes() {
    return [...this.registry.keys()];
  }

  getCurrentSceneKey() {
    return this.currentSceneKey;
  }

  getCurrentEngine() {
    return this.currentEngine;
  }

  async ensurePhaserGame() {
    if (this.phaserGame) return this.phaserGame;

    const PhaserModule = await import('phaser');
    const Phaser = PhaserModule.default || PhaserModule;

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: this.phaserContainer,
      width: GAME_CONFIG.defaultResolution.width,
      height: GAME_CONFIG.defaultResolution.height,
      backgroundColor: '#0e1320',
      pixelArt: true,
      roundPixels: true,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0 },
          debug: false
        }
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      scene: []
    });

    return this.phaserGame;
  }

  async goTo(key, payload = {}, options = {}) {
    const definition = this.registry.get(key);
    if (!definition) {
      throw new Error(`[SceneManager] Scene "${key}" is not registered.`);
    }
    if (this.isTransitioning) return false;
    this.isTransitioning = true;

    const fade = options.fade !== false;
    const duration = options.duration ?? 0.35;

    try {
      if (fade && this.transitionOverlay) {
        await gsap.to(this.transitionOverlay, { opacity: 1, duration, ease: 'power2.out' });
      }

      this.events.emit('scene:beforeChange', {
        from: this.currentSceneKey,
        to: key,
        engine: definition.engine
      });

      this.teardownCurrentScene(definition.engine);

      if (typeof definition.levelId === 'number' && definition.levelId >= 0) {
        this.gameManager.player.setCurrentLevel(definition.levelId);
      }

      if (definition.engine === GAME_CONFIG.engines.THREE) {
        this.setVisibleEngine(GAME_CONFIG.engines.THREE);
        this.activeThreeInstance = await definition.create({
          container: this.threeContainer,
          gameManager: this.gameManager,
          sceneManager: this,
          payload
        });
      } else if (definition.engine === GAME_CONFIG.engines.PHASER) {
        this.setVisibleEngine(GAME_CONFIG.engines.PHASER);
        const game = await this.ensurePhaserGame();
        if (!game.scene.keys[key]) {
          game.scene.add(key, definition.sceneClass, false);
        }
        for (const active of game.scene.getScenes(true)) {
          if (active.scene.key !== key) {
            game.scene.stop(active.scene.key);
          }
        }
        game.scene.start(key, {
          gameManager: this.gameManager,
          sceneManager: this,
          payload
        });
      } else {
        throw new Error(`[SceneManager] Unsupported engine: ${definition.engine}`);
      }

      this.currentSceneKey = key;
      this.currentEngine = definition.engine;

      this.events.emit('scene:changed', {
        sceneKey: key,
        engine: definition.engine,
        payload
      });

      if (fade && this.transitionOverlay) {
        await gsap.to(this.transitionOverlay, { opacity: 0, duration, ease: 'power2.in' });
      }
      return true;
    } finally {
      this.isTransitioning = false;
    }
  }

  teardownCurrentScene(nextEngine) {
    if (this.currentEngine === GAME_CONFIG.engines.THREE && this.activeThreeInstance) {
      if (typeof this.activeThreeInstance.dispose === 'function') {
        this.activeThreeInstance.dispose();
      }
      this.activeThreeInstance = null;
      this.threeContainer.innerHTML = '';
    }

    if (
      this.currentEngine === GAME_CONFIG.engines.PHASER &&
      nextEngine !== GAME_CONFIG.engines.PHASER &&
      this.phaserGame
    ) {
      for (const active of this.phaserGame.scene.getScenes(true)) {
        this.phaserGame.scene.stop(active.scene.key);
      }
    }
  }

  setVisibleEngine(engine) {
    const showThree = engine === GAME_CONFIG.engines.THREE;
    this.threeContainer.classList.toggle('is-active', showThree);
    this.phaserContainer.classList.toggle('is-active', !showThree);
  }

  destroy() {
    this.teardownCurrentScene(null);
    if (this.phaserGame) {
      this.phaserGame.destroy(true);
      this.phaserGame = null;
    }
  }
}
