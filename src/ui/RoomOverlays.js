import { playSound } from '../audio/soundEngine.js';
import { KEYPAD_ERRORS, ROOM_HEIGHT, ROOM_WIDTH } from '../data/roomData.js';
import { addDocumentFragment, addItem, CLUE_LABELS, gameState, PALETTE } from '../state/gameState.js';

/**
 * Manages the Phaser-rendered dialogue transcript card and modal overlay panels.
 */
export class RoomOverlays {
  constructor(scene, callbacks) {
    this.scene = scene;
    this.callbacks = callbacks;
    this.activePanel = null;
    this.hasScene = false;
    this.keypadCode = '';
    this.keypadMessage = '';
    this.cabinetMessage = '';

    this.dialogueLayer = scene.add.container(0, 0).setDepth(150).setVisible(false);
    this.modalLayer = scene.add.container(0, 0).setDepth(160).setVisible(false);
  }

  isOpen() {
    return this.hasScene || this.activePanel !== null;
  }

  closeAll() {
    this.hasScene = false;
    this.activePanel = null;
    this.dialogueLayer.removeAll(true).setVisible(false);
    this.modalLayer.removeAll(true).setVisible(false);
  }

  closeDialogue() {
    this.hasScene = false;
    this.dialogueLayer.removeAll(true).setVisible(false);
  }

  closePanel() {
    this.activePanel = null;
    this.modalLayer.removeAll(true).setVisible(false);
  }

  showDialogue(sceneData) {
    if (!sceneData) return;
    this.closePanel();
    this.dialogueLayer.removeAll(true).setVisible(true);
    this.hasScene = true;

    const cardW = 440;
    const choices = sceneData.choices || [];
    const textObj = this.scene.add.text(0, 0, sceneData.text, {
      fontFamily: '"DM Mono", monospace',
      fontSize: '10px',
      color: '#53605c',
      wordWrap: { width: cardW - 64 },
      lineSpacing: 5,
    });
    const textHeight = textObj.height;
    const choiceMetrics = choices.map((c) => {
      const label = this.scene.add.text(0, 0, c.label, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#e2d6bd',
      });
      return { choice: c, label, btnW: label.width + 20 };
    });

    let simX = 26;
    let choiceRows = choices.length ? 1 : 0;
    choiceMetrics.forEach((m) => {
      if (simX + m.btnW > cardW - 20) {
        simX = 26;
        choiceRows += 1;
      }
      simX += m.btnW + 8;
    });

    const choiceHeight = choiceRows ? choiceRows * 34 + 8 : 0;
    const cardH = Math.max(122, 86 + textHeight + choiceHeight);

    const cardX = ROOM_WIDTH - cardW - 26;
    const cardY = ROOM_HEIGHT - cardH - 22;

    const shadow = this.scene.add.rectangle(
      cardX + cardW / 2 + 7,
      cardY + cardH / 2 + 9,
      cardW,
      cardH,
      0x04090b,
      0.56
    );
    const bg = this.scene.add
      .rectangle(cardX + cardW / 2, cardY + cardH / 2, cardW, cardH, PALETTE.paper)
      .setStrokeStyle(1.2, 0x8f7e62, 0.75)
      .setInteractive();
    const borderLeft = this.scene.add.rectangle(
      cardX + 3,
      cardY + cardH / 2,
      6,
      cardH,
      PALETTE.orange
    );
    const innerRule = this.scene.add
      .rectangle(cardX + cardW / 2 + 3, cardY + cardH / 2, cardW - 14, cardH - 10)
      .setStrokeStyle(1, 0xb8aa8e, 0.45);

    const topRule = this.scene.add.graphics();
    topRule.fillStyle(0x283638, 1);
    for (let dx = 0; dx < cardW; dx += 9) {
      topRule.fillRect(cardX + dx, cardY, 4, 3);
    }

    const eyebrow = this.scene.add.text(cardX + 26, cardY + 18, 'TRANSCRIPT / ACTIVE', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '7px',
      color: '#a65e3e',
      letterSpacing: 2,
    });

    const title = this.scene.add.text(cardX + 26, cardY + 32, sceneData.title, {
      fontFamily: '"Newsreader", Georgia, serif',
      fontSize: '20px',
      color: PALETTE.inkText,
    });

    textObj.setPosition(cardX + 26, cardY + 62);

    const closeBtn = this.scene.add
      .text(cardX + cardW - 20, cardY + 18, '✕', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '13px',
        color: PALETTE.inkText,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    closeBtn.on('pointerover', () => closeBtn.setColor('#cf7447'));
    closeBtn.on('pointerout', () => closeBtn.setColor(PALETTE.inkText));
    closeBtn.on('pointerdown', () => {
      playSound('click');
      this.closeDialogue();
    });

    this.dialogueLayer.add([shadow, bg, borderLeft, innerRule, topRule, eyebrow, title, textObj, closeBtn]);
    this.dialogueLayer.setAlpha(0);
    this.scene.tweens.add({
      targets: this.dialogueLayer,
      alpha: 1,
      duration: 140,
      ease: 'Cubic.easeOut',
    });

    let nextX = cardX + 26;
    let choiceY = cardY + 76 + textHeight;
    choiceMetrics.forEach(({ choice: c, label, btnW }) => {
      const btnH = 26;
      if (nextX + btnW > cardX + cardW - 20) {
        nextX = cardX + 26;
        choiceY += btnH + 8;
      }
      const btnBg = this.scene.add
        .rectangle(nextX + btnW / 2, choiceY + btnH / 2, btnW, btnH, 0x223637)
        .setInteractive({ useHandCursor: true });
      label.setPosition(nextX + 10, choiceY + 8);

      btnBg.on('pointerover', () => btnBg.setFillStyle(PALETTE.orange));
      btnBg.on('pointerout', () => btnBg.setFillStyle(0x223637));
      btnBg.on('pointerdown', () => this.callbacks.onDialogueChoice(c.action));

      this.dialogueLayer.add([btnBg, label]);
      nextX += btnW + 8;
    });
  }

  openPanel(name) {
    this.closeDialogue();
    this.activePanel = name;
    this.keypadMessage = '';
    this.cabinetMessage = '';
    if (name === 'keypad') {
      this.keypadCode = '';
    }
    this.renderPanel();
  }

  handleKeyDown(key) {
    if (this.activePanel !== 'keypad') return;
    if (/^[0-9]$/.test(key)) {
      playSound('click');
      this.keypadCode = (this.keypadCode + key).slice(0, 4);
      this.renderPanel();
    } else if (key === 'Backspace') {
      playSound('click');
      this.keypadCode = this.keypadCode.slice(0, -1);
      this.renderPanel();
    } else if (key === 'Enter') {
      this.submitKeypadCode();
    }
  }

  submitKeypadCode() {
    if (this.keypadCode === gameState.departureCode) {
      playSound('unlock');
      this.closePanel();
      this.callbacks.onEscape();
    } else {
      playSound('bad');
      this.keypadMessage = KEYPAD_ERRORS[Math.floor(Math.random() * KEYPAD_ERRORS.length)];
      this.keypadCode = '';
      this.renderPanel();
    }
  }

  renderPanel() {
    this.modalLayer.removeAll(true).setVisible(true);

    // Backdrop dimming + click-outside-to-close
    const backdrop = this.scene.add
      .rectangle(ROOM_WIDTH / 2, ROOM_HEIGHT / 2, ROOM_WIDTH, ROOM_HEIGHT, 0x071113, 0.72)
      .setInteractive();
    backdrop.on('pointerdown', () => {
      playSound('click');
      this.closePanel();
    });

    const panelW = this.activePanel === 'inventory' ? 560 : 460;
    const panelH = this.activePanel === 'keypad' ? 390 : this.activePanel === 'cabinet' ? 330 : 320;
    const px = ROOM_WIDTH / 2;
    const py = ROOM_HEIGHT / 2;
    const left = px - panelW / 2;
    const top = py - panelH / 2;

    const cardShadow = this.scene.add.rectangle(px + 9, py + 13, panelW, panelH, 0x03090a, 0.65);
    const cardBg = this.scene.add
      .rectangle(px, py, panelW, panelH, PALETTE.paperDark)
      .setStrokeStyle(1.4, 0x9c8b6d, 0.8)
      .setInteractive();
    const innerFrame = this.scene.add
      .rectangle(px, py, panelW - 14, panelH - 14)
      .setStrokeStyle(1, 0xb8aa8e, 0.4);

    const closeBtn = this.scene.add
      .text(left + panelW - 18, top + 18, '✕', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '14px',
        color: PALETTE.inkText,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    closeBtn.on('pointerover', () => closeBtn.setColor('#cf7447'));
    closeBtn.on('pointerout', () => closeBtn.setColor(PALETTE.inkText));
    closeBtn.on('pointerdown', () => {
      playSound('click');
      this.closePanel();
    });

    this.modalLayer.add([backdrop, cardShadow, cardBg, innerFrame, closeBtn]);
    this.modalLayer.setAlpha(0);
    this.scene.tweens.add({
      targets: this.modalLayer,
      alpha: 1,
      duration: 140,
      ease: 'Cubic.easeOut',
    });

    if (this.activePanel === 'inventory') {
      this.renderInventory(left, top, panelW);
    } else if (this.activePanel === 'settings') {
      this.renderSettings(left, top, panelW);
    } else if (this.activePanel === 'keypad') {
      this.renderKeypad(left, top, panelW);
    } else if (this.activePanel === 'cabinet') {
      this.renderCabinet(left, top, panelW);
    } else if (this.activePanel === 'pause') {
      this.renderPause(px, py);
    }
  }

  renderHeader(left, top, eyebrow, title) {
    this.modalLayer.add([
      this.scene.add.text(left + 28, top + 24, eyebrow, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#a65e3e',
        letterSpacing: 2,
      }),
      this.scene.add.text(left + 28, top + 38, title, {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '23px',
        color: PALETTE.inkText,
      }),
    ]);
  }

  renderInventory(left, top, panelW) {
    this.renderHeader(left, top, 'PERSONAL EFFECTS / UNVERIFIED', 'CASE FILE');

    const col1X = left + 28;
    const col2X = left + panelW / 2 + 12;
    const startY = top + 82;

    this.modalLayer.add([
      this.scene.add.text(col1X, startY, 'DISCOVERED CLUES', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#8a5b43',
      }),
      this.scene.add.text(col2X, startY, 'POCKET CONTENTS', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#8a5b43',
      }),
    ]);

    if (gameState.clues.length === 0) {
      this.modalLayer.add(
        this.scene.add.text(col1X, startY + 24, 'Nothing filed. Start looking.', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          color: '#53605c',
        })
      );
    } else {
      gameState.clues.forEach((clueId, idx) => {
        const ry = startY + 24 + idx * 34;
        const box = this.scene.add
          .rectangle(col1X + 12, ry + 10, 24, 24, 0x000000, 0)
          .setStrokeStyle(1, 0x9c8d73);
        const num = this.scene.add
          .text(col1X + 12, ry + 10, `0${idx + 1}`, {
            fontFamily: '"DM Mono", monospace',
            fontSize: '8px',
            color: PALETTE.inkText,
          })
          .setOrigin(0.5);
        const lbl = this.scene.add.text(col1X + 32, ry + 4, CLUE_LABELS[clueId], {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          color: PALETTE.inkText,
        });
        this.modalLayer.add([box, num, lbl]);
      });
    }

    if (gameState.items.length === 0) {
      this.modalLayer.add(
        this.scene.add.text(col2X, startY + 24, 'Lint. Administrative lint.', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          color: '#53605c',
        })
      );
    } else {
      gameState.items.forEach((item, idx) => {
        const ry = startY + 24 + idx * 24;
        this.modalLayer.add(
          this.scene.add.text(col2X, ry, `• ${item}`, {
            fontFamily: '"DM Mono", monospace',
            fontSize: '9px',
            color: PALETTE.inkText,
          })
        );
      });
    }

    this.modalLayer.add(
      this.scene.add.text(
        col2X,
        top + 275,
        `DOCUMENT REASSEMBLY: ${gameState.documents}/3`,
        {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          color: '#a65e3e',
        }
      )
    );
  }

  renderSettings(left, top, panelW) {
    this.renderHeader(left, top, 'AURAL COMPLIANCE', 'SOUND CONTROL');

    const rows = [
      {
        label: 'Sound effects',
        value: gameState.muted ? 'OFF' : 'ON',
        active: !gameState.muted,
        onClick: () => {
          gameState.muted = !gameState.muted;
          this.callbacks.onSettingsChanged();
          this.renderPanel();
        },
      },
      {
        label: 'Ambient music',
        value: gameState.music ? 'ON' : 'OFF',
        active: gameState.music,
        onClick: () => {
          gameState.music = !gameState.music;
          this.callbacks.onSettingsChanged();
          this.renderPanel();
        },
      },
    ];

    rows.forEach((row, idx) => {
      const ry = top + 104 + idx * 52;
      const line = this.scene.add.line(left + 28, ry + 22, 0, 0, panelW - 56, 0, 0xb8af9a).setOrigin(0);
      const lbl = this.scene.add.text(left + 32, ry, row.label, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '10px',
        color: PALETTE.inkText,
      });
      const btnBg = this.scene.add
        .rectangle(left + panelW - 58, ry + 6, 54, 24, row.active ? 0x53675d : 0xded5be)
        .setStrokeStyle(1, 0x9b8d73)
        .setInteractive({ useHandCursor: true });
      const btnTxt = this.scene.add
        .text(left + panelW - 58, ry + 6, row.value, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          color: row.active ? '#ffffff' : PALETTE.inkText,
        })
        .setOrigin(0.5);
      btnBg.on('pointerdown', row.onClick);
      this.modalLayer.add([line, lbl, btnBg, btnTxt]);
    });

    // Volume stepper (- / +)
    const vy = top + 212;
    const vLbl = this.scene.add.text(left + 32, vy, 'Master volume', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '10px',
      color: PALETTE.inkText,
    });
    const volText = this.scene.add
      .text(left + panelW - 88, vy + 6, `${Math.round(gameState.volume * 100)}%`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '10px',
        color: PALETTE.inkText,
      })
      .setOrigin(0.5);

    const makeVolBtn = (bx, text, delta) => {
      const b = this.scene.add
        .rectangle(bx, vy + 6, 26, 24, 0xc8bea7)
        .setStrokeStyle(1, 0x9b8d73)
        .setInteractive({ useHandCursor: true });
      const t = this.scene.add
        .text(bx, vy + 6, text, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '11px',
          color: PALETTE.inkText,
        })
        .setOrigin(0.5);
      b.on('pointerdown', () => {
        gameState.volume = Phaser.Math.Clamp(Math.round((gameState.volume + delta) * 20) / 20, 0, 1);
        playSound('click');
        this.renderPanel();
      });
      this.modalLayer.add([b, t]);
    };

    this.modalLayer.add([vLbl, volText]);
    makeVolBtn(left + panelW - 134, '-', -0.1);
    makeVolBtn(left + panelW - 42, '+', 0.1);
  }

  renderKeypad(left, top, panelW) {
    this.renderHeader(left, top, 'DOOR CONTROL / MODEL 13', 'DEPARTURE CODE');

    const cx = left + panelW / 2;
    const dispBg = this.scene.add.rectangle(cx, top + 98, 280, 44, 0x182526);
    const dispTxt = this.scene.add
      .text(cx, top + 98, this.keypadCode.padEnd(4, '—').split('').join(' '), {
        fontFamily: '"DM Mono", monospace',
        fontSize: '22px',
        color: '#d9b56f',
      })
      .setOrigin(0.5);
    this.modalLayer.add([dispBg, dispTxt]);

    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'ENT'];
    keys.forEach((k, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const bx = cx - 94 + col * 94;
      const by = top + 148 + row * 42;
      const btn = this.scene.add
        .rectangle(bx, by, 86, 34, 0xc8bea7)
        .setStrokeStyle(1, 0x92876f)
        .setInteractive({ useHandCursor: true });
      const txt = this.scene.add
        .text(bx, by, k, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '10px',
          color: '#293536',
        })
        .setOrigin(0.5);

      btn.on('pointerover', () => {
        btn.setFillStyle(PALETTE.orange);
        txt.setColor('#ffffff');
      });
      btn.on('pointerout', () => {
        btn.setFillStyle(0xc8bea7);
        txt.setColor('#293536');
      });
      btn.on('pointerdown', () => {
        if (k === 'CLR') {
          playSound('click');
          this.keypadCode = '';
          this.renderPanel();
        } else if (k === 'ENT') {
          this.submitKeypadCode();
        } else {
          playSound('click');
          this.keypadCode = (this.keypadCode + k).slice(0, 4);
          this.renderPanel();
        }
      });

      this.modalLayer.add([btn, txt]);
    });

    if (this.keypadMessage) {
      this.modalLayer.add(
        this.scene.add
          .text(cx, top + 318, this.keypadMessage, {
            fontFamily: '"DM Mono", monospace',
            fontSize: '8px',
            color: '#ad4b36',
          })
          .setOrigin(0.5)
      );
    }

    this.modalLayer.add(
      this.scene.add
        .text(cx, top + 342, 'Four findings. Bureaucratic order.', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '8px',
          color: '#53605c',
        })
        .setOrigin(0.5)
    );
  }

  renderCabinet(left, top, panelW) {
    this.renderHeader(left, top, 'MAINTENANCE ACCESS', 'THREE SWITCHES');

    const cx = left + panelW / 2;
    this.modalLayer.add(
      this.scene.add.text(
        left + 28,
        top + 74,
        'The labels have been removed. The coffee machine may remember their service position.',
        {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          color: '#53605c',
          wordWrap: { width: panelW - 56 },
        }
      )
    );

    gameState.cabinetPattern.forEach((isUp, idx) => {
      const sx = cx - 72 + idx * 72;
      const sy = top + 162;
      const plate = this.scene.add
        .rectangle(sx, sy, 44, 86, 0xa79d86)
        .setStrokeStyle(4, 0x695e4d)
        .setInteractive({ useHandCursor: true });
      const toggle = this.scene.add.rectangle(sx, isUp ? sy - 16 : sy + 16, 28, 34, 0x303a37);
      const stateTxt = this.scene.add
        .text(sx, sy + 54, isUp ? 'UP' : 'DOWN', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '7px',
          color: '#53605c',
        })
        .setOrigin(0.5);

      plate.on('pointerdown', () => {
        playSound('click');
        gameState.cabinetPattern[idx] = !gameState.cabinetPattern[idx];
        this.renderPanel();
      });

      this.modalLayer.add([plate, toggle, stateTxt]);
    });

    const confirmBtn = this.scene.add
      .rectangle(cx, top + 258, 150, 32, 0x223637)
      .setInteractive({ useHandCursor: true });
    const confirmTxt = this.scene.add
      .text(cx, top + 258, 'TEST SEQUENCE', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#e2d6bd',
      })
      .setOrigin(0.5);

    confirmBtn.on('pointerover', () => confirmBtn.setFillStyle(PALETTE.orange));
    confirmBtn.on('pointerout', () => confirmBtn.setFillStyle(0x223637));
    confirmBtn.on('pointerdown', () => {
      const p = gameState.cabinetPattern;
      if (!p[0] && p[1] && !p[2]) {
        playSound('good');
        addItem('Brass cabinet key');
        if (!gameState.cabinetSolved) {
          gameState.cabinetSolved = true;
          addDocumentFragment();
        }
        this.closePanel();
        this.showDialogue({
          title: 'CABINET OPEN',
          text: 'Inside: a document fragment and a key tagged NOT A DOOR. Naturally.',
        });
        this.callbacks.onStateChanged();
      } else {
        playSound('bad');
        this.cabinetMessage = 'The cabinet emits a disappointed click.';
        this.renderPanel();
      }
    });

    this.modalLayer.add([confirmBtn, confirmTxt]);

    if (this.cabinetMessage) {
      this.modalLayer.add(
        this.scene.add
          .text(cx, top + 295, this.cabinetMessage, {
            fontFamily: '"DM Mono", monospace',
            fontSize: '8px',
            color: '#ad4b36',
          })
          .setOrigin(0.5)
      );
    }
  }

  renderPause(px, py) {
    this.modalLayer.add([
      this.scene.add
        .text(px, py - 66, 'WAIT SUSPENDED', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '8px',
          color: '#a65e3e',
          letterSpacing: 2,
        })
        .setOrigin(0.5),
      this.scene.add
        .text(px, py - 34, 'TIME HAS BEEN ASKED TO STOP', {
          fontFamily: '"Newsreader", Georgia, serif',
          fontSize: '23px',
          color: PALETTE.inkText,
        })
        .setOrigin(0.5),
      this.scene.add
        .text(px, py + 2, 'It has agreed, provisionally.', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '10px',
          color: '#53605c',
        })
        .setOrigin(0.5),
    ]);

    const btn = this.scene.add
      .rectangle(px, py + 58, 180, 34, 0x223637)
      .setInteractive({ useHandCursor: true });
    const txt = this.scene.add
      .text(px, py + 58, 'CONTINUE WAITING', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#e2d6bd',
      })
      .setOrigin(0.5);

    btn.on('pointerover', () => btn.setFillStyle(PALETTE.orange));
    btn.on('pointerout', () => btn.setFillStyle(0x223637));
    btn.on('pointerdown', () => {
      playSound('click');
      this.closePanel();
    });

    this.modalLayer.add([btn, txt]);
  }
}
