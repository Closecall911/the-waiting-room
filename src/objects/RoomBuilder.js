import Phaser from 'phaser';
import { addIllustratedImage, ensureIllustratedTextures, TEXTURE_KEYS } from '../assets/proceduralTextures.js';
import { ROOM_HEIGHT, ROOM_WIDTH } from '../data/roomData.js';
import { formatTime, gameState } from '../state/gameState.js';

const INK = 0x1a1c1b;

/**
 * Builds the Waiting Room backdrop, rich architectural wainscoting, warm flooring,
 * cozy lounge furniture, subtle ambient animations, and all 11 interactive objects.
 */
export function buildWaitingRoom(scene, onObjectClick) {
  ensureIllustratedTextures(scene);

  const code = gameState.departureCode;
  const controllers = {};
  const wallBottom = 312;

  // 1. Back Wall + Wood Wainscoting + Wood Plank Floor
  const wall = scene.add.graphics().setDepth(0);
  wall.fillGradientStyle(0x233d42, 0x233d42, 0x36544f, 0x284140, 1);
  wall.fillRect(0, 0, ROOM_WIDTH, wallBottom);

  // Subtle decorative piping top-left & garland top-right matching Lobby visual language
  wall.lineStyle(2, 0x45625d, 0.75);
  wall.lineBetween(0, 62, 170, 62);
  wall.lineBetween(760, 62, ROOM_WIDTH, 62);

  // Lower wooden wainscoting & recessed panels
  wall.fillStyle(0x4b3322, 1);
  wall.fillRect(0, 246, ROOM_WIDTH, wallBottom - 246);
  wall.fillStyle(0x6d4b33, 1);
  wall.fillRect(0, 242, ROOM_WIDTH, 7);
  wall.lineStyle(2, INK, 0.9);
  wall.lineBetween(0, 242, ROOM_WIDTH, 242);
  wall.lineBetween(0, 249, ROOM_WIDTH, 249);
  wall.lineBetween(0, wallBottom, ROOM_WIDTH, wallBottom);

  wall.lineStyle(1.5, 0x2c1c12, 0.7);
  for (let x = 22; x < ROOM_WIDTH; x += 90) {
    wall.strokeRect(x, 258, 70, 44);
  }

  // Wood plank floor (2x supersampled) + subtle baseboard AO shadow
  scene.add
    .image(ROOM_WIDTH / 2, wallBottom + (ROOM_HEIGHT - wallBottom) / 2, TEXTURE_KEYS.WOOD_FLOOR)
    .setDisplaySize(ROOM_WIDTH, ROOM_HEIGHT - wallBottom)
    .setDepth(1);

  const floorAo = scene.add.graphics().setDepth(1);
  floorAo.fillGradientStyle(0x070c0d, 0x070c0d, 0x070c0d, 0x070c0d, 0.36, 0.36, 0, 0);
  floorAo.fillRect(0, wallBottom, ROOM_WIDTH, 14);

  // Warm woven center carpet + flat threshold doormats (2x textures)
  addIllustratedImage(scene, 408, 412, TEXTURE_KEYS.RUG, 1.06, 1.02).setDepth(2);
  addIllustratedImage(scene, 46, 322, TEXTURE_KEYS.SMALL_RUG, 0.68, 0.54).setDepth(2);
  addIllustratedImage(scene, 894, 322, TEXTURE_KEYS.SMALL_RUG, 0.76, 0.56).setDepth(2);

  // Ceiling bar + 3 warm pendant lamps casting golden cones (clear of HUD buttons)
  const ceiling = scene.add.graphics().setDepth(4);
  ceiling.fillStyle(0x132023, 1);
  ceiling.fillRect(0, 0, ROOM_WIDTH, 52);
  ceiling.lineStyle(2, 0x4b5b54, 1);
  ceiling.lineBetween(0, 52, ROOM_WIDTH, 52);

  const glowPools = scene.add.graphics().setDepth(3);
  [190, 480, 672].forEach((lx) => {
    glowPools.fillStyle(0xebbf75, 0.085);
    glowPools.fillTriangle(lx, 52, lx - 145, wallBottom + 110, lx + 145, wallBottom + 110);
    glowPools.fillStyle(0xe5a955, 0.06);
    glowPools.fillEllipse(lx, 415, 220, 68);

    ceiling.fillStyle(0xd8b173, 0.92);
    ceiling.fillRoundedRect(lx - 48, 46, 96, 6, 3);
    ceiling.lineStyle(1.4, INK, 1).strokeRoundedRect(lx - 48, 46, 96, 6, 3);
  });

  // Delicate drifting dust motes inside the warm overhead beams
  for (let i = 0; i < 14; i++) {
    const mx = Phaser.Math.Between(110, 860);
    const my = Phaser.Math.Between(85, 420);
    const mote = scene.add
      .circle(mx, my, Phaser.Math.FloatBetween(0.9, 1.7), 0xf2d394, Phaser.Math.FloatBetween(0.09, 0.22))
      .setDepth(112);
    scene.tweens.add({
      targets: mote,
      y: my - Phaser.Math.Between(12, 26),
      x: mx + Phaser.Math.Between(-8, 8),
      alpha: { from: mote.alpha, to: 0.03 },
      duration: Phaser.Math.Between(2900, 4800),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // 2. Decorative Lobby Entrance Door (left wall) + Water Dispenser & Plants
  {
    const ent = scene.add.container(46, 229).setDepth(11);
    const doorImg = addIllustratedImage(scene, 0, 0, TEXTURE_KEYS.ENTRANCE_DOOR);
    const signBg = scene.add.rectangle(0, -64, 42, 12, 0x162423).setStrokeStyle(1, 0xc7aa72);
    const signTxt = scene.add
      .text(0, -64, 'LOBBY', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6px',
        color: '#ebdfc3',
      })
      .setOrigin(0.5);
    ent.add([doorImg, signBg, signTxt]);

    // Cozy wall sconces & small postcard frame near door/coffee
    addIllustratedImage(scene, 204, 122, TEXTURE_KEYS.PORTRAIT_A, 0.75).setDepth(10);
    addIllustratedImage(scene, 728, 122, TEXTURE_KEYS.PORTRAIT_B, 0.78).setDepth(10);

    // Lush swaying indoor ferns
    const fernLeft = addIllustratedImage(scene, 82, 274, TEXTURE_KEYS.FERN, 0.84).setDepth(16);
    const fernRight = addIllustratedImage(scene, 840, 274, TEXTURE_KEYS.FERN, 0.88).setDepth(16);
    scene.tweens.add({
      targets: [fernLeft, fernRight],
      angle: { from: -1.4, to: 1.4 },
      duration: 2800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Water cooler & trash bin next to Almost Coffee
    addIllustratedImage(scene, 800, 256, TEXTURE_KEYS.WATER_COOLER, 0.84).setDepth(15);
    addIllustratedImage(scene, 824, 290, TEXTURE_KEYS.TRASH_BIN, 0.72).setDepth(16);
  }

  // Helper to attach hover highlight & click handling
  const makeInteractive = (id, container, w, h, offsetX = 0, offsetY = 0) => {
    const zone = scene.add
      .zone(offsetX, offsetY, w, h)
      .setInteractive({ useHandCursor: true });
    const highlight = scene.add
      .rectangle(offsetX, offsetY, w + 4, h + 4, 0xe2a550, 0)
      .setStrokeStyle(1.5, 0xe2a550, 0);
    container.add([highlight, zone]);

    zone.on('pointerover', () => {
      highlight.setFillStyle(0xe2a550, 0.08);
      highlight.setStrokeStyle(1.5, 0xe2a550, 0.65);
    });
    zone.on('pointerout', () => {
      highlight.setFillStyle(0xe2a550, 0);
      highlight.setStrokeStyle(1.5, 0xe2a550, 0);
    });
    zone.on('pointerdown', () => onObjectClick(id));
  };

  // --- INTERACTIVE OBJECT 1: MANDATORY NOTICES Corkboard ---
  {
    const w = 110;
    const h = 76;
    const c = scene.add.container(312, 128).setAngle(-1).setDepth(10);
    const g = scene.add.graphics();
    g.fillStyle(0x0b181b, 0.5).fillRoundedRect(-w / 2 + 4, -h / 2 + 5, w, h, 3);
    g.lineStyle(2, INK, 1).fillStyle(0x4b3322, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 3).strokeRoundedRect(-w / 2, -h / 2, w, h, 3);
    g.fillStyle(0x9b7653, 1);
    g.fillRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
    g.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);

    const title = scene.add
      .text(0, -h / 2 + 16, 'MANDATORY NOTICES', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#2c1e14',
      })
      .setOrigin(0.5);
    c.add([g, title]);

    const words = ['REMAIN', 'OBSERVE', 'UNDERSTAND', 'RETURN'];
    words.forEach((word, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = -24 + col * 48;
      const sy = 4 + row * 17;
      g.fillStyle(0xebe2cb, 1).lineStyle(1, INK, 1);
      g.fillRect(sx - 22, sy - 6.5, 44, 13).strokeRect(sx - 22, sy - 6.5, 44, 13);
      g.fillStyle(0xcf563d, 1).fillCircle(sx, sy - 5, 1.8);
      const t = scene.add
        .text(sx, sy + 1, word, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '5px',
          color: '#2c251f',
        })
        .setOrigin(0.5);
      c.add(t);
    });

    makeInteractive('notice', c, w, h);
  }

  // --- INTERACTIVE OBJECT 2: Strange Corridor Window ---
  {
    const w = 68;
    const h = 104;
    const wx = 408;
    const wy = 116;
    const c = scene.add.container(wx, wy).setDepth(10);
    const glow = scene.add.ellipse(0, 0, w + 34, h + 30, 0xddad65, 0.14);
    const g = scene.add.graphics();
    g.fillStyle(0x0b1617, 0.48).fillRoundedRect(-w / 2 + 4, -h / 2 + 6, w, h, 3);
    g.fillGradientStyle(0xc89661, 0xc89661, 0x6f8e81, 0x203133, 1);
    g.fillRect(-w / 2, -h / 2, w, h);

    // Passing shadow silhouette clipped to panes
    const shadow = scene.add.ellipse(-26, h * 0.2, 16, 42, 0x17262a, 0.9);
    const maskGfx = scene.make.graphics({ add: false });
    maskGfx.fillStyle(0xffffff).fillRect(wx - w / 2, wy - h / 2, w, h);
    shadow.setMask(maskGfx.createGeometryMask());

    scene.tweens.add({
      targets: shadow,
      x: { from: -26, to: 26 },
      alpha: { from: 0.12, to: 0.88 },
      duration: 5500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const frame = scene.add.graphics();
    frame.lineStyle(5, 0x3b281c, 1).strokeRect(-w / 2, -h / 2, w, h);
    frame.lineStyle(1.6, INK, 1).strokeRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
    frame.lineStyle(3, 0x3b281c, 1);
    frame.lineBetween(0, -h / 2, 0, h / 2);
    frame.lineBetween(-w / 2, -2, w / 2, -2);
    // Warm windowsill ledge
    frame.fillStyle(0x5d3d28, 1);
    frame.fillRoundedRect(-w / 2 - 6, h / 2 - 1, w + 12, 8, 2);
    frame.strokeRoundedRect(-w / 2 - 6, h / 2 - 1, w + 12, 8, 2);

    c.add([glow, g, shadow, frame]);
    makeInteractive('window', c, w, h);
  }

  // --- INTERACTIVE OBJECT 3: Mystery Painting (DEPARTURES IN OIL) ---
  {
    const w = 122;
    const h = 96;
    const c = scene.add.container(518, 124).setDepth(10);
    const g = scene.add.graphics();
    g.fillStyle(0x101d20, 0.55).fillRect(-w / 2 + 4, -h / 2 + 6, w, h);
    g.fillStyle(0x182b2e, 1).lineStyle(7, 0x6e4d32, 1);
    g.fillRect(-w / 2, -h / 2, w, h).strokeRect(-w / 2, -h / 2, w, h);
    g.lineStyle(1.6, INK, 1).strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
    g.lineStyle(1, 0xd4ad63, 0.55).strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);

    // 4 corridor triangles (3rd spire marked with code[2])
    const xs = [-36, -12, 12, 36];
    xs.forEach((tx, idx) => {
      if (idx === 2) return;
      g.fillStyle(0x526458, 0.92);
      g.fillTriangle(tx, -16, tx - 9, 34, tx + 9, 34);
    });

    const marked = scene.add.container(12, 0);
    const markedGfx = scene.add.graphics();
    markedGfx.fillStyle(0xd79c55, 0.25).fillEllipse(0, 8, 26, 62);
    markedGfx.fillGradientStyle(0xd7b16d, 0xd7b16d, 0x873f30, 0x873f30, 1);
    markedGfx.fillTriangle(0, -32, -10, 34, 10, 34);
    const turnTxt = scene.add
      .text(0, 20, code[2], {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#f0d28f',
      })
      .setOrigin(0.5);
    marked.add([markedGfx, turnTxt]);

    scene.tweens.add({
      targets: marked,
      y: -2,
      alpha: { from: 0.85, to: 1 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    c.add([g, marked]);
    makeInteractive('painting', c, w, h);
  }

  // --- INTERACTIVE OBJECT 4: Backwards Ornate Wall Clock ---
  {
    const r = 36;
    const c = scene.add.container(640, 120).setDepth(10);
    const bezel = addIllustratedImage(scene, 0, 0, TEXTURE_KEYS.VINTAGE_CLOCK, 1.04);

    const topDigit = scene.add
      .text(0, -18, code[1], {
        fontFamily: '"DM Mono", monospace',
        fontSize: '10.5px',
        fontStyle: 'bold',
        color: '#b83d24',
      })
      .setOrigin(0.5);
    const roman = scene.add
      .text(0, 18, 'II', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        fontStyle: 'bold',
        color: '#2c251f',
      })
      .setOrigin(0.5);

    const hourHand = scene.add.rectangle(0, 0, 2.5, 15, 0x2a1d17).setOrigin(0.5, 1);
    const secHand = scene.add.rectangle(0, 0, 1.5, 22, 0xa64a32).setOrigin(0.5, 1);
    const pin = scene.add.circle(0, 0, 2.5, 0xd4a34c).setStrokeStyle(1, INK);

    c.add([bezel, topDigit, roman, hourHand, secHand, pin]);

    let tickCount = 0;
    const pauseInterval = Math.max(2, Number(code[1]) || 5);
    scene.time.addEvent({
      delay: 300,
      loop: true,
      callback: () => {
        tickCount += 1;
        if (tickCount % pauseInterval === 0) return;
        secHand.angle -= 6;
        hourHand.angle += 0.4;
      },
    });

    makeInteractive('clock', c, 74, 74);
  }

  // --- INTERACTIVE OBJECT 5: EXIT 13 Door & Keypad ---
  {
    const w = 84;
    const h = 166;
    const c = scene.add.container(896, 226).setDepth(12);
    const doorImg = scene.add.image(0, 0, TEXTURE_KEYS.PUZZLE_DOOR).setDisplaySize(w, h);
    const keypad = scene.add.graphics();
    keypad.lineStyle(1.6, INK, 1).fillStyle(0x1b2424, 1);
    keypad.fillRoundedRect(w / 2 + 2, -16, 13, 24, 2).strokeRoundedRect(w / 2 + 2, -16, 13, 24, 2);
    const led = scene.add.circle(w / 2 + 8.5, -10, 2, 0xde9146);

    scene.tweens.add({
      targets: led,
      alpha: { from: 0.25, to: 1 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    const signBg = scene.add.rectangle(0, -h / 2 + 20, w - 24, 18, 0xdccda7).setStrokeStyle(1, INK);
    const sign = scene.add
      .text(0, -h / 2 + 20, 'EXIT 13', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#2d231b',
      })
      .setOrigin(0.5);
    const sub = scene.add
      .text(0, h / 2 - 20, 'COMPLETE\nYOUR WAIT', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6px',
        color: '#e5d8b8',
        align: 'center',
      })
      .setOrigin(0.5);

    c.add([doorImg, keypad, led, signBg, sign, sub]);
    makeInteractive('exit', c, w + 18, h, 4, 0);
  }

  // --- INTERACTIVE OBJECT 6: Archive Bookshelf ---
  {
    const c = scene.add.container(132, 232).setDepth(15);
    const img = addIllustratedImage(scene, 0, 0, TEXTURE_KEYS.ARCHIVE_BOOKSHELF);
    const label = scene.add
      .text(-2, -56, 'ARCHIVE', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#e5d6b3',
      })
      .setOrigin(0.5);
    // Warm mini orb glow on middle shelf
    const orbGlow = scene.add.circle(20, 62, 10, 0xe8b464, 0.16);
    c.add([img, orbGlow, label]);
    makeInteractive('books', c, 94, 152);
  }

  // --- INTERACTIVE OBJECT 7: Queue Vending Machine ---
  {
    const c = scene.add.container(222, 248).setDepth(15);
    const img = addIllustratedImage(scene, 0, 0, TEXTURE_KEYS.QUEUE_VENDING);
    const headTxt = scene.add
      .text(-2, -41, 'QUEUE\nSTATUS', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6px',
        color: '#e8a65e',
        align: 'center',
      })
      .setOrigin(0.5);
    const printTxt = scene.add
      .text(-2, 48, 'PRINT', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6px',
        color: '#fff2de',
      })
      .setOrigin(0.5);

    const slip = scene.add.container(-2, 34).setVisible(false);
    const slipBg = scene.add.rectangle(0, 0, 48, 28, 0xe4dabf).setStrokeStyle(1, INK);
    const slipTime = scene.add
      .text(0, -5, '00:00', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#2c312b',
      })
      .setOrigin(0.5);
    const slipFile = scene.add
      .text(0, 5, `FILE ${code[3]}`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '5px',
        color: '#2c312b',
      })
      .setOrigin(0.5);
    slip.add([slipBg, slipTime, slipFile]);

    c.add([img, headTxt, printTxt, slip]);
    makeInteractive('vending', c, 74, 124);

    controllers.dispenseVendingTicket = () => {
      slipTime.setText(formatTime(gameState.remaining));
      slip.setVisible(true).setAlpha(0);
      slip.y = 32;
      scene.tweens.add({
        targets: slip,
        y: 58,
        alpha: 1,
        duration: 600,
        ease: 'Back.easeOut',
      });
    };
  }

  // --- INTERACTIVE OBJECT 8: Almost Coffee Station ---
  {
    const c = scene.add.container(734, 252).setDepth(15);
    const img = addIllustratedImage(scene, 0, 0, TEXTURE_KEYS.COFFEE_MACHINE);
    const txt = scene.add
      .text(-1, -35, 'ALMOST\nCOFFEE', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6.5px',
        color: '#e5a463',
        align: 'center',
      })
      .setOrigin(0.5);

    const steam1 = scene.add.circle(-4, 2, 3, 0xf2ebd9, 0.35);
    const steam2 = scene.add.circle(2, 4, 2.5, 0xf2ebd9, 0.25);
    c.add([img, txt, steam1, steam2]);

    scene.tweens.add({
      targets: [steam1, steam2],
      y: '-=12',
      alpha: { from: 0.4, to: 0 },
      duration: 1800,
      repeat: -1,
      ease: 'Sine.easeOut',
    });

    makeInteractive('coffee', c, 84, 114);
  }

  // --- COZY LOUNGE SEATING (Sofa & Vintage Armchairs, depth 76 behind seated NPCs at 78, ahead of Stranger at <=75) ---
  {
    addIllustratedImage(scene, 324, 326, TEXTURE_KEYS.SOFA_MUSTARD).setDepth(76);
    addIllustratedImage(scene, 434, 326, TEXTURE_KEYS.ARMCHAIR_OLIVE).setDepth(76);
    addIllustratedImage(scene, 520, 328, TEXTURE_KEYS.ARMCHAIR_PURPLE, 0.92).setDepth(76);

    // Center Coffee Table (depth 96: players above walk behind, players below walk in front)
    addIllustratedImage(scene, 408, 412, TEXTURE_KEYS.COFFEE_TABLE).setDepth(96);
  }

  // --- INTERACTIVE OBJECT 9: Vintage Radio on Side Table ---
  {
    const baseX = 594;
    const baseY = 334;
    const c = scene.add.container(baseX, baseY).setDepth(76);
    const g = scene.add.graphics();
    // Wooden side table underneath
    g.fillStyle(0x0b1414, 0.42).fillEllipse(0, 32, 62, 14);
    g.lineStyle(1.6, INK, 1);
    g.fillStyle(0x472f20, 1).fillRect(-20, 8, 6, 23).strokeRect(-20, 8, 6, 23);
    g.fillRect(14, 8, 6, 23).strokeRect(14, 8, 6, 23);
    g.fillStyle(0x734e32, 1).fillRoundedRect(-28, 3, 56, 8, 3).strokeRoundedRect(-28, 3, 56, 8, 3);

    // Retro Walnut Radio on tabletop
    g.fillStyle(0x6d472d, 1).fillRoundedRect(-24, -26, 48, 30, 5).strokeRoundedRect(-24, -26, 48, 30, 5);
    g.lineStyle(1.5, 0x999588, 1).lineBetween(14, -26, 20, -40);
    g.fillStyle(0x28211b, 1).fillCircle(-10, -11, 9);
    g.lineStyle(1.2, 0xb89668, 1).strokeCircle(-10, -11, 6);
    g.fillStyle(0x1f2825, 1).fillRect(3, -21, 17, 11).strokeRect(3, -21, 17, 11);

    const freq = scene.add
      .text(11.5, -15.5, `${code[1]}.${code[3]}`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#e8bf6f',
      })
      .setOrigin(0.5);
    const lamp = scene.add.circle(15, -3, 3, 0xd98a4f);
    const wave = scene.add.circle(-10, -11, 12, 0xe8bf6f, 0).setStrokeStyle(1.5, 0xe8bf6f, 0);

    c.add([g, freq, lamp, wave]);
    makeInteractive('radio', c, 64, 72);

    controllers.pulseRadio = () => {
      lamp.setFillStyle(0xf2c070);
      wave.setScale(1).setAlpha(0.8);
      scene.tweens.add({
        targets: wave,
        scale: 2,
        alpha: 0,
        duration: 600,
        repeat: 2,
      });
      scene.tweens.add({
        targets: c,
        x: baseX + 1.5,
        duration: 60,
        yoyo: true,
        repeat: 24,
        onComplete: () => {
          c.x = baseX;
          lamp.setFillStyle(0xd98a4f);
        },
      });
    };
  }

  // --- INTERACTIVE OBJECT 10: Restricted Cabinet ---
  {
    const c = scene.add.container(96, 408).setDepth(103);
    const img = addIllustratedImage(scene, 0, 0, TEXTURE_KEYS.RESTRICTED_CABINET);
    const tagBg = scene.add.rectangle(-9, -25, 62, 13, 0x1b2726).setStrokeStyle(1, 0xd4aa63);
    const title = scene.add
      .text(-9, -25, 'RESTRICTED', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#f0e5cb',
      })
      .setOrigin(0.5);
    const badgeBg = scene.add.circle(31, -25, 7, 0xcf7447).setStrokeStyle(1, INK);
    const badge = scene.add
      .text(31, -25, '3', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    c.add([img, tagBg, title, badgeBg, badge]);
    makeInteractive('cabinet', c, 114, 116);
  }

  // --- INTERACTIVE OBJECT 11: Reception Counter (depth 99, Ms. Vale behind at depth 89) ---
  {
    const c = scene.add.container(740, 412).setDepth(99);
    const deskImg = scene.add.image(0, 0, TEXTURE_KEYS.RECEPTION_DESK).setDisplaySize(228, 114);
    const lampGlow = scene.add.circle(68, -42, 34, 0xebaf5e, 0.14);

    const plaqueTitle = scene.add
      .text(-1, 17, 'RECEPTION', {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '11px',
        color: '#f2e8cf',
        letterSpacing: 3,
      })
      .setOrigin(0.5);

    const sub = scene.add
      .text(-1, 35, 'PLEASE TAKE A SEAT. THEN ANOTHER.', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '5.5px',
        color: '#e6dac0',
      })
      .setOrigin(0.5);

    // Interactive slide-out key drawer tucked right of the tagline
    const drawer = scene.add.container(84, 30);
    const drawerBox = scene.add.rectangle(0, 0, 38, 16, 0x35251a).setStrokeStyle(1.4, INK);
    const drawerHandle = scene.add.rectangle(0, -1, 11, 2.5, 0xd4a34c);
    const drawerText = scene.add
      .text(0, 0, `FILE ${code[3]}`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '5.5px',
        color: '#f2d394',
      })
      .setOrigin(0.5)
      .setAlpha(0);
    drawer.add([drawerBox, drawerHandle, drawerText]);

    c.add([lampGlow, deskImg, plaqueTitle, sub, drawer]);
    makeInteractive('desk', c, 224, 108);

    controllers.openDrawer = () => {
      scene.tweens.add({
        targets: drawer,
        y: 38,
        scaleY: 1.15,
        duration: 500,
        ease: 'Cubic.easeOut',
      });
      scene.tweens.add({
        targets: drawerText,
        alpha: 1,
        duration: 350,
        delay: 250,
      });
    };
  }

  return controllers;
}
