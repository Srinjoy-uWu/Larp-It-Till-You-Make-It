/**
 * Reusable pixel-art Player controller for Phaser 3 scenes (Level 0, Level 1, Level 2).
 * Handles WASD / Arrow movement, diagonal normalization, depth sorting,
 * floating name label, and crisp alternating walk-cycle sprite animation.
 */
export class Player {
  constructor(scene, { x, y, textureBaseKey = 'char_player', name = 'You', scale = 1.4, speed = 225 }) {
    this.scene = scene;
    this.textureBaseKey = textureBaseKey;
    this.speed = speed;
    this.walkTimer = 0;
    this.walkFrame = 0;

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
        color: '#f5a623',
        backgroundColor: 'rgba(10,15,28,0.8)',
        padding: { x: 4, y: 2 }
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

    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= this.speed;
    if (this.cursors.right.isDown || this.wasd.right.isDown) vx += this.speed;
    if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= this.speed;
    if (this.cursors.down.isDown || this.wasd.down.isDown) vy += this.speed;

    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }

    this.sprite.body.setVelocity(vx, vy);
    this.sprite.setDepth(this.sprite.y);
    this.label.setPosition(this.sprite.x, this.sprite.y - 34);

    if (vx < 0) this.sprite.setFlipX(true);
    else if (vx > 0) this.sprite.setFlipX(false);

    const moving = vx !== 0 || vy !== 0;
    if (moving) {
      this.walkTimer += deltaMs;
      if (this.walkTimer >= 165) {
        this.walkTimer = 0;
        this.walkFrame = this.walkFrame === 0 ? 1 : 0;
        this.setFrame(this.walkFrame === 0 ? 'walk1' : 'walk2');
      }
    } else {
      this.walkTimer = 0;
      this.setFrame('idle');
    }

    return { moving, vx, vy };
  }

  destroy() {
    this.sprite?.destroy();
    this.label?.destroy();
  }
}
