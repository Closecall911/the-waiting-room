import Phaser from 'phaser';
import { playSound } from '../audio/soundEngine.js';
import { ROOM_HEIGHT, ROOM_WIDTH } from '../data/roomData.js';
import { PALETTE } from '../state/gameState.js';

const SCREEN_W = 460;
const SCREEN_H = 310;

// Snake grid constants (23 x 15 cells of 18px = 414 x 270 centered inside screen)
const SNAKE_CELL = 18;
const SNAKE_COLS = 23;
const SNAKE_ROWS = 15;
const SNAKE_OX = (SCREEN_W - SNAKE_COLS * SNAKE_CELL) / 2;
const SNAKE_OY = (SCREEN_H - SNAKE_ROWS * SNAKE_CELL) / 2;

// Block breaker playfield constants
const BB_X = 20;
const BB_Y = 12;
const BB_W = SCREEN_W - 40;
const BB_H = SCREEN_H - 20;
const BRICK_COLS = 9;
const BRICK_ROWS = 6;

const BRICK_COLORS = [
  { main: 0x19a5e8, hi: 0x7bd5ff, lo: 0x0d5c8a }, // Cyan
  { main: 0x2cb53a, hi: 0x7be884, lo: 0x186b21 }, // Green
  { main: 0xe32626, hi: 0xff7b7b, lo: 0x871111 }, // Red
  { main: 0xf2d828, hi: 0xfff18a, lo: 0x99840c }, // Yellow
];

/**
 * Interactive CRT Monitor Arcade overlay for LobbyScene.
 * Lets visitors choose between Retro Snake and Retro Block Breaker.
 */
export class MonitorGamesModal {
  constructor(scene) {
    this.scene = scene;
    this.mode = null; // null | 'menu' | 'snake' | 'breaker'
    this.snakeBest = 0;
    this.breakerBest = 0;

    this.root = scene.add.container(0, 0).setDepth(130).setVisible(false);
    this.keysDown = new Set();
    this.snakeState = null;
    this.breakerState = null;
  }

  isOpen() {
    return this.mode !== null;
  }

  open() {
    this.mode = 'menu';
    this.keysDown.clear();
    this.render();
  }

  close() {
    this.mode = null;
    this.keysDown.clear();
    this.snakeState = null;
    this.breakerState = null;
    this.root.removeAll(true).setVisible(false);
  }

  handleKeyDown(event) {
    if (!this.isOpen()) return false;
    const k = event.key.toLowerCase();
    this.keysDown.add(k);

    if (k === 'escape') {
      playSound('click');
      if (this.mode === 'menu') {
        this.close();
      } else {
        this.mode = 'menu';
        this.render();
      }
      return true;
    }

    if (this.mode === 'snake' && this.snakeState) {
      if (this.snakeState.gameOver && (k === 'enter' || k === ' ')) {
        this.startSnake();
        return true;
      }
      const dirMap = {
        arrowup: { x: 0, y: -1 },
        w: { x: 0, y: -1 },
        arrowdown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },
        arrowleft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },
        arrowright: { x: 1, y: 0 },
        d: { x: 1, y: 0 },
      };
      const next = dirMap[k];
      if (next) {
        const cur = this.snakeState.dir;
        if (next.x !== -cur.x || next.y !== -cur.y) {
          this.snakeState.nextDir = next;
        }
        return true;
      }
    }

    if (this.mode === 'breaker' && this.breakerState) {
      if ((k === ' ' || k === 'enter') && (this.breakerState.waitingLaunch || this.breakerState.gameOver || this.breakerState.won)) {
        if (this.breakerState.gameOver || this.breakerState.won) {
          this.startBreaker();
        } else {
          this.launchBreakerBall();
        }
        return true;
      }
    }

    return true;
  }

  handleKeyUp(event) {
    this.keysDown.delete(event.key.toLowerCase());
  }

  update(dt) {
    if (!this.isOpen()) return;
    if (this.mode === 'snake') {
      this.updateSnake(dt);
    } else if (this.mode === 'breaker') {
      this.updateBreaker(dt);
    }
  }

  render() {
    this.root.removeAll(true).setVisible(true);

    const cx = ROOM_WIDTH / 2;
    const cy = ROOM_HEIGHT / 2 + 8;
    const frameW = 540;
    const frameH = 404;
    const left = cx - frameW / 2;
    const top = cy - frameH / 2;

    const backdrop = this.scene.add
      .rectangle(ROOM_WIDTH / 2, ROOM_HEIGHT / 2, ROOM_WIDTH, ROOM_HEIGHT, 0x060d10, 0.78)
      .setInteractive();
    backdrop.on('pointerdown', () => {
      playSound('click');
      this.close();
    });

    // Wood-grain retro CRT monitor housing
    const shadow = this.scene.add.rectangle(cx + 8, cy + 12, frameW, frameH, 0x020506, 0.65);
    const cabinet = this.scene.add
      .rectangle(cx, cy, frameW, frameH, 0x6f4329)
      .setStrokeStyle(3, 0x1a1c1b)
      .setInteractive();
    const innerBezel = this.scene.add
      .rectangle(cx, cy + 12, SCREEN_W + 24, SCREEN_H + 24, 0x222a2a)
      .setStrokeStyle(2, 0x141919);

    // Top monitor header bar
    const title = this.scene.add.text(left + 26, top + 14, 'CRT-01 • ARCADE', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '9px',
      color: '#e8ddc2',
      letterSpacing: 1.5,
    });

    this.hudStatusText = this.scene.add
      .text(cx + 8, top + 14, '', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#f2be6b',
      })
      .setOrigin(0.5, 0);

    // Power / Close button
    const closeBg = this.scene.add
      .rectangle(left + frameW - 36, top + 19, 44, 20, 0x9c422a)
      .setStrokeStyle(1, 0x1a1c1b)
      .setInteractive({ useHandCursor: true });
    const closeTxt = this.scene.add
      .text(left + frameW - 36, top + 19, 'OFF', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    closeBg.on('pointerdown', () => {
      playSound('click');
      this.close();
    });

    this.root.add([backdrop, shadow, cabinet, innerBezel, title, this.hudStatusText, closeBg, closeTxt]);

    if (this.mode !== 'menu') {
      const backBg = this.scene.add
        .rectangle(left + frameW - 92, top + 19, 54, 20, 0x263837)
        .setStrokeStyle(1, 0x5c6b64)
        .setInteractive({ useHandCursor: true });
      const backTxt = this.scene.add
        .text(left + frameW - 92, top + 19, 'GAMES', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '8px',
          color: '#e8ddc2',
        })
        .setOrigin(0.5);
      backBg.on('pointerdown', () => {
        playSound('click');
        this.mode = 'menu';
        this.render();
      });
      this.root.add([backBg, backTxt]);
    }

    // Screen container anchored to top-left of CRT viewport
    const screenX = cx - SCREEN_W / 2;
    const screenY = cy + 12 - SCREEN_H / 2;
    this.screenOrigin = { x: screenX, y: screenY };
    this.screenLayer = this.scene.add.container(screenX, screenY);
    this.root.add(this.screenLayer);

    if (this.mode === 'menu') {
      this.renderMenu();
    } else if (this.mode === 'snake') {
      this.startSnake();
    } else if (this.mode === 'breaker') {
      this.startBreaker();
    }
  }

  renderMenu() {
    this.hudStatusText.setText('SELECT CARTRIDGE');

    const bg = this.scene.add.rectangle(SCREEN_W / 2, SCREEN_H / 2, SCREEN_W, SCREEN_H, 0x101e20);
    const heading = this.scene.add
      .text(SCREEN_W / 2, 34, 'CHOOSE A RETRO GAME', {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '21px',
        color: PALETTE.creamHex,
      })
      .setOrigin(0.5);
    const sub = this.scene.add
      .text(SCREEN_W / 2, 56, 'Pass the wait while your number slowly approaches.', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8.5px',
        color: '#8f9888',
      })
      .setOrigin(0.5);

    this.screenLayer.add([bg, heading, sub]);

    // Card 1: Retro Snake (Nokia LCD preview)
    this.createGameCard({
      x: 120,
      y: 174,
      title: 'RETRO SNAKE',
      desc: `WASD / Arrows\nBest: ${this.snakeBest}`,
      btnColor: 0x7d8a0e,
      drawPreview: (g, px, py) => {
        g.fillStyle(0xa5b00c, 1).fillRoundedRect(px - 68, py - 42, 136, 84, 4);
        g.lineStyle(1, 0x8d9708, 0.8);
        for (let gx = px - 56; gx <= px + 56; gx += 12) g.lineBetween(gx, py - 42, gx, py + 42);
        for (let gy = py - 30; gy <= py + 30; gy += 12) g.lineBetween(px - 68, gy, px + 68, gy);
        g.fillStyle(0x242a08, 1);
        // Mini snake L-shape + 4-dot food
        [
          [-32, 18], [-20, 18], [-8, 18], [4, 18], [16, 18],
          [16, 6], [16, -6], [4, -6], [4, -18],
        ].forEach(([sx, sy]) => g.fillRect(px + sx - 4, py + sy - 4, 9, 9));
        // 4-dot target
        g.fillRect(px + 3, py - 34, 3, 3);
        g.fillRect(px + 3, py - 26, 3, 3);
        g.fillRect(px - 1, py - 30, 3, 3);
        g.fillRect(px + 7, py - 30, 3, 3);
      },
      onLaunch: () => {
        playSound('good');
        this.mode = 'snake';
        this.render();
      },
    });

    // Card 2: Retro Block Breaker (cobalt hex & bricks preview)
    this.createGameCard({
      x: 340,
      y: 174,
      title: 'BLOCK BREAKER',
      desc: `Mouse or A/D / Arrows\nBest: ${this.breakerBest}`,
      btnColor: 0xcf5d38,
      drawPreview: (g, px, py) => {
        g.fillStyle(0x050a7c, 1).fillRoundedRect(px - 68, py - 42, 136, 84, 4);
        const colors = [0x19a5e8, 0x2cb53a, 0xe32626, 0xf2d828];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 5; c++) {
            g.fillStyle(colors[(r + c) % colors.length], 1);
            g.fillRect(px - 60 + c * 24, py - 36 + r * 11, 22, 9);
          }
        }
        // Ball & silver/orange paddle
        g.fillStyle(0xef2828, 1).fillCircle(px + 18, py + 8, 4);
        g.fillStyle(0xa5adb3, 1).fillRect(px - 20, py + 28, 40, 7);
        g.fillStyle(0xe85c22, 1).fillRect(px - 24, py + 28, 6, 7);
        g.fillStyle(0xe85c22, 1).fillRect(px + 18, py + 28, 6, 7);
      },
      onLaunch: () => {
        playSound('good');
        this.mode = 'breaker';
        this.render();
      },
    });
  }

  createGameCard({ x, y, title, desc, btnColor, drawPreview, onLaunch }) {
    const card = this.scene.add
      .rectangle(x, y, 196, 198, 0x16292c)
      .setStrokeStyle(1.5, 0x4b5b54)
      .setInteractive({ useHandCursor: true });

    const g = this.scene.add.graphics();
    drawPreview(g, x, y - 40);

    const ttl = this.scene.add
      .text(x, y + 18, title, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: PALETTE.creamHex,
      })
      .setOrigin(0.5);

    const dsc = this.scene.add
      .text(x, y + 42, desc, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '7.5px',
        color: '#9fb0a8',
        align: 'center',
      })
      .setOrigin(0.5);

    const playBtn = this.scene.add
      .rectangle(x, y + 74, 148, 28, btnColor)
      .setStrokeStyle(1, 0x1a1c1b)
      .setInteractive({ useHandCursor: true });
    const playTxt = this.scene.add
      .text(x, y + 74, 'PLAY NOW', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    card.on('pointerover', () => card.setStrokeStyle(1.5, PALETTE.amber));
    card.on('pointerout', () => card.setStrokeStyle(1.5, 0x4b5b54));
    card.on('pointerdown', onLaunch);
    playBtn.on('pointerdown', onLaunch);

    this.screenLayer.add([card, g, ttl, dsc, playBtn, playTxt]);
  }

  // ==================== RETRO SNAKE ====================
  startSnake() {
    this.screenLayer.removeAll(true);

    const bg = this.scene.add.rectangle(SCREEN_W / 2, SCREEN_H / 2, SCREEN_W, SCREEN_H, 0x899208);
    this.snakeGfx = this.scene.add.graphics();
    this.snakeOverlay = this.scene.add.container(0, 0).setVisible(false);
    this.screenLayer.add([bg, this.snakeGfx, this.snakeOverlay]);

    const startY = 8;
    this.snakeState = {
      body: [
        { x: 9, y: startY },
        { x: 8, y: startY },
        { x: 7, y: startY },
        { x: 6, y: startY },
        { x: 5, y: startY },
      ],
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: { x: 15, y: 5 },
      score: 0,
      stepTimer: 0,
      stepInterval: 0.145,
      gameOver: false,
    };
    this.spawnSnakeFood();
    this.hudStatusText.setText(`SNAKE • SCORE: 0 • BEST: ${this.snakeBest}`);
    this.drawSnake();
  }

  spawnSnakeFood() {
    const occupied = new Set(this.snakeState.body.map((s) => `${s.x},${s.y}`));
    const open = [];
    for (let x = 0; x < SNAKE_COLS; x++) {
      for (let y = 0; y < SNAKE_ROWS; y++) {
        if (!occupied.has(`${x},${y}`)) open.push({ x, y });
      }
    }
    if (open.length > 0) {
      this.snakeState.food = open[Math.floor(Math.random() * open.length)];
    }
  }

  updateSnake(dt) {
    const st = this.snakeState;
    if (!st || st.gameOver) return;

    st.stepTimer += dt;
    if (st.stepTimer < st.stepInterval) return;
    st.stepTimer -= st.stepInterval;

    st.dir = { ...st.nextDir };
    const nextHead = {
      x: (st.body[0].x + st.dir.x + SNAKE_COLS) % SNAKE_COLS,
      y: (st.body[0].y + st.dir.y + SNAKE_ROWS) % SNAKE_ROWS,
    };

    const willEat = nextHead.x === st.food.x && nextHead.y === st.food.y;
    const segmentsToCheck = willEat ? st.body : st.body.slice(0, -1);
    const hitSelf = segmentsToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y);

    if (hitSelf) {
      playSound('bad');
      st.gameOver = true;
      this.showSnakeGameOver();
      return;
    }

    st.body.unshift(nextHead);
    if (willEat) {
      playSound('good');
      st.score += 10;
      if (st.score > this.snakeBest) this.snakeBest = st.score;
      st.stepInterval = Math.max(0.08, 0.145 - Math.floor(st.score / 30) * 0.008);
      this.hudStatusText.setText(`SNAKE • SCORE: ${st.score} • BEST: ${this.snakeBest}`);
      this.spawnSnakeFood();
    } else {
      st.body.pop();
    }

    this.drawSnake();
  }

  drawSnake() {
    const g = this.snakeGfx;
    const st = this.snakeState;
    g.clear();

    // Nokia LCD olive-yellow grid background
    g.fillStyle(0xa5b00c, 1);
    g.fillRect(SNAKE_OX, SNAKE_OY, SNAKE_COLS * SNAKE_CELL, SNAKE_ROWS * SNAKE_CELL);

    g.lineStyle(1, 0x919b08, 0.75);
    for (let c = 0; c <= SNAKE_COLS; c++) {
      g.lineBetween(
        SNAKE_OX + c * SNAKE_CELL,
        SNAKE_OY,
        SNAKE_OX + c * SNAKE_CELL,
        SNAKE_OY + SNAKE_ROWS * SNAKE_CELL
      );
    }
    for (let r = 0; r <= SNAKE_ROWS; r++) {
      g.lineBetween(
        SNAKE_OX,
        SNAKE_OY + r * SNAKE_CELL,
        SNAKE_OX + SNAKE_COLS * SNAKE_CELL,
        SNAKE_OY + r * SNAKE_CELL
      );
    }

    // Border around LCD playfield
    g.lineStyle(2, 0x242a08, 0.9);
    g.strokeRect(SNAKE_OX, SNAKE_OY, SNAKE_COLS * SNAKE_CELL, SNAKE_ROWS * SNAKE_CELL);

    // Draw 4-dot diamond '+' food matching reference image
    const fx = SNAKE_OX + st.food.x * SNAKE_CELL;
    const fy = SNAKE_OY + st.food.y * SNAKE_CELL;
    const sub = 5;
    g.fillStyle(0x242a08, 1);
    g.fillRect(fx + 6.5, fy + 1.5, sub, sub);
    g.fillRect(fx + 6.5, fy + 11.5, sub, sub);
    g.fillRect(fx + 1.5, fy + 6.5, sub, sub);
    g.fillRect(fx + 11.5, fy + 6.5, sub, sub);

    // Draw snake segments with 3x3 pixel texture & hollow head center
    st.body.forEach((seg, idx) => {
      const sx = SNAKE_OX + seg.x * SNAKE_CELL;
      const sy = SNAKE_OY + seg.y * SNAKE_CELL;
      for (let rx = 0; rx < 3; rx++) {
        for (let ry = 0; ry < 3; ry++) {
          if (idx === 0 && rx === 1 && ry === 1) continue;
          g.fillRect(sx + 1.5 + rx * 5.2, sy + 1.5 + ry * 5.2, 4.4, 4.4);
        }
      }
    });
  }

  showSnakeGameOver() {
    this.snakeOverlay.removeAll(true).setVisible(true);
    const box = this.scene.add
      .rectangle(SCREEN_W / 2, SCREEN_H / 2, 240, 126, 0x242a08, 0.94)
      .setStrokeStyle(2, 0xa5b00c);
    const title = this.scene.add
      .text(SCREEN_W / 2, SCREEN_H / 2 - 34, 'GAME OVER', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#d9e33b',
      })
      .setOrigin(0.5);
    const scoreTxt = this.scene.add
      .text(SCREEN_W / 2, SCREEN_H / 2 - 8, `SCORE: ${this.snakeState.score} • BEST: ${this.snakeBest}`, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        color: '#b6c218',
      })
      .setOrigin(0.5);

    const retryBtn = this.scene.add
      .rectangle(SCREEN_W / 2, SCREEN_H / 2 + 28, 120, 28, 0xa5b00c)
      .setInteractive({ useHandCursor: true });
    const retryTxt = this.scene.add
      .text(SCREEN_W / 2, SCREEN_H / 2 + 28, 'PLAY AGAIN', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#242a08',
      })
      .setOrigin(0.5);
    retryBtn.on('pointerdown', () => {
      playSound('click');
      this.startSnake();
    });

    this.snakeOverlay.add([box, title, scoreTxt, retryBtn, retryTxt]);
  }

  // ==================== RETRO BLOCK BREAKER ====================
  startBreaker() {
    this.screenLayer.removeAll(true);

    const bg = this.scene.add.rectangle(SCREEN_W / 2, SCREEN_H / 2, SCREEN_W, SCREEN_H, 0x03064a);
    this.breakerBgGfx = this.scene.add.graphics();
    this.breakerGfx = this.scene.add.graphics();
    this.breakerOverlay = this.scene.add.container(0, 0);

    // Interactive playfield for mouse paddle control & click-to-launch
    const playZone = this.scene.add
      .zone(SCREEN_W / 2, SCREEN_H / 2, SCREEN_W, SCREEN_H)
      .setInteractive({ useHandCursor: true });

    playZone.on('pointermove', (pointer) => {
      if (!this.breakerState || this.breakerState.gameOver || this.breakerState.won) return;
      const localX = pointer.x - this.screenOrigin.x;
      const halfW = this.breakerState.paddleW / 2;
      this.breakerState.paddleX = Phaser.Math.Clamp(
        localX,
        BB_X + halfW + 2,
        BB_X + BB_W - halfW - 2
      );
      if (this.breakerState.waitingLaunch) {
        this.breakerState.ballX = this.breakerState.paddleX;
      }
    });

    playZone.on('pointerdown', () => {
      if (!this.breakerState) return;
      if (this.breakerState.gameOver || this.breakerState.won) {
        this.startBreaker();
      } else if (this.breakerState.waitingLaunch) {
        this.launchBreakerBall();
      }
    });

    this.screenLayer.add([bg, this.breakerBgGfx, this.breakerGfx, playZone, this.breakerOverlay]);

    // Draw cobalt blue honeycomb hex background matching reference image
    this.drawHexGridBackground(this.breakerBgGfx);

    const bricks = [];
    const brickW = Math.floor((BB_W - 12) / BRICK_COLS);
    const brickH = 16;
    for (let r = 0; r < BRICK_ROWS; r++) {
      for (let c = 0; c < BRICK_COLS; c++) {
        bricks.push({
          x: BB_X + 6 + c * brickW,
          y: BB_Y + 8 + r * (brickH + 2),
          w: brickW - 2,
          h: brickH,
          palette: BRICK_COLORS[(r + c) % BRICK_COLORS.length],
          alive: true,
        });
      }
    }

    const paddleW = 76;
    const paddleY = BB_Y + BB_H - 22;

    this.breakerState = {
      bricks,
      paddleX: BB_X + BB_W / 2,
      paddleY,
      paddleW,
      paddleH: 13,
      ballX: BB_X + BB_W / 2,
      ballY: paddleY - 12,
      ballVx: 145,
      ballVy: -185,
      ballR: 6,
      lives: 3,
      score: 0,
      waitingLaunch: true,
      gameOver: false,
      won: false,
    };

    this.updateBreakerHud();
    this.showBreakerMessage('CLICK OR PRESS SPACE TO LAUNCH');
    this.drawBreaker();
  }

  drawHexGridBackground(g) {
    g.clear();
    g.fillStyle(0x050a82, 1);
    g.fillRect(BB_X, BB_Y, BB_W, BB_H);
    g.lineStyle(1.4, 0x020554, 0.9);

    const r = 13;
    const dx = r * 1.5;
    const dy = r * Math.sqrt(3);

    for (let col = 0; col < 24; col++) {
      for (let row = 0; row < 16; row++) {
        const cx = BB_X + col * dx;
        const cy = BB_Y + row * dy + (col % 2) * (dy / 2);
        if (cx < BB_X - r || cx > BB_X + BB_W + r || cy < BB_Y - r || cy > BB_Y + BB_H + r) {
          continue;
        }
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i;
          const hx = cx + Math.cos(ang) * r;
          const hy = cy + Math.sin(ang) * r;
          if (i === 0) g.moveTo(hx, hy);
          else g.lineTo(hx, hy);
        }
        g.closePath();
        g.strokePath();
      }
    }

    g.lineStyle(2, 0x7a8899, 0.9);
    g.strokeRect(BB_X, BB_Y, BB_W, BB_H);
  }

  launchBreakerBall() {
    if (!this.breakerState || !this.breakerState.waitingLaunch) return;
    playSound('click');
    this.breakerState.waitingLaunch = false;
    const angleDir = Math.random() > 0.5 ? 1 : -1;
    this.breakerState.ballVx = angleDir * 140;
    this.breakerState.ballVy = -195;
    this.breakerOverlay.removeAll(true);
  }

  updateBreakerHud() {
    const st = this.breakerState;
    this.hudStatusText.setText(`BREAKER • SCORE: ${st.score} • LIVES: ${st.lives}`);
  }

  updateBreaker(dt) {
    const st = this.breakerState;
    if (!st || st.gameOver || st.won) return;

    // Keyboard paddle movement
    const paddleSpeed = 290;
    const halfW = st.paddleW / 2;
    if (this.keysDown.has('arrowleft') || this.keysDown.has('a')) {
      st.paddleX = Math.max(BB_X + halfW + 2, st.paddleX - paddleSpeed * dt);
    }
    if (this.keysDown.has('arrowright') || this.keysDown.has('d')) {
      st.paddleX = Math.min(BB_X + BB_W - halfW - 2, st.paddleX + paddleSpeed * dt);
    }

    if (st.waitingLaunch) {
      st.ballX = st.paddleX;
      st.ballY = st.paddleY - st.ballR - 1;
      this.drawBreaker();
      return;
    }

    st.ballX += st.ballVx * dt;
    st.ballY += st.ballVy * dt;

    // Wall bounces
    if (st.ballX - st.ballR <= BB_X) {
      st.ballX = BB_X + st.ballR;
      st.ballVx = Math.abs(st.ballVx);
      playSound('click');
    } else if (st.ballX + st.ballR >= BB_X + BB_W) {
      st.ballX = BB_X + BB_W - st.ballR;
      st.ballVx = -Math.abs(st.ballVx);
      playSound('click');
    }

    if (st.ballY - st.ballR <= BB_Y) {
      st.ballY = BB_Y + st.ballR;
      st.ballVy = Math.abs(st.ballVy);
      playSound('click');
    }

    // Paddle bounce
    const paddleTop = st.paddleY;
    const paddleLeft = st.paddleX - halfW;
    const paddleRight = st.paddleX + halfW;
    if (
      st.ballVy > 0 &&
      st.ballY + st.ballR >= paddleTop &&
      st.ballY - st.ballR <= paddleTop + st.paddleH &&
      st.ballX >= paddleLeft - 4 &&
      st.ballX <= paddleRight + 4
    ) {
      const hitNorm = Phaser.Math.Clamp((st.ballX - st.paddleX) / halfW, -0.95, 0.95);
      const speed = Math.min(310, Math.hypot(st.ballVx, st.ballVy) * 1.015);
      const bounceAngle = hitNorm * (Math.PI / 3);
      st.ballVx = Math.sin(bounceAngle) * speed;
      st.ballVy = -Math.cos(bounceAngle) * speed;
      st.ballY = paddleTop - st.ballR - 1;
      playSound('click');
    }

    // Brick collisions
    for (const b of st.bricks) {
      if (!b.alive) continue;
      if (
        st.ballX + st.ballR >= b.x &&
        st.ballX - st.ballR <= b.x + b.w &&
        st.ballY + st.ballR >= b.y &&
        st.ballY - st.ballR <= b.y + b.h
      ) {
        b.alive = false;
        st.score += 20;
        if (st.score > this.breakerBest) this.breakerBest = st.score;
        this.updateBreakerHud();
        playSound('good');

        const overlapLeft = st.ballX + st.ballR - b.x;
        const overlapRight = b.x + b.w - (st.ballX - st.ballR);
        const overlapTop = st.ballY + st.ballR - b.y;
        const overlapBot = b.y + b.h - (st.ballY - st.ballR);
        const minOverlapX = Math.min(overlapLeft, overlapRight);
        const minOverlapY = Math.min(overlapTop, overlapBot);

        if (minOverlapX < minOverlapY) {
          st.ballVx = -st.ballVx;
        } else {
          st.ballVy = -st.ballVy;
        }
        break;
      }
    }

    // Win check
    if (st.bricks.every((b) => !b.alive)) {
      st.won = true;
      playSound('unlock');
      this.showBreakerMessage('STAGE CLEAR! CLICK TO PLAY AGAIN');
      this.drawBreaker();
      return;
    }

    // Bottom miss
    if (st.ballY - st.ballR > BB_Y + BB_H) {
      st.lives -= 1;
      this.updateBreakerHud();
      playSound('bad');
      if (st.lives <= 0) {
        st.gameOver = true;
        this.showBreakerMessage(`GAME OVER • SCORE ${st.score} (CLICK TO RETRY)`);
      } else {
        st.waitingLaunch = true;
        st.ballX = st.paddleX;
        st.ballY = st.paddleY - st.ballR - 1;
        this.showBreakerMessage('CLICK OR PRESS SPACE TO LAUNCH');
      }
    }

    this.drawBreaker();
  }

  showBreakerMessage(msg) {
    this.breakerOverlay.removeAll(true);
    const pill = this.scene.add
      .rectangle(SCREEN_W / 2, SCREEN_H / 2 + 24, 300, 28, 0x050826, 0.88)
      .setStrokeStyle(1.5, 0xf2d828);
    const txt = this.scene.add
      .text(SCREEN_W / 2, SCREEN_H / 2 + 24, msg, {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8.5px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.breakerOverlay.add([pill, txt]);
  }

  drawBreaker() {
    const g = this.breakerGfx;
    const st = this.breakerState;
    g.clear();

    // Beveled colorful bricks
    for (const b of st.bricks) {
      if (!b.alive) continue;
      g.fillStyle(b.palette.main, 1);
      g.fillRect(b.x, b.y, b.w, b.h);
      // Top & left highlight
      g.fillStyle(b.palette.hi, 0.9);
      g.fillRect(b.x, b.y, b.w, 2.5);
      g.fillRect(b.x, b.y, 2.5, b.h);
      // Bottom & right bevel
      g.fillStyle(b.palette.lo, 1);
      g.fillRect(b.x, b.y + b.h - 2.5, b.w, 2.5);
      g.fillRect(b.x + b.w - 2.5, b.y, 2.5, b.h);
      // Crisp black border
      g.lineStyle(1.5, 0x06081a, 1);
      g.strokeRect(b.x, b.y, b.w, b.h);
    }

    // Metallic silver paddle with orange rounded caps matching reference image
    const px = st.paddleX - st.paddleW / 2;
    const py = st.paddleY;
    const capW = 10;
    // Drop shadow
    g.fillStyle(0x020426, 0.65);
    g.fillRoundedRect(px + 2, py + 3, st.paddleW, st.paddleH, 4);
    // Silver center body
    g.fillStyle(0x9ca3a8, 1);
    g.fillRect(px + capW, py, st.paddleW - capW * 2, st.paddleH);
    g.fillStyle(0xd5dce0, 0.85);
    g.fillRect(px + capW, py + 1.5, st.paddleW - capW * 2, 3);
    g.fillStyle(0x636a70, 0.9);
    g.fillRect(px + capW, py + st.paddleH - 3.5, st.paddleW - capW * 2, 2.5);
    // Orange end caps
    g.fillStyle(0xe85c22, 1);
    g.fillRoundedRect(px, py, capW + 1, st.paddleH, { tl: 4, bl: 4, tr: 0, br: 0 });
    g.fillRoundedRect(px + st.paddleW - capW - 1, py, capW + 1, st.paddleH, {
      tl: 0,
      bl: 0,
      tr: 4,
      br: 4,
    });
    g.lineStyle(1.5, 0x0b0e1f, 1);
    g.strokeRoundedRect(px, py, st.paddleW, st.paddleH, 4);

    // Bright red glossy ball with shadow & specular highlight
    g.fillStyle(0x020426, 0.65);
    g.fillCircle(st.ballX + 2, st.ballY + 2.5, st.ballR);
    g.fillStyle(0xef2828, 1);
    g.fillCircle(st.ballX, st.ballY, st.ballR);
    g.lineStyle(1.3, 0x1a0404, 1);
    g.strokeCircle(st.ballX, st.ballY, st.ballR);
    g.fillStyle(0xffc7c7, 0.95);
    g.fillCircle(st.ballX - 2, st.ballY - 2, 1.8);
  }
}
