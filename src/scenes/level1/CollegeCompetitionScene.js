import Phaser from 'phaser';
import { ensureLevel1Textures, ensureNpcTexture } from './PixelArtFactory.js';

/**
 * Level 1 Finale — College Legend Championship inside the Central Auditorium.
 * Evaluates real skills, shipped projects, and live challenge rounds.
 * Aura alone cannot win the championship!
 */
export class CollegeCompetitionScene extends Phaser.Scene {
  constructor() {
    super('level1-competition');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
    this.ui = this.gameManager.uiHelpers || {};
    this.roundScore = 0;
  }

  create() {
    ensureLevel1Textures(this);
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#161029');

    // Auditorium wooden stage & red carpet
    const g = this.add.graphics();
    g.fillStyle(0x271b45, 1);
    g.fillRect(0, 0, width, height);
    // Stage floor
    g.fillStyle(0x78350f, 1);
    g.fillRect(160, 120, width - 320, 220);
    g.fillStyle(0x92400e, 1);
    g.fillRect(170, 130, width - 340, 200);
    // Curtains
    g.fillStyle(0x7f1d1d, 1);
    g.fillRect(140, 90, 56, 260);
    g.fillRect(width - 196, 90, 56, 260);
    // Red carpet aisle
    g.fillStyle(0x991b1b, 1);
    g.fillRect(width / 2 - 48, 340, 96, height - 340);
    g.fillStyle(0xfacc15, 0.8);
    g.fillRect(width / 2 - 44, 340, 4, height - 340);
    g.fillRect(width / 2 + 40, 340, 4, height - 340);

    // Stage spotlights
    this.add.circle(width / 2, 220, 150, 0xfacc15, 0.12);
    this.add.circle(width / 2 - 220, 220, 90, 0x38bdf8, 0.1);
    this.add.circle(width / 2 + 220, 220, 90, 0xa78bfa, 0.1);

    // Title Banner
    this.add
      .text(width / 2, 108, 'COLLEGE LEGEND CHAMPIONSHIP', {
        fontFamily: 'monospace',
        fontSize: '26px',
        color: '#facc15',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    // Host Prof. Menon on stage
    ensureNpcTexture(this, 'npc-prof-stage', {
      shirt: '#475569',
      pants: '#1e293b',
      hair: '#cbd5e1',
      trim: '#f5a623',
      badge: true
    });
    this.add.image(width / 2, 205, 'npc-prof-stage').setScale(1.6);

    // Player & Competitors
    const tier = this.gameManager.player.getState().appearanceTier || 2;
    this.playerSprite = this.add.image(width / 2, 290, `player-tier-${tier}`).setScale(1.6);

    const rivals = [
      { x: width / 2 - 220, name: 'Nikhil', key: 'student-0' },
      { x: width / 2 - 110, name: 'Priya', key: 'student-1' },
      { x: width / 2 + 110, name: 'Rohan', key: 'student-2' },
      { x: width / 2 + 220, name: 'Tanya', key: 'student-3' }
    ];
    rivals.forEach((r) => {
      this.add.image(r.x, 278, r.key).setScale(1.3);
      this.add
        .text(r.x, 314, r.name, { fontFamily: 'monospace', fontSize: '11px', color: '#e2e8f0' })
        .setOrigin(0.5);
    });

    // Audience crowd silhouettes
    for (let row = 0; row < 3; row += 1) {
      for (let i = 0; i < 14; i += 1) {
        const ax = 120 + i * 80 + (row % 2) * 20;
        if (ax > width / 2 - 66 && ax < width / 2 + 66) continue;
        const ay = 420 + row * 72;
        this.add.circle(ax, ay, 14, 0x0f172a, 0.85);
        this.add.rectangle(ax, ay + 24, 30, 28, row === 0 ? 0x1e1b4b : 0x172554, 0.9);
      }
    }

    this.statusText = this.add
      .text(width / 2, height - 105, 'Championship starting...', {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#f8fafc',
        backgroundColor: 'rgba(15,23,42,0.85)',
        padding: { x: 14, y: 8 }
      })
      .setOrigin(0.5);

    this.startIntro();
  }

  startIntro() {
    this.ui.dialogueBox?.show({
      speaker: 'Prof. Menon',
      role: 'Championship Host',
      pages: [
        'Welcome finalists to the Annual College Championship! Here, bold talk earns zero points on the scoreboard.',
        'Final Score = Overall Skill + Project Portfolio + Live Technical Rounds. Ready for Round 1?'
      ],
      choices: [
        {
          label: 'Begin Round 1: Code Sprint ▸',
          primary: true,
          onSelect: () => this.runRound1()
        },
        {
          label: 'Return to Campus',
          onSelect: () => this.sceneManager.goTo('level1-campus', { returningFromCompetition: true })
        }
      ]
    });
  }

  runRound1() {
    this.statusText.setText('Round 1 / 2 — Live Debugging Sprint');
    this.ui.challengeOverlay?.open({
      domainName: 'Championship',
      domainColor: '#facc15',
      mission: {
        title: 'Round 1: Debug the Leaderboard Sorter',
        difficulty: 'Finale Round 1',
        lesson: {
          title: 'Sorting Objects Descending',
          bullets: ['`b.score - a.score` sorts highest score first in JavaScript.']
        },
        challenge: {
          type: 'code-fix',
          prompt: 'Fix the comparator so the highest-scoring finalist ranks #1.',
          lines: [
            { code: 'function rankFinalists(list) {', editable: false },
            {
              editable: true,
              options: [
                '  return [...list].sort((a, b) => b.score - a.score);',
                '  return [...list].sort((a, b) => a.score - b.score);',
                '  return list.reverse();'
              ],
              answer: '  return [...list].sort((a, b) => b.score - a.score);'
            },
            { code: '}', editable: false }
          ]
        },
        successLine: 'Clean descending comparator! Judges award +25 round points.',
        failLine: 'Try again — highest score first means `b.score - a.score`.'
      },
      onPass: () => {
        this.roundScore += 25;
        this.runRound2();
      },
      onClose: () => this.runRound2()
    });
  }

  runRound2() {
    this.statusText.setText('Round 2 / 2 — Cross-Domain Engineering Audit');
    this.ui.challengeOverlay?.open({
      domainName: 'Championship',
      domainColor: '#facc15',
      mission: {
        title: 'Round 2: Systems & Security Match',
        difficulty: 'Finale Round 2',
        lesson: {
          title: 'Real-World Engineering Decisions',
          bullets: ['Strong engineers combine frontend, hardware, security, and discipline.']
        },
        challenge: {
          type: 'match-pairs',
          prompt: 'Match each championship problem to the real engineering solution.',
          pairs: [
            { left: 'Plain HTTP login form', right: 'Switch to HTTPS (Port 443)' },
            { left: 'LED burning out at 5V', right: 'Add 220Ω series resistor' },
            { left: 'Mobile layout overflow', right: 'Use max-width: 100% & @media' },
            { left: 'Hardcoded password leak', right: 'Remove secret & use env vars' }
          ]
        },
        successLine: 'Judges loved it! +25 round points locked in.',
        failLine: 'Match every real-world issue with its safest fix.'
      },
      onPass: () => {
        this.roundScore += 25;
        this.showResults();
      },
      onClose: () => this.showResults()
    });
  }

  showResults() {
    const p = this.gameManager.player.getState();
    const skillPart = Math.round(p.overallSkill * 1.1);
    const projectPart = Math.min(30, p.projects.length * 15);
    const domainsPart = Math.min(20, this.gameManager.missions.getCompletedDomainCount() * 5);
    const recognitionBonus = Math.min(10, Math.round(p.aura * 0.1));
    const totalScore = skillPart + projectPart + domainsPart + this.roundScore + recognitionBonus;

    const board = [
      { name: p.name || 'You', score: totalScore, isPlayer: true },
      { name: 'Nikhil', score: 112 },
      { name: 'Priya', score: 104 },
      { name: 'Rohan', score: 96 },
      { name: 'Tanya', score: 88 }
    ].sort((a, b) => b.score - a.score);

    const won = board[0].isPlayer;
    this.statusText.setText(
      `Final Score: ${totalScore} (Skill ${skillPart} + Projects ${projectPart} + Domains ${domainsPart} + Rounds ${this.roundScore} + Recognition ${recognitionBonus})`
    );

    if (won) {
      this.spawnConfetti();
      p.meta.collegeCompetitionCompleted = true;
      p.competitionResults.level1 = { score: totalScore, rank: 1, completedAt: new Date().toISOString() };
      if (!p.unlockedLevels.includes(2)) p.unlockedLevels.push(2);
      this.gameManager.aura.add(20, 'Won College Championship');
      this.gameManager.reputation.add(20, 'College Legend Champion');
      this.gameManager.achievements.unlock('l1_college_legend');
      this.gameManager.saveGame();
      this.ui.notifications?.show('LEVEL 2 — National Level UNLOCKED!', {
        title: 'COLLEGE LEGEND!',
        type: 'warning',
        duration: 6000
      });
    }

    const rankingText = board
      .map((entry, idx) => `#${idx + 1} ${entry.name}${entry.isPlayer ? ' (YOU)' : ''}: ${entry.score} pts`)
      .join('  |  ');

    this.ui.dialogueBox?.show({
      speaker: won ? 'Prof. Menon — CHAMPION!' : 'Prof. Menon',
      role: 'Final Leaderboard',
      pages: [
        rankingText,
        won
          ? 'You walked in pretending and walked out with real skills, real projects, and the College Legend trophy. Level 2 — National Level is now unlocked!'
          : 'Strong effort! Build more skills or ship another project on campus, then rematch for #1.'
      ],
      choices: won
        ? [
            {
              label: 'Enter Level 2 — National Level ▸',
              primary: true,
              onSelect: () => this.sceneManager.goTo('level2-hub')
            },
            {
              label: 'Return to Campus',
              onSelect: () => this.sceneManager.goTo('level1-campus', { returningFromCompetition: true })
            }
          ]
        : [
            {
              label: 'Return to Campus',
              primary: true,
              onSelect: () => this.sceneManager.goTo('level1-campus', { returningFromCompetition: true })
            }
          ]
    });
  }

  spawnConfetti() {
    const { width } = this.scale;
    const colors = [0xfacc15, 0x38bdf8, 0x4ade80, 0xfb923c, 0xa78bfa];
    for (let i = 0; i < 60; i += 1) {
      const piece = this.add.rectangle(
        Math.random() * width,
        -20 - Math.random() * 140,
        8,
        12,
        colors[i % colors.length]
      );
      this.tweens.add({
        targets: piece,
        y: 660 + Math.random() * 80,
        angle: 180 + Math.random() * 360,
        duration: 2400 + Math.random() * 1600,
        repeat: -1,
        delay: Math.random() * 800
      });
    }
  }
}
