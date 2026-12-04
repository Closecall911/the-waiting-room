import Phaser from 'phaser';
import { pctX, pctY, ROOM_HEIGHT, ROOM_WIDTH } from '../data/roomData.js';
import { formatTime, gameState } from '../state/gameState.js';

/**
 * Builds the Waiting Room backdrop, architectural elements, and all 11 interactive objects.
 */
export function buildWaitingRoom(scene, onObjectClick) {
  const code = gameState.departureCode;
  const controllers = {};

  // Layer 0: Back wall + floor + ceiling
  const env = scene.add.graphics();
  const wallBottom = pctY(67);

  // Back wall gradient approximation
  env.fillGradientStyle(0x223940, 0x223940, 0x304b49, 0x1b2b30, 1);
  env.fillRect(0, 0, ROOM_WIDTH, wallBottom);
  // Warm spotlight cone from ceiling
  env.fillStyle(0xebbf75, 0.08);
  env.fillTriangle(pctX(60), 0, pctX(42), wallBottom, pctX(78), wallBottom);
  // Wall panel seams
  env.lineStyle(1, 0x14262a, 0.9);
  [20, 60, 86].forEach((p) => {
    env.lineBetween(pctX(p), pctY(25), pctX(p), wallBottom);
  });
  // Baseboard trim
  env.fillStyle(0x0c1719, 1);
  env.fillRect(0, wallBottom - 8, ROOM_WIDTH, 9);

  // Floor gradient & perspective grid lines
  env.fillGradientStyle(0x283d3c, 0x283d3c, 0x172827, 0x172827, 1);
  env.fillRect(0, wallBottom, ROOM_WIDTH, ROOM_HEIGHT - wallBottom);
  env.lineStyle(1, 0x152725, 0.85);
  for (let i = 1; i < 10; i++) {
    const topX = pctX(i * 10);
    const botX = ROOM_WIDTH / 2 + (topX - ROOM_WIDTH / 2) * 1.35;
    env.lineBetween(topX, wallBottom, botX, ROOM_HEIGHT);
  }
  env.lineStyle(1, 0x030f10, 0.45);
  [74, 83, 93].forEach((py) => {
    env.lineBetween(0, pctY(py), ROOM_WIDTH, pctY(py));
  });
  // Soft amber light pools on floor
  env.fillStyle(0xe2a550, 0.05);
  env.fillEllipse(pctX(58), pctY(78), 220, 65);
  env.fillEllipse(pctX(28), pctY(82), 180, 50);

  // Ceiling strip & 3 light panels
  env.fillStyle(0x111f23, 1);
  env.fillRect(0, 0, ROOM_WIDTH, pctY(10));
  env.lineStyle(3, 0x4e5d55, 1);
  env.lineBetween(0, pctY(10), ROOM_WIDTH, pctY(10));
  [18, 50, 82].forEach((cxPct) => {
    const lx = pctX(cxPct);
    env.fillStyle(0xe5b86b, 0.14);
    env.fillEllipse(lx, 18, 220, 44);
    env.fillStyle(0xd5b177, 0.8);
    env.fillRect(lx - 80, 4, 160, 7);
  });

  // Helper to attach hover & click handling to an object container
  const makeInteractive = (id, container, w, h, centerOrigin = true) => {
    const hitX = centerOrigin ? 0 : w / 2;
    const hitY = centerOrigin ? 0 : h / 2;
    const zone = scene.add.zone(hitX, hitY, w, h).setInteractive({ useHandCursor: true });
    const highlight = scene.add
      .rectangle(hitX, hitY, w + 4, h + 4, 0xe2a550, 0)
      .setStrokeStyle(1, 0xe2a550, 0);
    container.add([highlight, zone]);

    zone.on('pointerover', () => {
      highlight.setFillStyle(0xe2a550, 0.07);
      highlight.setStrokeStyle(1, 0xe2a550, 0.55);
    });
    zone.on('pointerout', () => {
      highlight.setFillStyle(0xe2a550, 0);
      highlight.setStrokeStyle(1, 0xe2a550, 0);
    });
    zone.on('pointerdown', () => onObjectClick(id));
  };

  // 1. Notice Board (21.5%, 17%, 12%, 14%)
  {
    const w = pctX(12);
    const h = pctY(14);
    const c = scene.add.container(pctX(27.5), pctY(24)).setAngle(-1);
    const g = scene.add.graphics();
    g.fillStyle(0x0b181b, 0.55).fillRect(-w / 2 + 4, -h / 2 + 6, w, h);
    g.fillStyle(0x3b2c24, 1).lineStyle(6, 0x241b17, 1);
    g.fillRect(-w / 2, -h / 2, w, h).strokeRect(-w / 2, -h / 2, w, h);
    const title = scene.add
      .text(0, -h / 2 + 13, 'MANDATORY\nNOTICES', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#dbcda9',
        align: 'center',
      })
      .setOrigin(0.5);
    c.add([g, title]);

    const words = ['REMAIN', 'OBSERVE', 'UNDERSTAND', 'RETURN'];
    words.forEach((word, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = -24 + col * 48;
      const sy = 4 + row * 17;
      g.fillStyle(0xd7ceb7, 1).fillRect(sx - 21, sy - 6, 42, 13);
      const t = scene.add
        .text(sx, sy, word, {
          fontFamily: '"DM Mono", monospace',
          fontSize: '5px',
          color: '#382f28',
        })
        .setOrigin(0.5);
      c.add(t);
    });

    makeInteractive('notice', c, w, h);
  }

  // 2. Strange Window (35.7%, 9%, 7%, 19%)
  {
    const w = pctX(7);
    const h = pctY(19);
    const c = scene.add.container(pctX(39.2), pctY(18.5));
    const glow = scene.add.ellipse(0, 0, w + 32, h + 32, 0xddad65, 0.14);
    const g = scene.add.graphics();
    g.fillGradientStyle(0xc19061, 0xc19061, 0x7f9a89, 0x202f30, 1);
    g.fillRect(-w / 2, -h / 2, w, h);

    // Passing shadow silhouette
    const shadow = scene.add.ellipse(-28, h * 0.24, 16, 40, 0x17262a, 0.9);
    const maskGfx = scene.make.graphics({ add: false });
    maskGfx.fillStyle(0xffffff).fillRect(pctX(35.7), pctY(9), w, h);
    shadow.setMask(maskGfx.createGeometryMask());

    scene.tweens.add({
      targets: shadow,
      x: { from: -28, to: 28 },
      alpha: { from: 0.1, to: 0.9 },
      duration: 5500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const frame = scene.add.graphics();
    frame.lineStyle(6, 0x152327, 1).strokeRect(-w / 2, -h / 2, w, h);
    frame.lineStyle(3, 0x1c292a, 1);
    frame.lineBetween(0, -h / 2, 0, h / 2);
    frame.lineBetween(-w / 2, 0, w / 2, 0);

    c.add([glow, g, shadow, frame]);
    makeInteractive('window', c, w, h);
  }

  // 3. Mystery Painting (45%, 14%, 13%, 18%)
  {
    const w = pctX(13);
    const h = pctY(18);
    const c = scene.add.container(pctX(51.5), pctY(23));
    const g = scene.add.graphics();
    g.fillStyle(0x101d20, 0.55).fillRect(-w / 2 + 3, -h / 2 + 6, w, h);
    g.fillStyle(0x182b2e, 1).lineStyle(7, 0x6e4d32, 1);
    g.fillRect(-w / 2, -h / 2, w, h).strokeRect(-w / 2, -h / 2, w, h);

    // 4 corridor triangles (3rd is marked & glows)
    const xs = [-36, -12, 12, 36];
    xs.forEach((tx, idx) => {
      if (idx === 2) return;
      g.fillStyle(0x526458, 0.9);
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

  // 4. Wall Clock (68%, 15%, 8%, circular)
  {
    const r = pctX(4);
    const c = scene.add.container(pctX(72), pctY(20));
    const g = scene.add.graphics();
    g.fillStyle(0x111111, 0.5).fillCircle(3, 6, r);
    g.fillStyle(0xd9cfb5, 1).lineStyle(7, 0x34271f, 1);
    g.fillCircle(0, 0, r).strokeCircle(0, 0, r);

    const topDigit = scene.add
      .text(0, -r + 12, code[1], {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#a65037',
      })
      .setOrigin(0.5);
    const roman = scene.add
      .text(0, r - 11, 'II', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#2c2925',
      })
      .setOrigin(0.5);

    const hourHand = scene.add.rectangle(0, 0, 2.5, 16, 0x34271f).setOrigin(0.5, 1);
    const secHand = scene.add.rectangle(0, 0, 1.5, 24, 0x34271f).setOrigin(0.5, 1);

    c.add([g, topDigit, roman, hourHand, secHand]);

    // Backwards second hand that hesitates around pause digit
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

    makeInteractive('clock', c, r * 2, r * 2);
  }

  // 5. EXIT 13 Door (88%, 21%, 8%, 31%)
  {
    const w = pctX(8);
    const h = pctY(31);
    const c = scene.add.container(pctX(92), pctY(36.5));
    const g = scene.add.graphics();
    g.fillStyle(0x0d1718, 0.55).fillRect(-w / 2 + 5, -h / 2 + 8, w, h);
    g.fillGradientStyle(0x24342f, 0x536151, 0x38473e, 0x38473e, 1);
    g.fillRect(-w / 2, -h / 2, w, h);
    g.lineStyle(5, 0x14221f, 1).strokeRect(-w / 2, -h / 2, w, h);
    // Door sign
    g.fillStyle(0xd9c9a4, 1).fillRect(-w / 2 + 10, -h / 2 + 14, w - 20, 18);
    // Mini keypad on right edge
    g.fillStyle(0x171e1e, 1).lineStyle(2, 0x6d715f, 1);
    g.fillRect(w / 2 + 3, -14, 12, 24).strokeRect(w / 2 + 3, -14, 12, 24);

    const sign = scene.add
      .text(0, -h / 2 + 23, 'EXIT 13', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#332921',
      })
      .setOrigin(0.5);
    const sub = scene.add
      .text(0, h / 2 - 18, 'COMPLETE\nYOUR WAIT', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6px',
        color: '#c4b995',
        align: 'center',
      })
      .setOrigin(0.5);

    c.add([g, sign, sub]);
    makeInteractive('exit', c, w + 16, h);
  }

  // 6. Bookshelf (3%, 23%, 11%, 33%)
  {
    const w = pctX(11);
    const h = pctY(33);
    const c = scene.add.container(pctX(8.5), pctY(39.5));
    const g = scene.add.graphics();
    g.fillStyle(0x111111, 0.5).fillRect(-w / 2 + 4, -h / 2 + 8, w, h);
    g.fillStyle(0x32251f, 1).lineStyle(6, 0x201815, 1);
    g.fillRect(-w / 2, -h / 2, w, h).strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle(0x201815, 1).fillRect(-w / 2, 0, w, 5);

    const label = scene.add
      .text(0, -h / 2 + 11, 'ARCHIVE', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#ad9d7e',
      })
      .setOrigin(0.5);

    const spineColors = [0xa26d48, 0x7e8974, 0xb45139];
    for (let i = 0; i < 12; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const bx = -w / 2 + 10 + col * 14;
      const shelfBaseY = row === 0 ? -2 : h / 2 - 8;
      const bh = i % 3 === 0 ? 52 : i % 4 === 0 ? 32 : 42;
      g.fillStyle(spineColors[i % spineColors.length], 1).fillRect(bx, shelfBaseY - bh, 11, bh);
      g.fillStyle(0xd1b57f, 1).fillRect(bx, shelfBaseY - bh, 11, 3);
    }

    c.add([g, label]);
    makeInteractive('books', c, w, h);
  }

  // 7. Queue Vending Machine (15.5%, 33.5%, 8%, 22%)
  {
    const w = pctX(8);
    const h = pctY(22);
    const c = scene.add.container(pctX(19.5), pctY(44.5));
    const g = scene.add.graphics();
    g.fillStyle(0x0c1717, 0.55).fillRect(-w / 2 + 4, -h / 2 + 7, w, h);
    g.fillStyle(0x526155, 1).lineStyle(4, 0x17231f, 1);
    g.fillRect(-w / 2, -h / 2, w, h).strokeRect(-w / 2, -h / 2, w, h);

    // Header screen
    g.fillStyle(0x172626, 1).fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, 20);
    const headTxt = scene.add
      .text(0, -h / 2 + 18, 'QUEUE\nSTATUS', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6px',
        color: '#dd9a58',
        align: 'center',
      })
      .setOrigin(0.5);

    // Glass window + coils
    g.fillStyle(0x182322, 1).lineStyle(2, 0x252f2b, 1);
    g.fillRect(-w / 2 + 10, -22, w - 20, 42).strokeRect(-w / 2 + 10, -22, w - 20, 42);
    [-14, 0, 14].forEach((cx) => {
      g.lineStyle(1.5, 0xa69572, 1).strokeCircle(cx, -1, 7);
    });

    // PRINT button
    g.fillStyle(0xb65f3c, 1).fillRect(-18, h / 2 - 22, 36, 13);
    const printTxt = scene.add
      .text(0, h / 2 - 15.5, 'PRINT', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '6px',
        color: '#f1d9b8',
      })
      .setOrigin(0.5);

    // Dispensed ticket slip
    const slip = scene.add.container(0, h / 2 + 8).setVisible(false);
    const slipBg = scene.add.rectangle(0, 0, w - 18, 30, 0xded4bb);
    const slipTime = scene.add
      .text(0, -5, '00:00', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#2f342e',
      })
      .setOrigin(0.5);
    const slipFile = scene.add
      .text(0, 6, `FILE ${code[3]}`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '5px',
        color: '#2f342e',
      })
      .setOrigin(0.5);
    slip.add([slipBg, slipTime, slipFile]);

    c.add([g, headTxt, printTxt, slip]);
    makeInteractive('vending', c, w, h);

    controllers.dispenseVendingTicket = () => {
      slipTime.setText(formatTime(gameState.remaining));
      slip.setVisible(true).setAlpha(0);
      slip.y = h / 2 - 8;
      scene.tweens.add({
        targets: slip,
        y: h / 2 + 14,
        alpha: 1,
        duration: 600,
        ease: 'Back.easeOut',
      });
    };
  }

  // 8. Coffee Machine (74%, 39%, 11%, 23%)
  {
    const w = pctX(11);
    const h = pctY(23);
    const c = scene.add.container(pctX(79.5), pctY(50.5));
    const g = scene.add.graphics();
    g.fillStyle(0x111111, 0.5).fillRect(-w / 2 + 4, -h / 2 + 7, w, h);
    g.fillStyle(0x7c7864, 1).lineStyle(4, 0x272b28, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 6).strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
    g.fillStyle(0x1a2b2c, 1).fillRect(-w / 2 + 10, -h / 2 + 10, w - 20, 24);
    g.fillStyle(0x1d2423, 1).fillRoundedRect(-22, -4, 44, 34, 4);
    g.fillStyle(0xded1b3, 1).fillRoundedRect(-11, 14, 22, 18, 3);

    const txt = scene.add
      .text(0, -h / 2 + 22, 'ALMOST\nCOFFEE', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#d49357',
        align: 'center',
      })
      .setOrigin(0.5);

    c.add([g, txt]);
    makeInteractive('coffee', c, w, h);
  }

  // 9. Radio (53%, 50%, 10%, 9%)
  {
    const w = pctX(10);
    const h = pctY(9);
    const baseX = pctX(58);
    const baseY = pctY(54.5);
    const c = scene.add.container(baseX, baseY);
    const g = scene.add.graphics();
    g.fillStyle(0x0b1616, 0.55).fillRect(-w / 2 + 3, -h / 2 + 5, w, h);
    g.fillStyle(0x76533a, 1).lineStyle(4, 0x33251e, 1);
    g.fillRect(-w / 2, -h / 2, w, h).strokeRect(-w / 2, -h / 2, w, h);

    // Speaker grille
    g.fillStyle(0x27221e, 1).fillCircle(-w / 4, 0, 13);
    g.lineStyle(1.5, 0x84684d, 1).strokeCircle(-w / 4, 0, 9);

    const freq = scene.add
      .text(w / 5, -7, `${code[1]}.${code[3]}`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#e0b66c',
      })
      .setOrigin(0.5);
    const lamp = scene.add.circle(w / 4, 9, 3.5, 0xd98a4f);

    c.add([g, freq, lamp]);
    makeInteractive('radio', c, w, h);

    controllers.pulseRadio = () => {
      lamp.setFillStyle(0xf2c070);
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

  // 10. Restricted Cabinet (4%, 62%, 13%, 25%)
  {
    const w = pctX(13);
    const h = pctY(25);
    const c = scene.add.container(pctX(10.5), pctY(74.5));
    const g = scene.add.graphics();
    g.fillStyle(0x0b1616, 0.6).fillRect(-w / 2 + 5, -h / 2 + 8, w, h);
    g.fillStyle(0x556657, 1).lineStyle(4, 0x192824, 1);
    g.fillRect(-w / 2, -h / 2, w, h).strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle(0x1a2926, 1).fillRect(-w / 2, -2, w, 3);
    g.fillStyle(0xd2aa64, 1).fillRect(w / 2 - 26, 12, 5, 11);

    const title = scene.add
      .text(-8, -h / 2 + 13, 'RESTRICTED', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#e8ddc2',
      })
      .setOrigin(0.5);
    const badge = scene.add
      .text(w / 2 - 14, -h / 2 + 13, '3', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#e8ddc2',
      })
      .setOrigin(0.5);

    c.add([g, title, badge]);
    makeInteractive('cabinet', c, w, h);
  }

  // Decorative Waiting Chairs (24%..50.4%, 53%..67%)
  {
    const chairs = scene.add.graphics().setDepth(73);
    [24, 33, 42].forEach((cxPct) => {
      const cx = pctX(cxPct);
      const cy = pctY(53);
      const cw = pctX(8.4);
      const ch = pctY(7.7);
      chairs.fillStyle(0x171f1d, 1);
      chairs.fillRect(cx + 8, cy + ch, 3, 24);
      chairs.fillRect(cx + cw - 11, cy + ch, 3, 24);
      chairs.fillStyle(0x503b30, 1).fillRoundedRect(cx + 2, cy + ch - 4, cw - 4, 14, 4);
      chairs.fillStyle(0x8b654c, 1).lineStyle(4, 0x352820, 1);
      chairs.fillRoundedRect(cx, cy, cw, ch, { tl: 14, tr: 14, bl: 4, br: 4 });
      chairs.strokeRoundedRect(cx, cy, cw, ch, { tl: 14, tr: 14, bl: 4, br: 4 });
    });
  }

  // 11. Reception Desk (62%..93%, 66%..84%) + Desk Lamp + Opening Drawer
  {
    const w = pctX(31);
    const h = pctY(18);
    const c = scene.add.container(pctX(77.5), pctY(75));
    const g = scene.add.graphics();

    // Desk shadow & trapezoidal counter
    g.fillStyle(0x101a1a, 0.55).fillRect(-w / 2 + 4, -h / 2 + 12, w - 8, h);
    g.fillGradientStyle(0x866a4f, 0x866a4f, 0x49372d, 0x49372d, 1);
    g.beginPath();
    g.moveTo(-w / 2 + 12, -h / 2);
    g.lineTo(w / 2, -h / 2);
    g.lineTo(w / 2 - 14, h / 2);
    g.lineTo(-w / 2, h / 2);
    g.closePath();
    g.fillPath();
    g.fillStyle(0x2d241f, 1).fillRect(-w / 2 + 12, -h / 2, w - 12, 8);

    // Desk lamp glow + shade
    g.fillStyle(0xdf9c58, 0.16).fillCircle(w / 2 - 58, -h / 2 + 6, 36);
    g.fillStyle(0xc77948, 1).fillEllipse(w / 2 - 58, -h / 2 - 12, 34, 28);

    const title = scene.add
      .text(0, -14, 'RECEPTION', {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '14px',
        color: '#e8ddc2',
        letterSpacing: 4,
      })
      .setOrigin(0.5);
    const sub = scene.add
      .text(0, 2, 'PLEASE TAKE A SEAT. THEN ANOTHER.', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '5px',
        color: '#c6b899',
      })
      .setOrigin(0.5);

    // Desk drawer
    const drawer = scene.add.container(-w / 4 + 18, 25);
    const drawerBox = scene.add.rectangle(0, 0, 88, 24, 0x2e231e).setStrokeStyle(2, 0x201815);
    const drawerText = scene.add
      .text(0, 0, `FILE ${code[3]}`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7px',
        color: '#ba9b6f',
      })
      .setOrigin(0.5)
      .setAlpha(0);
    drawer.add([drawerBox, drawerText]);

    c.add([g, title, sub, drawer]);
    c.setDepth(85);
    makeInteractive('desk', c, w, h);

    controllers.openDrawer = () => {
      scene.tweens.add({
        targets: drawer,
        y: 34,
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
