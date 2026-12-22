import Phaser from 'phaser';
import { Player } from '../../characters/Player.js';
import { ensurePixelTextures } from '../level0/pixelTextures.js';
import { NATIONAL_ARENAS, NATIONAL_HUB_SIZE } from '../../data/level2/nationalData.js';

/**
 * LEVEL 2 — NATIONAL LEVEL: Competition Hub Scene.
 * Same cohesive pixel-art RPG style as campus, scaled up into a grand
 * illuminated national arena plaza with 5 competitions + the AURA FARMER stage.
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
    const { width, height } = NATIONAL_HUB_SIZE;

    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.setBackgroundColor('#0c1224');

    // Unlock National Finalist badge on arrival
    const p = this.gameManager.player.getState();
    p.meta.lastSceneKey = 'level2-hub';
    if (!p.unlockedLevels.includes(2)) p.unlockedLevels.push(2);
    this.gameManager.achievements.unlock('l2_national_finalist');

    // Grand night-festival arena floor
    const g = this.add.graphics();
    g.fillStyle(0x111830, 1);
    g.fillRect(0, 0, width, height);
    g.lineStyle(1, 0x1e2949, 1);
    for (let x = 0; x <= width; x += 48) g.lineBetween(x, 0, x, height);
    for (let y = 0; y <= height; y += 48) g.lineBetween(0, y, width, y);

    // Central illuminated concourse ring & spokes
    g.fillStyle(0x1b2645, 1);
    g.fillCircle(width / 2, 460, 140);
    g.lineStyle(4, 0xf5a623, 0.7);
    g.strokeCircle(width / 2, 460, 140);
    g.lineStyle(3, 0x38bdf8, 0.35);
    g.strokeCircle(width / 2, 460, 185);

    this.add
      .text(width / 2, 452, 'NATIONAL\nARENA', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#f5a623',
        align: 'center',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    // Arena buildings & interaction zones
    this.obstacles = this.physics.add.staticGroup();
    this.arenaZones = [];

    for (const arena of NATIONAL_ARENAS) {
      this.drawArena(arena);
    }

    // Back to College Campus portal at left-center bottom
    this.portalPos = { x: 720, y: 560 };
    const portal = this.add.circle(this.portalPos.x, this.portalPos.y, 26, 0x38bdf8, 0.28);
    portal.setStrokeStyle(3, 0x38bdf8);
    this.tweens.add({ targets: portal, scale: 1.2, alpha: 0.55, duration: 900, yoyo: true, repeat: -1 });
    this.add
      .text(this.portalPos.x, this.portalPos.y + 36, 'RETURN TO CAMPUS [E]', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#7dd3fc'
      })
      .setOrigin(0.5);

    // Player controller (reusable Player class with walk-cycle animation)
    this.playerController = new Player(this, {
      x: width / 2,
      y: 480,
      textureBaseKey: 'char_player',
      name: p.name || 'Champion',
      scale: 1.55,
      speed: 250
    });
    this.player = this.playerController.sprite;
    this.physics.add.collider(this.player, this.obstacles);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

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

    this.progressBadge = this.add
      .text(width / 2, 72, '', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#f8fafc',
        backgroundColor: 'rgba(11,16,32,0.88)',
        padding: { x: 14, y: 6 }
      })
      .setOrigin(0.5)
      .setDepth(9999);

    this.refreshStatus();

    this.interactJustPressed = false;
    this.input.keyboard.on('keydown-E', () => {
      this.interactJustPressed = true;
    });

    this.ui.notifications?.show(
      'Welcome to the National Level! Win 2+ competitions using REAL skills to unlock the AURA FARMER stage.',
      { title: 'LEVEL 2 — NATIONAL LEVEL', type: 'warning', duration: 4800 }
    );
  }

  getNationalWins() {
    const wins = this.gameManager.player.getState().competitionResults?.nationalWins || [];
    return wins;
  }

  drawArena(arena) {
    const box = this.add.rectangle(arena.x, arena.y, arena.w, arena.h, 0x16213d, 0.96).setDepth(arena.y);
    box.setStrokeStyle(arena.isFinale ? 4 : 3, arena.hex);

    // Glow strip
    this.add.rectangle(arena.x, arena.y - arena.h / 2 + 8, arena.w - 8, 8, arena.hex).setDepth(arena.y + 1);

    this.add
      .text(arena.x, arena.y - 16, arena.name.toUpperCase(), {
        fontFamily: 'monospace',
        fontSize: arena.isFinale ? '18px' : '15px',
        color: arena.color,
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(arena.y + 2);

    this.add
      .text(arena.x, arena.y + 10, arena.subtitle, {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#cbd5e1'
      })
      .setOrigin(0.5)
      .setDepth(arena.y + 2);

    const statusTag = this.add
      .text(arena.x, arena.y + 38, '', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#f5a623'
      })
      .setOrigin(0.5)
      .setDepth(arena.y + 2);

    const col = this.obstacles.create(arena.x, arena.y - 4, null).setSize(arena.w - 10, arena.h - 20).setVisible(false);
    col.refreshBody();

    this.arenaZones.push({
      arena,
      x: arena.x,
      y: arena.y + arena.h / 2 + 24,
      radius: 95,
      statusTag
    });
  }

  refreshStatus() {
    const wins = this.getNationalWins();
    const unlocked = wins.length >= 2;
    this.progressBadge.setText(
      `LEVEL 2 — NATIONAL HUB  ·  Events Won: ${wins.length} / 2  ·  ${unlocked ? 'FINALE READY!' : 'Compete to unlock Finale'}`
    );

    for (const z of this.arenaZones) {
      if (z.arena.isFinale) {
        z.statusTag.setText(unlocked ? '★ READY — PRESS E TO ASCEND!' : `LOCKED (${wins.length}/2 wins)`);
        z.statusTag.setColor(unlocked ? '#4ade80' : '#94a3b8');
      } else {
        const done = wins.includes(z.arena.id);
        z.statusTag.setText(done ? '✓ CHAMPION' : 'COMPETE [E]');
        z.statusTag.setColor(done ? '#4ade80' : '#f5a623');
      }
    }
  }

  update(_time, delta) {
    if (!this.player?.body) return;

    if (this.gameManager.isPaused || this.gameManager.uiDialogueOpen || this.ui.challengeOverlay?.isOpen) {
      this.playerController.stop();
      this.interactJustPressed = false;
      return;
    }

    this.playerController.update(delta);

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
    if (portalDist < 60 && portalDist < bestDist) {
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
