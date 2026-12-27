/**
 * Procedural 2D illustrated texture generator for The Waiting Room.
 * Generates hand-inked, shaded canvas textures registered under stable keys
 * so external PNG sprite sheets can be swapped into BootScene.preload() later.
 */

import Phaser from 'phaser';

export const TEX_SCALE = 2;

export const TEXTURE_KEYS = {
  WOOD_FLOOR: 'tex-wood-floor',
  RUG: 'tex-lobby-rug',
  SMALL_RUG: 'tex-small-rug',
  ARMCHAIR_MUSTARD: 'tex-armchair-mustard',
  ARMCHAIR_OLIVE: 'tex-armchair-olive',
  ARMCHAIR_PURPLE: 'tex-armchair-purple',
  SOFA_MUSTARD: 'tex-sofa-mustard',
  OPEN_CHAIR: 'tex-open-chair',
  COFFEE_TABLE: 'tex-coffee-table',
  WATER_COOLER: 'tex-water-cooler',
  TRASH_BIN: 'tex-trash-bin',
  CRT_TV: 'tex-crt-tv',
  PLANT: 'tex-potted-plant',
  FERN: 'tex-potted-fern',
  BOOKSHELF: 'tex-bookshelf',
  ARCHIVE_BOOKSHELF: 'tex-archive-bookshelf',
  QUEUE_VENDING: 'tex-queue-vending',
  COFFEE_MACHINE: 'tex-coffee-machine',
  RESTRICTED_CABINET: 'tex-restricted-cabinet',
  ENTRANCE_DOOR: 'tex-entrance-door',
  VINTAGE_CLOCK: 'tex-vintage-clock',
  RECEPTION_DESK: 'tex-reception-desk',
  PUZZLE_DOOR: 'tex-puzzle-door',
  PORTRAIT_A: 'tex-portrait-a',
  PORTRAIT_B: 'tex-portrait-b',
};

const INK = '#1a1c1b';

function makeTexture(scene, key, width, height, drawFn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width * TEX_SCALE, height * TEX_SCALE);
  const ctx = tex.getContext();
  ctx.save();
  ctx.scale(TEX_SCALE, TEX_SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawFn(ctx, width, height);
  ctx.restore();
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
}

/**
 * Places a 2x-supersampled procedural texture at exact logical 1x dimensions.
 */
export function addIllustratedImage(scene, x, y, key, scaleX = 1, scaleY = scaleX) {
  return scene.add.image(x, y, key).setScale(scaleX / TEX_SCALE, scaleY / TEX_SCALE);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawWoodFloor(ctx, w, h) {
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#5d3f2a');
  baseGrad.addColorStop(0.5, '#4b3120');
  baseGrad.addColorStop(1, '#342014');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  const plankHeights = [26, 28, 30, 32, 36, 40];
  let py = 0;
  let row = 0;
  while (py < h) {
    const ph = plankHeights[Math.min(row, plankHeights.length - 1)];
    const offset = (row % 2) * 58;
    for (let px = -offset; px < w; px += 116) {
      const shade = ((row * 7 + Math.floor(px / 116)) % 3) * 8;
      const r = 84 + shade;
      const g = 55 + Math.floor(shade * 0.7);
      const b = 36 + Math.floor(shade * 0.4);
      const plankGrad = ctx.createLinearGradient(px, py, px, py + ph);
      plankGrad.addColorStop(0, `rgb(${r + 8}, ${g + 6}, ${b + 4})`);
      plankGrad.addColorStop(0.5, `rgb(${r}, ${g}, ${b})`);
      plankGrad.addColorStop(1, `rgb(${Math.max(10, r - 9)}, ${Math.max(10, g - 7)}, ${Math.max(8, b - 5)})`);
      ctx.fillStyle = plankGrad;
      ctx.fillRect(px + 1, py + 1, 114, ph - 2);

      // Top chamfer highlight line
      ctx.fillStyle = 'rgba(235, 196, 148, 0.09)';
      ctx.fillRect(px + 2, py + 1.5, 112, 1.5);

      // Rich organic wood grain curves & knot detail
      ctx.strokeStyle = 'rgba(26, 14, 7, 0.24)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(px + 10, py + ph * 0.34);
      ctx.quadraticCurveTo(px + 58, py + ph * 0.26, px + 104, py + ph * 0.37);
      ctx.moveTo(px + 16, py + ph * 0.68);
      ctx.quadraticCurveTo(px + 64, py + ph * 0.76, px + 100, py + ph * 0.66);
      ctx.stroke();

      if ((row + Math.floor(px / 116)) % 4 === 0) {
        ctx.strokeStyle = 'rgba(24, 13, 6, 0.22)';
        ctx.beginPath();
        ctx.ellipse(px + 72, py + ph * 0.52, 5, 2.2, 0.1, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Plank vertical seam & nail dots
      ctx.strokeStyle = 'rgba(18, 10, 5, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + ph);
      ctx.stroke();

      ctx.fillStyle = 'rgba(25, 14, 8, 0.5)';
      ctx.fillRect(px + 5, py + 4, 2, 2);
      ctx.fillRect(px + 5, py + ph - 6, 2, 2);
    }
    ctx.strokeStyle = 'rgba(18, 10, 5, 0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();

    py += ph;
    row += 1;
  }

  // Soft baseboard ambient occlusion shadow along top edge
  const aoGrad = ctx.createLinearGradient(0, 0, 0, 18);
  aoGrad.addColorStop(0, 'rgba(7, 11, 12, 0.48)');
  aoGrad.addColorStop(1, 'rgba(7, 11, 12, 0)');
  ctx.fillStyle = aoGrad;
  ctx.fillRect(0, 0, w, 18);
}

function drawRug(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.34)';
  drawRoundedRect(ctx, 4, 8, w - 8, h - 7, 12);
  ctx.fill();

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#784133');
  grad.addColorStop(0.5, '#91513f');
  grad.addColorStop(1, '#68362a');
  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 2, 2, w - 4, h - 10, 10);
  ctx.fill();
  ctx.stroke();

  // Inner geometric borders & corner diamond accents
  ctx.strokeStyle = '#d4b47c';
  ctx.lineWidth = 1.8;
  drawRoundedRect(ctx, 12, 10, w - 24, h - 26, 6);
  ctx.stroke();

  ctx.strokeStyle = '#4f685f';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 20, 16, w - 40, h - 38, 4);
  ctx.stroke();

  // Subtle woven sheen band
  ctx.fillStyle = 'rgba(255, 240, 210, 0.05)';
  drawRoundedRect(ctx, 22, 18, w - 44, (h - 42) * 0.45, 3);
  ctx.fill();

  // Subtle fringe on left/right
  ctx.strokeStyle = '#cbb997';
  ctx.lineWidth = 1.4;
  for (let y = 10; y < h - 14; y += 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(4, y);
    ctx.moveTo(w - 4, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function drawArmchair(ctx, w, h, mainColor, darkColor, highlightColor) {
  // Contact shadow
  ctx.fillStyle = 'rgba(10, 14, 14, 0.38)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 8, w * 0.44, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden tapered legs
  ctx.fillStyle = '#3d281a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  [
    [16, h - 20, 7, 13],
    [w - 23, h - 20, 7, 13],
  ].forEach(([lx, ly, lw, lh]) => {
    drawRoundedRect(ctx, lx, ly, lw, lh, 2);
    ctx.fill();
    ctx.stroke();
  });

  // Backrest cushion
  const backGrad = ctx.createLinearGradient(0, 6, 0, h * 0.65);
  backGrad.addColorStop(0, highlightColor);
  backGrad.addColorStop(0.55, mainColor);
  backGrad.addColorStop(1, darkColor);
  ctx.fillStyle = backGrad;
  drawRoundedRect(ctx, 14, 6, w - 28, h * 0.64, 18);
  ctx.fill();
  ctx.stroke();

  // Tufted button indentations on backrest
  ctx.fillStyle = darkColor;
  [w * 0.38, w * 0.62].forEach((bx) => {
    ctx.beginPath();
    ctx.arc(bx, 28, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Seat base
  ctx.fillStyle = darkColor;
  drawRoundedRect(ctx, 10, h * 0.56, w - 20, h * 0.28, 8);
  ctx.fill();
  ctx.stroke();

  // Plump seat cushion
  ctx.fillStyle = mainColor;
  drawRoundedRect(ctx, 16, h * 0.48, w - 32, h * 0.22, 9);
  ctx.fill();
  ctx.stroke();

  // Left & Right rolled armrests
  [
    [4, h * 0.34, 18, h * 0.46],
    [w - 22, h * 0.34, 18, h * 0.46],
  ].forEach(([ax, ay, aw, ah]) => {
    const armGrad = ctx.createLinearGradient(ax, ay, ax + aw, ay);
    armGrad.addColorStop(0, highlightColor);
    armGrad.addColorStop(1, darkColor);
    ctx.fillStyle = armGrad;
    drawRoundedRect(ctx, ax, ay, aw, ah, 9);
    ctx.fill();
    ctx.stroke();
  });

  // Piping highlight along top
  ctx.strokeStyle = 'rgba(255, 245, 220, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(22, 11);
  ctx.lineTo(w - 22, 11);
  ctx.stroke();
}

function drawOpenChair(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.34)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 6, w * 0.42, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  // Wooden frame legs
  ctx.fillStyle = '#4e3523';
  [
    [12, h * 0.58, 6, h * 0.36],
    [w - 18, h * 0.58, 6, h * 0.36],
  ].forEach(([lx, ly, lw, lh]) => {
    drawRoundedRect(ctx, lx, ly, lw, lh, 2);
    ctx.fill();
    ctx.stroke();
  });

  // Curved wooden backrest
  const backGrad = ctx.createLinearGradient(0, 4, 0, h * 0.56);
  backGrad.addColorStop(0, '#c67d52');
  backGrad.addColorStop(1, '#8c4e30');
  ctx.fillStyle = backGrad;
  drawRoundedRect(ctx, 10, 6, w - 20, h * 0.46, 10);
  ctx.fill();
  ctx.stroke();

  // Cushion seat
  ctx.fillStyle = '#d9b56f';
  drawRoundedRect(ctx, 8, h * 0.48, w - 16, 15, 6);
  ctx.fill();
  ctx.stroke();
}

function drawWaterCooler(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.38)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 6, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  // White/cream cabinet body
  const bodyGrad = ctx.createLinearGradient(12, 46, w - 12, 46);
  bodyGrad.addColorStop(0, '#e5dfd0');
  bodyGrad.addColorStop(0.6, '#cbc4b2');
  bodyGrad.addColorStop(1, '#a9a290');
  ctx.fillStyle = bodyGrad;
  drawRoundedRect(ctx, 13, 46, w - 26, h - 54, 5);
  ctx.fill();
  ctx.stroke();

  // Recess & spigots
  ctx.fillStyle = '#2d3b3d';
  drawRoundedRect(ctx, 20, 56, w - 40, 18, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4e8ca8';
  ctx.fillRect(25, 58, 5, 6);
  ctx.fillStyle = '#cf6547';
  ctx.fillRect(w - 30, 58, 5, 6);

  // Cup dispenser tube on side
  ctx.fillStyle = '#dad4c5';
  drawRoundedRect(ctx, 6, 54, 7, 22, 3);
  ctx.fill();
  ctx.stroke();

  // Translucent blue water jug
  const jugGrad = ctx.createLinearGradient(14, 6, w - 14, 6);
  jugGrad.addColorStop(0, '#8ad0e8');
  jugGrad.addColorStop(0.45, '#4b98b8');
  jugGrad.addColorStop(1, '#2b6782');
  ctx.fillStyle = jugGrad;
  drawRoundedRect(ctx, 15, 8, w - 30, 38, 10);
  ctx.fill();
  ctx.stroke();

  // Specular highlight & bubbles inside jug
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  drawRoundedRect(ctx, 19, 12, 5, 28, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(34, 24, 2.5, 0, Math.PI * 2);
  ctx.arc(39, 32, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawTrashBin(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.32)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 4, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  // Crumpled paper balls peeking out
  ctx.fillStyle = '#e8dfc8';
  ctx.beginPath();
  ctx.arc(15, 10, 6, 0, Math.PI * 2);
  ctx.arc(24, 11, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tapered metal bin
  const binGrad = ctx.createLinearGradient(6, 12, w - 6, 12);
  binGrad.addColorStop(0, '#6a7877');
  binGrad.addColorStop(0.5, '#526160');
  binGrad.addColorStop(1, '#394645');
  ctx.fillStyle = binGrad;
  ctx.beginPath();
  ctx.moveTo(6, 12);
  ctx.lineTo(w - 6, 12);
  ctx.lineTo(w - 9, h - 5);
  ctx.lineTo(9, h - 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rim
  ctx.fillStyle = '#82918f';
  drawRoundedRect(ctx, 4, 9, w - 8, 5, 2);
  ctx.fill();
  ctx.stroke();
}

function drawCrtTv(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.36)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 6, w * 0.44, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  // Wooden side table
  ctx.fillStyle = '#5f402b';
  [
    [12, h * 0.62, 7, h * 0.32],
    [w - 19, h * 0.62, 7, h * 0.32],
  ].forEach(([lx, ly, lw, lh]) => {
    drawRoundedRect(ctx, lx, ly, lw, lh, 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.fillStyle = '#7e5539';
  drawRoundedRect(ctx, 4, h * 0.56, w - 8, 12, 3);
  ctx.fill();
  ctx.stroke();

  // Rabbit-ear antennas
  ctx.beginPath();
  ctx.moveTo(w / 2 - 4, 20);
  ctx.lineTo(w / 2 - 18, 3);
  ctx.moveTo(w / 2 + 4, 20);
  ctx.lineTo(w / 2 + 20, 4);
  ctx.stroke();
  ctx.fillStyle = '#cf7447';
  ctx.beginPath();
  ctx.arc(w / 2 - 18, 3, 2.5, 0, Math.PI * 2);
  ctx.arc(w / 2 + 20, 4, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Retro TV housing
  const tvGrad = ctx.createLinearGradient(10, 18, w - 10, 18);
  tvGrad.addColorStop(0, '#9e623d');
  tvGrad.addColorStop(0.7, '#75462b');
  tvGrad.addColorStop(1, '#58331e');
  ctx.fillStyle = tvGrad;
  drawRoundedRect(ctx, 10, 18, w - 20, 44, 7);
  ctx.fill();
  ctx.stroke();

  // CRT screen
  ctx.fillStyle = '#1b3130';
  drawRoundedRect(ctx, 15, 23, w - 42, 34, 6);
  ctx.fill();
  ctx.stroke();

  // Dials on right side
  ctx.fillStyle = '#d4cab0';
  ctx.beginPath();
  ctx.arc(w - 18, 30, 3.5, 0, Math.PI * 2);
  ctx.arc(w - 18, 41, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawPottedPlant(ctx, w, h) {
  // Subtle contact shadow
  ctx.fillStyle = 'rgba(10, 14, 14, 0.36)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 5, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;

  // Main saguaro-style cactus trunk
  const cx = w / 2;
  const trunkGrad = ctx.createLinearGradient(cx - 8, 12, cx + 8, 12);
  trunkGrad.addColorStop(0, '#6ba368');
  trunkGrad.addColorStop(0.55, '#4c7f4d');
  trunkGrad.addColorStop(1, '#315735');

  // Left & right cactus arms
  ctx.fillStyle = trunkGrad;
  // Left arm
  ctx.beginPath();
  ctx.moveTo(cx - 5, 34);
  ctx.quadraticCurveTo(cx - 16, 35, cx - 16, 24);
  ctx.arc(cx - 12.5, 22, 3.5, Math.PI, 0, false);
  ctx.quadraticCurveTo(cx - 9, 28, cx - 5, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right arm
  ctx.beginPath();
  ctx.moveTo(cx + 5, 39);
  ctx.quadraticCurveTo(cx + 15, 40, cx + 15, 29);
  ctx.arc(cx + 11.8, 28, 3.2, Math.PI, 0, false);
  ctx.quadraticCurveTo(cx + 8.5, 33, cx + 5, 33);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central cactus column
  ctx.fillStyle = trunkGrad;
  drawRoundedRect(ctx, cx - 7, 11, 14, 41, 7);
  ctx.fill();
  ctx.stroke();

  // Realistic vertical rib lines & light highlights
  ctx.strokeStyle = 'rgba(26, 48, 29, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 2.5, 13);
  ctx.lineTo(cx - 2.5, 48);
  ctx.moveTo(cx + 2.5, 13);
  ctx.lineTo(cx + 2.5, 48);
  ctx.stroke();

  // Small spine clusters (areoles)
  ctx.strokeStyle = '#e7ddc3';
  ctx.lineWidth = 1;
  [
    [cx - 6.5, 18],
    [cx + 6.5, 22],
    [cx - 6.5, 30],
    [cx + 6.5, 35],
    [cx, 25],
    [cx, 38],
    [cx - 14.5, 22],
    [cx + 14, 28],
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(sx - 2, sy - 1);
    ctx.lineTo(sx + 2, sy + 1);
    ctx.moveTo(sx - 1.5, sy + 1.5);
    ctx.lineTo(sx + 1.5, sy - 1.5);
    ctx.stroke();
  });

  // Tiny desert bloom on top
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillStyle = '#df7c60';
  ctx.beginPath();
  ctx.arc(cx + 1, 9.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f2da74';
  ctx.beginPath();
  ctx.arc(cx + 1, 9.5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Dark soil mound inside pot rim
  ctx.fillStyle = '#332318';
  ctx.beginPath();
  ctx.ellipse(cx, 50, 12, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Terracotta pot (compact, realistic proportions)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  const potGrad = ctx.createLinearGradient(14, 50, w - 14, 50);
  potGrad.addColorStop(0, '#cf764f');
  potGrad.addColorStop(0.55, '#ad5836');
  potGrad.addColorStop(1, '#7c3d24');
  ctx.fillStyle = potGrad;
  ctx.beginPath();
  ctx.moveTo(14, 50);
  ctx.lineTo(w - 14, 50);
  ctx.lineTo(w - 18, h - 6);
  ctx.lineTo(18, h - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d9835b';
  drawRoundedRect(ctx, 11.5, 46, w - 23, 7, 2.5);
  ctx.fill();
  ctx.stroke();
}

function drawBookshelf(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.38)';
  ctx.fillRect(6, 6, w - 8, h - 6);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;

  const frameGrad = ctx.createLinearGradient(0, 0, w, 0);
  frameGrad.addColorStop(0, '#5d3e2a');
  frameGrad.addColorStop(1, '#3c2619');
  ctx.fillStyle = frameGrad;
  drawRoundedRect(ctx, 2, 2, w - 4, h - 6, 4);
  ctx.fill();
  ctx.stroke();

  // Inner backing & shelves
  ctx.fillStyle = '#251811';
  ctx.fillRect(8, 10, w - 16, h - 18);

  const shelfYs = [46, 86, 126];
  shelfYs.forEach((sy) => {
    ctx.fillStyle = '#6c4831';
    ctx.fillRect(6, sy, w - 12, 6);
    ctx.strokeRect(6, sy, w - 12, 6);
  });

  // Books on shelf 1 & 2
  const bookColors = ['#b45139', '#6e8a75', '#d4a656', '#4c6e80', '#8f5d47'];
  [
    { y: 46, count: 6, xStart: 11 },
    { y: 86, count: 5, xStart: 12 },
  ].forEach((row, rIdx) => {
    let bx = row.xStart;
    for (let i = 0; i < row.count; i++) {
      const bw = 9 + ((i + rIdx) % 3) * 2;
      const bh = 22 + ((i * 5 + rIdx) % 10);
      ctx.fillStyle = bookColors[(i + rIdx * 2) % bookColors.length];
      ctx.fillRect(bx, row.y - bh, bw, bh);
      ctx.strokeRect(bx, row.y - bh, bw, bh);
      ctx.fillStyle = 'rgba(232, 221, 194, 0.45)';
      ctx.fillRect(bx + 2, row.y - bh + 4, bw - 4, 2);
      bx += bw + 2;
    }
  });

  // Knick-knacks on shelf 3 (small globe + mug + stacked folders)
  // Globe
  ctx.fillStyle = '#538a91';
  ctx.beginPath();
  ctx.arc(24, 110, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d4a656';
  ctx.fillRect(22, 119, 4, 7);
  ctx.fillRect(18, 124, 12, 3);

  // Stacked folders + mug
  ctx.fillStyle = '#e0d3b6';
  ctx.fillRect(46, 118, 28, 8);
  ctx.strokeRect(46, 118, 28, 8);
  ctx.fillStyle = '#cf7447';
  ctx.fillRect(48, 111, 24, 7);
  ctx.strokeRect(48, 111, 24, 7);
}

function drawVintageClock(ctx, w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const r = w * 0.43;

  ctx.fillStyle = 'rgba(10, 14, 14, 0.4)';
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 5, r + 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;

  // Ornate brass & mahogany frame
  const rimGrad = ctx.createRadialGradient(cx - 8, cy - 10, 6, cx, cy, r);
  rimGrad.addColorStop(0, '#c8994d');
  rimGrad.addColorStop(0.82, '#5a3a24');
  rimGrad.addColorStop(1, '#342115');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream dial with soft radial depth
  const dialGrad = ctx.createRadialGradient(cx - 5, cy - 5, 4, cx, cy, r - 7);
  dialGrad.addColorStop(0, '#f4ecd8');
  dialGrad.addColorStop(1, '#dcd0b3');
  ctx.fillStyle = dialGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner brass ring & tick marks
  ctx.strokeStyle = 'rgba(130, 95, 50, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 11, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 12; i++) {
    if (i === 3 || i === 9) continue;
    const a = (i / 12) * Math.PI * 2;
    const innerR = i % 3 === 0 ? r - 13 : r - 11.5;
    const x1 = cx + Math.cos(a) * innerR;
    const y1 = cy + Math.sin(a) * innerR;
    const x2 = cx + Math.cos(a) * (r - 8);
    const y2 = cy + Math.sin(a) * (r - 8);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Subtle curved glass highlight
  ctx.strokeStyle = 'rgba(255, 250, 238, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 11, -Math.PI * 0.8, -Math.PI * 0.35);
  ctx.stroke();
}

function drawReceptionDesk(ctx, w, h) {
  // Offset desk downward by 26px so banker's lamp & stacks of files fit unclipped inside texture
  const topY = 26;

  // Drop shadow
  ctx.fillStyle = 'rgba(8, 12, 12, 0.45)';
  drawRoundedRect(ctx, 6, topY + 16, w - 8, h - topY - 14, 8);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;

  // Warm wood counter body
  const woodGrad = ctx.createLinearGradient(0, topY + 16, 0, h - 4);
  woodGrad.addColorStop(0, '#966844');
  woodGrad.addColorStop(0.5, '#734d30');
  woodGrad.addColorStop(1, '#4c311d');
  ctx.fillStyle = woodGrad;
  ctx.beginPath();
  ctx.moveTo(14, topY + 16);
  ctx.lineTo(w - 6, topY + 16);
  ctx.lineTo(w - 14, h - 4);
  ctx.lineTo(4, h - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inset decorative wood paneling
  ctx.strokeStyle = '#3b2414';
  ctx.lineWidth = 1.8;
  drawRoundedRect(ctx, 20, topY + 32, w - 42, h - topY - 46, 4);
  ctx.stroke();

  // Countertop lip
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillStyle = '#b48157';
  drawRoundedRect(ctx, 10, topY + 10, w - 12, 11, 3);
  ctx.fill();
  ctx.stroke();

  // RECEPTION brass nameplate on front
  ctx.fillStyle = '#202b2a';
  drawRoundedRect(ctx, w / 2 - 58, topY + 42, 116, 22, 3);
  ctx.fill();
  ctx.strokeStyle = '#d4aa62';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Stacks of files on left side of desk top
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  [
    [22, topY + 4, 34, 7, '#e2d7bc'],
    [24, topY - 2, 30, 6, '#cf7447'],
    [26, topY - 8, 26, 6, '#87917b'],
  ].forEach(([fx, fy, fw, fh, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeRect(fx, fy, fw, fh);
  });

  // Vintage rotary desk phone (center-left)
  ctx.fillStyle = '#232b2d';
  drawRoundedRect(ctx, 72, topY - 2, 26, 14, 4);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 70, topY - 6, 30, 6, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e8ddc2';
  ctx.beginPath();
  ctx.arc(85, topY + 5, 4, 0, Math.PI * 2);
  ctx.fill();

  // Full Banker's Lamp on right side (base, brass stem, green glass shade)
  ctx.fillStyle = '#c99c4f';
  ctx.fillRect(w - 54, topY + 4, 18, 6);
  ctx.strokeRect(w - 54, topY + 4, 18, 6);
  ctx.fillRect(w - 47, topY - 12, 4, 16);
  ctx.strokeRect(w - 47, topY - 12, 4, 16);
  ctx.fillStyle = '#4e8a64';
  drawRoundedRect(ctx, w - 60, topY - 22, 30, 12, 5);
  ctx.fill();
  ctx.stroke();
}

function drawPuzzleDoor(ctx, w, h) {
  ctx.fillStyle = 'rgba(8, 12, 12, 0.45)';
  ctx.fillRect(8, 8, w - 10, h - 6);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;

  // Heavy wooden doorframe
  ctx.fillStyle = '#3c291c';
  drawRoundedRect(ctx, 4, 4, w - 8, h - 6, 4);
  ctx.fill();
  ctx.stroke();

  // Door leaf
  const doorGrad = ctx.createLinearGradient(10, 10, w - 10, 10);
  doorGrad.addColorStop(0, '#466155');
  doorGrad.addColorStop(0.5, '#374f45');
  doorGrad.addColorStop(1, '#283c34');
  ctx.fillStyle = doorGrad;
  ctx.fillRect(10, 10, w - 20, h - 14);
  ctx.strokeRect(10, 10, w - 20, h - 14);

  // Recessed panels
  ctx.strokeStyle = '#1f3029';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(16, 52, w - 32, 42);
  ctx.strokeRect(16, 104, w - 32, 46);

  // Brass doorknob & keyhole
  ctx.strokeStyle = INK;
  ctx.fillStyle = '#dfae56';
  ctx.beginPath();
  ctx.arc(20, 94, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sticky notes on door
  ctx.fillStyle = '#f2da74';
  ctx.fillRect(w - 28, 62, 13, 13);
  ctx.strokeRect(w - 28, 62, 13, 13);
  ctx.fillStyle = '#e59a73';
  ctx.fillRect(18, 114, 12, 12);
  ctx.strokeRect(18, 114, 12, 12);
}

function drawPortrait(ctx, w, h, variant) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.38)';
  ctx.fillRect(4, 5, w - 4, h - 4);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  ctx.fillStyle = '#744b2f';
  drawRoundedRect(ctx, 2, 2, w - 6, h - 6, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = variant === 'a' ? '#253d42' : '#3d3028';
  ctx.fillRect(8, 8, w - 18, h - 18);
  ctx.strokeRect(8, 8, w - 18, h - 18);

  if (variant === 'a') {
    // Quirky geometric hourglass portrait
    ctx.fillStyle = '#d9a86c';
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(w - 18, 16);
    ctx.lineTo(w / 2 - 1, h / 2 - 1);
    ctx.closePath();
    ctx.moveTo(w / 2 - 1, h / 2 - 1);
    ctx.lineTo(w - 18, h - 16);
    ctx.lineTo(16, h - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Quirky crooked coffee cup & spiral portrait
    ctx.fillStyle = '#e4dbc4';
    drawRoundedRect(ctx, 16, 24, 18, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#cf7447';
    ctx.beginPath();
    ctx.arc(w / 2, 16, 5, 0.2, Math.PI * 1.6);
    ctx.stroke();
  }
}

function drawSofa(ctx, w, h, mainColor, darkColor, highlightColor) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.42)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 8, w * 0.44, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  // Walnut legs
  ctx.fillStyle = '#332116';
  ctx.fillRect(16, h - 18, 8, 12);
  ctx.strokeRect(16, h - 18, 8, 12);
  ctx.fillRect(w - 24, h - 18, 8, 12);
  ctx.strokeRect(w - 24, h - 18, 8, 12);

  // Backrest
  ctx.fillStyle = mainColor;
  drawRoundedRect(ctx, 14, 8, w - 28, 46, 12);
  ctx.fill();
  ctx.stroke();

  // Cushion divider & tuft dimples
  ctx.strokeStyle = darkColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w / 2, 12);
  ctx.lineTo(w / 2, 48);
  ctx.stroke();
  ctx.fillStyle = darkColor;
  [w * 0.3, w * 0.7].forEach((tx) => {
    ctx.beginPath();
    ctx.arc(tx, 26, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Left & right armrests
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = darkColor;
  drawRoundedRect(ctx, 6, 26, 20, 38, 8);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, w - 26, 26, 20, 38, 8);
  ctx.fill();
  ctx.stroke();

  // Twin plush seat cushions
  ctx.fillStyle = highlightColor;
  drawRoundedRect(ctx, 22, 42, (w - 44) / 2 - 1, 20, 5);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, w / 2 + 1, 42, (w - 44) / 2 - 1, 20, 5);
  ctx.fill();
  ctx.stroke();

  // Base apron
  ctx.fillStyle = darkColor;
  ctx.fillRect(14, 58, w - 28, 10);
  ctx.strokeRect(14, 58, w - 28, 10);
}

function drawCoffeeTable(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.4)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 7, w * 0.45, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  // Table legs
  ctx.fillStyle = '#332015';
  ctx.fillRect(18, h - 22, 6, 15);
  ctx.strokeRect(18, h - 22, 6, 15);
  ctx.fillRect(w - 24, h - 22, 6, 15);
  ctx.strokeRect(w - 24, h - 22, 6, 15);

  // Tabletop frame
  ctx.fillStyle = '#754d30';
  drawRoundedRect(ctx, 6, 14, w - 12, h - 28, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8b5e3c';
  drawRoundedRect(ctx, 10, 17, w - 20, h - 38, 5);
  ctx.fill();
  ctx.stroke();

  // Magazines stack on left
  ctx.fillStyle = '#d9cfb5';
  ctx.fillRect(18, 22, 26, 17);
  ctx.strokeRect(18, 22, 26, 17);
  ctx.fillStyle = '#cf7447';
  ctx.fillRect(22, 20, 24, 16);
  ctx.strokeRect(22, 20, 24, 16);

  // Ceramic teacup & saucer on right
  ctx.fillStyle = '#dfd8c3';
  ctx.beginPath();
  ctx.ellipse(w - 28, 29, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6f8e83';
  drawRoundedRect(ctx, w - 33, 21, 10, 8, 2);
  ctx.fill();
  ctx.stroke();
}

function drawSmallRug(ctx, w, h) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = '#5c362c';
  drawRoundedRect(ctx, 6, 4, w - 12, h - 8, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#c49f66';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(12, 8, w - 24, h - 16);
  ctx.fillStyle = '#38524d';
  ctx.fillRect(16, 11, w - 32, h - 22);
  ctx.strokeStyle = '#dfd3b8';
  for (let fy = 7; fy < h - 7; fy += 5) {
    ctx.beginPath();
    ctx.moveTo(2, fy);
    ctx.lineTo(6, fy);
    ctx.moveTo(w - 6, fy);
    ctx.lineTo(w - 2, fy);
    ctx.stroke();
  }
}

function drawPottedFern(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.36)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 6, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;

  // Foliage fronds
  const leaves = [
    [-12, 26, -14, -8],
    [-6, 22, -6, -16],
    [0, 20, 0, -20],
    [7, 22, 8, -15],
    [13, 26, 15, -7],
  ];
  leaves.forEach(([sx, sy, tx, ty], idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#507d57' : '#6b9967';
    ctx.beginPath();
    ctx.ellipse(w / 2 + tx, sy + ty * 0.5, 6.5, 16, sx * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Terracotta pot
  ctx.fillStyle = '#b45f40';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 14, h - 28);
  ctx.lineTo(w / 2 + 14, h - 28);
  ctx.lineTo(w / 2 + 10, h - 6);
  ctx.lineTo(w / 2 - 10, h - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c87352';
  drawRoundedRect(ctx, w / 2 - 16, h - 33, 32, 7, 2);
  ctx.fill();
  ctx.stroke();
}

function drawArchiveBookshelf(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.45)';
  ctx.fillRect(6, 8, w - 6, h - 8);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  ctx.fillStyle = '#4f3422';
  drawRoundedRect(ctx, 2, 10, w - 8, h - 14, 4);
  ctx.fill();
  ctx.stroke();

  // Inner dark back + shelves
  ctx.fillStyle = '#261a12';
  ctx.fillRect(10, 32, w - 24, h - 42);
  ctx.strokeRect(10, 32, w - 24, h - 42);

  [72, 112].forEach((sy) => {
    ctx.fillStyle = '#68452e';
    ctx.fillRect(8, sy, w - 20, 6);
    ctx.strokeRect(8, sy, w - 20, 6);
  });

  // Brass ARCHIVE header plaque
  ctx.fillStyle = '#1b2827';
  drawRoundedRect(ctx, 18, 14, w - 40, 14, 2);
  ctx.fill();
  ctx.stroke();

  // Colorful packed book spines & archive folders
  const palette = ['#b85c43', '#567873', '#d4a34c', '#7c657f', '#c78c56', '#4a6b82'];
  [72, 112, h - 12].forEach((baseY, rowIdx) => {
    for (let i = 0; i < 6; i++) {
      const bx = 13 + i * 11;
      const bh = 22 + ((i * 5 + rowIdx * 7) % 12);
      ctx.fillStyle = palette[(i + rowIdx * 2) % palette.length];
      ctx.fillRect(bx, baseY - bh, 9, bh);
      ctx.strokeRect(bx, baseY - bh, 9, bh);
      ctx.fillStyle = 'rgba(240, 224, 186, 0.75)';
      ctx.fillRect(bx + 1, baseY - bh + 4, 7, 2);
    }
  });
}

function drawQueueVending(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.45)';
  ctx.fillRect(6, 7, w - 6, h - 7);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  ctx.fillStyle = '#4e6357';
  drawRoundedRect(ctx, 2, 2, w - 8, h - 6, 5);
  ctx.fill();
  ctx.stroke();

  // Header screen
  ctx.fillStyle = '#162524';
  drawRoundedRect(ctx, 9, 10, w - 22, 22, 3);
  ctx.fill();
  ctx.stroke();

  // Illuminated coil bay
  ctx.fillStyle = '#1d2d2c';
  drawRoundedRect(ctx, 9, 38, w - 22, 42, 3);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#c4ae7d';
  ctx.lineWidth = 1.6;
  [21, 35, 49].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, 54, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, 69, 4, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Dispense chute
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillStyle = '#141e1d';
  drawRoundedRect(ctx, 13, 86, w - 30, 14, 2);
  ctx.fill();
  ctx.stroke();

  // Red PRINT button plate
  ctx.fillStyle = '#c45b3b';
  drawRoundedRect(ctx, 16, 104, w - 36, 12, 2);
  ctx.fill();
  ctx.stroke();
}

function drawCoffeeMachine(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.45)';
  ctx.fillRect(6, 7, w - 6, h - 7);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  ctx.fillStyle = '#757463';
  drawRoundedRect(ctx, 2, 2, w - 8, h - 6, 6);
  ctx.fill();
  ctx.stroke();

  // Side accent trim
  ctx.fillStyle = '#475c58';
  ctx.fillRect(4, 12, 6, h - 24);

  // Backlit sign
  ctx.fillStyle = '#172829';
  drawRoundedRect(ctx, 12, 10, w - 26, 24, 3);
  ctx.fill();
  ctx.stroke();

  // Chrome brew alcove
  ctx.fillStyle = '#202928';
  drawRoundedRect(ctx, 16, 42, w - 34, 42, 4);
  ctx.fill();
  ctx.stroke();

  // Spout + paper cup
  ctx.fillStyle = '#9aa59d';
  ctx.fillRect(w / 2 - 7, 42, 10, 7);
  ctx.strokeRect(w / 2 - 7, 42, 10, 7);
  ctx.fillStyle = '#efe4ca';
  drawRoundedRect(ctx, w / 2 - 11, 61, 18, 20, 2);
  ctx.fill();
  ctx.stroke();

  // Drip tray
  ctx.fillStyle = '#3c4542';
  ctx.fillRect(14, 88, w - 30, 8);
  ctx.strokeRect(14, 88, w - 30, 8);
}

function drawRestrictedCabinet(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.48)';
  ctx.fillRect(6, 8, w - 6, h - 6);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  // Main olive-steel cabinet body
  ctx.fillStyle = '#536456';
  drawRoundedRect(ctx, 2, 14, w - 8, h - 18, 4);
  ctx.fill();
  ctx.stroke();

  // Two recessed drawer fronts
  [22, 64].forEach((dy, idx) => {
    ctx.fillStyle = '#627666';
    drawRoundedRect(ctx, 10, dy, w - 24, 34, 2);
    ctx.fill();
    ctx.stroke();
    // Brass label frame + handle
    ctx.fillStyle = '#d4aa63';
    ctx.fillRect(w / 2 - 16, dy + 8, 26, 7);
    ctx.strokeRect(w / 2 - 16, dy + 8, 26, 7);
    ctx.fillStyle = '#2d3431';
    ctx.fillRect(w / 2 - 11, dy + 21, 16, 4);
    if (idx === 1) {
      // Brass padlock clasp
      ctx.fillStyle = '#e0b35e';
      ctx.fillRect(w - 28, dy + 10, 7, 11);
      ctx.strokeRect(w - 28, dy + 10, 7, 11);
    }
  });

  // Manila folders + mug resting on top
  ctx.fillStyle = '#d9b578';
  ctx.fillRect(14, 6, 36, 9);
  ctx.strokeRect(14, 6, 36, 9);
  ctx.fillStyle = '#cf7447';
  ctx.fillRect(w - 38, 4, 10, 10);
  ctx.strokeRect(w - 38, 4, 10, 10);
}

function drawEntranceDoor(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 14, 0.45)';
  ctx.fillRect(6, 5, w - 6, h - 5);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  ctx.fillStyle = '#2f1e14';
  drawRoundedRect(ctx, 2, 2, w - 6, h - 4, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5c3c27';
  ctx.fillRect(8, 8, w - 18, h - 12);
  ctx.strokeRect(8, 8, w - 18, h - 12);

  // Frosted glass transom
  ctx.fillStyle = '#4f716d';
  ctx.fillRect(14, 16, w - 30, 32);
  ctx.strokeRect(14, 16, w - 30, 32);

  // Recessed wood panel & brass knob
  ctx.strokeStyle = '#382214';
  ctx.strokeRect(14, 60, w - 30, 62);
  ctx.strokeStyle = INK;
  ctx.fillStyle = '#dfae56';
  ctx.beginPath();
  ctx.arc(w - 20, 92, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * Registers all procedural illustrated textures once on the Phaser texture manager.
 */
export function ensureIllustratedTextures(scene) {
  makeTexture(scene, TEXTURE_KEYS.WOOD_FLOOR, 960, 204, drawWoodFloor);
  makeTexture(scene, TEXTURE_KEYS.RUG, 360, 118, drawRug);
  makeTexture(scene, TEXTURE_KEYS.SMALL_RUG, 108, 48, drawSmallRug);
  makeTexture(scene, TEXTURE_KEYS.ARMCHAIR_MUSTARD, 96, 86, (ctx, w, h) =>
    drawArmchair(ctx, w, h, '#d8a63c', '#9c7120', '#edd072')
  );
  makeTexture(scene, TEXTURE_KEYS.ARMCHAIR_OLIVE, 96, 86, (ctx, w, h) =>
    drawArmchair(ctx, w, h, '#6b8256', '#465836', '#8da476')
  );
  makeTexture(scene, TEXTURE_KEYS.ARMCHAIR_PURPLE, 96, 86, (ctx, w, h) =>
    drawArmchair(ctx, w, h, '#7b5f80', '#513c56', '#9e81a3')
  );
  makeTexture(scene, TEXTURE_KEYS.SOFA_MUSTARD, 138, 86, (ctx, w, h) =>
    drawSofa(ctx, w, h, '#d19843', '#976926', '#e6b868')
  );
  makeTexture(scene, TEXTURE_KEYS.OPEN_CHAIR, 64, 68, drawOpenChair);
  makeTexture(scene, TEXTURE_KEYS.COFFEE_TABLE, 108, 56, drawCoffeeTable);
  makeTexture(scene, TEXTURE_KEYS.WATER_COOLER, 64, 112, drawWaterCooler);
  makeTexture(scene, TEXTURE_KEYS.TRASH_BIN, 38, 44, drawTrashBin);
  makeTexture(scene, TEXTURE_KEYS.CRT_TV, 86, 98, drawCrtTv);
  makeTexture(scene, TEXTURE_KEYS.PLANT, 54, 78, drawPottedPlant);
  makeTexture(scene, TEXTURE_KEYS.FERN, 56, 84, drawPottedFern);
  makeTexture(scene, TEXTURE_KEYS.BOOKSHELF, 96, 138, drawBookshelf);
  makeTexture(scene, TEXTURE_KEYS.ARCHIVE_BOOKSHELF, 96, 154, drawArchiveBookshelf);
  makeTexture(scene, TEXTURE_KEYS.QUEUE_VENDING, 74, 124, drawQueueVending);
  makeTexture(scene, TEXTURE_KEYS.COFFEE_MACHINE, 86, 114, drawCoffeeMachine);
  makeTexture(scene, TEXTURE_KEYS.RESTRICTED_CABINET, 116, 116, drawRestrictedCabinet);
  makeTexture(scene, TEXTURE_KEYS.ENTRANCE_DOOR, 62, 158, drawEntranceDoor);
  makeTexture(scene, TEXTURE_KEYS.VINTAGE_CLOCK, 72, 72, drawVintageClock);
  makeTexture(scene, TEXTURE_KEYS.RECEPTION_DESK, 240, 122, drawReceptionDesk);
  makeTexture(scene, TEXTURE_KEYS.PUZZLE_DOOR, 92, 174, drawPuzzleDoor);
  makeTexture(scene, TEXTURE_KEYS.PORTRAIT_A, 52, 60, (ctx, w, h) => drawPortrait(ctx, w, h, 'a'));
  makeTexture(scene, TEXTURE_KEYS.PORTRAIT_B, 52, 60, (ctx, w, h) => drawPortrait(ctx, w, h, 'b'));
}
