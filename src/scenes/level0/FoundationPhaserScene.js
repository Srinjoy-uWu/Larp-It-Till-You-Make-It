import Phaser from 'phaser';

/**
 * Minimal Phaser 3 foundation probe scene.
 * Proves the SceneManager can hand off from Three.js to Phaser 3 and pass
 * the shared GameManager into `init(data)` before Stage C (Level 0 Campus).
 */
export class FoundationPhaserScene extends Phaser.Scene {
  constructor() {
    super('foundation-phaser');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor('#0f172a');

    // Simple pixel-style tile grid background
    const g = this.add.graphics();
    g.lineStyle(1, 0x1e293b, 1);
    for (let x = 0; x <= width; x += 64) {
      g.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y <= height; y += 64) {
      g.lineBetween(0, y, width, y);
    }

    this.add
      .text(width / 2, height / 2 - 48, 'PHASER 3 ENGINE READY', {
        fontFamily: 'monospace',
        fontSize: '36px',
        color: '#f5a623'
      })
      .setOrigin(0.5);

    this.add
      .text(
        width / 2,
        height / 2 + 4,
        'Level 0 pixel-art campus will replace this scene in Stage C.\nUse WASD / Arrow Keys to move the test square.',
        {
          fontFamily: 'monospace',
          fontSize: '18px',
          color: '#cbd5e1',
          align: 'center'
        }
      )
      .setOrigin(0.5);

    this.avatar = this.add.rectangle(width / 2, height / 2 + 110, 32, 32, 0x38bdf8);
    this.physics.add.existing(this.avatar);
    this.avatar.body.setCollideWorldBounds(true);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });
  }

  update() {
    if (!this.avatar?.body) return;
    const speed = 220;
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= speed;
    if (this.cursors.right.isDown || this.wasd.right.isDown) vx += speed;
    if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= speed;
    if (this.cursors.down.isDown || this.wasd.down.isDown) vy += speed;

    this.avatar.body.setVelocity(vx, vy);
  }
}
