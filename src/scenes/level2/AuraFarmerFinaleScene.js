import Phaser from 'phaser';

/**
 * FINALE — AURA FARMER
 * Celebratory crowning screen triggered after winning 2+ National Level events.
 * Summarizes the player's entire journey from 0/0/0 to real capability.
 */
export class AuraFarmerFinaleScene extends Phaser.Scene {
  constructor() {
    super('finale-aura-farmer');
  }

  init(data) {
    this.gameManager = data.gameManager;
    this.sceneManager = data.sceneManager;
    this.ui = this.gameManager.uiHelpers || {};
  }

  create() {
    const { width, height } = this.scale;
    const state = this.gameManager.player.getState();

    // Grant ultimate identity achievement once
    this.gameManager.achievements.unlock('l2_aura_farmer');
    this.gameManager.audio?.playInitSurge();
    this.gameManager.saveGame();

    this.cameras.main.setBackgroundColor('#070a18');

    // Confetti burst
    const colors = [0xf5a623, 0x38bdf8, 0x4ade80, 0xa78bfa, 0xfacc15];
    for (let i = 0; i < 85; i += 1) {
      const piece = this.add.rectangle(
        Math.random() * width,
        -20 - Math.random() * 200,
        9,
        14,
        colors[i % colors.length]
      );
      this.tweens.add({
        targets: piece,
        y: height + 40,
        angle: 180 + Math.random() * 360,
        duration: 2400 + Math.random() * 1900,
        repeat: -1,
        delay: Math.random() * 900
      });
    }

    this.add
      .text(width / 2, 118, 'IDENTITY EARNED', {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#38bdf8',
        letterSpacing: 4
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 178, 'AURA FARMER', {
        fontFamily: 'monospace',
        fontSize: '56px',
        color: '#f5a623',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    this.add
      .text(
        width / 2,
        244,
        `"You started by pretending. You learned. You built.\nNow, ${state.name || 'Legend'}, you are the person you pretended to be."`,
        {
          fontFamily: 'monospace',
          fontSize: '17px',
          color: '#e2e8f0',
          align: 'center'
        }
      )
      .setOrigin(0.5);

    const wins = state.competitionResults?.nationalWins?.length || 0;
    const statsLines = [
      `PLAYER: ${state.name || 'Legend'} (Age ${state.age || 18})`,
      `AURA: ${state.aura} / 100   ·   REPUTATION: ${state.reputation} / 100`,
      `OVERALL SKILL: ${state.overallSkill} / 100   ·   PROJECTS SHIPPED: ${state.projects.length}`,
      `MISSIONS COMPLETED: ${state.completedMissions.length}   ·   NATIONAL WINS: ${wins}`,
      `ACHIEVEMENTS UNLOCKED: ${state.achievements.length}`
    ].join('\n');

    this.add
      .text(width / 2, 385, statsLines, {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#cbd5e1',
        backgroundColor: 'rgba(13,18,36,0.9)',
        padding: { x: 26, y: 20 },
        align: 'center',
        lineSpacing: 12
      })
      .setOrigin(0.5);

    this.ui.dialogueBox?.show({
      speaker: 'LARP IT TILL YOU MAKE IT',
      role: 'GRAND FINALE',
      text: 'Pretend. Learn. Build. Become. You completed the journey from The Nobody to AURA FARMER!',
      choices: [
        {
          label: 'Back to National Hub',
          primary: true,
          onSelect: () => this.sceneManager.goTo('level2-hub')
        },
        {
          label: 'Return to College Campus',
          onSelect: () => this.sceneManager.goTo('level1-campus', { returningFromCompetition: true })
        },
        {
          label: 'Replay 3D Prologue',
          onSelect: () => this.sceneManager.goTo('prologue')
        }
      ]
    });
  }
}
