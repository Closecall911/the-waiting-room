import Phaser from 'phaser';

/**
 * Renders the protagonist in Phaser 3 with walking, idle, facing, and expression states.
 */
export function createPlayerSprite(scene, x, y, scale = 1) {
  const root = scene.add.container(x, y);
  root.setScale(scale);

  const shadow = scene.add.ellipse(0, 22, 38, 9, 0x071315, 0.65);

  const leftLeg = scene.add.container(-8, 12);
  const leftLegShape = scene.add.graphics();
  leftLegShape.fillStyle(0x1b292c, 1).fillRoundedRect(-4, 0, 8, 18, 3);
  leftLegShape.fillStyle(0x141b1c, 1).fillRoundedRect(-4, 15, 11, 5, 2);
  leftLeg.add(leftLegShape);

  const rightLeg = scene.add.container(8, 12);
  const rightLegShape = scene.add.graphics();
  rightLegShape.fillStyle(0x1b292c, 1).fillRoundedRect(-4, 0, 8, 18, 3);
  rightLegShape.fillStyle(0x141b1c, 1).fillRoundedRect(-4, 15, 11, 5, 2);
  rightLeg.add(rightLegShape);

  const leftArm = scene.add.container(-15, -14);
  const leftArmShape = scene.add.graphics();
  leftArmShape.fillStyle(0x283a3d, 1).fillRoundedRect(-4, 0, 8, 25, 4);
  leftArmShape.fillStyle(0xc89574, 1).fillCircle(0, 26, 4);
  leftArm.add(leftArmShape);

  const rightArm = scene.add.container(15, -14);
  const rightArmShape = scene.add.graphics();
  rightArmShape.fillStyle(0x3c4f50, 1).fillRoundedRect(-4, 0, 8, 25, 4);
  rightArmShape.fillStyle(0xc89574, 1).fillCircle(0, 26, 4);
  rightArm.add(rightArmShape);

  const body = scene.add.container(0, 4);
  const coat = scene.add.graphics();
  coat.fillStyle(0x2d4143, 1);
  coat.lineStyle(1, 0x142326, 1);
  coat.beginPath();
  coat.moveTo(-11, -18);
  coat.lineTo(11, -18);
  coat.lineTo(16, 14);
  coat.lineTo(-16, 14);
  coat.closePath();
  coat.fillPath();
  coat.strokePath();

  // Lapels
  coat.fillStyle(0x819087, 1);
  coat.fillTriangle(-9, -18, -1, -18, -4, -3);
  coat.fillTriangle(9, -18, 1, -18, 4, -3);
  // Coat button
  coat.fillStyle(0xc3945e, 1);
  coat.fillCircle(0, 8, 1.8);
  // Ticket pin "13"
  coat.fillStyle(0xddd0ae, 1);
  coat.fillRect(5, -11, 9, 7);
  const pinText = scene.add
    .text(9.5, -7.5, '13', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '5px',
      color: '#2b2a25',
    })
    .setOrigin(0.5);
  body.add([coat, pinText]);

  const neck = scene.add.rectangle(0, -16, 10, 8, 0xae7960);

  const head = scene.add.container(0, -30);
  const face = scene.add.graphics();
  face.fillStyle(0xd9a882, 1);
  face.lineStyle(1, 0x62463b, 1);
  face.fillRoundedRect(-12, -13, 24, 27, 10);
  face.strokeRoundedRect(-12, -13, 24, 27, 10);
  // Ear
  face.fillStyle(0xba8468, 1);
  face.fillEllipse(12, 1, 4, 7);
  // Jagged dark hair
  face.fillStyle(0x232423, 1);
  face.beginPath();
  face.moveTo(-13, -6);
  face.lineTo(-12, -15);
  face.lineTo(12, -15);
  face.lineTo(13, -5);
  face.lineTo(7, -9);
  face.lineTo(4, -2);
  face.lineTo(0, -8);
  face.lineTo(-4, -2);
  face.lineTo(-8, -8);
  face.closePath();
  face.fillPath();

  const leftBrow = scene.add.rectangle(-5, -3, 6, 1.5, 0x49372f);
  const rightBrow = scene.add.rectangle(5, -3, 6, 1.5, 0x49372f);
  const leftEye = scene.add.ellipse(-5, 1, 3, 3, 0x202827);
  const rightEye = scene.add.ellipse(5, 1, 3, 3, 0x202827);
  const mouth = scene.add.graphics();

  const drawMouth = (expr) => {
    mouth.clear();
    mouth.lineStyle(1.3, 0x72493e, 1);
    if (expr === 'surprised') {
      mouth.strokeCircle(0, 7, 2.3);
    } else if (expr === 'relieved') {
      mouth.beginPath();
      mouth.arc(0, 5, 3.5, 0.15, Math.PI - 0.15, false);
      mouth.strokePath();
    } else {
      mouth.beginPath();
      mouth.moveTo(-3.5, 7);
      mouth.lineTo(3.5, 7);
      mouth.strokePath();
    }
  };
  drawMouth('neutral');

  head.add([face, leftBrow, rightBrow, leftEye, rightEye, mouth]);
  root.add([shadow, leftLeg, rightLeg, leftArm, rightArm, neck, body, head]);

  let currentExpr = 'neutral';
  let walkPhase = 0;
  let idleTime = 0;

  return {
    container: root,
    setExpression(expr) {
      currentExpr = expr;
      leftBrow.setAngle(expr === 'focused' ? 10 : 0);
      rightBrow.setAngle(expr === 'focused' ? -10 : 0);
      if (expr === 'focused') {
        leftEye.setSize(3, 2);
        rightEye.setSize(3, 2);
      } else if (expr === 'surprised') {
        leftEye.setSize(4, 4.5);
        rightEye.setSize(4, 4.5);
      } else if (expr === 'relieved') {
        leftEye.setSize(3.5, 1.5);
        rightEye.setSize(3.5, 1.5);
      } else {
        leftEye.setSize(3, 3);
        rightEye.setSize(3, 3);
      }
      drawMouth(expr);
    },
    updateAnimation(dt, { moving, direction, interacting }) {
      root.scaleX = (direction === 'left' ? -1 : 1) * scale;
      pinText.scaleX = direction === 'left' ? -1 : 1;

      if (moving) {
        walkPhase += dt * 11;
        const swing = Math.sin(walkPhase) * 0.42;
        leftLeg.rotation = swing;
        rightLeg.rotation = -swing;
        leftArm.rotation = -swing * 0.9;
        rightArm.rotation = swing * 0.9;
        body.y = 4 - Math.abs(Math.sin(walkPhase)) * 1.5;
        head.y = -30 + (direction === 'up' ? -1 : direction === 'down' ? 1 : 0);
        head.x = 0;
      } else {
        idleTime += dt;
        leftLeg.rotation = Phaser.Math.Linear(leftLeg.rotation, 0, 0.25);
        rightLeg.rotation = Phaser.Math.Linear(rightLeg.rotation, 0, 0.25);
        leftArm.rotation = Phaser.Math.Linear(leftArm.rotation, 0, 0.25);
        rightArm.rotation = interacting
          ? -0.95 + Math.sin(idleTime * 5) * 0.2
          : Phaser.Math.Linear(rightArm.rotation, 0, 0.25);
        body.y = 4;
        body.scaleY = 1 + Math.sin(idleTime * 2) * 0.015;
        const look = Math.sin(idleTime * 0.9) > 0.75 ? 1.5 : 0;
        head.x = interacting ? 2 : look;
        head.y = -30 + (direction === 'up' ? -1 : direction === 'down' ? 1 : 0);
      }
      void currentExpr;
    },
  };
}

/**
 * Renders an NPC with idle breathing, proximity indicator, and floating nameplate.
 */
export function createNpcSprite(scene, npc) {
  const root = scene.add.container(npc.x, npc.y);
  root.setScale(0.88);

  const shadow = scene.add.ellipse(0, 22, 34, 8, 0x071315, 0.55);

  const body = scene.add.graphics();
  body.fillStyle(npc.color, 1);
  body.lineStyle(1, 0x142326, 1);
  body.beginPath();
  body.moveTo(-11, -12);
  body.lineTo(11, -12);
  body.lineTo(15, 20);
  body.lineTo(-15, 20);
  body.closePath();
  body.fillPath();
  body.strokePath();

  const head = scene.add.graphics();
  head.fillStyle(0xbd9272, 1);
  head.lineStyle(1, 0x62463b, 1);
  head.fillRoundedRect(-11, -39, 22, 25, 9);
  head.strokeRoundedRect(-11, -39, 22, 25, 9);
  head.fillStyle(0x332925, 1);
  head.fillRoundedRect(-11, -41, 22, 10, { tl: 9, tr: 9, bl: 2, br: 2 });

  const dotContainer = scene.add.container(0, -76).setVisible(false);
  const dotBg = scene.add.circle(0, 0, 9, 0xcf7447);
  const dotTxt = scene.add
    .text(0, 0, '!', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '11px',
      color: '#ffffff',
    })
    .setOrigin(0.5);
  dotContainer.add([dotBg, dotTxt]);

  const labelContainer = scene.add.container(0, -54).setAlpha(0);
  const labelBg = scene.add.rectangle(0, 0, 92, 24, 0x101b1d, 0.86);
  labelBg.setStrokeStyle(1, 0x4b5b54, 0.7);
  const nameTxt = scene.add
    .text(0, -4, npc.name, {
      fontFamily: '"DM Mono", monospace',
      fontSize: '8px',
      color: '#e8ddc2',
    })
    .setOrigin(0.5);
  const roleTxt = scene.add
    .text(0, 6, npc.role, {
      fontFamily: '"DM Mono", monospace',
      fontSize: '6px',
      color: '#b6a67f',
    })
    .setOrigin(0.5);
  labelContainer.add([labelBg, nameTxt, roleTxt]);

  root.add([shadow, body, head, labelContainer, dotContainer]);

  scene.tweens.add({
    targets: dotContainer,
    y: -80,
    duration: 500,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  return {
    container: root,
    setActive(active) {
      dotContainer.setVisible(active);
      labelContainer.setAlpha(active ? 1 : 0);
    },
  };
}
