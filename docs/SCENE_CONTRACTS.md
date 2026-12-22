# Scene Contracts

`SceneManager` (`src/core/SceneManager.js`) coordinates both Three.js and Phaser 3 scenes.

## Registering a Three.js Scene (Prologue only)

```js
gameManager.scenes.register('prologue-bedroom', {
  engine: 'three',
  levelId: -1,
  create: ({ container, gameManager, sceneManager, payload }) => {
    // Mount WebGLRenderer into `container`
    return {
      dispose() {
        // Cancel RAF, remove listeners, dispose geometries/materials/renderer
      }
    };
  }
});
```

## Registering a Phaser 3 Scene (Level 0, Level 1, Level 2)

```js
import Phaser from 'phaser';

export class ClubScene extends Phaser.Scene {
  constructor() {
    super('level1-club');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
    this.payload = data.payload;
  }

  create() {
    // Use this.gameManager.aura, skills, missions, reputation, saveGame(), etc.
  }
}

gameManager.scenes.register('level1-club', {
  engine: 'phaser',
  levelId: 1,
  sceneClass: ClubScene
});
```

## Transitioning Between Scenes

```js
await gameManager.scenes.goTo('level1-club', { clubId: 'webDevelopment' });
```

`SceneManager` fades `#transition-overlay`, disposes the previous engine if switching engines, updates `player.currentLevel` when `levelId >= 0`, starts the target scene, and emits `scene:changed`.
