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

    bg.fillStyle(0xe0b570, 0.14);
    bg.fillEllipse(doorX, doorY, 340, 480);

    bg.fillStyle(0x111d1d, 1);
    bg.fillRect(doorX - doorW / 2 - 14, doorY - doorH / 2 - 14, doorW + 28, doorH + 28);

    // Warm outdoor light gradient inside doorway
    bg.fillGradientStyle(0xffe5a4, 0xfff8db, 0xfff8db, 0xb9e0cf, 1);
    bg.fillRect(doorX - doorW / 2, doorY - doorH / 2, doorW, doorH);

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
