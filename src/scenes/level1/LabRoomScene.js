import Phaser from 'phaser';
import { DOMAINS } from '../../config/domains.js';
import { Player } from '../../characters/Player.js';
import { ensurePixelTextures } from '../level0/pixelTextures.js';
import { LEVEL1_MISSIONS } from '../../data/level1/missions.js';

const LAB_THEMES = {
  computer_lab: {
    floor: 0xbec5cc,
    wall: 0x7c342b,
    accent: 0x38bdf8,
    accentHex: '#38bdf8',
    domainId: 'webDevelopment',
    title: 'CS LAB — SELF-GRIND WORKSTATIONS',
    subtitle: 'Nobody teaches you here. Sit down, read the brief, and build the skill yourself.'
  },
  webdev_club: {
    floor: 0x8f6b4b,
    wall: 0x6b2f26,
    accent: 0x38bdf8,
    accentHex: '#38bdf8',
    domainId: 'webDevelopment',
    title: 'WEB DEV STUDIO — SELF-GRIND ROOM',
    subtitle: 'Practice HTML, CSS, JavaScript, DOM, Responsive Design & Git solo.'
  },
  robotics_club: {
    floor: 0x9b8e7e,
    wall: 0x743628,
    accent: 0xfb923c,
    accentHex: '#fb923c',
    domainId: 'robotics',
    title: 'ROBOTICS LAB — WORKBENCH ROOM',
    subtitle: 'Wire circuits, calibrate sensors, and grind Arduino fundamentals.'
  },
  cyber_club: {
    floor: 0x4b4e5e,
    wall: 0x3f2d47,
    accent: 0xa78bfa,
    accentHex: '#a78bfa',
    domainId: 'cybersecurity',
    title: 'CYBERSECURITY LAB — TERMINAL ROOM',
    subtitle: 'Harden passwords, trace packets, and master Linux commands.'
  },
  gym: {
    floor: 0xc28a4f,
    wall: 0x7c342b,
    accent: 0x4ade80,
    accentHex: '#4ade80',
    domainId: 'fitness',
    title: 'GYM TRAINING FLOOR — SOLO GRIND',
    subtitle: 'Build real strength, stamina, mobility, and consistency.'
  },
  library: {
    floor: 0x855a3b,
    wall: 0x6c2e25,
    accent: 0xfbbf24,
    accentHex: '#fbbf24',
    domainId: 'webDevelopment',
    title: 'LIBRARY — QUIET SELF-STUDY ROOM',
    subtitle: 'Open the docs and grind core fundamentals at your own pace.'
  }
};

/**
 * Separate enterable pixel-art Lab Room scene (`level1-lab`).
 * Separates INDIVIDUALS (who challenge/doubt you outside on campus)
 * from LABS (where you actually sit down and self-grind real skills).
 */
export class LabRoomScene extends Phaser.Scene {
  constructor() {
    super('level1-lab');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
    this.payload = data.payload || {};
    this.building = this.payload.building || { id: 'computer_lab', label: 'Computer Lab', domainId: 'webDevelopment' };
    this.ui = this.gameManager.uiHelpers || {};
    this.returnPos = this.payload.returnPos || null;
  }

  create() {
    ensurePixelTextures(this);
    const { width, height } = this.scale;
    const theme = LAB_THEMES[this.building.id] || {
      floor: 0x141d2e,
      wall: 0x1e293b,
      accent: 0x38bdf8,
      accentHex: '#38bdf8',
      domainId: this.building.domainId || 'webDevelopment',
      title: `${(this.building.label || 'LAB').toUpperCase()} — SELF-GRIND`,
      subtitle: 'Practice hands-on drills to earn real skill points.'
    };
    this.theme = theme;
    this.domainId = theme.domainId;
    const domain = DOMAINS[this.domainId];

    this.cameras.main.setBackgroundColor('#070b14');

    const roomW = 980;
    const roomH = 520;
    const left = (width - roomW) / 2;
    const top = (height - roomH) / 2 + 12;

    // Room floor & warm red-brick walls with crisp pixel outline (Ref 2)
    this.add.rectangle(width / 2, top + roomH / 2, roomW + 16, roomH + 16, 0x2b1b16);
    this.add.rectangle(width / 2, top + roomH / 2, roomW, roomH, theme.floor).setStrokeStyle(5, 0x3c261d);
    this.add.rectangle(width / 2, top + 52, roomW, 104, theme.wall).setStrokeStyle(4, 0x2b1b16);

    // Subtle tile/brick grid lines
    const g = this.add.graphics();
    g.lineStyle(2, 0x2b1b16, 0.16);
    for (let x = left; x <= left + roomW; x += 48) {
      g.lineBetween(x, top + 104, x, top + roomH);
    }
    for (let y = top + 104; y <= top + roomH; y += 48) {
      g.lineBetween(left, y, left + roomW, y);
    }
    g.lineStyle(2, 0x2b1b16, 0.25);
    for (let y = top + 16; y < top + 104; y += 16) {
      g.lineBetween(left, y, left + roomW, y);
    }

    // Room title banner
    this.add
      .text(width / 2, top + 34, theme.title, {
        fontFamily: 'monospace',
        fontSize: '21px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, top + 66, theme.subtitle, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: theme.accentHex
      })
      .setOrigin(0.5);

    // Build self-grind workstations for the domain's individual skills
    const skillEntries = Object.values(domain?.skills || {}).slice(0, 6);
    this.stations = [];
    this.obstacles = this.physics.add.staticGroup();

    const cols = Math.min(3, Math.max(1, skillEntries.length));
    const spacingX = 270;
    const startX = width / 2 - ((cols - 1) * spacingX) / 2;

    skillEntries.forEach((skill, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const sx = startX + col * spacingX;
      const sy = top + 205 + row * 135;

      // Desk / workbench sprite
      const desk = this.add.rectangle(sx, sy, 146, 54, 0x334155).setStrokeStyle(2, theme.accent);
      desk.setDepth(sy - 2);
      // Monitor / tool indicator
      const screen = this.add.rectangle(sx, sy - 6, 58, 22, 0x0b1020).setStrokeStyle(2, theme.accent);
      screen.setDepth(sy - 1);
      // Glowing power LED
      const led = this.add.circle(sx + 54, sy + 14, 4, theme.accent).setDepth(sy);
      this.tweens.add({ targets: led, alpha: 0.35, duration: 900, yoyo: true, repeat: -1 });

      const currentVal = this.gameManager.skills.getSkill(this.domainId, skill.id) || 0;
      const label = this.add
        .text(sx, sy - 42, `${skill.name}\n(${currentVal}/100)`, {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: '#f8fafc',
          backgroundColor: 'rgba(10,15,28,0.82)',
          padding: { x: 6, y: 3 },
          align: 'center'
        })
        .setOrigin(0.5)
        .setDepth(sy + 2);

      const zone = this.obstacles.create(sx, sy, null).setSize(140, 44).setVisible(false);
      zone.refreshBody();

      this.stations.push({
        skill,
        x: sx,
        y: sy + 44,
        deskY: sy,
        radius: 68,
        label
      });
    });

    // Swirling glowing EXIT portal (Ref 3)
    this.exitZone = { x: width / 2, y: top + roomH - 22 };
    const exitFrame = this.add.rectangle(this.exitZone.x, this.exitZone.y, 138, 34, 0x7c5338).setStrokeStyle(3, 0x2b1b16);
    exitFrame.setDepth(2);
    const swirl = this.add.rectangle(this.exitZone.x, this.exitZone.y, 118, 22, 0x38bdf8, 0.85).setDepth(3);
    this.tweens.add({ targets: swirl, alpha: 0.55, duration: 650, yoyo: true, repeat: -1 });
    this.add
      .text(this.exitZone.x, this.exitZone.y, 'EXIT [E]', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#f8fafc',
        fontStyle: 'bold',
        stroke: '#1e293b',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(4);

    // Reusable Player controller
    this.playerController = new Player(this, {
      x: this.exitZone.x,
      y: this.exitZone.y - 54,
      textureBaseKey: 'char_player',
      name: this.gameManager.player.getState().name || 'You',
      scale: 1.55,
      speed: 225
    });
    this.player = this.playerController.sprite;
    this.physics.world.setBounds(left + 20, top + 112, roomW - 40, roomH - 128);
    this.physics.add.collider(this.player, this.obstacles);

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

    this.interactJustPressed = false;
    this.input.keyboard.on('keydown-E', () => {
      this.interactJustPressed = true;
    });
  }

  refreshLabels() {
    for (const st of this.stations) {
      const val = this.gameManager.skills.getSkill(this.domainId, st.skill.id) || 0;
      st.label.setText(`${st.skill.name}\n(${val}/100)`);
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

    const exitDist = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.exitZone.x,
      this.exitZone.y
    );
    if (exitDist < 72) {
      best = { type: 'exit', x: this.exitZone.x, y: this.exitZone.y - 34, label: 'Return to Campus' };
      bestDist = exitDist;
    }

    for (const st of this.stations) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, st.x, st.y);
      if (d < st.radius && d < bestDist) {
        bestDist = d;
        best = {
          type: 'station',
          x: st.x,
          y: st.deskY - 68,
          station: st,
          label: `Self-Grind ${st.skill.name}`
        };
      }
    }

    if (best) {
      this.promptText.setText(`[E] ${best.label}`).setPosition(best.x, best.y).setVisible(true);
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
    if (target.type === 'exit') {
      this.sceneManager.goTo('level1-campus', {
        returningFromCompetition: true,
        spawnPos: this.returnPos
      });
      return;
    }

    this.launchSelfGrindDrill(target.station.skill);
  }

  launchSelfGrindDrill(skill) {
    const domain = DOMAINS[this.domainId];
    // Pull a real interactive mission matching this skill/domain if one exists
    const matchingMission =
      LEVEL1_MISSIONS.find(
        (m) => m.domainId === this.domainId && m.rewards?.skills?.some((s) => s.skillId === skill.id)
      ) || LEVEL1_MISSIONS.find((m) => m.domainId === this.domainId);

    const drillMission = {
      id: `drill_${this.domainId}_${skill.id}`,
      domainId: this.domainId,
      title: `Self-Grind: ${skill.name} Lab Session`,
      difficulty: 'Solo Grind · 2 Tasks',
      lesson: matchingMission?.lesson || {
        title: `${skill.name} Practice`,
        bullets: [
          `Focused solo practice in ${domain.name}.`,
          'Complete both lab mini-tasks to lock in real skill points.',
          'Then return outside to prove doubters wrong for insane Aura!'
        ]
      },
      challenge: {
        type: 'multi-step',
        steps: [
          {
            label: 'Concept Check',
            type: 'quiz',
            prompt: `Task 1/2: In ${domain.name}, what builds genuine ${skill.name} skill fastest?`,
            options: [
              { label: 'Hands-on practice, reading docs, and debugging real errors yourself', correct: true },
              { label: 'Claiming you already know it to seniors', correct: false },
              { label: 'Skipping lab practice forever', correct: false },
              { label: 'Memorizing buzzwords without building anything', correct: false }
            ]
          },
          matchingMission?.challenge
            ? { ...matchingMission.challenge, label: 'Hands-On Drill' }
            : {
                label: 'Applied Check',
                type: 'quiz',
                prompt: `Task 2/2: You hit a bug while practicing ${skill.name}. What do real builders do?`,
                options: [
                  { label: 'Read the error message, isolate the root cause, and test a fix', correct: true },
                  { label: 'Hide the error and pretend it works', correct: false },
                  { label: 'Blame the lab computer and quit', correct: false },
                  { label: 'Delete the project immediately', correct: false }
                ]
              }
        ]
      },
      rewards: {
        aura: 0,
        reputation: 0,
        skills: [{ domainId: this.domainId, skillId: skill.id, amount: 12 }]
      }
    };

    this.ui.challengeOverlay?.open({
      mission: drillMission,
      domainName: `${this.building.label} · Solo Grind`,
      domainColor: this.theme.accentHex,
      onPass: () => {
        const res = this.gameManager.skills.addSkill(
          this.domainId,
          skill.id,
          12,
          `Self-grind in ${this.building.label}`
        );
        this.gameManager.saveGame();
        this.refreshLabels();
        this.ui.notifications?.show(
          `+${res?.delta || 12} ${skill.name} skill earned! (Now ${res?.current || 0}/100) — Go prove doubters wrong for insane Aura!`,
          { title: 'Lab Grind Complete', type: 'success', duration: 4200 }
        );
      },
      onFail: () => {
        this.ui.notifications?.show('No stress — review the brief and retry the drill!', {
          title: 'Keep Grinding',
          type: 'info'
        });
      }
    });
  }
}
