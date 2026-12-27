import Phaser from 'phaser';
import { playSound } from '../audio/soundEngine.js';
import { gameState, PALETTE, startNewRun, WAIT_OPTIONS } from '../state/gameState.js';

/**
 * Animated title & Q-MATIC ticket dispenser scene with game menu controls and modals.
 */
export default class TicketMachineScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TicketMachineScene' });
    this.isPrinting = false;
    this.isRollingDuration = false;
    this.activeModal = null;
    this.dustMotes = [];
    this.scanlineOffset = 0;
  }

  create() {
    this.isPrinting = false;
    this.isRollingDuration = false;
    this.activeModal = null;
    this.dustMotes = [];

    const { width, height } = this.scale;
    const cx = width / 2;

    this.drawBackdrop(width, height, cx);
    this.drawBackgroundProps(width);
    this.drawSwingingLamp(cx);
    this.createDustMotes(width, height);
    this.drawTicketMachine(cx, height);
    this.drawGameHud(width, height);
    this.createModalLayer(width, height);

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (!this.activeModal) this.handlePrint();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (!this.activeModal) this.handlePrint();
    });
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.activeModal) {
        playSound('click');
        this.closeModal();
      }
    });
  }

  update(_time, deltaMs) {
    const dt = Math.min(deltaMs / 1000, 0.05);

    // Drift ambient dust motes slowly upward and sideways
    this.dustMotes.forEach((m) => {
      m.sprite.y -= m.vy * dt;
      m.sprite.x += Math.sin(this.time.now * 0.001 + m.phase) * m.vx * dt;
      if (m.sprite.y < 30) {
        m.sprite.y = 510;
        m.sprite.x = m.baseX;
      }
    });

    // Roll CRT scanlines inside the Q-MATIC display
    if (this.scanlines) {
      this.scanlineOffset = (this.scanlineOffset + dt * 16) % 8;
      this.scanlines.y = -114 + this.scanlineOffset;
    }

    // Rotate mechanical paper-feed reel
    if (this.feedReel) {
      const spinSpeed = this.isPrinting ? 7.5 : 0.45;
      this.feedReel.rotation += dt * spinSpeed;
    }
  }

  drawBackdrop(width, height, cx) {
    const bg = this.add.graphics();
    bg.fillStyle(PALETTE.deep, 1);
    bg.fillRect(0, 0, width, height);

    // Atmospheric radial pools
    bg.fillStyle(0x192c30, 0.6);
    bg.fillEllipse(cx, height * 0.44, 680, 440);
    bg.fillStyle(0x36463f, 0.3);
    bg.fillEllipse(cx, height * 0.38, 360, 270);

    // Architectural grid lines
    bg.lineStyle(1, 0xe8ddc2, 0.045);
    for (let x = 0; x <= width; x += 64) {
      bg.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y <= height; y += 64) {
      bg.lineBetween(0, y, width, y);
    }

    // Subtle moving horizontal light sweep across the lobby wall
    const sweep = this.add.rectangle(-160, height * 0.5, 180, height, 0xe2a550, 0.025);
    this.tweens.add({
      targets: sweep,
      x: width + 180,
      duration: 7500,
      repeat: -1,
      repeatDelay: 2500,
      ease: 'Sine.easeInOut',
    });

    // Floor horizon & shadow pool under machine
    bg.fillStyle(0x071115, 0.85);
    bg.fillRect(0, height - 92, width, 92);
    bg.lineStyle(1, 0x2d4143, 0.6);
    bg.lineBetween(0, height - 92, width, height - 92);

    bg.fillStyle(0x050c10, 0.9);
    bg.fillEllipse(cx, height - 48, 340, 44);
  }

  drawBackgroundProps(width) {
    // Left wall: Eye-catching interactive Split-Flap Queue Marquee Board
    const leftX = 152;
    const boardY = 178;
    const boardW = 236;
    const boardH = 142;

    const boardContainer = this.add.container(leftX, boardY);
    const boardBg = this.add.graphics();
    boardBg.fillStyle(0x0b1518, 0.92);
    boardBg.lineStyle(2, 0x4b5b54, 0.95);
    boardBg.fillRoundedRect(-boardW / 2, -boardH / 2, boardW, boardH, 8);
    boardBg.strokeRoundedRect(-boardW / 2, -boardH / 2, boardW, boardH, 8);
    // Inner brass bezel
    boardBg.lineStyle(1, 0xd4a45a, 0.28);
    boardBg.strokeRoundedRect(-boardW / 2 + 5, -boardH / 2 + 5, boardW - 10, boardH - 10, 5);

    // Header bar + chasing LED pips
    const headerTitle = this.add
      .text(-boardW / 2 + 16, -boardH / 2 + 16, 'QUEUE DISPATCH', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7.5px',
        color: PALETTE.orangeHex,
        letterSpacing: 1.5,
      })
      .setOrigin(0, 0.5);

    const pingHint = this.add
      .text(boardW / 2 - 16, -boardH / 2 + 16, 'CLICK TO PING', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#8f9888',
      })
      .setOrigin(1, 0.5);

    const ledPips = [];
    for (let i = 0; i < 7; i++) {
      const pip = this.add.circle(-66 + i * 22, -boardH / 2 + 32, 2.5, 0x2f4342);
      ledPips.push(pip);
    }
    let ledIdx = 0;
    this.time.addEvent({
      delay: 240,
      loop: true,
      callback: () => {
        ledPips.forEach((p, idx) => {
          p.setFillStyle(idx === ledIdx ? 0xe2a550 : 0x243638);
        });
        ledIdx = (ledIdx + 1) % ledPips.length;
      },
    });

    // 3 Split-flap digit tiles
    const queueStates = [
      { digits: ['0', '9', '9'], note: 'STATUS: PLEASE REMAIN SEATED' },
      { digits: ['1', '0', '0'], note: 'STATUS: SKIPPED ON PURPOSE' },
      { digits: ['0', '0', '0'], note: 'MR. THORNE: STILL WAITING' },
      { digits: ['0', '1', '3'], note: 'EXIT 13: DO NOT ASK ABOUT 12' },
      { digits: ['E', 'R', 'R'], note: 'QUEUE OVERFLOW: TRY PANICKING' },
      { digits: ['∞', '∞', '∞'], note: 'LUNCH BREAK (INDEFINITE)' },
    ];
    let qIdx = 0;

    const digitTiles = [];
    [-54, 0, 54].forEach((dx, i) => {
      const tile = this.add.container(dx, -2);
      const tileBg = this.add
        .rectangle(0, 0, 44, 52, 0x162527)
        .setStrokeStyle(1.5, 0x3b4e4b);
      const tileGlow = this.add.rectangle(0, 0, 38, 46, 0xe2a550, 0.06);
      const digitTxt = this.add
        .text(0, 0, queueStates[0].digits[i], {
          fontFamily: '"DM Mono", monospace',
          fontSize: '26px',
          fontStyle: 'bold',
          color: '#f2be6b',
        })
        .setOrigin(0.5);
      const splitLine = this.add.rectangle(0, 0, 42, 1.5, 0x091113, 0.85);
      tile.add([tileBg, tileGlow, digitTxt, splitLine]);
      digitTiles.push({ tile, digitTxt });
    });

    // Status footer line inside marquee
    boardBg.fillStyle(0x132124, 1);
    boardBg.fillRoundedRect(-boardW / 2 + 14, 34, boardW - 28, 24, 4);
    const queueNote = this.add
      .text(0, 46, queueStates[0].note, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7.5px',
        color: '#d4cab0',
      })
      .setOrigin(0.5);

    const hitZone = this.add
      .zone(0, 0, boardW, boardH)
      .setInteractive({ useHandCursor: true });

    const advanceQueue = (fromClick = false) => {
      qIdx = (qIdx + 1) % queueStates.length;
      const next = queueStates[qIdx];
      if (fromClick) {
        playSound('click');
        this.tweens.add({
          targets: boardContainer,
          scale: { from: 1.03, to: 1 },
          duration: 160,
          ease: 'Back.easeOut',
        });
      }
      digitTiles.forEach(({ tile, digitTxt }, idx) => {
        this.tweens.add({
          targets: tile,
          scaleY: 0.08,
          duration: 75,
          delay: idx * 35,
          yoyo: true,
          onYoyo: () => digitTxt.setText(next.digits[idx]),
        });
      });
      queueNote.setText(next.note);
    };

    hitZone.on('pointerover', () => {
      boardBg.lineStyle(2, PALETTE.amber, 0.95);
      boardBg.strokeRoundedRect(-boardW / 2, -boardH / 2, boardW, boardH, 8);
      pingHint.setColor(PALETTE.amberHex);
    });
    hitZone.on('pointerout', () => {
      boardBg.lineStyle(2, 0x4b5b54, 0.95);
      boardBg.strokeRoundedRect(-boardW / 2, -boardH / 2, boardW, boardH, 8);
      pingHint.setColor('#8f9888');
    });
    hitZone.on('pointerdown', () => advanceQueue(true));

    boardContainer.add([
      boardBg,
      headerTitle,
      pingHint,
      ...ledPips,
      ...digitTiles.map((d) => d.tile),
      queueNote,
      hitZone,
    ]);

    this.time.addEvent({
      delay: 4800,
      loop: true,
      callback: () => advanceQueue(false),
    });

    // Right wall: Interactive backwards-ticking bureaucratic clock + clickable plaque
    const rightX = width - 152;
    const clockY = 136;
    const clockFaces = [
      { top: 'XIII', bot: 'VI', note: 'PLEASE EXPECT DELAYS' },
      { top: 'NOW', bot: 'LATER', note: 'TIME REFUSED TO BUDGE' },
      { top: '13', bot: '00', note: "IT'S ALWAYS 13 O'CLOCK" },
      { top: '?', bot: 'II', note: 'STOP TOUCHING THE CLOCK' },
      { top: 'WAIT', bot: 'SOON', note: 'A MINUTE WAS FILED AWAY' },
    ];
    let clockIdx = 0;

    const clockContainer = this.add.container(rightX, clockY);
    const clockHalo = this.add.circle(0, 0, 48, PALETTE.amber, 0);
    const clockGfx = this.add.graphics();
    clockGfx.fillStyle(0x0b1619, 0.55).fillCircle(3, 5, 43);
    clockGfx.fillStyle(0xd9cfb5, 1).lineStyle(6, 0x34271f, 1);
    clockGfx.fillCircle(0, 0, 41).strokeCircle(0, 0, 41);
    clockGfx.lineStyle(1, 0x9c8d73, 0.6).strokeCircle(0, 0, 35);

    const clockTopTxt = this.add
      .text(0, -25, clockFaces[0].top, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#a65037',
      })
      .setOrigin(0.5);
    const clockBotTxt = this.add
      .text(0, 25, clockFaces[0].bot, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#2c2925',
      })
      .setOrigin(0.5);

    const hourHand = this.add.rectangle(0, 0, 2.5, 18, 0x34271f).setOrigin(0.5, 1);
    const secHand = this.add.rectangle(0, 0, 1.5, 27, 0xa65037).setOrigin(0.5, 1);
    const centerPin = this.add.circle(0, 0, 3, 0x34271f);
    const clockHit = this.add
      .circle(0, 0, 44, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    clockContainer.add([
      clockHalo,
      clockGfx,
      clockTopTxt,
      clockBotTxt,
      hourHand,
      secHand,
      centerPin,
      clockHit,
    ]);

    this.time.addEvent({
      delay: 350,
      loop: true,
      callback: () => {
        secHand.angle -= 6;
        hourHand.angle += 0.35;
      },
    });

    // Clickable plaque below clock
    const plaqueY = clockY + 60;
    const plaqueBg = this.add
      .rectangle(rightX, plaqueY, 184, 30, 0x132227, 0.92)
      .setStrokeStyle(1, 0x4b5b54, 0.9)
      .setInteractive({ useHandCursor: true });
    const plaqueTxt = this.add
      .text(rightX, plaqueY, clockFaces[0].note, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7.5px',
        color: PALETTE.orangeHex,
      })
      .setOrigin(0.5);

    const triggerClockNudge = () => {
      playSound('good');
      clockIdx = (clockIdx + 1) % clockFaces.length;
      const face = clockFaces[clockIdx];
      clockTopTxt.setText(face.top);
      clockBotTxt.setText(face.bot);
      plaqueTxt.setText(face.note);

      this.tweens.add({
        targets: clockContainer,
        scale: { from: 1.09, to: 1 },
        duration: 240,
        ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: secHand,
        angle: secHand.angle - 180,
        duration: 320,
        ease: 'Cubic.easeOut',
      });
      this.tweens.add({
        targets: hourHand,
        angle: hourHand.angle + 45,
        duration: 320,
        ease: 'Cubic.easeOut',
      });
    };

    const setClockHover = (hovering) => {
      clockHalo.setFillStyle(PALETTE.amber, hovering ? 0.16 : 0);
      plaqueBg.setStrokeStyle(1, hovering ? PALETTE.amber : 0x4b5b54, 0.95);
    };

    clockHit.on('pointerover', () => setClockHover(true));
    clockHit.on('pointerout', () => setClockHover(false));
    clockHit.on('pointerdown', triggerClockNudge);

    plaqueBg.on('pointerover', () => setClockHover(true));
    plaqueBg.on('pointerout', () => setClockHover(false));
    plaqueBg.on('pointerdown', triggerClockNudge);
  }

  drawSwingingLamp(cx) {
    const lampPivot = this.add.container(cx, 0);
    const cord = this.add.line(0, 0, 0, 0, 0, 82, 0x263536).setOrigin(0);
    const cone = this.add.triangle(0, 82, 0, 0, -175, 420, 175, 420, 0xe5b86b, 0.055).setOrigin(0.5, 0);
    const shade = this.add.graphics();
    shade.fillStyle(0x283534, 1);
    shade.fillTriangle(-24, 92, 24, 92, 8, 76);
    shade.fillRect(-8, 74, 16, 4);
    const bulb = this.add.ellipse(0, 93, 14, 6, 0xf2c97d, 0.9);

    lampPivot.add([cone, cord, shade, bulb]);
    lampPivot.setAngle(-1.8);

    this.tweens.add({
      targets: lampPivot,
      angle: 1.8,
      duration: 3600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: [cone, bulb],
      alpha: { from: 0.75, to: 1 },
      duration: 2100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  createDustMotes(width, height) {
    for (let i = 0; i < 24; i++) {
      const baseX = Phaser.Math.Between(Math.round(width * 0.2), Math.round(width * 0.8));
      const y = Phaser.Math.Between(60, height - 40);
      const radius = Phaser.Math.FloatBetween(1, 2.2);
      const sprite = this.add.circle(
        baseX,
        y,
        radius,
        i % 3 === 0 ? 0xe2a550 : 0xe8ddc2,
        Phaser.Math.FloatBetween(0.12, 0.35)
      );
      this.dustMotes.push({
        sprite,
        baseX,
        vy: Phaser.Math.FloatBetween(6, 16),
        vx: Phaser.Math.FloatBetween(4, 10),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
  }

  drawTicketMachine(cx, height) {
    const machineY = height * 0.56;
    const machine = this.add.container(cx, machineY);

    const body = this.add.graphics();
    // Outer chassis silhouette (rounded arch top)
    body.fillStyle(0x4d574b, 1);
    body.lineStyle(2, 0x9b9d80, 1);
    body.fillRoundedRect(-118, -186, 236, 372, { tl: 112, tr: 112, bl: 14, br: 14 });
    body.strokeRoundedRect(-118, -186, 236, 372, { tl: 112, tr: 112, bl: 14, br: 14 });

    // Metallic highlight panel
    body.fillStyle(0x858b75, 0.35);
    body.fillRoundedRect(-68, -178, 136, 356, { tl: 72, tr: 72, bl: 8, br: 8 });
    body.lineStyle(2, 0x17201e, 0.9);
    body.strokeRoundedRect(-115, -183, 230, 366, { tl: 109, tr: 109, bl: 12, br: 12 });

    // Q-MATIC plaque & blinking indicator lamp
    const brandText = this.add
      .text(0, -158, 'Q-MATIC', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#1c2828',
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    const lamp = this.add.circle(0, -140, 4, 0xd47e4a);
    this.tweens.add({
      targets: lamp,
      alpha: { from: 1, to: 0.25 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Stepped',
    });

    // CRT screen housing + subtle curved glass glint
    body.fillStyle(0x28312e, 1);
    body.fillRoundedRect(-92, -124, 184, 88, 8);
    body.fillStyle(0x16292a, 1);
    body.fillRoundedRect(-84, -116, 168, 72, 4);
    body.fillStyle(0xffffff, 0.045);
    body.fillTriangle(-82, -114, -22, -114, -82, -62);
    body.lineStyle(1, 0xa4a889, 0.4);
    body.strokeRoundedRect(-92, -124, 184, 88, 8);

    // Animated scanlines clipped to CRT screen
    this.scanlines = this.add.graphics();
    this.scanlines.lineStyle(1, 0xe8ddc2, 0.06);
    for (let sy = -8; sy < 84; sy += 4) {
      this.scanlines.lineBetween(-84, sy, 84, sy);
    }
    const crtMask = this.make.graphics({ add: false });
    crtMask.fillStyle(0xffffff);
    crtMask.fillRect(cx - 84, machineY - 116, 168, 72);
    this.scanlines.setMask(crtMask.createGeometryMask());

    const screenSubTop = this.add
      .text(0, -101, 'CIVIC WAITING DIVISION', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#c4c88e',
        alpha: 0.75,
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    this.screenMain = this.add
      .text(0, -80, 'TAKE A NUMBER', {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '18px',
        color: '#c4c88e',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    this.screenSubBottom = this.add
      .text(0, -58, 'SERVICE IS INEVITABLE', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#c4c88e',
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    // Pulsing halo + illuminated red-orange button
    const btnPulse = this.add.circle(0, 6, 36, 0xcf7447, 0.18);
    this.tweens.add({
      targets: btnPulse,
      scale: { from: 0.96, to: 1.24 },
      alpha: { from: 0.32, to: 0 },
      duration: 1500,
      repeat: -1,
      ease: 'Sine.easeOut',
    });

    const btnRing = this.add.circle(0, 6, 35, 0x323a34).setStrokeStyle(2, 0x212824);
    this.btnFace = this.add
      .circle(0, 4, 27, 0xcf5d38)
      .setStrokeStyle(2, 0xffbe88, 0.65)
      .setInteractive({ useHandCursor: true });
    const btnHighlight = this.add.circle(-7, -4, 8, 0xf29a62, 0.6);

    this.btnFace.on('pointerover', () => {
      if (!this.isPrinting) {
        this.btnFace.setFillStyle(0xde6d46);
        this.btnFace.setScale(1.04);
      }
    });
    this.btnFace.on('pointerout', () => {
      if (!this.isPrinting) {
        this.btnFace.setFillStyle(0xcf5d38);
        this.btnFace.setScale(1);
      }
    });
    this.btnFace.on('pointerdown', () => this.handlePrint());

    // Spinning tape / paper-feed reel inspection window on left flank
    body.fillStyle(0x16201f, 1).lineStyle(1, 0x858b75, 0.5);
    body.fillCircle(-74, 8, 17).strokeCircle(-74, 8, 17);
    this.feedReel = this.add.container(-74, 8);
    const reelGfx = this.add.graphics();
    reelGfx.lineStyle(1.5, 0xc4c88e, 0.55);
    reelGfx.strokeCircle(0, 0, 12);
    reelGfx.lineBetween(-11, 0, 11, 0);
    reelGfx.lineBetween(0, -11, 0, 11);
    reelGfx.fillStyle(0xd47e4a, 0.85).fillCircle(0, 0, 3);
    this.feedReel.add(reelGfx);

    // Ticket slot
    body.fillStyle(0x222b28, 1);
    body.lineStyle(2, 0x111918, 1);
    body.fillRoundedRect(-84, 62, 168, 50, 5);
    body.strokeRoundedRect(-84, 62, 168, 50, 5);

    const slotLabel = this.add
      .text(0, 75, 'RECEIPT / FATE', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#777e6d',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    // Bottom vents
    for (let i = 0; i < 4; i++) {
      body.fillStyle(0x1d2623, 1);
      body.fillRect(-44, 148 + i * 5, 88, 2);
    }

    // Paper ticket container (slides out from slot during "printing" phase)
    this.ticketContainer = this.add.container(0, 74).setVisible(false);
    const ticketMaskGfx = this.make.graphics({ add: false });
    ticketMaskGfx.fillStyle(0xffffff);
    ticketMaskGfx.fillRect(cx - 76, machineY + 76, 152, 134);
    this.ticketContainer.setMask(ticketMaskGfx.createGeometryMask());

    const paper = this.add.graphics();
    paper.fillStyle(0xe8dfc8, 1);
    paper.fillRect(-60, 0, 120, 112);
    paper.lineStyle(1, 0x666666, 0.6);
    paper.lineBetween(-60, 2, 60, 2);
    paper.fillStyle(0x222b28, 1);
    paper.fillCircle(-60, 62, 5);
    paper.fillCircle(60, 62, 5);

    this.ticketNumText = this.add
      .text(0, 22, 'NO. 000', {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '20px',
        color: '#302e28',
      })
      .setOrigin(0.5);

    const waitTitle = this.add
      .text(0, 48, 'YOUR WAITING TIME', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#4c493e',
      })
      .setOrigin(0.5);

    this.ticketMinText = this.add
      .text(0, 66, '15 MINUTES', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '12px',
        color: '#302e28',
      })
      .setOrigin(0.5);

    const ticketFooter = this.add
      .text(0, 92, 'DO NOT LOSE YOURSELF', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6px',
        color: '#5a564c',
      })
      .setOrigin(0.5);

    this.ticketContainer.add([
      paper,
      this.ticketNumText,
      waitTitle,
      this.ticketMinText,
      ticketFooter,
    ]);

    machine.add([
      body,
      brandText,
      lamp,
      this.scanlines,
      screenSubTop,
      this.screenMain,
      this.screenSubBottom,
      btnPulse,
      btnRing,
      this.btnFace,
      btnHighlight,
      this.feedReel,
      slotLabel,
      this.ticketContainer,
    ]);

    // Subtle idle hum tremor matching @keyframes machineHum
    this.tweens.add({
      targets: machine,
      x: cx + 0.6,
      duration: 130,
      yoyo: true,
      repeat: -1,
      repeatDelay: 2400,
    });
  }

  drawGameHud(width, height) {
    // Top-left Title Plaque
    this.add.text(28, 18, 'DEPARTMENT OF TEMPORAL AFFAIRS', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '8px',
      color: PALETTE.orangeHex,
      letterSpacing: 2,
    });
    this.add.text(28, 30, 'THE WAITING ROOM', {
      fontFamily: '"Newsreader", Georgia, serif',
      fontSize: '23px',
      color: PALETTE.creamHex,
      letterSpacing: 1.5,
    });
    const statusDot = this.add.circle(33, 64, 3.5, 0x87b38d);
    this.tweens.add({
      targets: statusDot,
      alpha: { from: 1, to: 0.3 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });
    this.add.text(43, 59, 'LOBBY TERMINAL • READY', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '8px',
      color: '#8f9888',
      letterSpacing: 1,
    });

    // Top-right Clickable Game Utility Icons (Controls, Briefing, Audio Settings, Quick Mute)
    const iconConfigs = [
      {
        kind: 'controls',
        label: 'CONTROLS',
        x: width - 190,
        onClick: () => this.openModal('controls'),
      },
      {
        kind: 'briefing',
        label: 'BRIEFING',
        x: width - 138,
        onClick: () => this.openModal('briefing'),
      },
      {
        kind: 'settings',
        label: 'AUDIO',
        x: width - 86,
        onClick: () => this.openModal('settings'),
      },
      {
        kind: 'mute',
        label: 'MUTE',
        x: width - 34,
        onClick: () => {
          gameState.muted = !gameState.muted;
          if (!gameState.muted) playSound('click');
          this.refreshMuteIcon();
        },
      },
    ];

    iconConfigs.forEach((cfg) => {
      const btn = this.add
        .rectangle(cfg.x, 38, 40, 38, 0x0d1a1d, 0.9)
        .setStrokeStyle(1, 0x5c6b64)
        .setInteractive({ useHandCursor: true });

      const tip = this.add
        .text(cfg.x, 66, cfg.label, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '7px',
          color: '#b9b49f',
        })
        .setOrigin(0.5)
        .setAlpha(0.7);

      const iconGfx = this.drawVectorIcon(cfg.kind, cfg.x, 38);
      if (cfg.kind === 'mute') {
        this.muteIconContainer = iconGfx;
        this.muteBtnRect = btn;
        this.muteTipText = tip;
        this.refreshMuteIcon();
      }

      btn.on('pointerover', () => {
        btn.setStrokeStyle(1, PALETTE.amber);
        btn.setFillStyle(0x16292d, 0.95);
        tip.setAlpha(1).setColor(PALETTE.amberHex);
      });
      btn.on('pointerout', () => {
        btn.setStrokeStyle(1, 0x5c6b64);
        btn.setFillStyle(0x0d1a1d, 0.9);
        tip.setAlpha(0.7).setColor('#b9b49f');
      });
      btn.on('pointerdown', () => {
        if (cfg.kind !== 'mute') playSound('click');
        cfg.onClick();
      });
    });

    // Left Console Card: Interactive Wait Duration Gauge & Mode Selector
    const leftCardX = 152;
    const leftCardY = 380;
    const cardW = 240;
    const cardH = 180;

    this.add
      .rectangle(leftCardX, leftCardY, cardW, cardH, 0x0d1a1d, 0.88)
      .setStrokeStyle(1, 0x4b5b54);

    this.add.text(leftCardX - cardW / 2 + 16, leftCardY - cardH / 2 + 16, 'APPOINTMENT MODE', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '7px',
      color: PALETTE.orangeHex,
      letterSpacing: 1.5,
    });
    this.add.text(leftCardX - cardW / 2 + 16, leftCardY - cardH / 2 + 30, 'WAIT DURATION', {
      fontFamily: '"Newsreader", Georgia, serif',
      fontSize: '18px',
      color: PALETTE.creamHex,
    });

    // Clickable [ROLL] shuffle button in card header
    const rollBtn = this.add
      .rectangle(leftCardX + cardW / 2 - 36, leftCardY - cardH / 2 + 26, 46, 20, 0x182b2e)
      .setStrokeStyle(1, 0x5c6b64)
      .setInteractive({ useHandCursor: true });
    const rollTxt = this.add
      .text(leftCardX + cardW / 2 - 36, leftCardY - cardH / 2 + 26, 'ROLL', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7.5px',
        color: PALETTE.amberHex,
      })
      .setOrigin(0.5);

    const durationOptions = [
      { label: '???', full: 'RANDOM', value: null, mood: 'FATE DECIDES • MYSTERY WAIT', color: 0xe2a550, ratio: 0.1 },
      { label: '15M', full: '15 MIN', value: 15, mood: 'EXPRESS • BRISK PANIC', color: 0x76b093, ratio: 0.3 },
      { label: '30M', full: '30 MIN', value: 30, mood: 'STANDARD • CIVIC DELAY', color: 0xd9b56f, ratio: 0.55 },
      { label: '45M', full: '45 MIN', value: 45, mood: 'EXTENDED • DEEP SIGH', color: 0xd98652, ratio: 0.78 },
      { label: '60M', full: '60 MIN', value: 60, mood: 'MARATHON • FULL DREAD', color: 0xcf5d38, ratio: 1.0 },
    ];
    void WAIT_OPTIONS;

    // Patience / Dread meter bar + animated needle
    const meterW = 208;
    const meterX = leftCardX - meterW / 2;
    const meterY = leftCardY - 12;

    this.add
      .rectangle(leftCardX, meterY, meterW, 12, 0x091316)
      .setStrokeStyle(1, 0x354745);
    this.durationFill = this.add
      .rectangle(meterX + 2, meterY, 20, 8, 0xe2a550)
      .setOrigin(0, 0.5);
    this.durationNeedle = this.add
      .rectangle(meterX + 22, meterY, 4, 18, 0xe8ddc2)
      .setStrokeStyle(1, 0x132229);

    // Mood / Vibe readout pill (clickable to cycle)
    const moodBg = this.add
      .rectangle(leftCardX, leftCardY + 18, meterW, 24, 0x132227)
      .setStrokeStyle(1, 0x2f4342)
      .setInteractive({ useHandCursor: true });
    this.durationMoodText = this.add
      .text(leftCardX, leftCardY + 18, durationOptions[0].mood, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7.5px',
        color: '#e8ddc2',
      })
      .setOrigin(0.5);

    this.durationButtons = [];
    durationOptions.forEach((opt, idx) => {
      const btnW = 38;
      const btnH = 28;
      const bx = leftCardX - 85 + idx * 42.5;
      const by = leftCardY + 56;

      const pill = this.add
        .rectangle(bx, by, btnW, btnH, 0x15262a)
        .setStrokeStyle(1, 0x50615a)
        .setInteractive({ useHandCursor: true });
      const pillTxt = this.add
        .text(bx, by, opt.label, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '8.5px',
          color: PALETTE.creamHex,
        })
        .setOrigin(0.5);

      const selectOption = () => {
        if (this.isPrinting) return;
        playSound('click');
        gameState.preferredMinutes = opt.value;
        this.refreshDurationButtons(durationOptions);
        this.tweens.add({
          targets: [pill, pillTxt],
          scale: { from: 0.9, to: 1 },
          duration: 160,
          ease: 'Back.easeOut',
        });
      };

      pill.on('pointerover', () => {
        if (gameState.preferredMinutes !== opt.value) {
          pill.setStrokeStyle(1, PALETTE.amber);
        }
      });
      pill.on('pointerout', () => {
        if (gameState.preferredMinutes !== opt.value) {
          pill.setStrokeStyle(1, 0x50615a);
        }
      });
      pill.on('pointerdown', selectOption);

      this.durationButtons.push({ ...opt, pill, pillTxt });
    });

    const cycleDuration = () => {
      if (this.isPrinting) return;
      playSound('click');
      const curIdx = durationOptions.findIndex((o) => o.value === gameState.preferredMinutes);
      const next = durationOptions[(curIdx + 1) % durationOptions.length];
      gameState.preferredMinutes = next.value;
      this.refreshDurationButtons(durationOptions);
    };

    moodBg.on('pointerdown', cycleDuration);
    rollBtn.on('pointerover', () => rollBtn.setStrokeStyle(1, PALETTE.amber));
    rollBtn.on('pointerout', () => rollBtn.setStrokeStyle(1, 0x5c6b64));
    rollBtn.on('pointerdown', () => {
      if (this.isPrinting || this.isRollingDuration) return;
      this.isRollingDuration = true;
      const finalChoices = durationOptions.filter((o) => o.value !== gameState.preferredMinutes);
      const finalPick = finalChoices[Math.floor(Math.random() * finalChoices.length)];
      const spinSteps = [65, 85, 110, 145, 190];
      let elapsed = 0;

      spinSteps.forEach((stepDelay, idx) => {
        elapsed += stepDelay;
        this.time.delayedCall(elapsed, () => {
          playSound('click');
          const tempPick = durationOptions[(idx + Math.floor(Math.random() * 4)) % durationOptions.length];
          gameState.preferredMinutes = tempPick.value;
          this.refreshDurationButtons(durationOptions);
          this.tweens.add({
            targets: [rollBtn, rollTxt],
            angle: { from: idx % 2 === 0 ? -7 : 7, to: 0 },
            duration: 90,
          });
        });
      });

      this.time.delayedCall(elapsed + 210, () => {
        playSound('good');
        gameState.preferredMinutes = finalPick.value;
        this.refreshDurationButtons(durationOptions);
        this.isRollingDuration = false;
      });
    });

    this.refreshDurationButtons(durationOptions);

    // Right Console Card: Visitor Gents / Ladies Symbol Selector + Primary Play CTA
    const rightCardX = width - 152;
    const rightCardY = 353;
    const rightCardH = 246;

    this.add
      .rectangle(rightCardX, rightCardY, cardW, rightCardH, 0x0d1a1d, 0.88)
      .setStrokeStyle(1, 0x4b5b54);

    this.add.text(
      rightCardX - cardW / 2 + 16,
      rightCardY - rightCardH / 2 + 14,
      'VISITOR PROFILE',
      {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: PALETTE.orangeHex,
        letterSpacing: 1.5,
      }
    );
    this.add.text(
      rightCardX - cardW / 2 + 16,
      rightCardY - rightCardH / 2 + 27,
      'SELECT CHARACTER',
      {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '16px',
        color: PALETTE.creamHex,
      }
    );

    const genderConfigs = [
      { id: 'he', x: rightCardX - 54 },
      { id: 'she', x: rightCardX + 54 },
    ];
    this.genderCards = [];
    const genderCardY = rightCardY - 40;

    genderConfigs.forEach((g) => {
      const box = this.add
        .rectangle(g.x, genderCardY, 100, 56, 0x15262a)
        .setStrokeStyle(1, 0x50615a)
        .setInteractive({ useHandCursor: true });

      const symbol = this.drawGenderSymbol(g.id, g.x, genderCardY);

      box.on('pointerover', () => {
        if (gameState.characterGender !== g.id) {
          box.setStrokeStyle(1, PALETTE.amber);
        }
      });
      box.on('pointerout', () => {
        if (gameState.characterGender !== g.id) {
          box.setStrokeStyle(1, 0x50615a);
        }
      });
      box.on('pointerdown', () => {
        if (this.isPrinting) return;
        playSound('click');
        gameState.characterGender = g.id;
        this.refreshGenderCards();
        this.tweens.add({
          targets: symbol.container,
          scale: { from: 1.18, to: 1.05 },
          duration: 180,
          ease: 'Back.easeOut',
        });
      });

      this.genderCards.push({ id: g.id, box, symbol });
    });
    this.refreshGenderCards();

    this.add.text(
      rightCardX - cardW / 2 + 16,
      rightCardY + 2,
      'Enter the waiting room, meet\nvisitors, or solve the exit clues.',
      {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7.5px',
        color: '#969d8d',
        lineSpacing: 4,
      }
    );

    // Primary Start CTA button
    this.startCtaBtn = this.add
      .rectangle(rightCardX, rightCardY + 52, 208, 38, PALETTE.orange)
      .setStrokeStyle(1, 0xffbe88, 0.7)
      .setInteractive({ useHandCursor: true });
    const startCtaLabel = this.add
      .text(rightCardX - 18, rightCardY + 52, 'TAKE A NUMBER', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#ffffff',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5);
    const enterBadge = this.add.rectangle(rightCardX + 74, rightCardY + 52, 38, 18, 0x223637);
    const enterBadgeTxt = this.add
      .text(rightCardX + 74, rightCardY + 52, 'ENTER', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#e8ddc2',
      })
      .setOrigin(0.5);

    this.startCtaBtn.on('pointerover', () => {
      if (!this.isPrinting) this.startCtaBtn.setFillStyle(0xde8252);
    });
    this.startCtaBtn.on('pointerout', () => {
      if (!this.isPrinting) this.startCtaBtn.setFillStyle(PALETTE.orange);
    });
    this.startCtaBtn.on('pointerdown', () => this.handlePrint());

    // Secondary quick buttons inside right card (HOW TO PLAY / SETTINGS)
    const quickActions = [
      { label: 'HOW TO PLAY', x: rightCardX - 54, modal: 'controls' },
      { label: 'SETTINGS', x: rightCardX + 54, modal: 'settings' },
    ];
    quickActions.forEach((qa) => {
      const qBtn = this.add
        .rectangle(qa.x, rightCardY + 94, 100, 26, 0x15262a)
        .setStrokeStyle(1, 0x50615a)
        .setInteractive({ useHandCursor: true });
      const qTxt = this.add
        .text(qa.x, rightCardY + 94, qa.label, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '8px',
          color: '#d4cab0',
        })
        .setOrigin(0.5);
      qBtn.on('pointerover', () => qBtn.setStrokeStyle(1, PALETTE.amber));
      qBtn.on('pointerout', () => qBtn.setStrokeStyle(1, 0x50615a));
      qBtn.on('pointerdown', () => {
        playSound('click');
        this.openModal(qa.modal);
      });
    });

    void startCtaLabel;
    void enterBadge;
    void enterBadgeTxt;

    // Footer status bar
    this.add.text(28, height - 18, 'BUILD v0.1 • PHASER 3', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '8px',
      color: '#6b756a',
    });
    this.add
      .text(width - 28, height - 18, 'CLICK BUTTON OR PRESS [ENTER] / [SPACE]', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#777e6d',
      })
      .setOrigin(1, 0);
  }

  drawVectorIcon(kind, cx, cy) {
    const c = this.add.container(cx, cy);
    const g = this.add.graphics();
    g.lineStyle(1.6, 0xe8ddc2, 1);

    if (kind === 'controls') {
      g.strokeCircle(0, 0, 9);
      const q = this.add
        .text(0, 0, '?', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '12px',
          color: '#e8ddc2',
        })
        .setOrigin(0.5);
      c.add([g, q]);
    } else if (kind === 'briefing') {
      g.strokeRect(-7, -9, 14, 18);
      g.lineBetween(-4, -3, 4, -3);
      g.lineBetween(-4, 1, 4, 1);
      g.lineBetween(-4, 5, 2, 5);
      c.add(g);
    } else if (kind === 'settings') {
      // Slider bars icon
      g.lineBetween(-7, -5, 7, -5);
      g.lineBetween(-7, 0, 7, 0);
      g.lineBetween(-7, 5, 7, 5);
      g.fillStyle(0xcf7447, 1);
      g.fillCircle(-3, -5, 2.3);
      g.fillCircle(3, 0, 2.3);
      g.fillCircle(-1, 5, 2.3);
      c.add(g);
    } else if (kind === 'mute') {
      g.fillStyle(0xe8ddc2, 1);
      g.fillRect(-8, -3, 4, 6);
      g.fillTriangle(-4, -3, 2, -8, 2, 8);
      g.fillTriangle(-4, 3, -4, -3, 2, 8);
      const waves = this.add.graphics();
      waves.lineStyle(1.5, 0xe8ddc2, 1);
      waves.beginPath();
      waves.arc(2, 0, 5, -0.7, 0.7, false);
      waves.strokePath();
      waves.beginPath();
      waves.arc(2, 0, 8.5, -0.7, 0.7, false);
      waves.strokePath();

      const slash = this.add.graphics();
      slash.lineStyle(2, 0xcf7447, 1);
      slash.lineBetween(-8, -8, 8, 8);

      c.add([g, waves, slash]);
      c.waves = waves;
      c.slash = slash;
    }

    return c;
  }

  drawGenderSymbol(kind, cx, cy) {
    const container = this.add.container(cx, cy);
    const gfx = this.add.graphics();

    const redraw = (color) => {
      gfx.clear();
      gfx.fillStyle(color, 1);

      if (kind === 'he') {
        // Classic Gents silhouette (head, broad shoulders/torso, trousers)
        gfx.fillCircle(0, -14, 5.2);
        gfx.fillRoundedRect(-8.5, -7, 17, 15, 4);
        gfx.fillRoundedRect(-7.5, 4, 6.2, 15, 2.5);
        gfx.fillRoundedRect(1.3, 4, 6.2, 15, 2.5);
      } else {
        // Classic Ladies silhouette (head, shoulders, flared A-line skirt, legs)
        gfx.fillCircle(0, -14, 5.2);
        gfx.fillRoundedRect(-6.5, -7, 13, 9, 4);
        gfx.fillTriangle(0, -4, -10.5, 11, 10.5, 11);
        gfx.fillRoundedRect(-5.5, 9, 4.2, 10, 2);
        gfx.fillRoundedRect(1.3, 9, 4.2, 10, 2);
      }
    };

    redraw(0xe8ddc2);
    container.add(gfx);
    return { container, redraw };
  }

  refreshGenderCards() {
    if (!this.genderCards) return;
    this.genderCards.forEach(({ id, box, symbol }) => {
      const selected = gameState.characterGender === id;
      box.setFillStyle(selected ? 0x263f40 : 0x15262a);
      box.setStrokeStyle(selected ? 1.8 : 1, selected ? PALETTE.amber : 0x50615a);
      symbol.redraw(selected ? 0xf2be6b : 0xb9b49f);
      symbol.container.setScale(selected ? 1.06 : 0.94);
    });
  }

  refreshMuteIcon() {
    if (!this.muteIconContainer) return;
    this.muteIconContainer.waves.setVisible(!gameState.muted);
    this.muteIconContainer.slash.setVisible(gameState.muted);
    this.muteTipText?.setText(gameState.muted ? 'MUTED' : 'SOUND');
  }

  refreshDurationButtons(durationOptions) {
    const active =
      durationOptions?.find((o) => o.value === gameState.preferredMinutes) ||
      this.durationButtons.find((o) => o.value === gameState.preferredMinutes) ||
      this.durationButtons[0];

    this.durationButtons.forEach(({ value, pill, pillTxt, color }) => {
      const selected = gameState.preferredMinutes === value;
      pill.setFillStyle(selected ? 0x263f40 : 0x15262a);
      pill.setStrokeStyle(selected ? 1.5 : 1, selected ? color : 0x50615a);
      pillTxt.setColor(selected ? '#ffffff' : '#c9c0a6');
    });

    if (active && this.durationFill && this.durationNeedle) {
      const meterW = 204;
      const targetW = Math.max(14, Math.round(meterW * active.ratio));
      const baseLeft = 152 - 104 + 2;
      this.durationFill.setFillStyle(active.color);
      this.durationMoodText?.setText(active.mood);

      this.tweens.add({
        targets: this.durationFill,
        width: targetW,
        duration: 240,
        ease: 'Cubic.easeOut',
      });
      this.tweens.add({
        targets: this.durationNeedle,
        x: baseLeft + targetW,
        duration: 240,
        ease: 'Back.easeOut',
      });
    }
  }

  createModalLayer(width, height) {
    this.modalLayer = this.add.container(0, 0).setDepth(120).setVisible(false);
    this.modalSize = { width, height };
  }

  closeModal() {
    this.activeModal = null;
    this.modalLayer.removeAll(true).setVisible(false);
  }

  openModal(name) {
    this.activeModal = name;
    this.modalLayer.removeAll(true).setVisible(true);

    const { width, height } = this.modalSize;
    const backdrop = this.add
      .rectangle(width / 2, height / 2, width, height, 0x071113, 0.75)
      .setInteractive();
    backdrop.on('pointerdown', () => {
      playSound('click');
      this.closeModal();
    });

    const panelW = 470;
    const panelH = 310;
    const px = width / 2;
    const py = height / 2;
    const left = px - panelW / 2;
    const top = py - panelH / 2;

    const shadow = this.add.rectangle(px + 8, py + 12, panelW, panelH, 0x03090a, 0.6);
    const card = this.add
      .rectangle(px, py, panelW, panelH, PALETTE.paperDark)
      .setStrokeStyle(1, 0xffffff, 0.4)
      .setInteractive();

    const closeBtn = this.add
      .text(left + panelW - 18, top + 18, '✕', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '14px',
        color: PALETTE.inkText,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      playSound('click');
      this.closeModal();
    });

    this.modalLayer.add([backdrop, shadow, card, closeBtn]);

    if (name === 'controls') {
      this.renderControlsModal(left, top, panelW);
    } else if (name === 'briefing') {
      this.renderBriefingModal(left, top, panelW);
    } else if (name === 'settings') {
      this.renderSettingsModal(left, top, panelW);
    }
  }

  renderModalHeader(left, top, eyebrow, title) {
    this.modalLayer.add([
      this.add.text(left + 28, top + 24, eyebrow, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#a65e3e',
        letterSpacing: 2,
      }),
      this.add.text(left + 28, top + 38, title, {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '23px',
        color: PALETTE.inkText,
      }),
    ]);
  }

  renderControlsModal(left, top, panelW) {
    this.renderModalHeader(left, top, 'VISITOR ORIENTATION', 'HOW TO PLAY');

    const rows = [
      ['WASD / ARROWS', 'Walk around the waiting room'],
      ['E / ENTER / CLICK', 'Inspect objects & talk to visitors'],
      ['ESC', 'Close dialogue or active panel'],
      ['OBJECTIVE', 'Find the 4 digits in bureaucratic order to unlock EXIT 13.'],
    ];

    rows.forEach(([key, desc], idx) => {
      const ry = top + 92 + idx * 44;
      const badge = this.add
        .rectangle(left + 90, ry + 8, 124, 24, 0xc8bea7)
        .setStrokeStyle(1, 0x9b8d73);
      const keyTxt = this.add
        .text(left + 90, ry + 8, key, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '8px',
          color: PALETTE.inkText,
        })
        .setOrigin(0.5);
      const descTxt = this.add.text(left + 166, ry + 1, desc, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#46524f',
        wordWrap: { width: panelW - 190 },
      });
      this.modalLayer.add([badge, keyTxt, descTxt]);
    });
  }

  renderBriefingModal(left, top, panelW) {
    this.renderModalHeader(left, top, 'DEPARTMENT OF TEMPORAL AFFAIRS', 'CASE BRIEFING');

    const copy =
      'You have arrived at Civic Waiting Division 13 without a clear memory of why.\n\n' +
      'Take a ticket from the Q-MATIC terminal to begin your appointment. Speak with those already waiting, examine the room in bureaucratic order (posted, measured, pictured, filed), and key the 4-digit departure code into EXIT 13—or endure until your number is called.';

    this.modalLayer.add([
      this.add.text(left + 28, top + 84, copy, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9.5px',
        color: '#46524f',
        wordWrap: { width: panelW - 56 },
        lineSpacing: 6,
      }),
      this.add.text(left + 28, top + 258, 'PHASER 3 EDITION • BUILT FOR THE WAITING ROOM', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#8a5b43',
      }),
    ]);
  }

  renderSettingsModal(left, top, panelW) {
    this.renderModalHeader(left, top, 'AURAL COMPLIANCE', 'SOUND CONTROL');

    const rows = [
      {
        label: 'Sound effects',
        value: gameState.muted ? 'OFF' : 'ON',
        active: !gameState.muted,
        onClick: () => {
          gameState.muted = !gameState.muted;
          if (!gameState.muted) playSound('click');
          this.refreshMuteIcon();
          this.openModal('settings');
        },
      },
      {
        label: 'Ambient music',
        value: gameState.music ? 'ON' : 'OFF',
        active: gameState.music,
        onClick: () => {
          gameState.music = !gameState.music;
          playSound('click');
          this.openModal('settings');
        },
      },
    ];

    rows.forEach((row, idx) => {
      const ry = top + 100 + idx * 52;
      const line = this.add.line(left + 28, ry + 22, 0, 0, panelW - 56, 0, 0xb8af9a).setOrigin(0);
      const lbl = this.add.text(left + 32, ry, row.label, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '10px',
        color: PALETTE.inkText,
      });
      const btnBg = this.add
        .rectangle(left + panelW - 58, ry + 6, 54, 24, row.active ? 0x53675d : 0xded5be)
        .setStrokeStyle(1, 0x9b8d73)
        .setInteractive({ useHandCursor: true });
      const btnTxt = this.add
        .text(left + panelW - 58, ry + 6, row.value, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          color: row.active ? '#ffffff' : PALETTE.inkText,
        })
        .setOrigin(0.5);
      btnBg.on('pointerdown', row.onClick);
      this.modalLayer.add([line, lbl, btnBg, btnTxt]);
    });

    const vy = top + 208;
    const vLbl = this.add.text(left + 32, vy, 'Master volume', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '10px',
      color: PALETTE.inkText,
    });
    const volText = this.add
      .text(left + panelW - 88, vy + 6, `${Math.round(gameState.volume * 100)}%`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '10px',
        color: PALETTE.inkText,
      })
      .setOrigin(0.5);

    const makeVolBtn = (bx, text, delta) => {
      const b = this.add
        .rectangle(bx, vy + 6, 26, 24, 0xc8bea7)
        .setStrokeStyle(1, 0x9b8d73)
        .setInteractive({ useHandCursor: true });
      const t = this.add
        .text(bx, vy + 6, text, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '11px',
          color: PALETTE.inkText,
        })
        .setOrigin(0.5);
      b.on('pointerdown', () => {
        gameState.volume = Phaser.Math.Clamp(Math.round((gameState.volume + delta) * 20) / 20, 0, 1);
        playSound('click');
        this.openModal('settings');
      });
      this.modalLayer.add([b, t]);
    };

    this.modalLayer.add([vLbl, volText]);
    makeVolBtn(left + panelW - 134, '-', -0.1);
    makeVolBtn(left + panelW - 42, '+', 0.1);
  }

  handlePrint() {
    if (this.isPrinting) return;
    this.isPrinting = true;
    this.closeModal();

    playSound('click');
    startNewRun(gameState.preferredMinutes);

    this.btnFace.y = 8;
    this.btnFace.setFillStyle(0x9a4227);
    this.btnFace.disableInteractive();
    this.startCtaBtn?.disableInteractive().setFillStyle(0x9a4227);

    this.ticketNumText.setText(`NO. ${gameState.ticket.number}`);
    this.ticketMinText.setText(`${gameState.ticket.minutes} MINUTES`);

    // Spin / roulette roll animation on the Q-MATIC screen before printing the token
    const spinIntervals = [65, 70, 80, 90, 105, 120, 140, 165, 195, 230];
    let elapsed = 0;

    this.screenMain.setText('SPINNING...');
    this.screenSubBottom.setText('ASSIGNING APPOINTMENT');

    spinIntervals.forEach((stepMs, idx) => {
      elapsed += stepMs;
      this.time.delayedCall(elapsed, () => {
        playSound('click');
        const fakeNum = 100 + Math.floor(Math.random() * 899);
        const fakeMin = WAIT_OPTIONS[idx % WAIT_OPTIONS.length];
        this.screenMain.setText(`NO. ${fakeNum}`);
        this.screenSubBottom.setText(`EST. WAIT: ${fakeMin} MINUTES`);
        this.tweens.add({
          targets: this.screenMain,
          scale: { from: 1.08, to: 1 },
          duration: 75,
        });
      });
    });

    // Lock in final token number, chime, then slide out the paper token
    this.time.delayedCall(elapsed + 140, () => {
      playSound('good');
      this.screenMain.setText(`NO. ${gameState.ticket.number}`);
      this.screenSubBottom.setText('PRINTING TOKEN • PLEASE WAIT');
    });

    this.time.delayedCall(elapsed + 380, () => {
      playSound('print');
      this.ticketContainer.setVisible(true);
      this.ticketContainer.y = -38;
      this.tweens.add({
        targets: this.ticketContainer,
        y: 80,
        duration: 1450,
        ease: 'Cubic.easeOut',
      });
    });

    this.time.delayedCall(elapsed + 2200, () => {
      this.scene.start('LobbyScene');
    });
  }
}
