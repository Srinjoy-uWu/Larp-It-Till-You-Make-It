import Phaser from 'phaser';
import { ensurePixelTextures, createCharacterTexture } from './pixelTextures.js';

const THEME_COLORS = {
  webdev: { floor: 0x162436, wall: 0x0f4c75, accent: 0x38bdf8 },
  robotics: { floor: 0x261d17, wall: 0x7c2d12, accent: 0xfb923c },
  cybersec: { floor: 0x17142b, wall: 0x312e81, accent: 0xa78bfa },
  gym: { floor: 0x18261f, wall: 0x14532d, accent: 0x4ade80 },
  library: { floor: 0x2b241c, wall: 0x2c4a3e, accent: 0x4ade80 },
  canteen: { floor: 0x2e211b, wall: 0x7c3aed, accent: 0xfb923c },
  lab: { floor: 0x16202e, wall: 0x1e3a5f, accent: 0x38bdf8 },
  auditorium: { floor: 0x2a1424, wall: 0x5b2147, accent: 0xfbbf24 },
  hall: { floor: 0x242834, wall: 0x3b4259, accent: 0xf5a623 }
};

/**
 * Reusable pixel-art building interior scene for Level 0.
 * Keeps every campus building enterable and gives Developer B a clean
 * anchor point to connect Level 1 club scenes and missions.
 */
export class BuildingInteriorScene extends Phaser.Scene {
  constructor() {
    super('level0-interior');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
    this.payload = data.payload || {};
    this.building = this.payload.building;
    this.returnPos = this.payload.returnPos;
  }

  create() {
    ensurePixelTextures(this);
    const { width, height } = this.scale;
    const theme = THEME_COLORS[this.building?.interiorTheme] || THEME_COLORS.hall;

    this.cameras.main.setBackgroundColor('#090d16');

    const roomW = 860;
    const roomH = 470;
    const left = (width - roomW) / 2;
    const top = (height - roomH) / 2 + 12;

    // Floor & wall
    this.add.rectangle(width / 2, top + roomH / 2, roomW, roomH, theme.floor).setStrokeStyle(4, theme.accent);
    this.add.rectangle(width / 2, top + 46, roomW, 92, theme.wall).setStrokeStyle(2, 0x0f172a);

    // Subtle pixel floor grid
    const g = this.add.graphics();
    g.lineStyle(1, 0xffffff, 0.05);
    for (let x = left; x <= left + roomW; x += 48) {
      g.lineBetween(x, top + 92, x, top + roomH);
    }
    for (let y = top + 92; y <= top + roomH; y += 48) {
      g.lineBetween(left, y, left + roomW, y);
    }

    // Room title banner
    this.add
      .text(width / 2, top + 44, (this.building?.name || 'Building Interior').toUpperCase(), {
        fontFamily: 'monospace',
        fontSize: '24px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    // Decorative desks / props
    for (const dx of [-270, -150, 150, 270]) {
      this.add.rectangle(width / 2 + dx, top + 190, 92, 36, 0x475569).setStrokeStyle(2, theme.accent);
      this.add.rectangle(width / 2 + dx, top + 186, 36, 14, 0x0f172a).setStrokeStyle(1, theme.accent);
    }

    // Exit rug at bottom center
    this.exitZone = { x: width / 2, y: top + roomH - 22 };
    this.add.rectangle(this.exitZone.x, this.exitZone.y, 110, 26, theme.accent, 0.85);
    this.add
      .text(this.exitZone.x, this.exitZone.y, 'EXIT [E]', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#0b1020',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    // Interior NPC
    const npcDef = this.building?.interiorNpc;
    this.npcPos = { x: width / 2, y: top + 148 };
    if (npcDef) {
      const texKey = createCharacterTexture(
        this,
        `char_int_${this.building.id}`,
        npcDef.color,
        0x1e293b
      );
      this.add.image(this.npcPos.x, this.npcPos.y, texKey).setScale(1.8);
      this.add
        .text(this.npcPos.x, this.npcPos.y - 38, `${npcDef.name}`, {
          fontFamily: 'monospace',
          fontSize: '13px',
          color: '#f8fafc',
          backgroundColor: 'rgba(10,15,28,0.82)',
          padding: { x: 6, y: 2 }
        })
        .setOrigin(0.5);
    }

    // Player
    this.player = this.physics.add.sprite(this.exitZone.x, this.exitZone.y - 54, 'char_player').setScale(1.7);
    this.physics.world.setBounds(left + 20, top + 104, roomW - 40, roomH - 120);
    this.player.setCollideWorldBounds(true);

    this.promptText = this.add
      .text(0, 0, '', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#0b1020',
        backgroundColor: '#f5a623',
        padding: { x: 8, y: 4 }
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });

    this.interactJustPressed = false;
    this.input.keyboard.on('keydown-E', () => {
      this.interactJustPressed = true;
    });

    this.lineIndex = 0;
  }

  update() {
    if (!this.player?.body) return;

    if (this.gameManager.isPaused || this.gameManager.uiDialogueOpen) {
      this.player.body.setVelocity(0, 0);
      this.interactJustPressed = false;
      return;
    }

    const speed = 210;
    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= speed;
    if (this.cursors.right.isDown || this.wasd.right.isDown) vx += speed;
    if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= speed;
    if (this.cursors.down.isDown || this.wasd.down.isDown) vy += speed;
    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }
    this.player.body.setVelocity(vx, vy);

    const distExit = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.exitZone.x,
      this.exitZone.y
    );
    const distNpc = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.npcPos.x,
      this.npcPos.y
    );

    if (distExit < 72) {
      this.promptText.setText('Press E to return to Campus').setPosition(this.exitZone.x, this.exitZone.y - 34).setVisible(true);
      if (this.interactJustPressed) {
        this.interactJustPressed = false;
        this.sceneManager.goTo('level0-campus', { returnPos: this.returnPos });
      }
    } else if (this.building?.interiorNpc && distNpc < 92) {
      this.promptText
        .setText(`Press E to talk to ${this.building.interiorNpc.name}`)
        .setPosition(this.npcPos.x, this.npcPos.y - 60)
        .setVisible(true);
      if (this.interactJustPressed) {
        this.interactJustPressed = false;
        const lines = this.building.interiorNpc.lines;
        const text = lines[this.lineIndex % lines.length];
        this.lineIndex += 1;
        const canEnterLevel1 =
          Boolean(this.building?.domainId) && this.sceneManager.registry.has('level1-campus');
        const dialoguePayload = {
          speaker: `${this.building.interiorNpc.name} · ${this.building.interiorNpc.role}`,
          text
        };

        if (canEnterLevel1) {
          dialoguePayload.choices = [
            {
              label: 'Start Level 1 — The Imposter ▸',
              primary: true,
              onSelect: () => {
                if (!this.gameManager.missions.isCompleted('level0_explore_webdev')) {
                  this.gameManager.missions.completeMission('level0_explore_webdev');
                }
                this.gameManager.saveGame();
                this.sceneManager.goTo('level1-campus', {
                  fromLevel0: true,
                  focusDomain: this.building.domainId
                });
              }
            },
            { label: 'Keep exploring Level 0' }
          ];
        }

        this.gameManager.events.emit('ui:dialogue', dialoguePayload);
      }
    } else {
      this.promptText.setVisible(false);
      this.interactJustPressed = false;
    }
  }
}
