import Phaser from 'phaser';
import {
  CAMPUS_WORLD,
  CAMPUS_BUILDINGS,
  CAMPUS_SIGNBOARDS,
  CAMPUS_NPCS,
  CAMPUS_TREES,
  CAMPUS_BENCHES,
  CAMPUS_LAMPS,
  LEVEL0_MISSION_DEFS
} from './campusData.js';
import { ensurePixelTextures, createCharacterTexture } from './pixelTextures.js';

/**
 * LEVEL 0 — SCENE 2: COLLEGE CAMPUS
 *
 * Explorable top-down pixel-art campus with all 11 locations, NPCs,
 * signboards, benches, trees, lamps, collisions, camera follow,
 * E-key interaction, and the introductory notification sequence.
 */
export class CampusScene extends Phaser.Scene {
  constructor() {
    super('level0-campus');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
    this.payload = data.payload || {};
    this.showIntro = Boolean(this.payload.showIntro);
    this.returnPos = this.payload.returnPos || null;
  }

  create() {
    ensurePixelTextures(this);

    // Register Level 0 starter mission idempotently
    for (const m of LEVEL0_MISSION_DEFS) {
      if (!this.gameManager.missions.getMission(m.id)) {
        this.gameManager.missions.registerMission(m);
      }
    }

    const { width, height } = CAMPUS_WORLD;
    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.setBackgroundColor('#244a31');

    // 1. Ground tiles (grass)
    this.add.tileSprite(width / 2, height / 2, width, height, 'tile_grass').setDepth(0);

    // 2. Cobblestone walkways connecting all 11 locations
    this.drawWalkways();

    // 3. Static collision group for buildings & landmarks
    this.obstacles = this.physics.add.staticGroup();
    this.interactables = [];

    // 4. Render all 11 buildings/landmarks
    for (const b of CAMPUS_BUILDINGS) {
      if (b.id === 'sports_ground') {
        this.drawSportsGround(b);
      } else if (b.id === 'main_gate') {
        this.drawMainGate(b);
      } else {
        this.drawBuilding(b);
      }
    }

    // 5. Central campus plaza fountain
    this.drawFountain(1120, 890);

    // 6. Benches, lamps, signboards, trees
    for (const bench of CAMPUS_BENCHES) {
      const sprite = this.add.image(bench.x, bench.y, 'prop_bench').setDepth(bench.y);
      const zone = this.obstacles.create(bench.x, bench.y, null).setSize(38, 12).setVisible(false);
      zone.refreshBody();
      sprite.setScale(1.1);
    }

    for (const lamp of CAMPUS_LAMPS) {
      this.add.image(lamp.x, lamp.y - 12, 'prop_lamp').setDepth(lamp.y);
      const glow = this.add.circle(lamp.x, lamp.y - 22, 26, 0xfde68a, 0.14).setDepth(lamp.y - 1);
      this.tweens.add({
        targets: glow,
        alpha: 0.24,
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    for (const sign of CAMPUS_SIGNBOARDS) {
      this.add.image(sign.x, sign.y, 'prop_sign').setDepth(sign.y);
      this.interactables.push({
        type: 'sign',
        x: sign.x,
        y: sign.y,
        radius: 56,
        prompt: `Press E to read ${sign.title}`,
        data: sign
      });
    }

    for (const t of CAMPUS_TREES) {
      const tree = this.add.image(t.x, t.y - 16, 'prop_tree').setDepth(t.y).setScale(1.25);
      this.tweens.add({
        targets: tree,
        x: t.x + 1.5,
        duration: 2400 + (t.x % 700),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    // 7. NPCs (stationary and patrolling)
    this.npcs = [];
    for (const npcDef of CAMPUS_NPCS) {
      const texKey = createCharacterTexture(this, `char_${npcDef.id}`, npcDef.shirtColor, 0x1e293b);
      const sprite = this.add.image(npcDef.x, npcDef.y, texKey).setScale(1.35).setDepth(npcDef.y);
      const tag = this.add
        .text(npcDef.x, npcDef.y - 30, npcDef.name, {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: '#f8fafc',
          backgroundColor: 'rgba(10,15,28,0.75)',
          padding: { x: 4, y: 2 }
        })
        .setOrigin(0.5)
        .setDepth(npcDef.y + 1);

      const npcObj = {
        def: npcDef,
        sprite,
        tag,
        dir: 1
      };
      this.npcs.push(npcObj);
      this.interactables.push({
        type: 'npc',
        x: npcDef.x,
        y: npcDef.y,
        radius: 62,
        prompt: `Press E to talk to ${npcDef.name}`,
        data: npcDef,
        ref: npcObj
      });
    }

    // 8. Player
    const spawn = this.returnPos || CAMPUS_WORLD.spawn;
    this.player = this.physics.add.sprite(spawn.x, spawn.y, 'char_player').setScale(1.4);
    this.player.body.setSize(18, 14).setOffset(3, 18);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.obstacles);

    this.playerLabel = this.add
      .text(spawn.x, spawn.y - 34, this.gameManager.player.getState().name || 'You', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#f5a623',
        backgroundColor: 'rgba(10,15,28,0.8)',
        padding: { x: 4, y: 2 }
      })
      .setOrigin(0.5)
      .setDepth(9999);

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // 9. Interaction prompt banner floating above nearest target
    this.promptText = this.add
      .text(0, 0, '', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#0b1020',
        backgroundColor: '#f5a623',
        padding: { x: 8, y: 4 }
      })
      .setOrigin(0.5)
      .setDepth(10000)
      .setVisible(false);

    // 10. Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      interact: Phaser.Input.Keyboard.KeyCodes.E
    });

    this.interactJustPressed = false;
    this.input.keyboard.on('keydown-E', () => {
      this.interactJustPressed = true;
    });

    this.nearestTarget = null;
    this.lastEmitTime = 0;

    // 11. Intro sequence & Web Dev Club mission pointer
    if (this.showIntro) {
      this.playIntroSequence();
    } else if (!this.gameManager.missions.isCompleted('level0_explore_webdev')) {
      this.gameManager.missions.startMission('level0_explore_webdev');
    }

    this.gameManager.events.emit('campus:playerMoved', { x: spawn.x, y: spawn.y });
  }

  drawWalkways() {
    // Vertical central spine from Main Gate to Auditorium
    this.add.tileSprite(1120, 880, 128, 1240, 'tile_path').setDepth(1);
    // Upper horizontal avenue (Library <-> Main Building <-> Canteen)
    this.add.tileSprite(1120, 690, 1420, 96, 'tile_path').setDepth(1);
    // Middle horizontal avenue (CS Lab <-> Plaza <-> Cybersec)
    this.add.tileSprite(1120, 1020, 1420, 96, 'tile_path').setDepth(1);
    // Lower avenue connecting Gym, Web Dev Club, Robotics Club, Sports Ground
    this.add.tileSprite(1120, 1300, 1780, 96, 'tile_path').setDepth(1);
    // West & East connectors
    this.add.tileSprite(560, 980, 80, 640, 'tile_path').setDepth(1);
    this.add.tileSprite(1680, 980, 80, 640, 'tile_path').setDepth(1);
  }

  drawFountain(x, y) {
    const base = this.add.circle(x, y, 56, 0x94a3b8).setDepth(2);
    base.setStrokeStyle(4, 0x475569);
    this.add.circle(x, y, 42, 0x38bdf8, 0.85).setDepth(3);
    const ripple = this.add.circle(x, y, 16, 0xe0f2fe, 0.65).setDepth(4);
    this.tweens.add({
      targets: ripple,
      scale: 2.2,
      alpha: 0,
      duration: 1800,
      repeat: -1,
      ease: 'Quad.easeOut'
    });
    const col = this.obstacles.create(x, y, null).setSize(96, 80).setVisible(false);
    col.refreshBody();
  }

  drawMainGate(b) {
    const leftPillar = this.add.rectangle(b.x - b.w / 2 + 24, b.y, 48, b.h, b.wallColor).setDepth(b.y);
    leftPillar.setStrokeStyle(3, 0x1e293b);
    const rightPillar = this.add.rectangle(b.x + b.w / 2 - 24, b.y, 48, b.h, b.wallColor).setDepth(b.y);
    rightPillar.setStrokeStyle(3, 0x1e293b);

    this.add.rectangle(b.x, b.y - 24, b.w, 24, b.roofColor).setDepth(b.y + 1).setStrokeStyle(2, b.accentColor);
    this.add
      .text(b.x, b.y - 24, 'MAIN GATE', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#f5a623'
      })
      .setOrigin(0.5)
      .setDepth(b.y + 2);

    this.interactables.push({
      type: 'sign',
      x: b.x,
      y: b.y - 40,
      radius: 80,
      prompt: 'Press E to inspect Main Gate',
      data: { title: b.name, text: b.description }
    });
  }

  drawSportsGround(b) {
    // Track outline
    const track = this.add.rectangle(b.x, b.y, b.w, b.h, 0x9a3412).setDepth(2);
    track.setStrokeStyle(4, 0xf8fafc);
    // Inner turf field
    const turf = this.add.rectangle(b.x, b.y, b.w - 58, b.h - 58, 0x15803d).setDepth(3);
    turf.setStrokeStyle(3, 0xffffff);
    // Center line & circle
    this.add.rectangle(b.x, b.y, 3, b.h - 58, 0xffffff).setDepth(4);
    this.add.circle(b.x, b.y, 26, 0x15803d).setDepth(4).setStrokeStyle(3, 0xffffff);

    this.add
      .text(b.x, b.y - b.h / 2 - 18, b.shortName, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#facc15',
        backgroundColor: 'rgba(10,15,28,0.82)',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.interactables.push({
      type: 'sign',
      x: b.x - b.w / 2 + 10,
      y: b.y,
      radius: 90,
      prompt: 'Press E to inspect Sports Ground',
      data: { title: b.name, text: b.description }
    });
  }

  drawBuilding(b) {
    const halfH = b.h / 2;
    const roofH = Math.round(b.h * 0.62);
    const wallH = b.h - roofH;

    // Ground shadow
    this.add.rectangle(b.x + 8, b.y + 10, b.w + 8, b.h + 4, 0x000000, 0.3).setDepth(5);

    // Front wall
    const wall = this.add
      .rectangle(b.x, b.y + halfH - wallH / 2, b.w, wallH, b.wallColor)
      .setDepth(b.y - 2);
    wall.setStrokeStyle(2, 0x1e293b);

    // Roof
    const roof = this.add
      .rectangle(b.x, b.y - halfH + roofH / 2, b.w + 10, roofH, b.roofColor)
      .setDepth(b.y - 1);
    roof.setStrokeStyle(3, 0x0f172a);

    // Accent trim
    this.add.rectangle(b.x, b.y - halfH + roofH - 4, b.w + 10, 6, b.accentColor).setDepth(b.y);

    // Pixel windows
    const winCount = Math.max(2, Math.floor((b.w - 90) / 56));
    for (let i = 0; i < winCount; i++) {
      const offsetX = -((winCount - 1) * 56) / 2 + i * 56;
      if (Math.abs(offsetX) < 34) continue; // leave door space
      this.add
        .rectangle(b.x + offsetX, b.y + halfH - wallH / 2, 22, 20, 0x0f172a)
        .setDepth(b.y)
        .setStrokeStyle(2, b.accentColor);
    }

    // Door
    const doorY = b.y + halfH - 18;
    this.add
      .rectangle(b.x, doorY, 34, 36, 0x3b2a1e)
      .setDepth(b.y + 1)
      .setStrokeStyle(2, b.accentColor);

    // Sign banner
    this.add
      .text(b.x, b.y - halfH + roofH / 2 - 4, b.shortName, {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(b.y + 2);

    // Starter club pulsing beacon arrow
    if (b.isStarterClub) {
      const arrow = this.add.image(b.x, b.y + halfH + 18, 'ui_arrow').setScale(1.6).setDepth(b.y + 5);
      this.tweens.add({
        targets: arrow,
        y: b.y + halfH + 6,
        duration: 550,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    // Solid collision box (slightly shorter than roof for cozy overlap)
    const collider = this.obstacles.create(b.x, b.y + 8, null).setSize(b.w - 8, b.h - 24).setVisible(false);
    collider.refreshBody();

    if (b.enterable) {
      this.interactables.push({
        type: 'building',
        x: b.x,
        y: b.y + halfH + 12,
        radius: 64,
        prompt: `Press E to enter ${b.name}`,
        data: b
      });
    }
  }

  playIntroSequence() {
    this.gameManager.missions.startMission('level0_explore_webdev');

    const lines = [
      { title: 'Welcome to College!', body: 'Want to build a project? Want to become somebody?', type: 'info', delay: 200 },
      { title: 'Reality Check', body: 'Unfortunately, you currently have zero skills.', type: 'warning', delay: 1900 },
      { title: 'TIME TO LARP.', body: 'Head west to the Web Development Club (yellow arrow) and press E to enter.', type: 'success', delay: 3700 }
    ];

    for (const item of lines) {
      this.time.delayedCall(item.delay, () => {
        this.gameManager.events.emit('ui:notify', item);
      });
    }
  }

  update(time, delta) {
    if (!this.player?.body) return;

    const dt = delta / 1000;

    // Pause player movement while paused or dialogue open
    if (this.gameManager.isPaused || this.gameManager.uiDialogueOpen) {
      this.player.body.setVelocity(0, 0);
      this.interactJustPressed = false;
      return;
    }

    // Player movement (WASD / Arrow Keys)
    const speed = 225;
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
    this.player.setDepth(this.player.y);
    this.playerLabel.setPosition(this.player.x, this.player.y - 34);

    // Emit player coordinates for MapPanel (~10Hz)
    if (time - this.lastEmitTime > 100) {
      this.lastEmitTime = time;
      this.gameManager.events.emit('campus:playerMoved', {
        x: this.player.x,
        y: this.player.y
      });
    }

    // Update patrolling NPCs
    for (const npc of this.npcs) {
      const p = npc.def.patrol;
      if (!p) continue;
      if (p.axis === 'x') {
        npc.sprite.x += p.speed * npc.dir * dt;
        if (npc.sprite.x >= p.max) npc.dir = -1;
        if (npc.sprite.x <= p.min) npc.dir = 1;
      } else {
        npc.sprite.y += p.speed * npc.dir * dt;
        if (npc.sprite.y >= p.max) npc.dir = -1;
        if (npc.sprite.y <= p.min) npc.dir = 1;
      }
      npc.sprite.setDepth(npc.sprite.y);
      npc.tag.setPosition(npc.sprite.x, npc.sprite.y - 30).setDepth(npc.sprite.y + 1);

      const entry = this.interactables.find((i) => i.ref === npc);
      if (entry) {
        entry.x = npc.sprite.x;
        entry.y = npc.sprite.y;
      }
    }

    // Find closest interactable in range
    let closest = null;
    let bestDist = Infinity;
    for (const item of this.interactables) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y);
      if (dist <= item.radius && dist < bestDist) {
        bestDist = dist;
        closest = item;
      }
    }

    this.nearestTarget = closest;
    if (closest) {
      this.promptText.setText(closest.prompt).setPosition(closest.x, closest.y - 46).setVisible(true);
    } else {
      this.promptText.setVisible(false);
    }

    if (this.interactJustPressed && closest) {
      this.interactJustPressed = false;
      this.handleInteract(closest);
    } else {
      this.interactJustPressed = false;
    }
  }

  handleInteract(target) {
    if (target.type === 'building') {
      const b = target.data;
      if (b.id === 'webdev_club' && !this.gameManager.missions.isCompleted('level0_explore_webdev')) {
        this.gameManager.missions.completeMission('level0_explore_webdev');
        this.gameManager.saveGame();
        this.gameManager.events.emit('ui:notify', {
          title: 'Milestone Reached',
          body: 'You found the Web Development Club! Step inside to meet the club lead.',
          type: 'success'
        });
      }
      this.sceneManager.goTo('level0-interior', {
        building: b,
        returnPos: { x: b.x, y: b.y + b.h / 2 + 44 }
      });
    } else if (target.type === 'npc') {
      const npc = target.data;
      const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
      this.gameManager.events.emit('ui:dialogue', {
        speaker: `${npc.name} · ${npc.role}`,
        text: line
      });
    } else if (target.type === 'sign') {
      this.gameManager.events.emit('ui:dialogue', {
        speaker: target.data.title,
        text: target.data.text
      });
    }
  }
}
