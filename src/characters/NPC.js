/**
 * Reusable NPC class for Phaser 3 top-down scenes (Level 0, Level 1, Level 2).
 * Supports stationary or patrolling NPCs, role badges, walk-cycle animation,
 * and dialogue selection that can react to player progression.
 */
export class NPC {
  constructor(scene, config, textureBaseKey) {
    this.scene = scene;
    this.config = config;
    this.textureBaseKey = textureBaseKey;
    this.dir = 1;
    this.lineIndex = 0;
    this.walkTimer = 0;
    this.walkFrame = 0;

    const initialTex = scene.textures.exists(`${textureBaseKey}_idle`)
      ? `${textureBaseKey}_idle`
      : textureBaseKey;

    this.sprite = scene.add.image(config.x, config.y, initialTex).setScale(config.scale ?? 1.35);
    this.sprite.setDepth(config.y);

    this.tag = scene.add
      .text(config.x, config.y - 30, config.name, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#f8fafc',
        backgroundColor: 'rgba(10,15,28,0.75)',
        padding: { x: 4, y: 2 }
      })
      .setOrigin(0.5)
      .setDepth(config.y + 1);
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  update(dt, deltaMs = 16) {
    const p = this.config.patrol;
    if (!p) return;

    if (p.axis === 'x') {
      this.sprite.x += p.speed * this.dir * dt;
      this.sprite.setFlipX(this.dir < 0);
      if (this.sprite.x >= p.max) this.dir = -1;
      if (this.sprite.x <= p.min) this.dir = 1;
    } else {
      this.sprite.y += p.speed * this.dir * dt;
      if (this.sprite.y >= p.max) this.dir = -1;
      if (this.sprite.y <= p.min) this.dir = 1;
    }

    this.sprite.setDepth(this.sprite.y);
    this.tag.setPosition(this.sprite.x, this.sprite.y - 30).setDepth(this.sprite.y + 1);

    this.walkTimer += deltaMs;
    if (this.walkTimer >= 210) {
      this.walkTimer = 0;
      this.walkFrame = this.walkFrame === 0 ? 1 : 0;
      const target = `${this.textureBaseKey}_${this.walkFrame === 0 ? 'walk1' : 'walk2'}`;
      if (this.scene.textures.exists(target)) {
        this.sprite.setTexture(target);
      }
    }
  }

  getNextDialogue(playerSnapshot = null) {
    if (typeof this.config.getDialogue === 'function') {
      return this.config.getDialogue(playerSnapshot);
    }
    const lines = this.config.lines || ['Hello!'];
    const text = lines[this.lineIndex % lines.length];
    this.lineIndex += 1;
    return text;
  }

  destroy() {
    this.sprite?.destroy();
    this.tag?.destroy();
  }
}
