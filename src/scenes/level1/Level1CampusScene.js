import Phaser from 'phaser';
import { DOMAINS } from '../../config/domains.js';
import { PROGRESSION_CONFIG } from '../../config/progressionConfig.js';
import {
  AMBIENT_STUDENT_PATHS,
  CAMPUS_BENCHES,
  CAMPUS_BUILDINGS,
  CAMPUS_FOUNTAIN,
  CAMPUS_LAMPS,
  CAMPUS_NOTICEBOARDS,
  CAMPUS_PATHS,
  CAMPUS_SIZE,
  CAMPUS_SPAWN,
  CAMPUS_TREES,
  SPORTS_GROUND_RECT
} from '../../data/level1/campusLayout.js';
import { LEVEL1_MISSIONS } from '../../data/level1/missions.js';
import { LEVEL1_NPCS } from '../../data/level1/npcs.js';
import { resolveBuildingWaypoint, resolveMissionWaypoint } from '../../utils/waypoints.js';
import { ensureLevel1Textures, ensureNpcTexture } from './PixelArtFactory.js';

/**
 * Level 1 — The Imposter: Main pixel-art college campus scene.
 * Extends Phaser.Scene and operates entirely through shared GameManager systems.
 */
export class Level1CampusScene extends Phaser.Scene {
  constructor() {
    super('level1-campus');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
    this.payload = data.payload || {};
    this.ui = this.gameManager.uiHelpers || {};
    this.npcs = [];
    this.ambientStudents = [];
    this.nearestInteractable = null;
    this.lastLocationLabel = '';
  }

  create() {
    ensureLevel1Textures(this);

    this.physics.world.setBounds(0, 0, CAMPUS_SIZE.width, CAMPUS_SIZE.height);
    this.cameras.main.setBounds(0, 0, CAMPUS_SIZE.width, CAMPUS_SIZE.height);
    this.cameras.main.setBackgroundColor('#356a36');

    this.drawGroundAndPaths();
    this.drawSportsGround();
    this.drawDecorations();
    this.buildBuildings();
    this.buildNoticeboards();
    this.buildNpcs();
    this.buildAmbientStudents();
    this.buildPlayer();
    this.buildHudOverlays();
    this.buildWaypointVisuals();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      interact: Phaser.Input.Keyboard.KeyCodes.E
    });

    this.cameras.main.startFollow(this.playerSprite, true, 0.09, 0.09);

    this.events.on('shutdown', () => this.cleanup());
    this.playerChangedUnsub = this.gameManager.events.on('player:changed', () => {
      this.syncPlayerAppearance();
      this.refreshNpcMarkers();
    });
    this.waypointChangedUnsub = this.gameManager.events.on('waypoint:changed', (wp) => {
      this.applyWaypoint(wp);
    });

    this.refreshNpcMarkers();
    this.gameManager.player.getState().meta.lastSceneKey = 'level1-campus';

    // Show Level 0 welcome sequence when arriving straight from Character Creation
    if (this.payload?.showIntro) {
      const introLines = [
        { title: 'Welcome to College!', body: 'Want to build a project? Want to become somebody?', type: 'info', delay: 250 },
        { title: 'Reality Check', body: 'Unfortunately, you currently have zero skills.', type: 'warning', delay: 2200 },
        { title: 'TIME TO LARP.', body: 'Follow the glowing waypoint to the Web Development Club and press E!', type: 'success', delay: 4100 }
      ];
      introLines.forEach((item) => {
        this.time.delayedCall(item.delay, () => {
          this.ui.notifications?.show(item.body, {
            title: item.title,
            type: item.type,
            duration: 3800
          });
        });
      });

      const starterWp = resolveBuildingWaypoint('webdev_club', 'Visit Web Development Club');
      if (starterWp) {
        this.gameManager.activeWaypoint = starterWp;
        this.gameManager.events.emit('waypoint:changed', starterWp);
      }
    } else if (this.gameManager.activeWaypoint) {
      this.applyWaypoint(this.gameManager.activeWaypoint);
    } else if (!this.payload?.returningFromCompetition) {
      const focusName = this.payload?.focusDomain ? DOMAINS[this.payload.focusDomain]?.clubName : null;
      const body = focusName
        ? `Head to ${focusName} (or click any mission in Missions to set a waypoint!).`
        : 'Explore campus, press E near NPCs to join clubs, or click any mission in Missions to get a waypoint.';
      this.ui.notifications?.show(body, {
        title: 'Campus',
        type: 'info',
        duration: 4200
      });
    }
  }

  drawGroundAndPaths() {
    const ts = CAMPUS_SIZE.tileSize;
    const cols = Math.ceil(CAMPUS_SIZE.width / ts);
    const rows = Math.ceil(CAMPUS_SIZE.height / ts);

    // Subtle varied lawn background
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const key = (r * 7 + c * 13) % 9 === 0 ? 'l1-grass-b' : 'l1-grass-a';
        this.add.image(c * ts, r * ts, key).setOrigin(0, 0).setDepth(0);
      }
    }

    // Border hedge wall
    const border = this.add.graphics().setDepth(1);
    border.lineStyle(18, 0x1e4620, 1);
    border.strokeRect(9, 9, CAMPUS_SIZE.width - 18, CAMPUS_SIZE.height - 18);

    // Paved walkways and central plaza
    CAMPUS_PATHS.forEach((p) => {
      const key = p.isPlaza ? 'l1-plaza' : 'l1-path';
      this.add.tileSprite(p.x, p.y, p.w, p.h, key).setOrigin(0, 0).setDepth(2);
      const curb = this.add.graphics().setDepth(2);
      curb.lineStyle(3, 0x78716c, 0.55);
      curb.strokeRect(p.x, p.y, p.w, p.h);
    });

    // Subtle compass title etched on plaza
    this.add
      .text(CAMPUS_FOUNTAIN.x, CAMPUS_FOUNTAIN.y + 68, 'CENTRAL PLAZA', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#334155',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(3);
  }

  drawSportsGround() {
    const s = SPORTS_GROUND_RECT;
    const g = this.add.graphics().setDepth(3);

    // Running track oval background
    g.fillStyle(0xb94a3b, 1);
    g.fillRoundedRect(s.x, s.y, s.w, s.h, 52);
    g.lineStyle(3, 0xf8fafc, 0.85);
    g.strokeRoundedRect(s.x + 12, s.y + 12, s.w - 24, s.h - 24, 44);
    g.lineStyle(2, 0xf8fafc, 0.5);
    g.strokeRoundedRect(s.x + 28, s.y + 28, s.w - 56, s.h - 56, 36);

    // Inner football turf
    const fx = s.x + 56;
    const fy = s.y + 52;
    const fw = 360;
    const fh = 196;
    g.fillStyle(0x2e8b47, 1);
    g.fillRect(fx, fy, fw, fh);
    // Alternating grass stripes
    g.fillStyle(0x369a50, 1);
    for (let i = 0; i < 6; i += 2) {
      g.fillRect(fx + i * (fw / 6), fy, fw / 6, fh);
    }
    // Chalk lines
    g.lineStyle(3, 0xffffff, 0.85);
    g.strokeRect(fx + 6, fy + 6, fw - 12, fh - 12);
    g.lineBetween(fx + fw / 2, fy + 6, fx + fw / 2, fy + fh - 6);
    g.strokeCircle(fx + fw / 2, fy + fh / 2, 26);
    g.strokeRect(fx + 6, fy + fh / 2 - 42, 42, 84);
    g.strokeRect(fx + fw - 48, fy + fh / 2 - 42, 42, 84);

    // Basketball half-court
    const bx = fx + fw + 34;
    const by = s.y + 52;
    const bw = 180;
    const bh = 196;
    g.fillStyle(0xd97706, 1);
    g.fillRect(bx, by, bw, bh);
    g.fillStyle(0xc26904, 1);
    g.fillRect(bx + 12, by + 12, bw - 24, bh - 24);
    g.lineStyle(3, 0xfef3c7, 0.9);
    g.strokeRect(bx + 8, by + 8, bw - 16, bh - 16);
    g.strokeCircle(bx + bw / 2, by + bh / 2, 22);
    g.strokeRect(bx + bw / 2 - 30, by + 8, 60, 56);
    // Hoop
    g.fillStyle(0xf8fafc, 1);
    g.fillRect(bx + bw / 2 - 16, by + 12, 32, 5);
    g.lineStyle(3, 0xef4444, 1);
    g.strokeCircle(bx + bw / 2, by + 24, 8);

    this.add
      .text(s.x + s.w / 2, s.y + s.h - 22, 'SPORTS GROUND — TRACK · FOOTBALL · BASKETBALL', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#fef3c7',
        fontStyle: 'bold',
        backgroundColor: '#0f172a88',
        padding: { x: 8, y: 3 }
      })
      .setOrigin(0.5)
      .setDepth(5);
  }

  drawDecorations() {
    this.colliders = this.physics.add.staticGroup();

    // Central animated fountain
    const fountain = this.add.image(CAMPUS_FOUNTAIN.x, CAMPUS_FOUNTAIN.y, 'l1-fountain').setDepth(CAMPUS_FOUNTAIN.y);
    const fCol = this.add.zone(CAMPUS_FOUNTAIN.x, CAMPUS_FOUNTAIN.y + 8, 86, 60);
    this.physics.add.existing(fCol, true);
    this.colliders.add(fCol);

    // Shimmer particles above fountain
    const spark = this.add.circle(CAMPUS_FOUNTAIN.x, CAMPUS_FOUNTAIN.y - 16, 4, 0xe0f2fe, 0.85).setDepth(CAMPUS_FOUNTAIN.y + 2);
    this.tweens.add({
      targets: spark,
      y: CAMPUS_FOUNTAIN.y - 26,
      scale: 1.5,
      alpha: 0.2,
      duration: 950,
      repeat: -1,
      yoyo: true
    });
    fountain.setData('label', 'Fountain');

    // Autumn foliage trees, pines & purple flower beds (Refs 1 & 5)
    const treeKeys = ['l1-tree', 'l1-tree-autumn', 'l1-tree-gold', 'l1-tree-pine'];
    CAMPUS_TREES.forEach((t, idx) => {
      const texKey = treeKeys[idx % treeKeys.length];
      this.add.image(t.x, t.y, texKey).setDepth(t.y + 20);
      const col = this.add.zone(t.x, t.y + 20, 26, 20);
      this.physics.add.existing(col, true);
      this.colliders.add(col);
    });

    // Decorative trimmed hedges & purple flower beds around plaza
    const hedgeSpots = [
      [980, 695], [1260, 695], [980, 895], [1260, 895],
      [1010, 420], [1230, 420], [640, 725], [1600, 725]
    ];
    hedgeSpots.forEach(([hx, hy], idx) => {
      const key = idx % 2 === 0 ? 'l1-flowers' : 'l1-hedge';
      this.add.image(hx, hy, key).setDepth(hy + 4);
    });

    // Warm streetlamps with soft glow halos
    CAMPUS_LAMPS.forEach((l) => {
      this.add.circle(l.x, l.y - 14, 34, 0xfef08a, 0.14).setDepth(6);
      this.add.image(l.x, l.y, 'l1-lamp').setDepth(l.y + 18);
    });

    // Benches
    CAMPUS_BENCHES.forEach((b) => {
      this.add.image(b.x, b.y, 'l1-bench').setDepth(b.y + 8);
    });
  }

  buildBuildings() {
    this.buildingZones = [];

    CAMPUS_BUILDINGS.forEach((b) => {
      const sprite = this.add.image(b.x, b.y, b.texture).setDepth(b.y + b.h / 2 - 20);

      // Subtle door glow beacon
      const glow = this.add.circle(b.doorX, b.doorY + 6, 16, Phaser.Display.Color.HexStringToColor(b.accent).color, 0.22).setDepth(5);
      this.tweens.add({
        targets: glow,
        scale: 1.35,
        alpha: 0.45,
        duration: 1100,
        repeat: -1,
        yoyo: true
      });

      // Solid footprint collision
      const body = this.add.zone(b.x, b.y - 4, b.w - 20, b.h - 32);
      this.physics.add.existing(body, true);
      this.colliders.add(body);

      // Subtitle tag below roof
      this.add
        .text(b.x, b.y + b.h / 2 + 6, b.subtitle, {
          fontFamily: 'monospace',
          fontSize: '10px',
          color: '#f8fafc',
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          padding: { x: 5, y: 2 }
        })
        .setOrigin(0.5)
        .setDepth(b.y + b.h / 2 + 2);

      // Finale entrance zone at Central Auditorium
      if (b.isFinale) {
        this.buildingZones.push({
          type: 'auditorium',
          x: b.doorX,
          y: b.doorY + 18,
          radius: 56,
          label: 'Enter Championship Auditorium',
          building: b
        });
      } else if (['computer_lab', 'webdev_club', 'robotics_club', 'cyber_club', 'gym', 'library'].includes(b.id)) {
        // Enterable separate Lab / Self-Grind Room!
        this.buildingZones.push({
          type: 'lab',
          x: b.doorX,
          y: b.doorY + 18,
          radius: 58,
          label: `Enter ${b.label} (Self-Grind)`,
          building: b
        });
      }

      sprite.setData('buildingId', b.id);
    });
  }

  buildNoticeboards() {
    this.noticeZones = CAMPUS_NOTICEBOARDS.map((nb) => {
      this.add.image(nb.x, nb.y, 'l1-noticeboard').setDepth(nb.y + 16);
      return {
        type: 'noticeboard',
        x: nb.x,
        y: nb.y + 16,
        radius: 52,
        label: 'Read Campus Noticeboard',
        id: nb.id
      };
    });
  }

  buildNpcs() {
    this.npcs = LEVEL1_NPCS.map((def) => {
      const texKey = `npc-${def.id}`;
      ensureNpcTexture(this, texKey, def.palette);

      const sprite = this.add.image(def.x, def.y, texKey).setDepth(def.y + 14);
      const nameTag = this.add
        .text(def.x, def.y - 28, def.name, {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: '#fef3c7',
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          padding: { x: 4, y: 1 }
        })
        .setOrigin(0.5)
        .setDepth(def.y + 24);

      const marker = this.add.image(def.x, def.y - 44, 'icon-quest-available').setDepth(def.y + 25);
      this.tweens.add({
        targets: marker,
        y: def.y - 50,
        duration: 750,
        repeat: -1,
        yoyo: true,
        ease: 'Sine.easeInOut'
      });

      this.tweens.add({
        targets: sprite,
        y: def.y - 2,
        duration: 900 + Math.random() * 400,
        repeat: -1,
        yoyo: true,
        ease: 'Sine.easeInOut'
      });

      return { def, sprite, nameTag, marker };
    });
  }

  buildAmbientStudents() {
    this.ambientStudents = AMBIENT_STUDENT_PATHS.map((cfg) => {
      const start = cfg.points[0];
      const sprite = this.add.image(start.x, start.y, cfg.sprite).setDepth(start.y);
      return {
        sprite,
        points: cfg.points,
        speed: cfg.speed,
        targetIdx: 1
      };
    });
  }

  buildPlayer() {
    const tier = this.computeAppearanceTier();
    const spawnX = this.payload?.spawnPos?.x ?? this.payload?.spawnX ?? CAMPUS_SPAWN.x;
    const spawnY = this.payload?.spawnPos?.y ?? this.payload?.spawnY ?? CAMPUS_SPAWN.y;

    this.playerSprite = this.physics.add.sprite(spawnX, spawnY, `player-tier-${tier}`);
    this.playerSprite.setCollideWorldBounds(true);
    this.playerSprite.body.setSize(16, 12);
    this.playerSprite.body.setOffset(4, 20);
    this.playerSprite.setDepth(spawnY);

    this.physics.add.collider(this.playerSprite, this.colliders);

    this.playerTag = this.add
      .text(spawnX, spawnY - 30, this.getPlayerLabel(), {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#38bdf8',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        padding: { x: 4, y: 1 }
      })
      .setOrigin(0.5)
      .setDepth(spawnY + 30);

    // Subtle floating Aura ring when player grows confident
    this.auraRing = this.add.ellipse(spawnX, spawnY + 12, 28, 12, 0xfacc15, 0.0).setDepth(4);
    this.syncPlayerAppearance();
  }

  buildHudOverlays() {
    // Diegetic interact prompt pill floating above nearest NPC/door
    this.promptText = this.add
      .text(0, 0, '[E] Interact', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#0f172a',
        backgroundColor: '#facc15',
        padding: { x: 8, y: 4 },
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(9000)
      .setVisible(false);

    // Location badge fixed top-center (below shared HTML HUD)
    this.locationBadge = this.add
      .text(this.scale.width / 2, 82, 'Central Plaza', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#f8fafc',
        backgroundColor: 'rgba(15, 23, 42, 0.78)',
        padding: { x: 10, y: 4 }
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(9100);

    // Crisp pixel minimap (bottom-right, clear of dev bar & HUD)
    this.minimapW = 168;
    this.minimapH = 115;
    this.minimapX = this.scale.width - this.minimapW - 14;
    this.minimapY = this.scale.height - this.minimapH - 64;

    this.minimapBg = this.add.graphics().setScrollFactor(0).setDepth(9100);
    this.minimapBg.fillStyle(0x0b1222, 0.86);
    this.minimapBg.fillRoundedRect(this.minimapX, this.minimapY, this.minimapW, this.minimapH, 6);
    this.minimapBg.lineStyle(2, 0x475569, 1);
    this.minimapBg.strokeRoundedRect(this.minimapX, this.minimapY, this.minimapW, this.minimapH, 6);

    const sx = this.minimapW / CAMPUS_SIZE.width;
    const sy = this.minimapH / CAMPUS_SIZE.height;

    CAMPUS_BUILDINGS.forEach((b) => {
      this.minimapBg.fillStyle(Phaser.Display.Color.HexStringToColor(b.accent).color, 0.9);
      this.minimapBg.fillRect(
        this.minimapX + (b.x - b.w / 2) * sx,
        this.minimapY + (b.y - b.h / 2) * sy,
        Math.max(6, b.w * sx),
        Math.max(5, b.h * sy)
      );
    });
    this.minimapBg.fillStyle(0xfacc15, 0.65);
    this.minimapBg.fillRect(
      this.minimapX + SPORTS_GROUND_RECT.x * sx,
      this.minimapY + SPORTS_GROUND_RECT.y * sy,
      SPORTS_GROUND_RECT.w * sx,
      SPORTS_GROUND_RECT.h * sy
    );

    this.minimapPlayerDot = this.add
      .circle(this.minimapX + 20, this.minimapY + 20, 3.5, 0x38bdf8)
      .setScrollFactor(0)
      .setDepth(9101);
  }

  getPlayerLabel() {
    return this.gameManager.player.getState().name || 'You';
  }

  computeAppearanceTier() {
    const state = this.gameManager.player.getState();
    const fitAvg = this.gameManager.skills.getDomainAverage('fitness');
    const score = state.overallSkill * 0.5 + fitAvg * 0.25 + state.aura * 0.25;
    if (state.meta?.collegeCompetitionCompleted || score >= 68) return 3;
    if (score >= 42) return 2;
    if (score >= 18 || state.clubs.length >= 1) return 1;
    return 0;
  }

  syncPlayerAppearance() {
    if (!this.playerSprite) return;
    const tier = this.computeAppearanceTier();
    const state = this.gameManager.player.getState();
    if (state.appearanceTier !== tier) {
      state.appearanceTier = tier;
      this.ui.notifications?.show(
        tier >= 3
          ? 'Your posture, outfit & Aura evolved to College Legend!'
          : `Character appearance evolved (Tier ${tier})!`,
        { title: 'Evolution', type: 'success' }
      );
    }
    this.playerSprite.setTexture(`player-tier-${tier}`);
    this.playerTag.setText(this.getPlayerLabel());
    this.auraRing.setAlpha(tier === 3 ? 0.52 : tier === 2 ? 0.25 : 0);
  }

  refreshNpcMarkers() {
    const completed = this.gameManager.player.getState().completedMissions;
    this.npcs.forEach(({ def, marker }) => {
      if (def.isFinaleHost) {
        marker.setTexture(this.isFinaleQualified() ? 'icon-quest-available' : 'icon-quest-done');
        marker.setVisible(true);
        return;
      }
      if (!def.domainId) {
        marker.setVisible(Boolean(def.bluff || def.helpTask));
        return;
      }
      const domainMissions = LEVEL1_MISSIONS.filter((m) => m.domainId === def.domainId);
      const hasOpen = domainMissions.some((m) => !completed.includes(m.id));
      marker.setTexture(hasOpen ? 'icon-quest-available' : 'icon-quest-done');
      marker.setVisible(true);
    });
  }

  isFinaleQualified() {
    const p = this.gameManager.player.getState();
    const req = PROGRESSION_CONFIG.levels.find((l) => l.id === 1)?.finaleRequirements || {
      minAura: 100,
      minOverallSkill: 50,
      minProjects: 1,
      minDomainsWithMissions: 2
    };
    const domainsDone = this.gameManager.missions.getCompletedDomainCount();
    return (
      p.aura >= req.minAura &&
      p.overallSkill >= req.minOverallSkill &&
      p.projects.length >= req.minProjects &&
      domainsDone >= req.minDomainsWithMissions
    );
  }

  isBlockedByUI() {
    return (
      this.gameManager.isPaused ||
      this.ui.dialogueBox?.isOpen ||
      this.ui.challengeOverlay?.isOpen ||
      this.ui.isAnyPanelOpen?.()
    );
  }

  update(_time, delta) {
    if (!this.playerSprite?.body) return;

    // Update ambient walking students
    const dt = delta / 1000;
    this.ambientStudents.forEach((st) => {
      const target = st.points[st.targetIdx];
      const dx = target.x - st.sprite.x;
      const dy = target.y - st.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        st.targetIdx = (st.targetIdx + 1) % st.points.length;
      } else {
        st.sprite.x += (dx / dist) * st.speed * dt;
        st.sprite.y += (dy / dist) * st.speed * dt;
        st.sprite.setDepth(st.sprite.y + 12);
      }
    });

    // Lock movement while menus/dialogue/challenges are open
    if (this.isBlockedByUI()) {
      this.playerSprite.body.setVelocity(0, 0);
      this.promptText.setVisible(false);
      return;
    }

    const speed = 220 + (this.gameManager.skills.getSkill('sports', 'running') || 0) * 0.6;
    let vx = 0;
    let vy = 0;
    if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.right.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.down.isDown) vy += 1;

    if (vx !== 0 || vy !== 0) {
      const mag = Math.hypot(vx, vy);
      this.playerSprite.body.setVelocity((vx / mag) * speed, (vy / mag) * speed);
    } else {
      this.playerSprite.body.setVelocity(0, 0);
    }

    const px = this.playerSprite.x;
    const py = this.playerSprite.y;
    this.playerSprite.setDepth(py + 14);
    this.playerTag.setPosition(px, py - 30).setDepth(py + 30);
    this.auraRing.setPosition(px, py + 12);

    // Update minimap dot
    this.minimapPlayerDot.setPosition(
      this.minimapX + px * (this.minimapW / CAMPUS_SIZE.width),
      this.minimapY + py * (this.minimapH / CAMPUS_SIZE.height)
    );

    // Emit player position for shared MapPanel
    if (!this._lastMapEmit || this.time.now - this._lastMapEmit > 120) {
      this._lastMapEmit = this.time.now;
      this.gameManager.events.emit('campus:playerMoved', { x: px, y: py });
    }

    // Update live waypoint arrow & distance tracker
    this.updateWaypointVisuals(px, py);

    // Location badge
    this.updateLocationLabel(px, py);

    // Nearest interactable
    this.nearestInteractable = this.findNearestInteractable(px, py);
    if (this.nearestInteractable) {
      this.promptText
        .setText(`[E] ${this.nearestInteractable.label}`)
        .setPosition(this.nearestInteractable.x, this.nearestInteractable.y - 68)
        .setVisible(true);

      if (Phaser.Input.Keyboard.JustDown(this.wasd.interact)) {
        this.handleInteract(this.nearestInteractable);
      }
    } else {
      this.promptText.setVisible(false);
    }
  }

  updateLocationLabel(px, py) {
    let label = 'Campus Grounds';
    if (
      px >= SPORTS_GROUND_RECT.x &&
      px <= SPORTS_GROUND_RECT.x + SPORTS_GROUND_RECT.w &&
      py >= SPORTS_GROUND_RECT.y &&
      py <= SPORTS_GROUND_RECT.y + SPORTS_GROUND_RECT.h
    ) {
      label = 'Sports Ground';
    } else {
      let closest = null;
      let minDist = 230;
      CAMPUS_BUILDINGS.forEach((b) => {
        const d = Math.hypot(px - b.x, py - b.y);
        if (d < minDist) {
          minDist = d;
          closest = b;
        }
      });
      if (closest) label = closest.label;
      else if (Math.hypot(px - CAMPUS_FOUNTAIN.x, py - CAMPUS_FOUNTAIN.y) < 160) label = 'Central Plaza';
    }

    if (label !== this.lastLocationLabel) {
      this.lastLocationLabel = label;
      this.locationBadge.setText(label);
    }
  }

  findNearestInteractable(px, py) {
    let best = null;
    let bestDist = 78;

    this.npcs.forEach(({ def }) => {
      const d = Math.hypot(px - def.x, py - def.y);
      if (d < bestDist) {
        bestDist = d;
        best = { type: 'npc', x: def.x, y: def.y, label: `Talk to ${def.name}`, def };
      }
    });

    this.buildingZones.forEach((z) => {
      const d = Math.hypot(px - z.x, py - z.y);
      if (d < z.radius && d < bestDist) {
        bestDist = d;
        best = z;
      }
    });

    this.noticeZones.forEach((z) => {
      const d = Math.hypot(px - z.x, py - z.y);
      if (d < z.radius && d < bestDist) {
        bestDist = d;
        best = z;
      }
    });

    return best;
  }

  handleInteract(target) {
    if (target.type === 'noticeboard') {
      this.openNoticeboard();
    } else if (target.type === 'auditorium') {
      this.openAuditoriumGate();
    } else if (target.type === 'lab') {
      this.gameManager.audio?.playDoor();
      this.sceneManager.goTo('level1-lab', {
        building: target.building,
        returnPos: { x: target.building.doorX, y: target.building.doorY + 46 }
      });
    } else if (target.type === 'npc') {
      this.openNpcDialogue(target.def);
    }
  }

  openNoticeboard() {
    const p = this.gameManager.player.getState();
    const domainsDone = this.gameManager.missions.getCompletedDomainCount();
    this.ui.dialogueBox?.show({
      speaker: 'Campus Noticeboard',
      role: 'College Championship Poster',
      pages: [
        'ANNUAL CAMPUS CHAMPIONSHIP — Central Auditorium. Aura alone will NOT win you the trophy!',
        `Your Progress: Aura ${p.aura}/100 · Overall Skill ${p.overallSkill}/100 · Projects ${p.projects.length}/1 · Active Domains ${domainsDone}/2.`
      ],
      choices: [
        {
          label: 'Open Mission Log',
          primary: true,
          onSelect: () => this.ui.openPanel?.('missions')
        },
        { label: 'Close' }
      ]
    });
  }

  openAuditoriumGate() {
    const p = this.gameManager.player.getState();
    const req = PROGRESSION_CONFIG.levels.find((l) => l.id === 1)?.finaleRequirements || {
      minAura: 100,
      minOverallSkill: 50,
      minProjects: 1,
      minDomainsWithMissions: 2
    };
    const domainsDone = this.gameManager.missions.getCompletedDomainCount();
    const missing = [];
    if (p.aura < req.minAura) missing.push(`Aura ${p.aura}/${req.minAura}`);
    if (p.overallSkill < req.minOverallSkill) missing.push(`Overall Skill ${p.overallSkill}/${req.minOverallSkill}`);
    if (p.projects.length < req.minProjects) missing.push(`Projects ${p.projects.length}/${req.minProjects}`);
    if (domainsDone < req.minDomainsWithMissions) missing.push(`Domains ${domainsDone}/${req.minDomainsWithMissions}`);

    if (missing.length > 0) {
      this.ui.dialogueBox?.show({
        speaker: 'Prof. Menon',
        role: 'Central Auditorium',
        text: `Championship registration is locked until you prove real ability. Still needed: ${missing.join(' · ')}.`,
        choices: [
          {
            label: 'Check Mission Log',
            primary: true,
            onSelect: () => this.ui.openPanel?.('missions')
          },
          { label: 'I will keep training' }
        ]
      });
      return;
    }

    this.ui.dialogueBox?.show({
      speaker: 'Prof. Menon',
      role: 'Central Auditorium',
      text: 'You meet every requirement for the College Championship! Ready to step onto the stage and prove you are no imposter?',
      choices: [
        {
          label: 'Enter Championship ▸',
          primary: true,
          onSelect: () => this.sceneManager.goTo('level1-competition')
        },
        { label: 'Not yet' }
      ]
    });
  }

  getReactiveDialogue(npc) {
    const p = this.gameManager.player.getState();
    if (p.meta?.collegeCompetitionCompleted) return npc.dialogue.legend;
    if (p.projects.length >= 1) return npc.dialogue.project;
    if (npc.domainId && this.gameManager.skills.getDomainAverage(npc.domainId) >= 15) return npc.dialogue.learning;
    if (p.reputation >= 20) return npc.dialogue.learning;
    return npc.dialogue.intro;
  }

  openNpcDialogue(npc) {
    const state = this.gameManager.player.getState();
    const isMember = npc.domainId ? this.gameManager.domains.hasJoinedClub(npc.domainId) : true;
    const choices = [];

    if (npc.isFinaleHost) {
      choices.push({
        label: this.isFinaleQualified() ? 'Enter Championship ▸' : 'View Qualification Checklist',
        primary: true,
        onSelect: () => this.openAuditoriumGate()
      });
    }

    // Club join flow (+5 Aura on first club intro)
    if (npc.domainId && !isMember) {
      const domain = DOMAINS[npc.domainId];
      choices.push({
        label: `Join ${domain.clubName} (+5 Aura)`,
        primary: true,
        onSelect: () => {
          const res = this.gameManager.domains.joinClub(npc.domainId);
          if (res.ok) {
            this.gameManager.aura.add(PROGRESSION_CONFIG.defaultRewards.clubIntroduction, `Joined ${domain.clubName}`);
            this.gameManager.achievements.unlock('l1_first_club');
            this.gameManager.saveGame();
            this.ui.notifications?.show(`Joined ${domain.clubName}! +5 Aura`, { title: 'Club Joined', type: 'success' });
            this.openNpcDialogue(npc);
          }
        }
      });
    }

    // Next mission / replay mission for club NPCs
    if (npc.domainId && isMember) {
      const domainMissions = LEVEL1_MISSIONS.filter((m) => m.domainId === npc.domainId);
      const nextMission = domainMissions.find((m) => !state.completedMissions.includes(m.id));
      if (nextMission) {
        choices.push({
          label: `Start Mission: ${nextMission.title}`,
          primary: true,
          onSelect: () => this.launchMission(npc, nextMission)
        });
      } else if (domainMissions.length > 0) {
        choices.push({
          label: `Practice: ${domainMissions[domainMissions.length - 1].title}`,
          onSelect: () => this.launchMission(npc, domainMissions[domainMissions.length - 1], true)
        });
      }
    }

    // Optional Help Student task
    if (npc.helpTask && !state.npcStates[npc.helpTask.id]) {
      choices.push({
        label: npc.helpTask.label,
        onSelect: () => {
          state.npcStates[npc.helpTask.id] = true;
          this.gameManager.aura.add(npc.helpTask.aura, `Helped ${npc.name}`);
          this.gameManager.reputation.add(npc.helpTask.reputation, `Helped ${npc.name}`);
          this.gameManager.saveGame();
          this.ui.notifications?.show(`+${npc.helpTask.aura} Aura, +${npc.helpTask.reputation} Rep`, {
            title: `Helped ${npc.name}`,
            type: 'success'
          });
          this.ui.dialogueBox?.show({ speaker: npc.name, role: npc.role, text: npc.helpTask.reply });
        }
      });
    }

    // Optional LARP Bluff check (tests REAL skill — never awards skill!)
    if (npc.bluff && !state.npcStates[npc.bluff.id]) {
      choices.push({
        label: `${npc.bluff.prompt} [Bluff]`,
        danger: true,
        onSelect: () => this.resolveBluff(npc)
      });
    }

    // Special "Prove 'Em Wrong" Redemption Task after being exposed
    if (npc.bluff && state.npcStates[npc.bluff.id] === 'exposed') {
      const status = this.getBluffCheckStatus(npc);
      if (status.passed) {
        choices.push({
          label: `★ PROVE ${npc.name.toUpperCase()} WRONG (+25 Aura, +10 Rep)!`,
          primary: true,
          onSelect: () => this.resolveRedemption(npc)
        });
      } else {
        choices.push({
          label: `Redemption Task: Need ${status.label} (${status.current}/${status.required})`,
          onSelect: () => {
            const targetDomain = npc.bluff.skillCheck.domainId || 'webDevelopment';
            const wp = resolveMissionWaypoint({
              id: `redemption_${npc.bluff.id}`,
              domainId: targetDomain,
              title: `Train ${status.label} to prove ${npc.name} wrong`
            });
            if (wp) {
              this.gameManager.activeWaypoint = wp;
              this.gameManager.events.emit('waypoint:changed', wp);
            }
            this.ui.notifications?.show(
              `Skill up in ${DOMAINS[targetDomain]?.clubName || 'the club'} to ${status.label} ${status.required}, then return to ${npc.name} for +25 Aura!`,
              { title: 'Special Task', type: 'warning', duration: 4800 }
            );
          }
        });
      }
    }

    choices.push({ label: 'See you around' });

    this.ui.dialogueBox?.show({
      speaker: npc.name,
      role: npc.role,
      text: this.getReactiveDialogue(npc),
      choices
    });
  }

  getBluffCheckStatus(npc) {
    const state = this.gameManager.player.getState();
    const check = npc.bluff.skillCheck;
    if (check.overallMin) {
      return {
        passed: state.overallSkill >= check.overallMin,
        current: state.overallSkill,
        required: check.overallMin,
        label: 'Overall Skill'
      };
    }
    const current = this.gameManager.skills.getSkill(check.domainId, check.skillId) || 0;
    const skillName = DOMAINS[check.domainId]?.skills?.[check.skillId]?.name || check.skillId;
    return {
      passed: current >= check.min,
      current,
      required: check.min,
      label: skillName
    };
  }

  resolveBluff(npc) {
    const state = this.gameManager.player.getState();
    const status = this.getBluffCheckStatus(npc);

    state.npcStates[npc.bluff.id] = status.passed ? 'passed' : 'exposed';

    if (status.passed) {
      this.gameManager.aura.add(5, `Backed up bold claim to ${npc.name}`);
      this.gameManager.reputation.add(4, `Earned ${npc.name}'s respect`);
      this.ui.notifications?.show('You backed up the claim with real skill! +5 Aura, +4 Rep', {
        title: 'Verified!',
        type: 'success'
      });
      this.ui.dialogueBox?.show({ speaker: npc.name, role: npc.role, text: npc.bluff.successLine });
    } else {
      this.gameManager.aura.remove(8, `Exposed bluffing to ${npc.name}`);
      this.gameManager.reputation.remove(3, `Lost credibility with ${npc.name}`);
      this.gameManager.achievements.unlock('l1_imposter_exposed');

      const targetDomain = npc.bluff.skillCheck.domainId || 'webDevelopment';
      const labId = targetDomain === 'webDevelopment' ? 'computer_lab' : (targetDomain === 'cybersecurity' ? 'cyber_club' : targetDomain === 'robotics' ? 'robotics_club' : 'gym');
      const labWp = resolveBuildingWaypoint(labId, `Self-Grind ${status.label} (${status.current}/${status.required})`);
      if (labWp) {
        this.gameManager.activeWaypoint = { ...labWp, missionId: `redemption_${npc.bluff.id}` };
        this.gameManager.events.emit('waypoint:changed', this.gameManager.activeWaypoint);
      }

      this.ui.notifications?.show(
        `Exposed (-8 Aura, -3 Rep). Go self-grind in ${labWp?.label || 'the Lab'} to reach ${status.label} ${status.required}, then return to ${npc.name} for +25 AURA!`,
        { title: "PROVE 'EM WRONG", type: 'warning', duration: 6000 }
      );
      this.ui.dialogueBox?.show({
        speaker: npc.name,
        role: npc.role,
        text: `${npc.bluff.failLine} Don't expect me to teach you — go self-grind ${status.label} inside ${labWp?.label || 'the Lab'}, reach ${status.required}, and come back to prove me wrong for +25 Aura & +10 Rep!`
      });
    }
    this.gameManager.saveGame();
  }

  resolveRedemption(npc) {
    const state = this.gameManager.player.getState();
    const status = this.getBluffCheckStatus(npc);
    if (!status.passed || state.npcStates[npc.bluff.id] === 'redeemed') return;

    state.npcStates[npc.bluff.id] = 'redeemed';
    this.gameManager.aura.add(25, `Proved ${npc.name} wrong with real skill!`);
    this.gameManager.reputation.add(10, `Legendary redemption with ${npc.name}`);
    const ach = this.gameManager.achievements.unlock('l1_redemption_arc');
    this.gameManager.audio?.playInitSurge();

    if (this.gameManager.activeWaypoint?.missionId === `redemption_${npc.bluff.id}`) {
      this.gameManager.activeWaypoint = null;
      this.gameManager.events.emit('waypoint:changed', null);
    }

    this.gameManager.saveGame();
    this.refreshNpcMarkers();
    this.syncPlayerAppearance();

    const bonusText = ach.ok ? ' +10 bonus Aura (Badge unlocked)!' : '';
    this.ui.notifications?.show(
      `INSANE AURA! +25 Aura · +10 Rep${bonusText}`,
      { title: "★ PROVED 'EM WRONG!", type: 'success', duration: 6000 }
    );
    this.ui.dialogueBox?.show({
      speaker: npc.name,
      role: `${npc.role} · STUNNED`,
      text: `Wait... you actually went to the club, trained ${status.label} to ${status.current}, and came back to back it up? Respect. You really are farming aura now.`
    });
  }

  launchMission(npc, mission, isPractice = false) {
    const domain = DOMAINS[mission.domainId];
    if (!isPractice) {
      this.gameManager.missions.startMission(mission.id);
    }

    this.ui.dialogueBox?.show({
      speaker: npc.name,
      role: `${domain.clubName} · ${mission.difficulty}`,
      text: mission.intro,
      choices: [
        {
          label: 'Start Interactive Challenge ▸',
          primary: true,
          onSelect: () => {
            this.ui.challengeOverlay?.open({
              mission,
              domainName: domain.name,
              domainColor: domain.color,
              onPass: () => this.completeMissionFlow(npc, mission, isPractice),
              onFail: () => {
                // Retry-friendly — no harsh penalty for learning!
                this.ui.notifications?.show('Review the lesson card and retry anytime.', {
                  title: 'Keep Practicing',
                  type: 'info'
                });
              }
            });
          }
        },
        { label: 'Maybe later' }
      ]
    });
  }

  completeMissionFlow(npc, mission, isPractice = false) {
    if (isPractice) {
      this.ui.notifications?.show(`Practice run complete for "${mission.title}"!`, {
        title: 'Practice',
        type: 'info'
      });
      this.ui.dialogueBox?.show({ speaker: npc.name, role: npc.role, text: mission.successLine });
      return;
    }

    const res = this.gameManager.missions.completeMission(mission.id);
    if (!res.ok) return;

    if (mission.isProject && mission.project) {
      this.gameManager.player.addProject(mission.project);
      this.gameManager.achievements.unlock('l1_first_project');
    }

    // Track fitness streak
    if (mission.domainId === 'fitness') {
      const state = this.gameManager.player.getState();
      state.streaks.fitness = (state.streaks.fitness || 0) + 1;
    }

    // Check cross-disciplinary & domain mastery achievements
    if (this.gameManager.missions.getCompletedDomainCount() >= 2) {
      this.gameManager.achievements.unlock('l1_domain_explorer');
    }
    this.checkDomainMastery(mission.domainId);
    this.gameManager.saveGame();

    const skillSummary = (mission.rewards.skills || [])
      .map((s) => `${DOMAINS[s.domainId || mission.domainId]?.skills?.[s.skillId]?.name || s.skillId} +${s.amount}`)
      .join(', ');

    this.ui.notifications?.show(
      `+${mission.rewards.aura} Aura · +${mission.rewards.reputation} Rep · ${skillSummary}`,
      { title: `Completed: ${mission.title}`, type: 'success', duration: 4500 }
    );

    this.refreshNpcMarkers();
    this.syncPlayerAppearance();

    // Auto-clear waypoint when its tracked mission is completed
    if (this.gameManager.activeWaypoint?.missionId === mission.id) {
      this.gameManager.activeWaypoint = null;
      this.gameManager.events.emit('waypoint:changed', null);
    }

    this.ui.dialogueBox?.show({
      speaker: npc.name,
      role: npc.role,
      text: mission.successLine,
      choices: [
        {
          label: 'Awesome!',
          primary: true,
          onSelect: () => {
            if (this.isFinaleQualified()) {
              this.ui.notifications?.show(
                'You qualified for the College Championship! Head to the Central Auditorium!',
                { title: 'Finale Unlocked!', type: 'warning', duration: 5500 }
              );
            }
          }
        }
      ]
    });
  }

  checkDomainMastery(domainId) {
    const completed = this.gameManager.player.getState().completedMissions;
    const allInDomain = LEVEL1_MISSIONS.filter((m) => m.domainId === domainId);
    if (allInDomain.every((m) => completed.includes(m.id))) {
      const map = {
        webDevelopment: 'l1_web_builder',
        robotics: 'l1_robot_maker',
        cybersecurity: 'l1_cyber_defender',
        fitness: 'l1_gym_regular',
        sports: 'l1_campus_athlete'
      };
      const achId = map[domainId];
      if (achId) {
        const res = this.gameManager.achievements.unlock(achId);
        if (res.ok) {
          this.ui.notifications?.show(`Achievement Unlocked: ${res.achievement.title}! (+10 Aura)`, {
            title: 'Mastery!',
            type: 'warning',
            duration: 4500
          });
        }
      }
    }
  }

  buildWaypointVisuals() {
    // Pulsing target ring on destination
    this.wpBeacon = this.add.circle(0, 0, 26, 0xf5a623, 0.24).setDepth(5).setVisible(false);
    this.wpBeacon.setStrokeStyle(3, 0xf5a623, 0.95);
    this.tweens.add({
      targets: this.wpBeacon,
      scale: 1.45,
      alpha: 0.2,
      duration: 950,
      repeat: -1,
      ease: 'Sine.easeOut'
    });

    // Bouncing marker above destination
    this.wpPinText = this.add
      .text(0, 0, '▼', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#f5a623',
        stroke: '#0b1020',
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(9998)
      .setVisible(false);
    this.tweens.add({
      targets: this.wpPinText,
      alpha: 0.6,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    // Directional compass arrow orbiting around the player
    this.wpArrow = this.add
      .text(0, 0, '➤', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#f5a623',
        stroke: '#0b1020',
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(9997)
      .setVisible(false);

    // Waypoint dot on the in-canvas minimap
    this.wpMinimapDot = this.add
      .circle(0, 0, 4.5, 0xf5a623)
      .setDepth(1002)
      .setVisible(false);
    this.wpMinimapDot.setScrollFactor(0);
    this.wpMinimapDot.setStrokeStyle(1.5, 0xffffff);

    // HTML tracker pill at top-center below HUD
    this.wpPill = document.createElement('div');
    this.wpPill.className = 'waypoint-pill is-hidden';
    this.wpPill.innerHTML = `
      <span class="wp-pill-dot"></span>
      <span class="wp-pill-text" data-wp-text></span>
      <button type="button" class="wp-pill-clear" title="Clear waypoint" data-wp-clear>✕</button>
    `;
    this.wpPill.querySelector('[data-wp-clear]').addEventListener('click', () => {
      this.gameManager.activeWaypoint = null;
      this.gameManager.events.emit('waypoint:changed', null);
    });
    this.gameManager.uiRoot.appendChild(this.wpPill);
  }

  applyWaypoint(wp) {
    this.activeWaypoint = wp || null;
    if (!wp) {
      this.wpBeacon?.setVisible(false);
      this.wpPinText?.setVisible(false);
      this.wpArrow?.setVisible(false);
      this.wpMinimapDot?.setVisible(false);
      this.wpPill?.classList.add('is-hidden');
      return;
    }

    const hexColor = Phaser.Display.Color.HexStringToColor(wp.color || '#f5a623').color;
    this.wpBeacon?.setPosition(wp.x, wp.y + 8).setStrokeStyle(3, hexColor, 0.95).setFillStyle(hexColor, 0.2).setVisible(true);
    this.wpPinText?.setColor(wp.color || '#f5a623').setVisible(true);
    this.wpArrow?.setColor(wp.color || '#f5a623').setVisible(true);
    this.wpMinimapDot
      ?.setFillStyle(hexColor)
      .setPosition(
        this.minimapX + wp.x * (this.minimapW / CAMPUS_SIZE.width),
        this.minimapY + wp.y * (this.minimapH / CAMPUS_SIZE.height)
      )
      .setVisible(true);

    if (this.wpPill) {
      this.wpPill.querySelector('.wp-pill-dot').style.background = wp.color || '#f5a623';
      this.wpPill.classList.remove('is-hidden');
    }
  }

  updateWaypointVisuals(px, py) {
    const wp = this.activeWaypoint;
    if (!wp || !this.wpArrow || !this.wpPinText) return;

    const dx = wp.x - px;
    const dy = wp.y - py;
    const dist = Math.hypot(dx, dy);
    const meters = Math.max(0, Math.round(dist / 16));

    const bob = Math.sin(this.time.now / 220) * 6;
    this.wpPinText.setPosition(wp.x, wp.y - 54 + bob);

    if (dist > 64) {
      const angle = Math.atan2(dy, dx);
      this.wpArrow
        .setPosition(px + Math.cos(angle) * 46, py + Math.sin(angle) * 46)
        .setRotation(angle)
        .setVisible(true);
    } else {
      this.wpArrow.setVisible(false);
    }

    const textEl = this.wpPill?.querySelector('[data-wp-text]');
    if (textEl) {
      textEl.textContent = dist <= 80
        ? `ARRIVED · ${wp.label} (Press E)`
        : `${wp.title || wp.label} · ${meters}m`;
    }
  }

  cleanup() {
    this.playerChangedUnsub?.();
    this.waypointChangedUnsub?.();
    this.wpPill?.remove();
    this.wpPill = null;
  }
}
