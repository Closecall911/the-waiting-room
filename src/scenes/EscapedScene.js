import Phaser from 'phaser';
import { playSound } from '../audio/soundEngine.js';
import { createPlayerSprite } from '../entities/CharacterRenderer.js';
import { formatTime, gameState, PALETTE } from '../state/gameState.js';

/**
 * Port of the "escaped" phase from App.tsx.
 */
export default class EscapedScene extends Phaser.Scene {
  constructor() {
    super({ key: 'EscapedScene' });
  }

  create() {
    const { width, height } = this.scale;
    const early = gameState.remaining > 0;

    const bg = this.add.graphics();
    bg.fillStyle(0x071314, 1);
    bg.fillRect(0, 0, width, height);

    // Open glowing doorway on the left
    const doorX = width * 0.27;
    const doorY = height * 0.5;
    const doorW = 240;
    const doorH = 410;

    // Warm doorway ambient glow & subtle outdoor threshold plank lines
    bg.fillStyle(0xe0b570, 0.17);
    bg.fillEllipse(doorX, doorY, 360, 500);

    bg.fillStyle(0x111d1d, 1);
    bg.fillRect(doorX - doorW / 2 - 14, doorY - doorH / 2 - 14, doorW + 28, doorH + 28);
    bg.lineStyle(2, 0x3b4e4a, 0.8);
    bg.strokeRect(doorX - doorW / 2 - 14, doorY - doorH / 2 - 14, doorW + 28, doorH + 28);

    // Warm outdoor light gradient inside doorway
    bg.fillGradientStyle(0xffe5a4, 0xfff8db, 0xfff8db, 0xb9e0cf, 1);
    bg.fillRect(doorX - doorW / 2, doorY - doorH / 2, doorW, doorH);

    // Subtle floating sunlit dust motes inside the open doorway
    for (let i = 0; i < 10; i++) {
      const mx = Phaser.Math.Between(Math.round(doorX - doorW * 0.4), Math.round(doorX + doorW * 0.4));
      const my = Phaser.Math.Between(Math.round(doorY - doorH * 0.4), Math.round(doorY + doorH * 0.35));
      const mote = this.add.circle(mx, my, Phaser.Math.FloatBetween(1.1, 2.2), 0xfff5d6, 0.55);
      this.tweens.add({
        targets: mote,
        y: my - Phaser.Math.Between(12, 24),
        alpha: { from: 0.55, to: 0.1 },
        duration: Phaser.Math.Between(2400, 4200),
        yoyo: true,
        repeat: -1,
      });
    }

    // Diagonal shadow slash across open door
    bg.fillStyle(0x2d3b37, 0.22);
    bg.fillTriangle(
      doorX - doorW / 2,
      doorY + doorH / 2,
      doorX + doorW / 2,
      doorY - doorH / 2,
      doorX + doorW / 2,
      doorY + doorH / 2
    );

    this.add
      .text(doorX, doorY - 40, 'OUTSIDE\nAT LAST', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '13px',
        color: '#243331',
        align: 'center',
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    const player = createPlayerSprite(this, doorX, doorY + 130, 1.55);
    player.setExpression('relieved');

    // Right-side copy block
    const copyX = width * 0.52;
    const copyY = height * 0.27;

    this.add.text(copyX, copyY, `DEPARTURE AUTHORISED / CODE ${gameState.departureCode}`, {
      fontFamily: '"DM Mono", monospace',
      fontSize: '9px',
      color: PALETTE.orangeHex,
      letterSpacing: 2,
    });

    this.add.text(
      copyX,
      copyY + 26,
      early ? 'YOU REFUSED\nTO WAIT.' : 'YOUR WAIT IS\nCOMPLETE.',
      {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '46px',
        color: PALETTE.creamHex,
        lineSpacing: -4,
      }
    );

    const subText = early
      ? `You escaped with ${formatTime(gameState.remaining)} still owed to the Department. They will invoice you.`
      : 'The door opens normally. Somehow, that feels worse.';

    this.add.text(copyX, copyY + 138, subText, {
      fontFamily: '"DM Mono", monospace',
      fontSize: '11px',
      color: '#a9ad9e',
      wordWrap: { width: 390 },
      lineSpacing: 6,
    });

    // WAIT AGAIN button
    const btnX = copyX + 86;
    const btnY = copyY + 220;
    const btnBg = this.add
      .rectangle(btnX, btnY, 172, 36, 0x223637)
      .setStrokeStyle(1, 0x9b886b)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(btnX, btnY, 'WAIT AGAIN', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '10px',
        color: '#e2d6bd',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    btnBg.on('pointerover', () => btnBg.setFillStyle(0xcf7447));
    btnBg.on('pointerout', () => btnBg.setFillStyle(0x223637));
    btnBg.on('pointerdown', () => {
      playSound('click');
      this.scene.start('TicketMachineScene');
    });
  }
}
