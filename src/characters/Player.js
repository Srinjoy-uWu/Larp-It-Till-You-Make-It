/**
 * Reusable smooth pixel-art Player controller for Phaser 3 scenes.
 * Features responsive acceleration/deceleration damping, diagonal normalization,
 * depth sorting, alternating walk-cycle frames, and crisp snow footstep SFX.
 */
export class Player {
  constructor(scene, { x, y, textureBaseKey = 'char_player', name = 'You', scale = 1.4, speed = 235 }) {
    this.scene = scene;
    this.textureBaseKey = textureBaseKey;
    this.speed = speed;
    this.walkTimer = 0;
    this.walkFrame = 0;
    this.curVx = 0;
    this.curVy = 0;

    const initialTex = scene.textures.exists(`${textureBaseKey}_idle`)
      ? `${textureBaseKey}_idle`
      : textureBaseKey;

    this.sprite = scene.physics.add.sprite(x, y, initialTex).setScale(scale);
    this.sprite.body.setSize(18, 14).setOffset(3, 18);
    this.sprite.setCollideWorldBounds(true);

    this.label = scene.add
      .text(x, y - 34, name, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#fef3c7',
        backgroundColor: 'rgba(43, 27, 22, 0.88)',
        padding: { x: 5, y: 2 }
      })
      .setOrigin(0.5)
      .setDepth(9999);

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.wasd = scene.input.keyboard.addKeys({
      up: 'W',
      down: 'S',
      left: 'A',
      right: 'D'
    });
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  stop() {
    this.curVx = 0;
    this.curVy = 0;
    this.sprite.body?.setVelocity(0, 0);
    this.setFrame('idle');
  }

  setFrame(mode) {
    const target = `${this.textureBaseKey}_${mode}`;
    if (this.scene.textures.exists(target) && this.sprite.texture.key !== target) {
      this.sprite.setTexture(target);
    }
  }

  update(deltaMs = 16) {
    if (!this.sprite?.body) return { moving: false, vx: 0, vy: 0 };

    let targetVx = 0;
    let targetVy = 0;

    if (this.cursors.left.isDown || this.wasd.left.isDown) targetVx -= this.speed;
    if (this.cursors.right.isDown || this.wasd.right.isDown) targetVx += this.speed;
    if (this.cursors.up.isDown || this.wasd.up.isDown) targetVy -= this.speed;
    if (this.cursors.down.isDown || this.wasd.down.isDown) targetVy += this.speed;

    if (targetVx !== 0 && targetVy !== 0) {
      targetVx *= 0.7071;
      targetVy *= 0.7071;
    }

    // Smooth acceleration/deceleration curve (frame-rate independent)
    const smooth = 1 - Math.exp(-deltaMs * 0.018);
    this.curVx += (targetVx - this.curVx) * smooth;
    this.curVy += (targetVy - this.curVy) * smooth;

    if (Math.abs(this.curVx) < 3) this.curVx = 0;
    if (Math.abs(this.curVy) < 3) this.curVy = 0;

    this.sprite.body.setVelocity(this.curVx, this.curVy);
    this.sprite.setDepth(this.sprite.y);
    this.label.setPosition(this.sprite.x, this.sprite.y - 34);

    if (targetVx < 0) this.sprite.setFlipX(true);
    else if (targetVx > 0) this.sprite.setFlipX(false);

    const moving = Math.hypot(this.curVx, this.curVy) > 18;
    if (moving) {
      this.scene.gameManager?.audio?.playStep();
      this.walkTimer += deltaMs;
      if (this.walkTimer >= 155) {
        this.walkTimer = 0;
        this.walkFrame = this.walkFrame === 0 ? 1 : 0;
        this.setFrame(this.walkFrame === 0 ? 'walk1' : 'walk2');
      }
    } else {
      this.walkTimer = 0;
      this.setFrame('idle');
    }

    return { moving, vx: this.curVx, vy: this.curVy };
  }

  destroy() {
    this.sprite?.destroy();
    this.label?.destroy();
  }
}
