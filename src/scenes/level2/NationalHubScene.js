import Phaser from 'phaser';
import { Player } from '../../characters/Player.js';
import { ensurePixelTextures, createCharacterTexture } from '../level0/pixelTextures.js';
import { NATIONAL_ARENAS, NATIONAL_HUB_SIZE } from '../../data/level2/nationalData.js';

const ARENA_ICONS = {
  hackathon: '</>',
  robotics_arena: '◈',
  cyber_ctf: '⛨',
  innovation_expo: '✦',
  sports_champs: '⚑',
  finale_stage: '♛'
};

/**
 * Generates crisp procedural pixel-art marble/festival tiles & props for Level 2.
 */
function ensureNationalTextures(scene) {
  if (scene.textures.exists('nat-tile-a')) return;

  // Slate-indigo marble tile A (48x48)
  const tileA = scene.make.graphics({ x: 0, y: 0, add: false });
  tileA.fillStyle(0x161f38, 1);
  tileA.fillRect(0, 0, 48, 48);
  tileA.fillStyle(0x1c2847, 1);
  tileA.fillRect(2, 2, 44, 44);
  tileA.fillStyle(0x233156, 1);
  tileA.fillRect(4, 4, 18, 18);
  tileA.fillStyle(0x131b31, 1);
  tileA.fillRect(0, 46, 48, 2);
  tileA.fillRect(46, 0, 2, 48);
  tileA.generateTexture('nat-tile-a', 48, 48);
  tileA.destroy();

  // Subtle gold-flecked marble tile B (48x48)
  const tileB = scene.make.graphics({ x: 0, y: 0, add: false });
  tileB.fillStyle(0x141d34, 1);
  tileB.fillRect(0, 0, 48, 48);
  tileB.fillStyle(0x1b2643, 1);
  tileB.fillRect(2, 2, 44, 44);
  tileB.fillStyle(0xf5a623, 0.22);
  tileB.fillRect(10, 14, 3, 3);
  tileB.fillRect(32, 28, 3, 3);
  tileB.fillStyle(0x11182c, 1);
  tileB.fillRect(0, 46, 48, 2);
  tileB.fillRect(46, 0, 2, 48);
  tileB.generateTexture('nat-tile-b', 48, 48);
  tileB.destroy();

  // Royal festival planter bush (36x32)
  const planter = scene.make.graphics({ x: 0, y: 0, add: false });
  planter.fillStyle(0x000000, 0.35);
  planter.fillEllipse(18, 27, 30, 8);
  planter.fillStyle(0x334155, 1);
  planter.fillRect(4, 16, 28, 12);
  planter.fillStyle(0xf5a623, 1);
  planter.fillRect(4, 16, 28, 3);
  planter.fillStyle(0x15803d, 1);
  planter.fillRect(6, 6, 24, 12);
  planter.fillRect(10, 2, 16, 6);
  planter.fillStyle(0x22c55e, 1);
  planter.fillRect(8, 6, 10, 6);
  planter.fillStyle(0xfde047, 1);
  planter.fillRect(11, 8, 3, 3);
  planter.fillRect(22, 10, 3, 3);
  planter.generateTexture('nat-planter', 36, 32);
  planter.destroy();

  // Festival streetlamp (18x44)
  const lamp = scene.make.graphics({ x: 0, y: 0, add: false });
  lamp.fillStyle(0x0f172a, 1);
  lamp.fillRect(6, 12, 6, 28);
  lamp.fillRect(3, 38, 12, 4);
  lamp.fillStyle(0xf5a623, 1);
  lamp.fillRect(5, 12, 8, 3);
  lamp.fillRect(4, 2, 10, 10);
  lamp.fillStyle(0xfef3c7, 1);
  lamp.fillRect(6, 4, 6, 6);
  lamp.generateTexture('nat-lamp', 18, 44);
  lamp.destroy();
}

/**
 * LEVEL 2 — NATIONAL LEVEL: Upgraded Pixel-Art National Competition Hub.
 * Styled as a grand illuminated night-festival tech & sports convention plaza
 * with marble tiles, red carpets, detailed arena pavilions, sweeping spotlights,
 * strolling spectators, festival planters, glowing lamps, and a live minimap.
 */
export class NationalHubScene extends Phaser.Scene {
  constructor() {
    super('level2-hub');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
    this.ui = this.gameManager.uiHelpers || {};
  }

  create() {
    ensurePixelTextures(this);
    ensureNationalTextures(this);

    const { width, height } = NATIONAL_HUB_SIZE;
    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.setBackgroundColor('#0c1326');

    const p = this.gameManager.player.getState();
    p.meta.lastSceneKey = 'level2-hub';
    if (!p.unlockedLevels.includes(2)) p.unlockedLevels.push(2);
    this.gameManager.achievements.unlock('l2_national_finalist');

    // 1. Textured pixel marble concourse floor
    for (let y = 0; y < height; y += 48) {
      for (let x = 0; x < width; x += 48) {
        const useGold = ((x / 48) * 7 + (y / 48) * 11) % 5 === 0;
        this.add.image(x, y, useGold ? 'nat-tile-b' : 'nat-tile-a').setOrigin(0, 0).setDepth(0);
      }
    }

    // Outer perimeter royal border
    const border = this.add.graphics().setDepth(1);
    border.lineStyle(18, 0x0b1020, 1);
    border.strokeRect(9, 9, width - 18, height - 18);
    border.lineStyle(3, 0xf5a623, 0.55);
    border.strokeRect(20, 20, width - 40, height - 40);

    // 2. Grand red-and-gold festival carpets connecting the central hub to all arenas
    this.drawWalkways(width);

    // 3. Central holographic globe / illuminated fountain centerpiece
    this.drawCenterpiece(width / 2, 460);

    // 4. Sweeping festival spotlight beams over the Grand Finale Stage
    this.drawSpotlights(720, 190);

    // 5. Arena pavilions & interaction zones
    this.obstacles = this.physics.add.staticGroup();
    this.arenaZones = [];
    for (const arena of NATIONAL_ARENAS) {
      this.drawArenaPavilion(arena);
    }

    // 6. Planters, glowing festival lamps & pennant strings
    this.drawDecorations(width);

    // 7. Ambient strolling spectators
    this.buildSpectators();

    // 8. Ambient floating gold ceremony particles
    this.buildCeremonyParticles(width, height);

    // 9. Return-to-Campus portal
    this.portalPos = { x: 720, y: 582 };
    const portalOuter = this.add.circle(this.portalPos.x, this.portalPos.y, 28, 0x38bdf8, 0.22).setDepth(4);
    portalOuter.setStrokeStyle(3, 0x38bdf8, 0.9);
    const portalInner = this.add.circle(this.portalPos.x, this.portalPos.y, 14, 0x7dd3fc, 0.5).setDepth(5);
    this.tweens.add({ targets: portalOuter, scale: 1.24, alpha: 0.45, duration: 1000, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: portalInner, scale: 0.72, alpha: 0.9, duration: 700, yoyo: true, repeat: -1 });
    this.add
      .text(this.portalPos.x, this.portalPos.y + 36, '◀ CAMPUS PORTAL [E]', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#bae6fd',
        backgroundColor: 'rgba(11,16,32,0.85)',
        padding: { x: 6, y: 2 }
      })
      .setOrigin(0.5)
      .setDepth(6);

    // 10. Player controller (reusable Player class with walk-cycle animation)
    this.playerController = new Player(this, {
      x: width / 2,
      y: 495,
      textureBaseKey: 'char_player',
      name: p.name || 'Champion',
      scale: 1.55,
      speed: 255
    });
    this.player = this.playerController.sprite;
    this.physics.add.collider(this.player, this.obstacles);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // 11. Floating prompt, progress pill & live pixel minimap
    this.promptText = this.add
      .text(0, 0, '', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#0b1020',
        backgroundColor: '#f5a623',
        padding: { x: 9, y: 4 },
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(10000)
      .setVisible(false);

    this.progressBadge = this.add
      .text(this.scale.width / 2, 82, '', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#f8fafc',
        backgroundColor: 'rgba(11,16,32,0.9)',
        padding: { x: 14, y: 5 }
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(9500);

    this.buildMinimap(width, height);
    this.refreshStatus();

    this.interactJustPressed = false;
    this.input.keyboard.on('keydown-E', () => {
      this.interactJustPressed = true;
    });

    this.ui.notifications?.show(
      'Welcome to the National Level! Win 2+ events with REAL skills to unlock the golden AURA FARMER Stage.',
      { title: 'LEVEL 2 — NATIONAL LEVEL', type: 'warning', duration: 4800 }
    );
  }

  drawWalkways(width) {
    const cx = width / 2;
    const cy = 460;
    const g = this.add.graphics().setDepth(1);

    const drawCarpet = (x1, y1, x2, y2, carpetW, color = 0x7f1d1d, trim = 0xf5a623) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const rect = this.add.rectangle((x1 + x2) / 2, (y1 + y2) / 2, len, carpetW, color, 0.92).setDepth(1);
      rect.setRotation(angle);
      rect.setStrokeStyle(3, trim, 0.9);
      // Inner gold runner stripe
      const inner = this.add.rectangle((x1 + x2) / 2, (y1 + y2) / 2, len, carpetW - 22, color, 0.5).setDepth(1);
      inner.setRotation(angle);
      inner.setStrokeStyle(1, trim, 0.45);
    };

    // Grand royal gold carpet to AURA FARMER stage
    drawCarpet(cx, cy, 720, 265, 92, 0x4c1d95, 0xf5a623);
    // Carpets to all 5 competition arenas
    drawCarpet(cx, cy, 290, 315, 58, 0x0c4a6e, 0x38bdf8);
    drawCarpet(cx, cy, 1150, 315, 58, 0x7c2d12, 0xfb923c);
    drawCarpet(cx, cy, 290, 625, 58, 0x312e81, 0xa78bfa);
    drawCarpet(cx, cy, 1150, 625, 58, 0x14532d, 0x4ade80);
    drawCarpet(cx, cy, 720, 700, 62, 0x713f12, 0xfacc15);

    // Outer concourse ring
    g.fillStyle(0x1f2b4c, 0.95);
    g.fillCircle(cx, cy, 148);
    g.lineStyle(5, 0xf5a623, 0.85);
    g.strokeCircle(cx, cy, 148);
    g.lineStyle(2, 0x38bdf8, 0.5);
    g.strokeCircle(cx, cy, 166);
  }

  drawCenterpiece(cx, cy) {
    // Soft glowing floor aura
    const glow = this.add.circle(cx, cy, 112, 0x38bdf8, 0.14).setDepth(2);
    this.tweens.add({ targets: glow, scale: 1.08, alpha: 0.24, duration: 1500, yoyo: true, repeat: -1 });

    // Inner circular stage mosaic
    const inner = this.add.circle(cx, cy, 86, 0x0f172a, 0.92).setDepth(2);
    inner.setStrokeStyle(3, 0x38bdf8, 0.8);

    // Expanding pulse ripple
    const ripple = this.add.circle(cx, cy, 28, 0xf5a623, 0.0).setDepth(3);
    ripple.setStrokeStyle(2, 0xf5a623, 0.7);
    this.tweens.add({
      targets: ripple,
      scale: 2.9,
      alpha: 0,
      duration: 2100,
      repeat: -1,
      ease: 'Quad.easeOut'
    });

    this.add
      .text(cx, cy - 6, 'NATIONAL\nCONCOURSE', {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#f5a623',
        align: 'center',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(4);
  }

  drawSpotlights(x, y) {
    for (const offset of [-90, 90]) {
      const beam = this.add.triangle(x + offset, y - 55, 0, 140, -48, 0, 48, 0, 0xfde68a, 0.1).setDepth(1);
      this.tweens.add({
        targets: beam,
        angle: offset < 0 ? 14 : -14,
        alpha: 0.18,
        duration: 2200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  drawArenaPavilion(arena) {
    const { x, y, w, h, hex, color, isFinale } = arena;
    const roofH = Math.round(h * 0.56);
    const wallH = h - roofH;

    // Ground drop shadow
    this.add.rectangle(x + 8, y + 12, w + 12, h + 6, 0x000000, 0.42).setDepth(y - 10);

    // Front glowing wall facade
    const wall = this.add.rectangle(x, y + h / 2 - wallH / 2, w, wallH, 0x1e293b).setDepth(y - 2);
    wall.setStrokeStyle(2, 0x0f172a);

    // Architectural pillars along front facade
    const pillarOffsets = [-w / 2 + 18, -w / 2 + 64, w / 2 - 64, w / 2 - 18];
    for (const ox of pillarOffsets) {
      this.add.rectangle(x + ox, y + h / 2 - wallH / 2, 12, wallH + 2, 0x334155).setDepth(y - 1);
    }

    // Lit neon glass windows
    for (const wx of [-w / 2 + 41, w / 2 - 41]) {
      this.add.rectangle(x + wx, y + h / 2 - wallH / 2, 22, wallH - 18, hex, 0.48).setDepth(y);
    }

    // Layered pitched pixel roof
    const roof = this.add.rectangle(x, y - h / 2 + roofH / 2, w + 16, roofH, isFinale ? 0x3b1f6b : 0x111827).setDepth(y + 1);
    roof.setStrokeStyle(3, hex);
    const roofCrown = this.add.rectangle(x, y - h / 2 + 12, w - 24, 18, hex, 0.25).setDepth(y + 2);
    roofCrown.setStrokeStyle(2, hex);

    // Neon trim band separating roof & facade
    this.add.rectangle(x, y - h / 2 + roofH, w + 18, 7, hex).setDepth(y + 3);

    // Glowing entrance archway + double doors
    const doorY = y + h / 2 - 16;
    const arch = this.add.rectangle(x, doorY, 48, 34, 0x090d1a).setDepth(y + 2);
    arch.setStrokeStyle(3, hex);
    const doorGlow = this.add.circle(x, doorY + 24, 24, hex, 0.22).setDepth(3);
    this.tweens.add({ targets: doorGlow, scale: 1.35, alpha: 0.42, duration: 1100, yoyo: true, repeat: -1 });

    // Iconic pixel emblem above pavilion
    this.add
      .text(x, y - h / 2 - 14, ARENA_ICONS[arena.id] || '★', {
        fontFamily: 'monospace',
        fontSize: isFinale ? '30px' : '22px',
        color,
        stroke: '#0b1020',
        strokeThickness: 5
      })
      .setOrigin(0.5)
      .setDepth(y + 5);

    // Arena title & subtitle on roof fascia
    this.add
      .text(x, y - h / 2 + roofH / 2 - 4, arena.name.toUpperCase(), {
        fontFamily: 'monospace',
        fontSize: isFinale ? '17px' : '14px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(y + 4);

    this.add
      .text(x, y - h / 2 + roofH / 2 + 16, arena.subtitle, {
        fontFamily: 'monospace',
        fontSize: '10px',
        color
      })
      .setOrigin(0.5)
      .setDepth(y + 4);

    // Dynamic status pill directly beneath the doorway
    const statusTag = this.add
      .text(x, y + h / 2 + 18, '', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#f5a623',
        backgroundColor: 'rgba(11,16,32,0.88)',
        padding: { x: 8, y: 2 }
      })
      .setOrigin(0.5)
      .setDepth(y + 5);

    const col = this.obstacles.create(x, y - 4, null).setSize(w - 8, h - 18).setVisible(false);
    col.refreshBody();

    this.arenaZones.push({
      arena,
      x,
      y: y + h / 2 + 24,
      radius: 95,
      statusTag
    });
  }

  drawDecorations(width) {
    const lampCoords = [
      [560, 355], [880, 355], [560, 565], [880, 565],
      [445, 345], [995, 345], [445, 575], [995, 575],
      [215, 420], [1225, 420], [540, 740], [900, 740]
    ];
    for (const [lx, ly] of lampCoords) {
      const pool = this.add.circle(lx, ly - 10, 42, 0xfde68a, 0.14).setDepth(2);
      this.tweens.add({ targets: pool, alpha: 0.24, duration: 1800, yoyo: true, repeat: -1 });
      this.add.image(lx, ly - 14, 'nat-lamp').setDepth(ly);
    }

    const planterCoords = [
      [510, 220], [930, 220], [120, 250], [1320, 250],
      [120, 640], [1320, 640], [490, 780], [950, 780],
      [width / 2 - 195, 460], [width / 2 + 195, 460]
    ];
    for (const [px, py] of planterCoords) {
      this.add.image(px, py, 'nat-planter').setScale(1.2).setDepth(py);
    }
  }

  buildSpectators() {
    this.spectators = [];
    const configs = [
      { id: 'spec1', color: 0x38bdf8, x: 520, y: 405, min: 450, max: 600, axis: 'x', speed: 38 },
      { id: 'spec2', color: 0xfb923c, x: 930, y: 405, min: 850, max: 1000, axis: 'x', speed: 34 },
      { id: 'spec3', color: 0xa78bfa, x: 470, y: 540, min: 390, max: 560, axis: 'x', speed: 42 },
      { id: 'spec4', color: 0x4ade80, x: 980, y: 540, min: 890, max: 1060, axis: 'x', speed: 36 },
      { id: 'spec5', color: 0xfacc15, x: 720, y: 310, min: 650, max: 790, axis: 'x', speed: 30 },
      { id: 'spec6', color: 0xf472b6, x: 290, y: 430, min: 390, max: 510, axis: 'y', speed: 28 },
      { id: 'spec7', color: 0x34d399, x: 1150, y: 470, min: 390, max: 510, axis: 'y', speed: 32 }
    ];

    for (const c of configs) {
      const texKey = createCharacterTexture(this, `char_${c.id}`, c.color, 0x0f172a);
      const sprite = this.add.image(c.x, c.y, texKey).setScale(1.25).setDepth(c.y);
      this.spectators.push({ sprite, cfg: c, dir: 1 });
    }
  }

  buildCeremonyParticles(width, height) {
    const colors = [0xf5a623, 0x38bdf8, 0xa78bfa, 0x4ade80];
    for (let i = 0; i < 36; i += 1) {
      const spark = this.add
        .circle(Math.random() * width, Math.random() * height, 2.2, colors[i % colors.length], 0.55)
        .setDepth(8);
      this.tweens.add({
        targets: spark,
        y: spark.y - (60 + Math.random() * 80),
        alpha: 0,
        duration: 2800 + Math.random() * 2200,
        repeat: -1,
        delay: Math.random() * 1400
      });
    }
  }

  buildMinimap(worldW, worldH) {
    this.mmW = 168;
    this.mmH = 108;
    this.mmX = this.scale.width - this.mmW - 14;
    this.mmY = this.scale.height - this.mmH - 64;

    const bg = this.add.graphics().setScrollFactor(0).setDepth(9400);
    bg.fillStyle(0x0b1222, 0.88);
    bg.fillRoundedRect(this.mmX, this.mmY, this.mmW, this.mmH, 6);
    bg.lineStyle(2, 0xf5a623, 0.7);
    bg.strokeRoundedRect(this.mmX, this.mmY, this.mmW, this.mmH, 6);

    const sx = this.mmW / worldW;
    const sy = this.mmH / worldH;
    for (const a of NATIONAL_ARENAS) {
      bg.fillStyle(a.hex, 0.9);
      bg.fillRect(
        this.mmX + (a.x - a.w / 2) * sx,
        this.mmY + (a.y - a.h / 2) * sy,
        Math.max(8, a.w * sx),
        Math.max(6, a.h * sy)
      );
    }

    this.mmPlayerDot = this.add
      .circle(this.mmX + this.mmW / 2, this.mmY + this.mmH / 2, 3.5, 0x38bdf8)
      .setScrollFactor(0)
      .setDepth(9401);
    this.mmPlayerDot.setStrokeStyle(1, 0xffffff);
  }

  getNationalWins() {
    return this.gameManager.player.getState().competitionResults?.nationalWins || [];
  }

  refreshStatus() {
    const wins = this.getNationalWins();
    const unlocked = wins.length >= 2;
    this.progressBadge.setText(
      `NATIONAL ARENA HUB  ·  Events Won: ${wins.length} / 2  ·  ${unlocked ? '★ FINALE READY!' : 'Win 2 events to ascend'}`
    );

    for (const z of this.arenaZones) {
      if (z.arena.isFinale) {
        z.statusTag.setText(unlocked ? '★ READY — PRESS E TO ASCEND!' : `LOCKED (${wins.length}/2 wins)`);
        z.statusTag.setColor(unlocked ? '#4ade80' : '#94a3b8');
      } else {
        const done = wins.includes(z.arena.id);
        z.statusTag.setText(done ? '✓ CHAMPION' : 'COMPETE [E]');
        z.statusTag.setColor(done ? '#4ade80' : z.arena.color);
      }
    }
  }

  update(_time, delta) {
    if (!this.player?.body) return;
    const dt = delta / 1000;

    // Move ambient spectators
    for (const sp of this.spectators) {
      const c = sp.cfg;
      if (c.axis === 'x') {
        sp.sprite.x += c.speed * sp.dir * dt;
        sp.sprite.setFlipX(sp.dir < 0);
        if (sp.sprite.x >= c.max) sp.dir = -1;
        if (sp.sprite.x <= c.min) sp.dir = 1;
      } else {
        sp.sprite.y += c.speed * sp.dir * dt;
        if (sp.sprite.y >= c.max) sp.dir = -1;
        if (sp.sprite.y <= c.min) sp.dir = 1;
      }
      sp.sprite.setDepth(sp.sprite.y);
    }

    if (this.gameManager.isPaused || this.gameManager.uiDialogueOpen || this.ui.challengeOverlay?.isOpen) {
      this.playerController.stop();
      this.interactJustPressed = false;
      return;
    }

    this.playerController.update(delta);

    // Sync minimap dot
    this.mmPlayerDot.setPosition(
      this.mmX + this.player.x * (this.mmW / NATIONAL_HUB_SIZE.width),
      this.mmY + this.player.y * (this.mmH / NATIONAL_HUB_SIZE.height)
    );

    let best = null;
    let bestDist = Infinity;

    for (const z of this.arenaZones) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, z.x, z.y);
      if (d < z.radius && d < bestDist) {
        bestDist = d;
        best = { type: 'arena', x: z.x, y: z.y, arena: z.arena, label: `Enter ${z.arena.name}` };
      }
    }

    const portalDist = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.portalPos.x,
      this.portalPos.y
    );
    if (portalDist < 62 && portalDist < bestDist) {
      best = { type: 'portal', x: this.portalPos.x, y: this.portalPos.y, label: 'Return to College Campus' };
    }

    if (best) {
      this.promptText.setText(`[E] ${best.label}`).setPosition(best.x, best.y - 38).setVisible(true);
      if (this.interactJustPressed) {
        this.interactJustPressed = false;
        this.handleInteract(best);
      }
    } else {
      this.promptText.setVisible(false);
      this.interactJustPressed = false;
    }
  }

  handleInteract(target) {
    this.gameManager.audio?.playDoor();
    if (target.type === 'portal') {
      this.sceneManager.goTo('level1-campus', { returningFromCompetition: true });
      return;
    }

    const arena = target.arena;
    if (arena.isFinale) {
      const wins = this.getNationalWins();
      if (wins.length < 2) {
        this.ui.notifications?.show(
          `Win ${2 - wins.length} more National event(s) to unlock the AURA FARMER Stage!`,
          { title: 'Finale Locked', type: 'warning' }
        );
        return;
      }
      this.sceneManager.goTo('finale-aura-farmer');
      return;
    }

    this.launchNationalChallenge(arena);
  }

  launchNationalChallenge(arena) {
    const mission = arena.mission;
    const wins = this.getNationalWins();
    const alreadyWon = wins.includes(arena.id);

    this.ui.challengeOverlay?.open({
      mission,
      domainName: arena.name,
      domainColor: arena.color,
      onPass: () => {
        const state = this.gameManager.player.getState();
        if (!state.competitionResults.nationalWins) {
          state.competitionResults.nationalWins = [];
        }
        if (!alreadyWon) {
          state.competitionResults.nationalWins.push(arena.id);
          this.gameManager.aura.add(mission.rewards.aura, `Won ${arena.name}`);
          this.gameManager.reputation.add(mission.rewards.reputation, `National Winner: ${arena.name}`);
          for (const grant of mission.rewards.skills) {
            this.gameManager.skills.addSkill(grant.domainId, grant.skillId, grant.amount, arena.name);
          }
          if (state.competitionResults.nationalWins.length >= 2) {
            this.gameManager.achievements.unlock('l2_national_champion');
            this.gameManager.audio?.playInitSurge();
            this.ui.notifications?.show(
              'AURA FARMER STAGE UNLOCKED! Head north to the golden stage and press E!',
              { title: '★ NATIONAL CHAMPION!', type: 'success', duration: 5500 }
            );
          } else {
            this.ui.notifications?.show(
              `Won ${arena.name}! +${mission.rewards.aura} Aura, +${mission.rewards.reputation} Rep`,
              { title: 'Victory!', type: 'success', duration: 4500 }
            );
          }
          this.gameManager.saveGame();
        } else {
          this.ui.notifications?.show(`Practice round cleared at ${arena.name}!`, {
            title: 'Practice',
            type: 'info'
          });
        }
        this.refreshStatus();
      },
      onFail: () => {
        this.ui.notifications?.show('Review the national brief and retry!', {
          title: 'Keep Going',
          type: 'warning'
        });
      }
    });
  }
}
