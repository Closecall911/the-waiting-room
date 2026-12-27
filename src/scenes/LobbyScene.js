import Phaser from 'phaser';
import { addIllustratedImage, ensureIllustratedTextures, TEXTURE_KEYS } from '../assets/proceduralTextures.js';
import { playSound } from '../audio/soundEngine.js';
import { pctX, pctY, ROOM_HEIGHT, ROOM_WIDTH } from '../data/roomData.js';
import { createNpcSprite, createPlayerSprite } from '../entities/CharacterRenderer.js';
import { addItem, formatTime, gameState, PALETTE } from '../state/gameState.js';
import { MonitorGamesModal } from '../ui/MonitorGamesModal.js';
import { RoomOverlays } from '../ui/RoomOverlays.js';

const LOBBY_OBSTACLES = [
  { x: 0, y: 0, w: 100, h: 56.5 },   // Back wall & ceiling (feet stop flush at baseboard)
  { x: 0, y: 90, w: 100, h: 10 },    // Bottom boundary
  { x: 0, y: 0, w: 3, h: 100 },      // Left boundary
  { x: 97, y: 0, w: 3, h: 100 },     // Right boundary
  { x: 4, y: 55, w: 14.5, h: 4.5 },  // Cactus, water cooler & dustbin (bookshelf stays open)
  { x: 28, y: 53, w: 34, h: 6.5 },   // 3 vintage armchairs
  { x: 64.5, y: 54, w: 6, h: 6.5 },  // Open spare chair
  { x: 7, y: 74, w: 7.5, h: 7 },     // Side table & CRT TV
  { x: 67.5, y: 65.5, w: 24.5, h: 18 }, // Reception desk (walkable behind & in front)
  { x: 22.0, y: 75.5, w: 2.0, h: 1.5 }, // Standing NPC: Devon
  { x: 82.8, y: 58.2, w: 1.4, h: 1.0 }, // Standing NPC: Officer Lin
];

const OPEN_CHAIR = { id: 'open-chair', x: 67.5, y: 59 };

const LITTER_ITEMS = [
  {
    id: 'mag-floor',
    label: 'scattered magazine',
    name: 'Old Magazine',
    x: 34.5,
    y: 76.5,
    px: 331,
    py: 413,
    inspectText:
      'A dog-eared copy of “Waiting Monthly” lies open on the rug. Cover feature: “Armchairs Ranked by Existential Comfort.”',
  },
  {
    id: 'note-floor',
    label: 'sticky note',
    name: 'Yellow Sticky Note',
    x: 55.0,
    y: 79.3,
    px: 528,
    py: 428,
    inspectText:
      'A dropped yellow sticky note reads: “Order matters: posted, measured, pictured, filed.” Whoever wrote it went through the Puzzle Door.',
  },
  {
    id: 'paper-floor',
    label: 'crumpled paper',
    name: 'Crumpled Queue Slip',
    x: 57.7,
    y: 80.4,
    px: 554,
    py: 434,
    inspectText:
      'A crumpled queue slip stamped “NO. 097 — EXPIRED”. Looks like someone tossed it on the floor in frustration.',
  },
];

const LOBBY_BOOKS = {
  'book-patience': {
    item: 'Book: Patience & Forms',
    title: 'PATIENCE & MUNICIPAL FORMS',
    text: 'Chapter 4: “When in doubt, sit quietly until your number loses meaning. Alternatively, inspect every wall notice in the inner chamber.”',
  },
  'book-lobbies': {
    item: 'Book: Endless Lobbies',
    title: 'ENDLESS LOBBIES',
    text: 'An underlined passage reads: “Every waiting room contains a second door. Only visitors who observe, measure, picture, and file ever open it.”',
  },
  'book-digits': {
    item: 'Book: 4-Digit Theory',
    title: 'THE 4-DIGIT THEORY',
    text: 'Margins are covered in penciled notes: “First posted on the board, second caught on the clock, third painted in oil, fourth locked in a drawer.”',
  },
  'book-clocks': {
    item: 'Book: Staring at Clocks',
    title: 'HOW TO STARE AT CLOCKS',
    text: '“Never trust a second hand moving backwards—unless it pauses to point something out.”',
  },
};

const LOBBY_NPCS = [
  {
    id: 'leo',
    name: 'Leo',
    role: 'GAMING • TICKET 104',
    x: 32.8,
    y: 54.5,
    color: 0x4b708b,
    seated: true,
    variant: 'gamer',
  },
  {
    id: 'arthur',
    name: 'Arthur',
    role: 'READING • TICKET 088',
    x: 45.3,
    y: 54.5,
    color: 0x8c7b63,
    seated: true,
    variant: 'newspaper',
  },
  {
    id: 'ziggy',
    name: 'Ziggy',
    role: 'LOUNGING • TICKET 119',
    x: 57.8,
    y: 54.5,
    color: 0x4c6e62,
    seated: true,
    variant: 'beanie',
  },
  {
    id: 'clara',
    name: 'Clara',
    role: 'RECEPTIONIST',
    x: 78.5,
    y: 69.5,
    range: 18,
    color: 0x7c453a,
    seated: true,
    variant: 'receptionist',
  },
  {
    id: 'devon',
    name: 'Devon',
    role: 'STANDING • TV & COOLER',
    x: 23.0,
    y: 76.0,
    color: 0x5c7f90,
    hairColor: 0x262321,
    seated: false,
  },
  {
    id: 'lin',
    name: 'Officer Lin',
    role: 'STANDING • PUZZLE DOOR',
    x: 83.5,
    y: 58.2,
    color: 0xc8994d,
    hairColor: 0x1e2223,
    seated: false,
  },
];

const LOBBY_PROPS = [
  { id: 'cooler', label: 'water cooler', x: 13.5, y: 61, range: 13 },
  { id: 'trash', label: 'dustbin', x: 18, y: 63, range: 12 },
  { id: 'tv', label: 'retro CRT TV', x: 11, y: 78, range: 14 },
  { id: 'plant', label: 'potted cactus', x: 7, y: 60, range: 12 },
  { id: 'bookshelf', label: 'bookshelf', x: 22.5, y: 59, range: 14 },
  { id: 'clock', label: 'ornate wall clock', x: 50, y: 55, range: 15 },
  { id: 'lightSwitch', label: 'light switch', x: 87, y: 62, range: 11 },
  { id: 'nextDoor', label: 'Puzzle Door', x: 92, y: 61, range: 14 },
];

/**
 * Illustrated "Hold Area A - Intake Lobby" scene featuring warm wood-plank flooring,
 * mismatched vintage armchairs, distinct animated NPCs, interactive clutter,
 * an open chair to sit down (triggering the bored / Next Room message), and the Puzzle Door.
 */
export default class LobbyScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LobbyScene' });
  }

  create() {
    if (gameState.ticket.number === 0) {
      this.scene.start('TicketMachineScene');
      return;
    }

    ensureIllustratedTextures(this);

    this.playerPct = { x: 46, y: 80 };
    this.velocity = { x: 0, y: 0 };
    this.direction = 'down';
    this.lastStepAt = 0;
    this.isSeated = false;
    this.savedStandPos = null;
    this.nearbyTarget = null;
    this.lightsDimmed = false;

    this.drawEnvironment();
    this.createDecorAndProps();
    this.createNpcs();

    this.playerSprite = createPlayerSprite(
      this,
      pctX(this.playerPct.x),
      pctY(this.playerPct.y),
      1,
      gameState.characterGender
    );

    this.createLightingOverlay();
    this.createHud();
    this.createPrompt();

    this.overlays = new RoomOverlays(this, {
      onDialogueChoice: (action) => this.handleChoice(action),
      onStateChanged: () => this.refreshTimer(),
      onSettingsChanged: () => {},
      onEscape: () => this.scene.start('EscapedScene'),
    });
    this.monitorArcade = new MonitorGamesModal(this);

    this.setupInput();
    this.setupTimers();
    this.refreshTimer();
  }

  drawEnvironment() {
    const wallBottom = 336;

    // Warm cream-sage illustrated back wall
    const wall = this.add.graphics();
    wall.fillGradientStyle(0x284145, 0x284145, 0x3b5853, 0x2b4342, 1);
    wall.fillRect(0, 0, ROOM_WIDTH, wallBottom);

    // Lower wooden wainscoting & trim molding
    wall.fillStyle(0x4c3424, 1);
    wall.fillRect(0, 266, ROOM_WIDTH, wallBottom - 266);
    wall.fillStyle(0x6b4a33, 1);
    wall.fillRect(0, 262, ROOM_WIDTH, 7);
    wall.lineStyle(2, 0x1a1c1b, 0.9);
    wall.lineBetween(0, 262, ROOM_WIDTH, 262);
    wall.lineBetween(0, 269, ROOM_WIDTH, 269);
    wall.lineBetween(0, wallBottom, ROOM_WIDTH, wallBottom);

    // Wainscoting recessed panels
    wall.lineStyle(1.5, 0x2e1e13, 0.7);
    for (let x = 24; x < ROOM_WIDTH; x += 92) {
      wall.strokeRect(x, 278, 72, 48);
    }

    // 2x-supersampled wood-plank floor & woven center rug
    addIllustratedImage(
      this,
      ROOM_WIDTH / 2,
      wallBottom + (ROOM_HEIGHT - wallBottom) / 2,
      TEXTURE_KEYS.WOOD_FLOOR
    );
    addIllustratedImage(this, 448, 434, TEXTURE_KEYS.RUG).setDepth(2);

    // Subtle baseboard ambient occlusion strip along wall-floor edge
    const floorAo = this.add.graphics().setDepth(1);
    floorAo.fillGradientStyle(0x070c0d, 0x070c0d, 0x070c0d, 0x070c0d, 0.35, 0.35, 0, 0);
    floorAo.fillRect(0, wallBottom, ROOM_WIDTH, 14);

    // Soft perimeter room vignette + warm overhead ceiling fixtures
    const ceiling = this.add.graphics().setDepth(4);
    ceiling.fillStyle(0x132023, 1);
    ceiling.fillRect(0, 0, ROOM_WIDTH, 54);
    ceiling.lineStyle(2, 0x4b5b54, 1);
    ceiling.lineBetween(0, 54, ROOM_WIDTH, 54);

    this.overheadLightGfx = this.add.graphics().setDepth(3);
    [250, 480, 740].forEach((lx) => {
      this.overheadLightGfx.fillStyle(0xf0c97a, 0.065);
      this.overheadLightGfx.fillTriangle(lx, 54, lx - 140, wallBottom + 60, lx + 140, wallBottom + 60);
      this.overheadLightGfx.fillStyle(0xf0c97a, 0.055);
      this.overheadLightGfx.fillEllipse(lx, 415, 220, 70);
      ceiling.fillStyle(0xd9b36c, 0.88);
      ceiling.fillRoundedRect(lx - 42, 49, 84, 6, 3);
      ceiling.lineStyle(1, 0x1a1c1b, 0.9).strokeRoundedRect(lx - 42, 49, 84, 6, 3);
    });

    // Delicate drifting dust motes inside the warm ceiling beams
    for (let i = 0; i < 14; i++) {
      const mx = Phaser.Math.Between(120, 840);
      const my = Phaser.Math.Between(90, 420);
      const mote = this.add
        .circle(mx, my, Phaser.Math.FloatBetween(0.9, 1.8), 0xf2d394, Phaser.Math.FloatBetween(0.1, 0.24))
        .setDepth(77);
      this.tweens.add({
        targets: mote,
        y: my - Phaser.Math.Between(14, 28),
        x: mx + Phaser.Math.Between(-8, 8),
        alpha: { from: mote.alpha, to: 0.04 },
        duration: Phaser.Math.Between(2800, 4800),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Exposed colored cables along top-left wall (clear below HUD bar)
    const cables = this.add.graphics().setDepth(5);
    [
      { color: 0xcf5d38, yOff: 0 },
      { color: 0x5ca3a0, yOff: 5 },
      { color: 0xe2a550, yOff: 10 },
    ].forEach(({ color, yOff }) => {
      cables.lineStyle(2.5, color, 0.9);
      cables.beginPath();
      cables.moveTo(8, 70 + yOff);
      cables.lineTo(80, 78 + yOff);
      cables.lineTo(155, 72 + yOff);
      cables.lineTo(222, 84 + yOff);
      cables.strokePath();
    });
    // Cable wall clips
    cables.fillStyle(0x1a1c1b, 1);
    [48, 120, 190].forEach((cx) => cables.fillRect(cx, 68, 4, 18));

    // Colorful triangular bunting draped near top-right ceiling
    const bunting = this.add.graphics().setDepth(5);
    bunting.lineStyle(1.5, 0x262928, 1);
    bunting.beginPath();
    bunting.moveTo(682, 62);
    bunting.lineTo(795, 86);
    bunting.lineTo(940, 66);
    bunting.strokePath();

    const flagColors = [0xd8a63c, 0xcf6547, 0x6b8256, 0x7b5f80, 0xe8ddc2];
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const fx = Phaser.Math.Linear(688, 932, t);
      const sag = Math.sin(t * Math.PI) * 20;
      const fy = 64 + sag;
      bunting.fillStyle(flagColors[i % flagColors.length], 1);
      bunting.lineStyle(1.2, 0x1a1c1b, 1);
      bunting.fillTriangle(fx - 8, fy, fx + 8, fy, fx, fy + 16);
      bunting.strokeTriangle(fx - 8, fy, fx + 8, fy, fx, fy + 16);
    }

    // Central Animated Display Board ("HOLD AREA A — INTAKE LOBBY")
    const signW = 356;
    const signH = 48;
    const signLeft = 480 - signW / 2;
    const signGfx = this.add.graphics().setDepth(5);
    signGfx.fillStyle(0x0c1618, 0.55).fillRoundedRect(signLeft + 4, 74, signW, signH, 6);
    signGfx.fillStyle(0x142427, 0.96).lineStyle(2, 0xc8994d, 0.88);
    signGfx.fillRoundedRect(signLeft, 70, signW, signH, 6);
    signGfx.strokeRoundedRect(signLeft, 70, signW, signH, 6);

    const leftLed = this.add.circle(signLeft + 14, 85, 3, 0xe2a550).setDepth(6);
    const rightLed = this.add.circle(signLeft + signW - 14, 85, 3, 0xcf7447).setDepth(6);
    this.tweens.add({
      targets: leftLed,
      alpha: { from: 1, to: 0.2 },
      duration: 750,
      yoyo: true,
      repeat: -1,
    });
    this.tweens.add({
      targets: rightLed,
      alpha: { from: 0.2, to: 1 },
      duration: 750,
      yoyo: true,
      repeat: -1,
    });

    this.add
      .text(480, 85, 'HOLD AREA A — INTAKE LOBBY', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9.5px',
        color: PALETTE.orangeHex,
        letterSpacing: 1.8,
      })
      .setOrigin(0.5)
      .setDepth(6);

    const boardMessages = [
      'TAKE A SEAT OR CHECK IN AT RECEPTION',
      'BORED? CHECK THE NEXT ROOM — SOLVE CLUES TO LEAVE!',
      'CLICK THE LOBBY MONITOR TO PLAY RETRO GAMES',
    ];
    let msgIdx = 0;
    const boardSubText = this.add
      .text(480, 103, boardMessages[0], {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7.5px',
        color: '#e2d7bc',
      })
      .setOrigin(0.5)
      .setDepth(6);

    const boardMask = this.make.graphics({ add: false });
    boardMask.fillStyle(0xffffff).fillRect(signLeft + 10, 93, signW - 20, 22);
    boardSubText.setMask(boardMask.createGeometryMask());

    this.time.addEvent({
      delay: 3800,
      loop: true,
      callback: () => {
        msgIdx = (msgIdx + 1) % boardMessages.length;
        this.tweens.add({
          targets: boardSubText,
          y: 94,
          alpha: 0,
          duration: 240,
          onComplete: () => {
            boardSubText.setText(boardMessages[msgIdx]);
            boardSubText.y = 112;
            this.tweens.add({
              targets: boardSubText,
              y: 103,
              alpha: 1,
              duration: 260,
              ease: 'Cubic.easeOut',
            });
          },
        });
      },
    });
  }

  createDecorAndProps() {
    const makeClickable = (targetObj, targetPayload) => {
      targetObj.setInteractive({ useHandCursor: true });
      targetObj.on('pointerdown', () => this.interactWithTarget(targetPayload));
    };

    // Ornate Vintage Ticking Wall Clock (centered below sign)
    {
      const cx = 480;
      const cy = 160;
      const clockImg = addIllustratedImage(this, cx, cy, TEXTURE_KEYS.VINTAGE_CLOCK).setDepth(6);
      const hourHand = this.add.rectangle(cx, cy, 2.5, 14, 0x2a1d17).setOrigin(0.5, 1).setDepth(7);
      const secHand = this.add.rectangle(cx, cy, 1.5, 21, 0xa65037).setOrigin(0.5, 1).setDepth(7);
      this.add.circle(cx, cy, 2.5, 0x2a1d17).setDepth(8);

      this.time.addEvent({
        delay: 450,
        loop: true,
        callback: () => {
          secHand.angle -= 6;
          hourHand.angle += 0.3;
        },
      });
      makeClickable(clockImg, { kind: 'prop', id: 'clock' });
    }

    // Framed Quirky Portraits flanking the central clock
    {
      const p1 = addIllustratedImage(this, 342, 162, TEXTURE_KEYS.PORTRAIT_A).setDepth(5);
      const p2 = addIllustratedImage(this, 618, 162, TEXTURE_KEYS.PORTRAIT_B).setDepth(5);
      makeClickable(p1, { kind: 'prop', id: 'portrait' });
      makeClickable(p2, { kind: 'prop', id: 'portrait' });
    }

    // Bookshelf with books & knick-knacks (left-center back wall)
    {
      const shelf = addIllustratedImage(this, 216, 250, TEXTURE_KEYS.BOOKSHELF).setDepth(6);
      makeClickable(shelf, { kind: 'prop', id: 'bookshelf' });
    }

    // Left Corner: Compact Realistic Cactus, Water Cooler (with bubbles), Dustbin
    {
      const plant = addIllustratedImage(this, 66, 294, TEXTURE_KEYS.PLANT).setDepth(60);
      makeClickable(plant, { kind: 'prop', id: 'plant' });

      const cooler = addIllustratedImage(this, 126, 274, TEXTURE_KEYS.WATER_COOLER).setDepth(60);
      makeClickable(cooler, { kind: 'prop', id: 'cooler' });
      const bubble = this.add.circle(124, 244, 2.2, 0xd9f3fc, 0.7).setDepth(61);
      this.tweens.add({
        targets: bubble,
        y: 224,
        alpha: { from: 0.8, to: 0.1 },
        duration: 2100,
        repeat: -1,
      });

      this.trashBinImg = addIllustratedImage(this, 168, 308, TEXTURE_KEYS.TRASH_BIN).setDepth(62);
      makeClickable(this.trashBinImg, { kind: 'prop', id: 'trash' });
    }

    // Left-Foreground: Wooden Side Table + Retro CRT Monitor + Emerging Chat-Box Callout
    {
      const tvX = 104;
      const tvY = 418;
      const tvImg = addIllustratedImage(this, tvX, tvY, TEXTURE_KEYS.CRT_TV).setDepth(98);
      makeClickable(tvImg, { kind: 'prop', id: 'tv' });

      // Animated pixelated mini scene inside the CRT screen
      const screenGfx = this.add.graphics().setDepth(99);
      let tvTick = 0;
      this.time.addEvent({
        delay: 240,
        loop: true,
        callback: () => {
          tvTick += 1;
          screenGfx.clear();
          const sx = tvX - 24;
          const sy = tvY - 22;
          screenGfx.fillStyle(0x284e4b, 1);
          screenGfx.fillRect(sx, sy, 36, 26);
          screenGfx.fillStyle(0x6fb5a2, 0.85);
          const barX = sx + 6 + ((tvTick * 3) % 18);
          screenGfx.fillRect(barX, sy + 7, 6, 12);
          screenGfx.fillStyle(0xe2a550, 0.9);
          screenGfx.fillRect(sx + 4 + ((tvTick * 7) % 26), sy + 4 + ((tvTick * 5) % 16), 3, 3);
        },
      });

      // Emerging chat-box popup callout pointing at the CRT monitor
      const bubbleX = 110;
      const bubbleY = 342;
      this.monitorBubble = this.add.container(bubbleX, bubbleY).setDepth(101);
      const bGfx = this.add.graphics();
      bGfx.fillStyle(0x060b0c, 0.45).fillRoundedRect(-65, -14, 134, 30, 8);
      bGfx.fillStyle(0xebe0c6, 1).lineStyle(1.8, 0x1a1c1b, 1);
      bGfx.fillRoundedRect(-67, -16, 134, 30, 8).strokeRoundedRect(-67, -16, 134, 30, 8);
      // Speech tail pointing toward CRT monitor
      bGfx.fillTriangle(-14, 14, 0, 14, -10, 24);
      bGfx.lineBetween(-14, 14, -10, 24);
      bGfx.lineBetween(0, 14, -10, 24);

      const dot = this.add.circle(-54, -1, 3.5, 0xcf7447);
      const bTxt = this.add
        .text(5, -1, 'PLAY RETRO GAMES!', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '7.5px',
          fontStyle: 'bold',
          color: '#263334',
        })
        .setOrigin(0.5);

      const bHit = this.add.zone(0, 0, 136, 36).setInteractive({ useHandCursor: true });
      bHit.on('pointerover', () => bTxt.setColor('#cf7447'));
      bHit.on('pointerout', () => bTxt.setColor('#263334'));
      bHit.on('pointerdown', () => this.interactWithTarget({ kind: 'prop', id: 'tv' }));

      this.monitorBubble.add([bGfx, dot, bTxt, bHit]);

      // Emerge pop-in + gentle idle float
      this.monitorBubble.setScale(0.2);
      this.tweens.add({
        targets: this.monitorBubble,
        scale: 1,
        duration: 420,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: this.monitorBubble,
            y: bubbleY - 4,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        },
      });
      this.tweens.add({
        targets: dot,
        alpha: { from: 1, to: 0.25 },
        duration: 650,
        yoyo: true,
        repeat: -1,
      });
    }

    // 3 Mismatched Oversized Vintage Armchairs along Back Wall
    addIllustratedImage(this, 315, 304, TEXTURE_KEYS.ARMCHAIR_MUSTARD).setDepth(68);
    addIllustratedImage(this, 435, 304, TEXTURE_KEYS.ARMCHAIR_OLIVE).setDepth(68);
    addIllustratedImage(this, 555, 304, TEXTURE_KEYS.ARMCHAIR_PURPLE).setDepth(68);

    // Spare Open Chair where the player can sit down
    {
      const cx = pctX(OPEN_CHAIR.x);
      const cy = pctY(OPEN_CHAIR.y);
      const chairImg = addIllustratedImage(this, cx, cy, TEXTURE_KEYS.OPEN_CHAIR).setDepth(68);
      const openLabel = this.add
        .text(cx, cy + 40, 'OPEN SEAT', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '6.5px',
          color: '#e8ddc2',
          backgroundColor: '#101b1d99',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(69);

      const chairGlow = this.add
        .rectangle(cx, cy, 62, 66, PALETTE.amber, 0)
        .setStrokeStyle(1.5, PALETTE.amber, 0)
        .setDepth(67);

      chairImg.setInteractive({ useHandCursor: true });
      chairImg.on('pointerover', () => {
        chairGlow.setStrokeStyle(1.5, PALETTE.amber, 0.8);
        openLabel.setColor('#e2a550');
      });
      chairImg.on('pointerout', () => {
        chairGlow.setStrokeStyle(1.5, PALETTE.amber, 0);
        openLabel.setColor('#e8ddc2');
      });
      chairImg.on('pointerdown', () => {
        const dist = Math.hypot(this.playerPct.x - OPEN_CHAIR.x, this.playerPct.y - OPEN_CHAIR.y);
        if (dist < 12) {
          this.interactWithTarget({ kind: 'chair' });
        } else {
          playSound('click');
          this.showToast('Walk over to the chair to sit down.');
        }
      });
    }

    // Scattered Pickable Floor Clutter & Wall Sticky Notes
    {
      const wallNotes = this.add.graphics().setDepth(4);
      wallNotes.lineStyle(1.4, 0x1a1c1b, 1);
      wallNotes.fillStyle(0xf2da74, 1);
      wallNotes.fillRect(280, 198, 12, 12).strokeRect(280, 198, 12, 12);
      wallNotes.fillStyle(0xe59a73, 1);
      wallNotes.fillRect(676, 196, 12, 12).strokeRect(676, 196, 12, 12);

      this.litterContainers = {};
      LITTER_ITEMS.forEach((item) => {
        if (gameState.pickedLitterIds.includes(item.id)) return;
        const c = this.add.container(item.px, item.py).setDepth(5);
        const g = this.add.graphics();
        g.lineStyle(1.4, 0x1a1c1b, 1);

        if (item.id === 'mag-floor') {
          g.fillStyle(0xe8dfc8, 1);
          g.fillRect(-13, -10, 24, 17).strokeRect(-13, -10, 24, 17);
          g.fillStyle(0xcf7447, 1);
          g.fillRect(-5, -2, 22, 16).strokeRect(-5, -2, 22, 16);
        } else if (item.id === 'note-floor') {
          g.fillStyle(0xf2da74, 1);
          g.fillRect(-7, -7, 14, 14).strokeRect(-7, -7, 14, 14);
          g.lineStyle(1, 0x7b7568, 0.7);
          g.lineBetween(-4, -2, 4, -2);
          g.lineBetween(-4, 2, 3, 2);
        } else {
          g.fillStyle(0xebe0c6, 1);
          g.fillCircle(0, 0, 6.5).strokeCircle(0, 0, 6.5);
          g.lineStyle(1, 0x7b7568, 0.7);
          g.lineBetween(-3, -2, 2, 2);
        }

        const hit = this.add.zone(0, 0, 34, 28).setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => this.interactWithTarget({ kind: 'litter', item }));
        c.add([g, hit]);
        this.litterContainers[item.id] = c;
      });
    }

    // Reception Desk on right side (with warm lamp pool & RECEPTION nameplate)
    {
      const rx = 768;
      const ry = 413;
      const lampPool = this.add.ellipse(rx + 68, ry - 48, 92, 50, 0xf2c97d, 0.16).setDepth(95);
      this.tweens.add({
        targets: lampPool,
        alpha: { from: 0.11, to: 0.2 },
        duration: 1800,
        yoyo: true,
        repeat: -1,
      });

      const deskImg = addIllustratedImage(this, rx, ry, TEXTURE_KEYS.RECEPTION_DESK).setDepth(94);
      this.add
        .text(rx, ry + 18, 'RECEPTION', {
          fontFamily: '"Newsreader", Georgia, serif',
          fontSize: '12px',
          color: '#e8ddc2',
          letterSpacing: 3,
        })
        .setOrigin(0.5)
        .setDepth(95);

      makeClickable(deskImg, { kind: 'npc', id: 'clara' });
    }

    // Far-Right Exit Door ("PUZZLE DOOR"), EXIT Sign & Light Switch
    {
      const dx = 898;
      const dy = 252;
      const doorGlow = this.add.rectangle(dx, dy, 104, 184, PALETTE.amber, 0.08).setDepth(5);
      const doorImg = addIllustratedImage(this, dx, dy, TEXTURE_KEYS.PUZZLE_DOOR).setDepth(6);

      // Glowing EXIT sign above door
      const exitBox = this.add
        .rectangle(dx, 146, 56, 20, 0x162925)
        .setStrokeStyle(1.5, 0x76b093)
        .setDepth(7);
      this.add
        .text(dx, 146, 'EXIT', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          fontStyle: 'bold',
          color: '#9ee8be',
          letterSpacing: 2,
        })
        .setOrigin(0.5)
        .setDepth(8);

      // PUZZLE DOOR plaque on door
      this.add
        .rectangle(dx, 198, 66, 22, 0xe8dfc8)
        .setStrokeStyle(1.5, 0x1a1c1b)
        .setDepth(7);
      this.add
        .text(dx, 198, 'PUZZLE\nDOOR', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '6.5px',
          color: '#2b2a25',
          align: 'center',
        })
        .setOrigin(0.5)
        .setDepth(8);

      doorImg.setInteractive({ useHandCursor: true });
      doorImg.on('pointerover', () => {
        doorGlow.setFillStyle(PALETTE.amber, 0.22);
        exitBox.setStrokeStyle(1.5, 0x9ee8be);
      });
      doorImg.on('pointerout', () => {
        doorGlow.setFillStyle(PALETTE.amber, 0.08);
        exitBox.setStrokeStyle(1.5, 0x76b093);
      });
      doorImg.on('pointerdown', () => this.interactWithTarget({ kind: 'prop', id: 'nextDoor' }));

      // Light switch next to door frame (generous clickable hitbox above obstacles)
      const swX = 834;
      const swY = 246;
      const switchPlate = this.add
        .rectangle(swX, swY, 18, 26, 0xe8dfc8)
        .setStrokeStyle(1.5, 0x1a1c1b)
        .setDepth(8);
      this.switchToggle = this.add
        .rectangle(swX, swY - 3, 8, 9, 0x6b6457)
        .setStrokeStyle(1, 0x1a1c1b)
        .setDepth(9);
      const switchHit = this.add.zone(swX, swY, 34, 42).setDepth(90);
      switchHit.setInteractive({ useHandCursor: true });
      switchHit.on('pointerover', () => switchPlate.setStrokeStyle(1.5, PALETTE.amber));
      switchHit.on('pointerout', () => switchPlate.setStrokeStyle(1.5, 0x1a1c1b));
      switchHit.on('pointerdown', () => this.interactWithTarget({ kind: 'prop', id: 'lightSwitch' }));
    }
  }

  createNpcs() {
    this.npcs = LOBBY_NPCS.map((data) => {
      const sprite = createNpcSprite(this, {
        ...data,
        x: pctX(data.x),
        y: pctY(data.y),
      });

      const depth =
        data.id === 'clara'
          ? 90
          : data.seated
            ? 71
            : 20 + Math.round(data.y);
      sprite.container.setDepth(depth);

      const hit = this.add
        .zone(pctX(data.x), pctY(data.y) - 10, 48, 72)
        .setDepth(depth + 2)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => this.interactWithTarget({ kind: 'npc', id: data.id }));

      return { ...data, sprite };
    });
  }

  createLightingOverlay() {
    this.dimOverlay = this.add
      .rectangle(ROOM_WIDTH / 2, ROOM_HEIGHT / 2, ROOM_WIDTH, ROOM_HEIGHT, 0x091114, 0)
      .setDepth(78);
  }

  createHud() {
    const hud = this.add.container(0, 0).setDepth(80);

    const ticketBg = this.add
      .rectangle(58, 36, 80, 44, 0x0d1a1d, 0.9)
      .setStrokeStyle(1, 0x667266);
    const ticketLabel = this.add.text(26, 20, 'TICKET', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '7px',
      color: PALETTE.sageHex,
    });
    const ticketValue = this.add.text(26, 31, String(gameState.ticket.number), {
      fontFamily: '"Newsreader", Georgia, serif',
      fontSize: '19px',
      color: PALETTE.creamHex,
    });

    const timeBg = this.add
      .rectangle(174, 36, 152, 44, 0x0d1a1d, 0.9)
      .setStrokeStyle(1, 0x667266);
    const timeLabel = this.add.text(108, 20, 'WAIT REMAINING', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '7px',
      color: PALETTE.sageHex,
    });
    this.timeValue = this.add.text(108, 32, formatTime(gameState.remaining), {
      fontFamily: '"DM Mono", monospace',
      fontSize: '15px',
      color: PALETTE.creamHex,
    });
    this.timeBar = this.add.rectangle(98, 57, 150, 2, PALETTE.orange).setOrigin(0, 0.5);

    const roomBg = this.add
      .rectangle(322, 36, 128, 44, 0x0d1a1d, 0.9)
      .setStrokeStyle(1, 0x4b5b54);
    const roomLabel = this.add.text(266, 20, 'LOCATION', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '7px',
      color: PALETTE.orangeHex,
    });
    const roomName = this.add.text(266, 34, 'INTAKE LOBBY', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '10px',
      color: PALETTE.creamHex,
    });

    hud.add([
      ticketBg,
      ticketLabel,
      ticketValue,
      timeBg,
      timeLabel,
      this.timeValue,
      this.timeBar,
      roomBg,
      roomLabel,
      roomName,
    ]);

    const actions = [
      { label: 'VOL', x: ROOM_WIDTH - 74, onClick: () => this.overlays.openPanel('settings') },
      { label: 'II', x: ROOM_WIDTH - 28, onClick: () => this.overlays.openPanel('pause') },
    ];
    actions.forEach((act) => {
      const btn = this.add
        .rectangle(act.x, 36, 40, 38, 0x0d1a1d, 0.9)
        .setStrokeStyle(1, 0x667266)
        .setInteractive({ useHandCursor: true });
      const txt = this.add
        .text(act.x, 36, act.label, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '9px',
          color: '#ded4bc',
        })
        .setOrigin(0.5);
      btn.on('pointerover', () => btn.setStrokeStyle(1, PALETTE.amber));
      btn.on('pointerout', () => btn.setStrokeStyle(1, 0x667266));
      btn.on('pointerdown', () => {
        playSound('click');
        act.onClick();
      });
      hud.add([btn, txt]);
    });
  }

  createPrompt() {
    this.promptContainer = this.add
      .container(ROOM_WIDTH / 2, ROOM_HEIGHT - 34)
      .setDepth(88)
      .setVisible(false);

    this.promptBg = this.add
      .rectangle(0, 0, 230, 30, 0x142327, 0.94)
      .setStrokeStyle(1, 0x9c8c6b)
      .setInteractive({ useHandCursor: true });
    this.promptKeyBadge = this.add.rectangle(-96, 0, 20, 18, PALETTE.orange);
    this.promptKeyTxt = this.add
      .text(-96, 0, 'E', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.promptText = this.add
      .text(12, 0, 'INTERACT', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#e7dcc2',
      })
      .setOrigin(0.5);

    this.promptBg.on('pointerdown', () => this.triggerNearbyInteract());
    this.promptContainer.add([
      this.promptBg,
      this.promptKeyBadge,
      this.promptKeyTxt,
      this.promptText,
    ]);

    this.toastText = this.add
      .text(ROOM_WIDTH / 2, ROOM_HEIGHT - 68, '', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#f2da74',
        backgroundColor: '#0d1a1de8',
        padding: { x: 10, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(92)
      .setAlpha(0);
  }

  showToast(message) {
    this.toastText.setText(message);
    this.tweens.killTweensOf(this.toastText);
    this.toastText.setAlpha(1);
    this.tweens.add({
      targets: this.toastText,
      alpha: 0,
      delay: 1600,
      duration: 450,
    });
  }

  setupInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });

    this.input.keyboard.on('keydown', (event) => {
      if (this.monitorArcade.isOpen()) {
        if (
          ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)
        ) {
          event.preventDefault();
        }
        this.monitorArcade.handleKeyDown(event);
        return;
      }

      const k = event.key.toLowerCase();
      if (k === 'escape' && this.overlays.isOpen()) {
        playSound('click');
        this.overlays.closeAll();
        return;
      }
      if ((k === 'e' || k === 'enter') && !event.repeat && !this.overlays.isOpen()) {
        this.triggerNearbyInteract();
      }
    });

    this.input.keyboard.on('keyup', (event) => {
      if (this.monitorArcade.isOpen()) {
        this.monitorArcade.handleKeyUp(event);
      }
    });
  }

  setupTimers() {
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (this.overlays.activePanel === 'pause') return;
        if (gameState.remaining <= 1) {
          gameState.remaining = 0;
          this.scene.start('EscapedScene');
          return;
        }
        gameState.remaining -= 1;
        this.refreshTimer();
      },
    });
  }

  isLobbyBlocked(px, py) {
    return LOBBY_OBSTACLES.some(
      (o) =>
        px > o.x - 1.3 &&
        px < o.x + o.w + 1.3 &&
        py > o.y - 2.2 &&
        py < o.y + o.h + 1
    );
  }

  update(_time, deltaMs) {
    const dt = Math.min(deltaMs / 1000, 0.033);
    this.monitorArcade.update(dt);
    const blockedByUi = this.overlays.isOpen() || this.monitorArcade.isOpen();
    this.monitorBubble?.setVisible(!blockedByUi);

    let inputX = 0;
    let inputY = 0;
    if (!blockedByUi) {
      if (this.cursors.left.isDown || this.wasd.left.isDown) inputX -= 1;
      if (this.cursors.right.isDown || this.wasd.right.isDown) inputX += 1;
      if (this.cursors.up.isDown || this.wasd.up.isDown) inputY -= 1;
      if (this.cursors.down.isDown || this.wasd.down.isDown) inputY += 1;
    }

    if (this.isSeated && (inputX !== 0 || inputY !== 0)) {
      this.standUp();
    }

    const mag = Math.hypot(inputX, inputY) || 1;
    const speed = 18;
    const targetX = (inputX / mag) * speed;
    const targetY = (inputY / mag) * speed;
    const smoothing = 1 - Math.exp(-16 * dt);

    this.velocity.x += (targetX - this.velocity.x) * smoothing;
    this.velocity.y += (targetY - this.velocity.y) * smoothing;
    if (!inputX && Math.abs(this.velocity.x) < 0.03) this.velocity.x = 0;
    if (!inputY && Math.abs(this.velocity.y) < 0.03) this.velocity.y = 0;

    const moving =
      !this.isSeated &&
      Math.hypot(this.velocity.x, this.velocity.y) > 0.25 &&
      !blockedByUi;

    if (inputX || inputY) {
      if (Math.abs(inputX) > Math.abs(inputY)) {
        this.direction = inputX < 0 ? 'left' : 'right';
      } else {
        this.direction = inputY < 0 ? 'up' : 'down';
      }
    }

    if (moving) {
      const dx = this.velocity.x * dt;
      const dy = this.velocity.y * dt;
      const nextX = Phaser.Math.Clamp(this.playerPct.x + dx, 4, 95);
      if (!this.isLobbyBlocked(nextX, this.playerPct.y)) {
        this.playerPct.x = nextX;
      }
      const nextY = Phaser.Math.Clamp(this.playerPct.y + dy, 14, 88);
      if (!this.isLobbyBlocked(this.playerPct.x, nextY)) {
        this.playerPct.y = nextY;
      }

      if (this.time.now - this.lastStepAt > 330) {
        playSound('step');
        this.lastStepAt = this.time.now;
      }
    }

    this.playerSprite.container.setPosition(pctX(this.playerPct.x), pctY(this.playerPct.y));
    this.playerSprite.container.setDepth(
      this.isSeated ? 71 : 20 + Math.round(this.playerPct.y)
    );
    this.playerSprite.updateAnimation(dt, {
      moving,
      direction: this.isSeated ? 'down' : this.direction,
      interacting: this.overlays.hasScene,
    });

    // Proximity checks: pick closest NPC, open seat, unpicked litter, or prop
    this.nearbyTarget = null;
    let nearestNpcId = null;
    let bestDist = Infinity;

    for (const npc of this.npcs) {
      const d = Math.hypot(this.playerPct.x - npc.x, this.playerPct.y - npc.y);
      const npcRange = npc.range || 13;
      if (d < npcRange && d < bestDist) {
        bestDist = d;
        nearestNpcId = npc.id;
        this.nearbyTarget = {
          kind: 'npc',
          id: npc.id,
          label: `TALK TO ${npc.name.toUpperCase()}`,
        };
      }
    }

    if (!this.isSeated) {
      const distChair = Math.hypot(
        this.playerPct.x - OPEN_CHAIR.x,
        this.playerPct.y - OPEN_CHAIR.y
      );
      if (distChair < 12 && distChair < bestDist) {
        bestDist = distChair;
        nearestNpcId = null;
        this.nearbyTarget = { kind: 'chair', label: 'SIT ON CHAIR' };
      }

      for (const item of LITTER_ITEMS) {
        if (gameState.pickedLitterIds.includes(item.id)) continue;
        const d = Math.hypot(this.playerPct.x - item.x, this.playerPct.y - item.y);
        if (d < 10 && d < bestDist) {
          bestDist = d;
          nearestNpcId = null;
          this.nearbyTarget = {
            kind: 'litter',
            item,
            label: `PICK UP ${item.label.toUpperCase()}`,
          };
        }
      }

      for (const p of LOBBY_PROPS) {
        const d = Math.hypot(this.playerPct.x - p.x, this.playerPct.y - p.y);
        if (d < p.range && d < bestDist) {
          bestDist = d;
          nearestNpcId = null;
          let label = `INSPECT ${p.label.toUpperCase()}`;
          if (p.id === 'nextDoor') label = 'ENTER NEXT ROOM';
          else if (p.id === 'bookshelf') label = 'BROWSE BOOKSHELF';
          else if (p.id === 'tv') label = 'PLAY MONITOR GAMES';
          else if (p.id === 'trash' && gameState.heldLitter.length > 0) {
            label = 'THROW LITTER IN DUSTBIN';
          }
          this.nearbyTarget = { kind: 'prop', id: p.id, label };
        }
      }
    }

    this.npcs.forEach((npc) => npc.sprite.setActive(nearestNpcId === npc.id));

    if (this.isSeated && !this.nearbyTarget) {
      this.nearbyTarget = { kind: 'stand', label: 'STAND UP' };
    }

    const showPrompt = !blockedByUi && Boolean(this.nearbyTarget);
    this.promptContainer.setVisible(showPrompt);
    if (showPrompt) {
      this.promptText.setText(this.nearbyTarget.label);
      const boxWidth = Math.max(190, this.promptText.width + 64);
      this.promptBg.setSize(boxWidth, 30);
      const keyX = -boxWidth / 2 + 20;
      this.promptKeyBadge.setX(keyX);
      this.promptKeyTxt.setX(keyX);
    }
  }

  triggerNearbyInteract() {
    if (this.overlays.isOpen() || !this.nearbyTarget) return;
    if (this.nearbyTarget.kind === 'stand') {
      playSound('click');
      this.standUp();
      return;
    }
    this.interactWithTarget(this.nearbyTarget);
  }

  sitOnChair() {
    if (!this.isSeated) {
      this.savedStandPos = { ...this.playerPct };
    }
    this.isSeated = true;
    this.playerPct = { x: OPEN_CHAIR.x, y: OPEN_CHAIR.y - 2 };
    this.velocity = { x: 0, y: 0 };
    this.direction = 'down';
    this.playerSprite.setSeated(true);
    this.playerSprite.setExpression('focused');

    this.overlays.showDialogue({
      title: 'TAKING A SEAT',
      text: 'You sink into the spare chair while the clock ticks nowhere fast. If you get bored waiting here, you can head into the Next Room—and if you’re able to solve the clues inside, you can actually get out.',
      choices: [
        { label: 'Enter the Next Room →', action: 'enter-next-room' },
        { label: 'Keep sitting', action: 'stay-seated' },
        { label: 'Stand up', action: 'stand-up' },
      ],
    });
  }

  standUp() {
    if (!this.isSeated) return;
    this.playerSprite.setSeated(false);
    this.playerSprite.setExpression('neutral');
    if (this.savedStandPos && !this.isLobbyBlocked(this.savedStandPos.x, this.savedStandPos.y)) {
      this.playerPct = { ...this.savedStandPos };
    } else {
      this.playerPct = { x: OPEN_CHAIR.x, y: 67 };
    }
    this.isSeated = false;
  }

  interactWithTarget(target) {
    if (!target) return;
    playSound('click');

    if (target.kind === 'chair') {
      this.sitOnChair();
      return;
    }

    if (target.kind === 'litter') {
      const { item } = target;
      this.overlays.showDialogue({
        title: item.name.toUpperCase(),
        text: item.inspectText,
        choices: [
          { label: 'Pick it up', action: `pick-litter:${item.id}` },
          { label: 'Leave it', action: 'stay-seated' },
        ],
      });
      return;
    }

    if (target.kind === 'prop') {
      if (target.id === 'lightSwitch') {
        this.lightsDimmed = !this.lightsDimmed;
        this.dimOverlay.setAlpha(this.lightsDimmed ? 0.42 : 0);
        this.overheadLightGfx?.setVisible(!this.lightsDimmed);
        this.switchToggle.y = this.lightsDimmed ? 250 : 243;
        return;
      }

      if (target.id === 'bookshelf') {
        this.openBookshelfDialogue();
        return;
      }

      if (target.id === 'tv') {
        this.overlays.closeAll();
        this.monitorArcade.open();
        return;
      }

      if (target.id === 'trash') {
        if (gameState.heldLitter.length > 0) {
          this.overlays.showDialogue({
            title: 'LOBBY DUSTBIN',
            text: `You’re carrying: ${gameState.heldLitter.join(', ')}. Toss it neatly into the dustbin?`,
            choices: [
              { label: 'Throw in dustbin', action: 'toss-litter' },
              { label: 'Keep holding', action: 'stay-seated' },
            ],
          });
        } else {
          this.overlays.showDialogue({
            title: 'LOBBY DUSTBIN',
            text:
              gameState.litterThrown > 0
                ? `Filled with old queue slips and the ${gameState.litterThrown} piece(s) of litter you tidied up. Clara approves silently.`
                : 'Filled with discarded queue slips numbered 098, 099, and a doodle of an exit door. Pick up any floor litter if you want to throw it away.',
          });
        }
        return;
      }

      const propDialogues = {
        cooler: {
          title: 'LOBBY WATER COOLER',
          text: 'A chilled blue jug bubbles lazily beside the dustbin. Devon swears the water tastes faintly of Tuesdays.',
        },
        tv: {
          title: 'RETRO CRT TELEVISION',
          text: 'The tiny screen loops grainy footage of an empty corridor with four triangles painted on the wall.',
        },
        plant: {
          title: 'POTTED CACTUS',
          text: 'A compact desert cactus in a weathered clay pot. Surprisingly resilient under fluorescent lighting.',
        },
        clock: {
          title: 'ORNATE LOBBY CLOCK',
          text: 'Its second hand ticks backwards with stubborn dignity. Time here is clearly more decorative than binding.',
        },
        portrait: {
          title: 'FRAMED ARTWORK',
          text: 'Quirky department decor—an hourglass and a crooked coffee mug. Neither appears to be in a hurry.',
        },
        nextDoor: {
          title: 'PUZZLE DOOR — NEXT ROOM',
          text: 'Sticky notes line the frame. Beyond this door lies the inner puzzle chamber and Exit 13—ready to go inside and look for a way out?',
          choices: [
            { label: 'Enter the Next Room →', action: 'enter-next-room' },
            { label: 'Stay in Hold Area A', action: 'stay-seated' },
          ],
        },
      };

      this.overlays.showDialogue(propDialogues[target.id]);
      return;
    }

    if (target.kind === 'npc') {
      const talks = {
        leo: {
          title: 'LEO — MUSTARD ARMCHAIR',
          text: 'He doesn’t look up from his glowing handheld screen. “Hold on, I’m on the boss stage. Have you tried sitting in that open chair? Way better than pacing.”',
          choices: [
            { label: 'Ask how long he’s waited', action: 'leo-wait' },
            { label: 'Ask about the Puzzle Door', action: 'leo-door' },
          ],
        },
        arthur: {
          title: 'ARTHUR — OLIVE ARMCHAIR',
          text: 'He lowers his folded newspaper and peeks over his glasses. “Headline says delays continue indefinitely. Honestly, this olive chair is the only good thing in Hold Area A.”',
          choices: [
            { label: 'Ask about the Next Room', action: 'arthur-next' },
            { label: 'Ask what he’s reading', action: 'arthur-paper' },
          ],
        },
        ziggy: {
          title: 'ZIGGY — PURPLE ARMCHAIR',
          text: 'Leaning way back in their beanie and patterned pants, Ziggy gives a lazy two-finger salute. “Vibes in here are weirdly cozy. Though someone left sticky notes all over the Puzzle Door.”',
          choices: [
            { label: 'Ask about the sticky notes', action: 'ziggy-notes' },
            { label: 'Ask why they stay', action: 'ziggy-stay' },
          ],
        },
        clara: {
          title: 'CLARA — RECEPTIONIST',
          text: `She pauses her pen over a stack of files and glances up. “Ticket ${gameState.ticket.number}, checked and logged. Feel free to grab the open seat—or step through the Puzzle Door if waiting gets dull.”`,
          choices: [
            { label: 'What happens in the Next Room?', action: 'clara-next' },
            { label: 'Who keeps calling that phone?', action: 'clara-phone' },
          ],
        },
        devon: {
          title: 'DEVON — STANDING BY TV',
          text: '“That little CRT TV keeps showing a hallway I swear is right behind that exit door. Creepy, right?”',
          choices: [
            { label: 'Ask about the armchairs', action: 'devon-chairs' },
            { label: 'Ask about the water cooler', action: 'devon-cooler' },
          ],
        },
        lin: {
          title: 'OFFICER LIN — PUZZLE DOOR',
          text: '“Open seat’s yours if you want to rest. If you get bored, head through this Puzzle Door into the Next Room—solve the clues in there and you can actually walk out.”',
          choices: [
            { label: 'Enter the Next Room now →', action: 'enter-next-room' },
            { label: 'Ask for a clue tip', action: 'lin-clues' },
          ],
        },
      };
      this.overlays.showDialogue(talks[target.id]);
    }
  }

  openBookshelfDialogue() {
    this.overlays.showDialogue({
      title: 'LOBBY BOOKSHELF',
      text: 'Department manuals and well-worn paperbacks sit beside a dusty globe. Choose a book to read or carry with you:',
      choices: [
        { label: 'Patience & Forms', action: 'book-patience' },
        { label: 'Endless Lobbies', action: 'book-lobbies' },
        { label: '4-Digit Theory', action: 'book-digits' },
        { label: 'Staring at Clocks', action: 'book-clocks' },
      ],
    });
  }

  handleChoice(action) {
    playSound('click');
    if (action === 'enter-next-room') {
      this.overlays.closeAll();
      this.scene.start('WaitingRoomScene');
      return;
    }
    if (action === 'stand-up') {
      this.standUp();
      this.overlays.closeDialogue();
      return;
    }
    if (action === 'stay-seated') {
      this.overlays.closeDialogue();
      return;
    }
    if (action === 'browse-bookshelf') {
      this.openBookshelfDialogue();
      return;
    }

    if (LOBBY_BOOKS[action]) {
      const book = LOBBY_BOOKS[action];
      playSound('good');
      addItem(book.item);
      this.playerSprite.setExpression('focused');
      this.overlays.showDialogue({
        title: book.title,
        text: `${book.text}\n\n(Added “${book.item}” to your pocket.)`,
        choices: [
          { label: 'Grab another book', action: 'browse-bookshelf' },
          { label: 'Done reading', action: 'stay-seated' },
        ],
      });
      return;
    }

    if (action.startsWith('pick-litter:')) {
      const litterId = action.slice('pick-litter:'.length);
      const item = LITTER_ITEMS.find((entry) => entry.id === litterId);
      if (item && !gameState.pickedLitterIds.includes(litterId)) {
        playSound('good');
        gameState.pickedLitterIds.push(litterId);
        gameState.heldLitter.push(item.name);
        this.litterContainers[litterId]?.destroy();
        delete this.litterContainers[litterId];
        this.overlays.showDialogue({
          title: 'LITTER PICKED UP',
          text: `You picked up the ${item.name}. Take it over to the dustbin next to the water cooler to throw it away.`,
        });
      } else {
        this.overlays.closeDialogue();
      }
      return;
    }

    if (action === 'toss-litter') {
      const count = gameState.heldLitter.length;
      if (count > 0) {
        playSound('good');
        gameState.litterThrown += count;
        gameState.heldLitter = [];
        this.tweens.add({
          targets: this.trashBinImg,
          angle: { from: -6, to: 6 },
          duration: 70,
          yoyo: true,
          repeat: 2,
          onComplete: () => this.trashBinImg?.setAngle(0),
        });
        this.overlays.showDialogue({
          title: 'TIDIED UP!',
          text: `You tossed ${count} item(s) neatly into the dustbin. Hold Area A looks a little cleaner now.`,
        });
      } else {
        this.overlays.closeDialogue();
      }
      return;
    }

    const replies = {
      'leo-wait': '“Lost count after battery pack three. Good thing reception has spare outlets.”',
      'leo-door': '“People go in looking bored and never come back—pretty sure there’s an actual exit inside.”',
      'arthur-next': '“Four clues, bureaucratic order. Read the wall notices first when you go in.”',
      'arthur-paper': '“Crossword’s impossible. Every answer is four digits long.”',
      'ziggy-notes': '“Somebody scribbled ‘posted, measured, pictured, filed’ on a yellow square and bolted.”',
      'ziggy-stay': '“Free air conditioning and zero emails. Could be worse.”',
      'clara-next': '“A locked exit keypad, an unreliable clock, and plenty of puzzles if you’re feeling impatient.”',
      'clara-phone': '“Nobody. It just rings politely whenever someone thinks about leaving early.”',
      'devon-chairs': '“Leo, Arthur, and Ziggy claimed the plush ones hours ago, but the wooden chair is still free.”',
      'devon-cooler': '“Cold enough to wake you up. Mostly.”',
      'lin-clues': '“Check the notice board, the backwards clock, the painting, and reception inside.”',
    };

    this.overlays.showDialogue({
      title: 'CONVERSATION',
      text: replies[action] || 'They nod thoughtfully and adjust their collar.',
    });
  }

  refreshTimer() {
    this.timeValue.setText(formatTime(gameState.remaining));
    const total = Math.max(1, gameState.ticket.minutes * 60);
    const ratio = Phaser.Math.Clamp(gameState.remaining / total, 0, 1);
    this.timeBar.width = 150 * ratio;
  }
}
