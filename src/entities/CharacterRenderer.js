import Phaser from 'phaser';
import { gameState } from '../state/gameState.js';

const INK = 0x1a1c1b;

/**
 * Renders the illustrated trench-coat protagonist ('he' | 'she') with expressive eyes,
 * ink outlines, idle breathing, walking animation, and seated pose.
 */
export function createPlayerSprite(
  scene,
  x,
  y,
  scale = 1,
  gender = gameState.characterGender || 'he'
) {
  const isShe = gender === 'she';
  const root = scene.add.container(x, y);
  root.setScale(scale);

  const shadow = scene.add.ellipse(0, 23, 38, 10, 0x0a0d0d, 0.45);

  const leftLeg = scene.add.container(-7, 11);
  const leftLegShape = scene.add.graphics();
  leftLegShape.lineStyle(1.4, INK, 1);
  leftLegShape.fillStyle(isShe ? 0x263236 : 0x222c30, 1);
  leftLegShape.fillRoundedRect(-4, 0, 8, 18, 3).strokeRoundedRect(-4, 0, 8, 18, 3);
  leftLegShape.fillStyle(isShe ? 0x3b261e : 0x2a1d17, 1);
  leftLegShape.fillRoundedRect(-4, 14, 11, 5, 2).strokeRoundedRect(-4, 14, 11, 5, 2);
  leftLeg.add(leftLegShape);

  const rightLeg = scene.add.container(7, 11);
  const rightLegShape = scene.add.graphics();
  rightLegShape.lineStyle(1.4, INK, 1);
  rightLegShape.fillStyle(isShe ? 0x263236 : 0x222c30, 1);
  rightLegShape.fillRoundedRect(-4, 0, 8, 18, 3).strokeRoundedRect(-4, 0, 8, 18, 3);
  rightLegShape.fillStyle(isShe ? 0x3b261e : 0x2a1d17, 1);
  rightLegShape.fillRoundedRect(-4, 14, 11, 5, 2).strokeRoundedRect(-4, 14, 11, 5, 2);
  rightLeg.add(rightLegShape);

  const coatMain = isShe ? 0x9c5b49 : 0x8b7455;
  const coatDark = isShe ? 0x733f31 : 0x675339;
  const coatLight = isShe ? 0xb5725e : 0xa58d6b;

  const leftArm = scene.add.container(-14, -14);
  const leftArmShape = scene.add.graphics();
  leftArmShape.lineStyle(1.4, INK, 1);
  leftArmShape.fillStyle(coatDark, 1);
  leftArmShape.fillRoundedRect(-4, 0, 8, 24, 4).strokeRoundedRect(-4, 0, 8, 24, 4);
  leftArmShape.fillStyle(0xdca984, 1);
  leftArmShape.fillCircle(0, 25, 4).strokeCircle(0, 25, 4);
  leftArm.add(leftArmShape);

  const rightArm = scene.add.container(14, -14);
  const rightArmShape = scene.add.graphics();
  rightArmShape.lineStyle(1.4, INK, 1);
  rightArmShape.fillStyle(coatMain, 1);
  rightArmShape.fillRoundedRect(-4, 0, 8, 24, 4).strokeRoundedRect(-4, 0, 8, 24, 4);
  rightArmShape.fillStyle(0xdca984, 1);
  rightArmShape.fillCircle(0, 25, 4).strokeCircle(0, 25, 4);
  rightArm.add(rightArmShape);

  // Trench coat torso
  const body = scene.add.container(0, 4);
  const coat = scene.add.graphics();
  coat.lineStyle(1.5, INK, 1);
  coat.fillStyle(coatMain, 1);
  coat.beginPath();
  if (isShe) {
    coat.moveTo(-10, -18);
    coat.lineTo(10, -18);
    coat.lineTo(17, 16);
    coat.lineTo(-17, 16);
  } else {
    coat.moveTo(-12, -18);
    coat.lineTo(12, -18);
    coat.lineTo(16, 15);
    coat.lineTo(-16, 15);
  }
  coat.closePath();
  coat.fillPath();
  coat.strokePath();

  // Coat storm flap & highlight panel
  coat.fillStyle(coatLight, 0.55);
  coat.fillRect(-3, -17, 10, 31);

  // Trench belt & brass buckle
  coat.fillStyle(0x3a2a1e, 1);
  coat.fillRect(-13, 0, 26, 4);
  coat.strokeRect(-13, 0, 26, 4);
  coat.fillStyle(0xdfae56, 1);
  coat.fillRect(-3, -0.5, 6, 5);
  coat.strokeRect(-3, -0.5, 6, 5);

  // Collar / scarf / lapels
  if (isShe) {
    coat.fillStyle(0xe8ddc2, 1);
    coat.fillRoundedRect(-9, -19, 18, 7, 3).strokeRoundedRect(-9, -19, 18, 7, 3);
    coat.fillStyle(0x4b7470, 1);
    coat.fillTriangle(-5, -13, 4, -13, -1, -2);
    coat.strokeTriangle(-5, -13, 4, -13, -1, -2);
  } else {
    coat.fillStyle(coatLight, 1);
    coat.fillTriangle(-10, -18, -1, -18, -4, -3);
    coat.strokeTriangle(-10, -18, -1, -18, -4, -3);
    coat.fillTriangle(10, -18, 1, -18, 4, -3);
    coat.strokeTriangle(10, -18, 1, -18, 4, -3);
    // Tie underneath
    coat.fillStyle(0x314a4b, 1);
    coat.fillTriangle(-2, -16, 2, -16, 0, -2);
  }

  // Ticket pin "13"
  coat.fillStyle(0xebe0c6, 1);
  coat.fillRect(5, -11, 9, 7);
  coat.strokeRect(5, -11, 9, 7);
  const pinText = scene.add
    .text(9.5, -7.5, '13', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '5px',
      color: '#2b2a25',
    })
    .setOrigin(0.5);
  body.add([coat, pinText]);

  const neck = scene.add.rectangle(0, -16, 9, 8, 0xc38b68).setStrokeStyle(1, INK);

  const head = scene.add.container(0, -30);
  const face = scene.add.graphics();
  face.lineStyle(1.4, INK, 1);

  if (isShe) {
    // Flowing bob locks behind face
    face.fillStyle(0x2a1f1c, 1);
    face.fillRoundedRect(-15, -14, 30, 32, 11).strokeRoundedRect(-15, -14, 30, 32, 11);
  }

  face.fillStyle(0xe2b18b, 1);
  face.fillRoundedRect(-12, -13, 24, 27, 10).strokeRoundedRect(-12, -13, 24, 27, 10);
  // Warm cheek tint
  face.fillStyle(0xd48d72, 0.35);
  face.fillEllipse(-6, 4, 5, 3);
  face.fillEllipse(6, 4, 5, 3);
  // Ear
  face.fillStyle(0xc99472, 1);
  face.fillEllipse(12, 1, 4, 7).strokeEllipse(12, 1, 4, 7);

  if (isShe) {
    face.fillStyle(0x2a1f1c, 1);
    face.beginPath();
    face.moveTo(-14, -4);
    face.lineTo(-13, -15);
    face.lineTo(13, -15);
    face.lineTo(14, -2);
    face.lineTo(10, -7);
    face.lineTo(3, -10);
    face.lineTo(-6, -5);
    face.lineTo(-10, -8);
    face.closePath();
    face.fillPath();
    face.strokePath();
    // Brass hair clip
    face.fillStyle(0xe2a550, 1);
    face.fillRect(-10, -9, 5, 2.5);
  } else {
    face.fillStyle(0x262423, 1);
    face.beginPath();
    face.moveTo(-13, -6);
    face.lineTo(-12, -16);
    face.lineTo(12, -16);
    face.lineTo(13, -5);
    face.lineTo(7, -10);
    face.lineTo(3, -3);
    face.lineTo(-1, -9);
    face.lineTo(-5, -3);
    face.lineTo(-9, -9);
    face.closePath();
    face.fillPath();
    face.strokePath();
  }

  // Expressive eyes (sclera + pupil)
  const leftBrow = scene.add.rectangle(-5, -4, 6, 1.5, 0x3b2c25);
  const rightBrow = scene.add.rectangle(5, -4, 6, 1.5, 0x3b2c25);
  const leftEyeWhite = scene.add.ellipse(-5, 0.5, 5, 4.5, 0xf7f2e6);
  const rightEyeWhite = scene.add.ellipse(5, 0.5, 5, 4.5, 0xf7f2e6);
  const leftEye = scene.add.ellipse(-4.5, 0.5, 2.8, 3, 0x1c2224);
  const rightEye = scene.add.ellipse(5.5, 0.5, 2.8, 3, 0x1c2224);
  const mouth = scene.add.graphics();

  const drawMouth = (expr) => {
    mouth.clear();
    mouth.lineStyle(1.4, isShe ? 0x8f4c43 : 0x72493e, 1);
    if (expr === 'surprised') {
      mouth.strokeCircle(0, 7.5, 2.3);
    } else if (expr === 'relieved') {
      mouth.beginPath();
      mouth.arc(0, 5.5, 3.8, 0.15, Math.PI - 0.15, false);
      mouth.strokePath();
    } else {
      mouth.beginPath();
      mouth.moveTo(-3.5, 7.5);
      mouth.lineTo(3.5, 7.5);
      mouth.strokePath();
    }
  };
  drawMouth('neutral');

  head.add([
    face,
    leftBrow,
    rightBrow,
    leftEyeWhite,
    rightEyeWhite,
    leftEye,
    rightEye,
    mouth,
  ]);
  root.add([shadow, leftLeg, rightLeg, leftArm, rightArm, neck, body, head]);

  // Subtle hair gloss highlight & soft chin shadow
  const hairSheen = scene.add.arc(-2, -11, 8, Math.PI * 1.15, Math.PI * 1.85, false, 0xffffff, 0.14);
  head.add(hairSheen);

  let currentExpr = 'neutral';
  let walkPhase = 0;
  let idleTime = 0;
  let isSeated = false;

  // Periodic natural eyelid blink for player
  scene.time.addEvent({
    delay: 3600,
    loop: true,
    callback: () => {
      if (!root.scene) return;
      scene.tweens.add({
        targets: [leftEyeWhite, rightEyeWhite, leftEye, rightEye],
        scaleY: 0.14,
        duration: 65,
        yoyo: true,
        ease: 'Sine.easeInOut',
      });
    },
  });

  return {
    container: root,
    setSeated(seated) {
      isSeated = Boolean(seated);
      shadow.setVisible(!isSeated);
      leftLeg.y = isSeated ? 9 : 11;
      rightLeg.y = isSeated ? 9 : 11;
      leftLeg.scaleY = isSeated ? 0.55 : 1;
      rightLeg.scaleY = isSeated ? 0.55 : 1;
      leftLeg.rotation = isSeated ? -0.15 : 0;
      rightLeg.rotation = isSeated ? 0.15 : 0;
    },
    setExpression(expr) {
      currentExpr = expr;
      leftBrow.setAngle(expr === 'focused' ? 10 : 0);
      rightBrow.setAngle(expr === 'focused' ? -10 : 0);
      if (expr === 'focused') {
        leftEye.setSize(2.8, 2);
        rightEye.setSize(2.8, 2);
      } else if (expr === 'surprised') {
        leftEye.setSize(3.5, 4);
        rightEye.setSize(3.5, 4);
      } else if (expr === 'relieved') {
        leftEye.setSize(3.2, 1.5);
        rightEye.setSize(3.2, 1.5);
      } else {
        leftEye.setSize(2.8, 3);
        rightEye.setSize(2.8, 3);
      }
      drawMouth(expr);
    },
    updateAnimation(dt, { moving, direction, interacting }) {
      root.scaleX = (direction === 'left' ? -1 : 1) * scale;
      pinText.scaleX = direction === 'left' ? -1 : 1;

      if (moving && !isSeated) {
        walkPhase += dt * 11;
        const swing = Math.sin(walkPhase) * 0.42;
        leftLeg.rotation = swing;
        rightLeg.rotation = -swing;
        leftArm.rotation = -swing * 0.85;
        rightArm.rotation = swing * 0.85;
        body.y = 4 - Math.abs(Math.sin(walkPhase)) * 1.6;
        head.y = -30 + (direction === 'up' ? -1 : direction === 'down' ? 1 : 0);
        head.x = 0;
      } else {
        idleTime += dt;
        if (!isSeated) {
          leftLeg.rotation = Phaser.Math.Linear(leftLeg.rotation, 0, 0.25);
          rightLeg.rotation = Phaser.Math.Linear(rightLeg.rotation, 0, 0.25);
        }
        leftArm.rotation = Phaser.Math.Linear(leftArm.rotation, isSeated ? -0.18 : 0, 0.25);
        rightArm.rotation = interacting
          ? -0.95 + Math.sin(idleTime * 5) * 0.2
          : Phaser.Math.Linear(rightArm.rotation, isSeated ? 0.18 : 0, 0.25);
        body.y = isSeated ? 6 : 4;
        body.scaleY = 1 + Math.sin(idleTime * 2) * 0.018;
        const look = Math.sin(idleTime * 0.9) > 0.75 ? 1.5 : 0;
        head.x = interacting ? 2 : look;
        head.y = (isSeated ? -28 : -30) + (direction === 'up' ? -1 : direction === 'down' ? 1 : 0);
      }
      void currentExpr;
    },
  };
}

/**
 * Renders expressive, hand-inked 2D NPCs with distinct variants:
 * 'gamer' | 'newspaper' | 'beanie' | 'receptionist' | 'phone' | 'worker' | 'stranger' | 'reader' | 'cooler_guest' | default.
 */
export function createNpcSprite(scene, npc) {
  const root = scene.add.container(npc.x, npc.y);
  root.setScale(npc.scale || 0.92);

  const variant = npc.variant || 'default';
  const isSeated = Boolean(npc.seated);
  const shadow = scene.add.ellipse(0, 22, 34, 9, 0x0a0d0d, 0.42).setVisible(!isSeated);

  const bodyContainer = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.lineStyle(1.4, INK, 1);

  let legLeftG = null;
  let legRightG = null;

  // Body & legs tailored to each variant
  if (variant === 'gamer') {
    // Teenager in blue-slate hoodie + sneakers
    g.fillStyle(0x28353c, 1);
    g.fillRoundedRect(-10, 10, 7, 10, 2).strokeRoundedRect(-10, 10, 7, 10, 2);
    g.fillRoundedRect(3, 10, 7, 10, 2).strokeRoundedRect(3, 10, 7, 10, 2);
    g.fillStyle(0x4b708b, 1);
    g.fillRoundedRect(-14, -14, 28, 27, 7).strokeRoundedRect(-14, -14, 28, 27, 7);
    g.fillStyle(0x3a586e, 1);
    g.fillRoundedRect(-8, 1, 16, 8, 2).strokeRoundedRect(-8, 1, 16, 8, 2);
    g.lineStyle(1.2, 0xe8ddc2, 1);
    g.lineBetween(-3, -13, -3, -5);
    g.lineBetween(3, -13, 3, -5);
  } else if (variant === 'newspaper') {
    // Elderly man in warm tweed cardigan & vest
    g.fillStyle(0x3b352d, 1);
    g.fillRoundedRect(-10, 10, 7, 10, 2).strokeRoundedRect(-10, 10, 7, 10, 2);
    g.fillRoundedRect(3, 10, 7, 10, 2).strokeRoundedRect(3, 10, 7, 10, 2);
    g.fillStyle(0x8c7b63, 1);
    g.fillRoundedRect(-14, -14, 28, 27, 7).strokeRoundedRect(-14, -14, 28, 27, 7);
    g.fillStyle(0xe2d7bc, 1);
    g.fillTriangle(-4, -14, 4, -14, 0, -2);
    g.fillStyle(0xa65037, 1);
    g.fillRect(-1.5, -11, 3, 9);
  } else if (variant === 'beanie') {
    // Relaxed quirky character in striped sweater & patterned pants
    g.fillStyle(0xc67848, 1);
    g.fillRoundedRect(-11, 10, 8, 11, 3).strokeRoundedRect(-11, 10, 8, 11, 3);
    g.fillRoundedRect(3, 10, 8, 11, 3).strokeRoundedRect(3, 10, 8, 11, 3);
    g.fillStyle(0xe8ddc2, 0.9);
    g.fillCircle(-7, 15, 1.4);
    g.fillCircle(7, 16, 1.4);
    g.fillStyle(0x4c6e62, 1);
    g.fillRoundedRect(-13, -14, 26, 26, 7).strokeRoundedRect(-13, -14, 26, 26, 7);
    g.fillStyle(0xd9b166, 1);
    g.fillRect(-12, -5, 24, 3);
    g.fillRect(-12, 2, 24, 3);
  } else if (variant === 'phone') {
    // Iris: warm terracotta cardigan, cream blouse, teal scarf & trousers
    g.fillStyle(0x28363a, 1);
    g.fillRoundedRect(-10, 10, 7, 10, 2).strokeRoundedRect(-10, 10, 7, 10, 2);
    g.fillRoundedRect(3, 10, 7, 10, 2).strokeRoundedRect(3, 10, 7, 10, 2);
    g.fillStyle(0xc97b54, 1);
    g.fillRoundedRect(-13, -14, 26, 26, 7).strokeRoundedRect(-13, -14, 26, 26, 7);
    g.fillStyle(0xefe4cd, 1);
    g.fillRoundedRect(-4, -13, 8, 22, 2);
    g.fillStyle(0x4b7470, 1);
    g.fillRoundedRect(-10, -15, 20, 7, 3).strokeRoundedRect(-10, -15, 20, 7, 3);
  } else if (variant === 'reader') {
    // Ambient guest in mustard knit cardigan
    g.fillStyle(0x2e2a26, 1);
    g.fillRoundedRect(-9, 10, 7, 10, 2).strokeRoundedRect(-9, 10, 7, 10, 2);
    g.fillRoundedRect(2, 10, 7, 10, 2).strokeRoundedRect(2, 10, 7, 10, 2);
    g.fillStyle(0xc79246, 1);
    g.fillRoundedRect(-13, -14, 26, 26, 7).strokeRoundedRect(-13, -14, 26, 26, 7);
    g.fillStyle(0xdfd5bc, 1);
    g.fillTriangle(-4, -14, 4, -14, 0, -4);
  } else if (variant === 'worker') {
    // Morrow: maintenance canvas coveralls, utility belt, brass buckle, wrench/clipboard
    g.fillStyle(0x2c3336, 1);
    g.fillRoundedRect(-10, 10, 8, 12, 2).strokeRoundedRect(-10, 10, 8, 12, 2);
    g.fillRoundedRect(2, 10, 8, 12, 2).strokeRoundedRect(2, 10, 8, 12, 2);
    g.fillStyle(0x475e56, 1);
    g.fillRoundedRect(-14, -14, 28, 27, 6).strokeRoundedRect(-14, -14, 28, 27, 6);
    // High-vis ochre vest & utility pockets
    g.fillStyle(0xc99649, 1);
    g.fillRoundedRect(-12, -13, 24, 21, 4).strokeRoundedRect(-12, -13, 24, 21, 4);
    g.fillStyle(0x3a2a1e, 1);
    g.fillRect(-13, 4, 26, 4);
    g.strokeRect(-13, 4, 26, 4);
    g.fillStyle(0xdfae56, 1);
    g.fillRect(-3, 3.5, 6, 5);
  } else if (variant === 'stranger') {
    // The Stranger: animated walking legs + long charcoal-sage coat + upturned collar
    legLeftG = scene.add.graphics().setPosition(-6, 10);
    legLeftG.lineStyle(1.4, INK, 1).fillStyle(0x1f282a, 1);
    legLeftG.fillRoundedRect(-3.5, 0, 7, 13, 2).strokeRoundedRect(-3.5, 0, 7, 13, 2);
    legRightG = scene.add.graphics().setPosition(6, 10);
    legRightG.lineStyle(1.4, INK, 1).fillStyle(0x1f282a, 1);
    legRightG.fillRoundedRect(-3.5, 0, 7, 13, 2).strokeRoundedRect(-3.5, 0, 7, 13, 2);
    bodyContainer.add([legLeftG, legRightG]);

    g.fillStyle(0x52645d, 1);
    g.beginPath();
    g.moveTo(-12, -14);
    g.lineTo(12, -14);
    g.lineTo(15, 14);
    g.lineTo(-15, 14);
    g.closePath();
    g.fillPath();
    g.strokePath();
    // Upturned scarf & collar
    g.fillStyle(0x273536, 1);
    g.fillRoundedRect(-10, -16, 20, 7, 3).strokeRoundedRect(-10, -16, 20, 7, 3);
    g.fillStyle(0xd99b52, 0.85);
    g.fillRect(4, -7, 6, 3);
  } else if (variant === 'receptionist') {
    // Receptionist wearing burgundy vest over crisp blouse + golden nametag
    g.fillStyle(0xebe3d1, 1);
    g.fillRoundedRect(-13, -14, 26, 28, 6).strokeRoundedRect(-13, -14, 26, 28, 6);
    g.fillStyle(0x7c453a, 1);
    g.fillRoundedRect(-11, -13, 22, 26, 4).strokeRoundedRect(-11, -13, 22, 26, 4);
    g.fillStyle(0xebe3d1, 1);
    g.fillTriangle(-5, -14, 5, -14, 0, -3);
    g.fillStyle(0xdfae56, 1);
    g.fillRect(4, -7, 5, 3);
  } else {
    // Default / ambient cooler guest illustrated coat
    g.fillStyle(0x242e30, 1);
    g.fillRoundedRect(-9, 10, 7, 11, 2).strokeRoundedRect(-9, 10, 7, 11, 2);
    g.fillRoundedRect(2, 10, 7, 11, 2).strokeRoundedRect(2, 10, 7, 11, 2);
    g.fillStyle(npc.color || 0x5c7c85, 1);
    g.beginPath();
    g.moveTo(-11, -13);
    g.lineTo(11, -13);
    g.lineTo(14, 15);
    g.lineTo(-14, 15);
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.fillStyle(0xe8ddc2, 0.75);
    g.fillTriangle(-4, -13, 4, -13, 0, -3);
  }

  // Head + face + expressive features (layered: face skin -> eyes -> hair/hats/glasses)
  const headContainer = scene.add.container(0, -27);
  const headFaceG = scene.add.graphics();
  headFaceG.lineStyle(1.4, INK, 1);

  if (variant === 'phone' || variant === 'reader') {
    headFaceG.fillStyle(variant === 'phone' ? 0x3b2219 : 0x4f3524, 1);
    headFaceG.fillRoundedRect(-14, -14, 28, 28, 10).strokeRoundedRect(-14, -14, 28, 28, 10);
  }

  headFaceG.fillStyle(variant === 'newspaper' ? 0xd9b394 : 0xd6a47e, 1);
  headFaceG.fillRoundedRect(-11, -13, 22, 24, 9).strokeRoundedRect(-11, -13, 22, 24, 9);

  // Subtle cheeks & nose shadow
  headFaceG.fillStyle(0xc87d65, 0.35);
  headFaceG.fillEllipse(-6, 4, 4, 2.5);
  headFaceG.fillEllipse(6, 4, 4, 2.5);
  headFaceG.fillStyle(0xb98562, 0.45);
  headFaceG.fillEllipse(0, 2.5, 2.6, 2.2);

  // Animated expressive NPC eyes
  const npcEyeWhiteL = scene.add.ellipse(-4.2, -1, 4.2, 3.6, 0xf7f2e6);
  const npcEyeWhiteR = scene.add.ellipse(4.2, -1, 4.2, 3.6, 0xf7f2e6);
  const npcPupilL = scene.add.circle(-4, -1, 1.65, 0x1c2224);
  const npcPupilR = scene.add.circle(4, -1, 1.65, 0x1c2224);

  const headG = scene.add.graphics();
  headG.lineStyle(1.4, INK, 1);

  scene.time.addEvent({
    delay: 3200 + Math.floor(Math.random() * 2400),
    loop: true,
    callback: () => {
      if (!headContainer.scene) return;
      scene.tweens.add({
        targets: [npcEyeWhiteL, npcEyeWhiteR, npcPupilL, npcPupilR],
        scaleY: 0.15,
        duration: 60,
        yoyo: true,
      });
    },
  });

  if (variant === 'gamer') {
    headG.fillStyle(0x28211f, 1);
    headG.fillRoundedRect(-12, -15, 24, 9, 4).strokeRoundedRect(-12, -15, 24, 9, 4);
    headG.fillStyle(0xcf7447, 1);
    headG.fillRoundedRect(-11, -17, 22, 7, 4).strokeRoundedRect(-11, -17, 22, 7, 4);
  } else if (variant === 'newspaper') {
    headG.fillStyle(0xc9c4b8, 1);
    headG.fillRoundedRect(-12, -14, 24, 8, 4).strokeRoundedRect(-12, -14, 24, 8, 4);
    headG.lineStyle(1.3, 0x2b2926, 1);
    headG.strokeCircle(-4.5, -1, 3.8);
    headG.strokeCircle(4.5, -1, 3.8);
    headG.lineBetween(-0.7, -1, 0.7, -1);
    headG.fillStyle(0xbab4a7, 1);
    headG.fillRoundedRect(-5, 4, 10, 3, 1.5);
  } else if (variant === 'beanie') {
    headG.fillStyle(0xd8a63c, 1);
    headG.fillRoundedRect(-12, -18, 24, 12, 6).strokeRoundedRect(-12, -18, 24, 12, 6);
    headG.fillStyle(0xb58425, 1);
    headG.fillRoundedRect(-13, -10, 26, 5, 2).strokeRoundedRect(-13, -10, 26, 5, 2);
  } else if (variant === 'phone') {
    headG.fillStyle(0x3b2219, 1);
    headG.fillRoundedRect(-12, -15, 24, 9, 4).strokeRoundedRect(-12, -15, 24, 9, 4);
    headG.fillStyle(0xe2a550, 1);
    headG.fillRect(-9, -8, 4, 2);
  } else if (variant === 'reader') {
    headG.fillStyle(0x4f3524, 1);
    headG.fillCircle(0, -16, 5.5).strokeCircle(0, -16, 5.5);
    headG.fillRoundedRect(-12, -14, 24, 8, 4).strokeRoundedRect(-12, -14, 24, 8, 4);
  } else if (variant === 'worker') {
    headG.fillStyle(0x475e56, 1);
    headG.fillRoundedRect(-12, -17, 24, 10, 5).strokeRoundedRect(-12, -17, 24, 10, 5);
    headG.fillStyle(0x354741, 1);
    headG.fillRoundedRect(-11, -10, 24, 4, 2).strokeRoundedRect(-11, -10, 24, 4, 2);
  } else if (variant === 'stranger') {
    headG.fillStyle(0x232d2f, 1);
    headG.fillRoundedRect(-10, -21, 20, 11, 4).strokeRoundedRect(-10, -21, 20, 11, 4);
    headG.fillStyle(0xcf8c4a, 1);
    headG.fillRect(-10, -13, 20, 3);
    headG.fillStyle(0x1f2829, 1);
    headG.fillRoundedRect(-15, -11, 30, 4, 2).strokeRoundedRect(-15, -11, 30, 4, 2);
  } else if (variant === 'receptionist') {
    headG.fillStyle(0x2e1f1c, 1);
    headG.fillCircle(0, -16, 6).strokeCircle(0, -16, 6);
    headG.fillRoundedRect(-12, -14, 24, 9, 5).strokeRoundedRect(-12, -14, 24, 9, 5);
    headG.lineStyle(1.2, 0x2b2926, 1);
    headG.strokeRect(-8, -3.5, 6.5, 4.5);
    headG.strokeRect(1.5, -3.5, 6.5, 4.5);
  } else {
    headG.fillStyle(npc.hairColor || 0x332925, 1);
    headG.fillRoundedRect(-11, -15, 22, 10, { tl: 9, tr: 9, bl: 2, br: 2 });
    headG.strokeRoundedRect(-11, -15, 22, 10, { tl: 9, tr: 9, bl: 2, br: 2 });
  }
  headContainer.add([headFaceG, npcEyeWhiteL, npcEyeWhiteR, npcPupilL, npcPupilR, headG]);

  bodyContainer.add([g, headContainer]);

  // Variant-specific interactive props & idle animations
  if (variant === 'gamer') {
    const consoleObj = scene.add.container(0, 4);
    const cg = scene.add.graphics();
    cg.lineStyle(1.2, INK, 1);
    cg.fillStyle(0x232d30, 1).fillRoundedRect(-9, -6, 18, 11, 2).strokeRoundedRect(-9, -6, 18, 11, 2);
    cg.fillStyle(0x7cd4a6, 1).fillRect(-6, -4, 12, 7);
    consoleObj.add(cg);
    const glow = scene.add.ellipse(0, -8, 20, 14, 0x7cd4a6, 0.2);
    bodyContainer.add([glow, consoleObj]);
    scene.tweens.add({
      targets: glow,
      alpha: { from: 0.12, to: 0.34 },
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  } else if (variant === 'newspaper') {
    const paper = scene.add.container(0, 4);
    const pg = scene.add.graphics();
    pg.lineStyle(1.3, INK, 1);
    pg.fillStyle(0xe8dfc8, 1).fillRoundedRect(-14, -10, 28, 20, 2).strokeRoundedRect(-14, -10, 28, 20, 2);
    pg.lineStyle(1, 0x7b7568, 0.8);
    pg.lineBetween(0, -9, 0, 9);
    pg.lineBetween(-11, -5, -3, -5);
    pg.lineBetween(3, -5, 11, -5);
    pg.lineBetween(-11, 0, -3, 0);
    pg.lineBetween(3, 0, 11, 0);
    paper.add(pg);
    bodyContainer.add(paper);
    scene.tweens.add({
      targets: paper,
      angle: { from: -2, to: 2 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  } else if (variant === 'phone') {
    const phone = scene.add.container(4, 2);
    const ph = scene.add.graphics();
    ph.lineStyle(1.2, INK, 1);
    ph.fillStyle(0x21292b, 1).fillRoundedRect(-5, -8, 10, 15, 2).strokeRoundedRect(-5, -8, 10, 15, 2);
    ph.fillStyle(0x8bc9d9, 1).fillRect(-3.5, -6, 7, 11);
    const screenGlow = scene.add.ellipse(4, -3, 16, 16, 0x8bc9d9, 0.22);
    phone.add(ph);
    bodyContainer.add([screenGlow, phone]);
    scene.tweens.add({
      targets: screenGlow,
      alpha: { from: 0.1, to: 0.3 },
      duration: 1100,
      yoyo: true,
      repeat: -1,
    });
    scene.tweens.add({
      targets: headContainer,
      angle: { from: -2, to: 3 },
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  } else if (variant === 'reader') {
    const book = scene.add.container(0, 4);
    const bk = scene.add.graphics();
    bk.lineStyle(1.2, INK, 1);
    bk.fillStyle(0x914635, 1).fillRoundedRect(-11, -7, 22, 14, 2).strokeRoundedRect(-11, -7, 22, 14, 2);
    bk.fillStyle(0xf1e8d2, 1).fillRect(-9, -5, 8, 10).fillRect(1, -5, 8, 10);
    book.add(bk);
    bodyContainer.add(book);
    scene.tweens.add({
      targets: book,
      y: { from: 4, to: 3 },
      duration: 1700,
      yoyo: true,
      repeat: -1,
    });
  } else if (variant === 'worker') {
    // Clipboard & wrench prop + subtle glance toward cabinet
    const board = scene.add.graphics();
    board.lineStyle(1.2, INK, 1);
    board.fillStyle(0x8e6742, 1).fillRoundedRect(8, -2, 10, 14, 2).strokeRoundedRect(8, -2, 10, 14, 2);
    board.fillStyle(0xe8dfc8, 1).fillRect(9.5, 0, 7, 10);
    bodyContainer.add(board);
    scene.tweens.add({
      targets: headContainer,
      x: { from: -1, to: 1.5 },
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  } else if (variant === 'stranger') {
    scene.tweens.add({
      targets: bodyContainer,
      scaleY: { from: 1, to: 1.02 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  } else if (variant === 'beanie') {
    bodyContainer.setAngle(-5);
    scene.tweens.add({
      targets: bodyContainer,
      angle: { from: -5, to: -2 },
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  } else if (variant === 'receptionist') {
    const penHand = scene.add.circle(8, 2, 3.5, 0xd6a47e).setStrokeStyle(1, INK);
    bodyContainer.add(penHand);
    scene.tweens.add({
      targets: penHand,
      x: { from: 6, to: 11 },
      y: { from: 1, to: 3 },
      duration: 420,
      yoyo: true,
      repeat: -1,
    });
    scene.tweens.add({
      targets: headContainer,
      y: { from: -26, to: -29 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      repeatDelay: 1200,
    });
  } else if (variant === 'cooler_guest') {
    // Holding tiny water cup + checking wall clock
    const cup = scene.add.graphics();
    cup.lineStyle(1, INK, 1);
    cup.fillStyle(0xe8eff2, 1).fillRect(9, -1, 6, 8).strokeRect(9, -1, 6, 8);
    cup.fillStyle(0x7ac3df, 1).fillRect(10, 0, 4, 3);
    bodyContainer.add(cup);
    scene.tweens.add({
      targets: headContainer,
      x: { from: -1.5, to: 1 },
      duration: 2600,
      yoyo: true,
      repeat: -1,
    });
  } else {
    scene.tweens.add({
      targets: bodyContainer,
      scaleY: { from: 1, to: 1.02 },
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  const dotContainer = scene.add.container(0, -84).setVisible(false);
  const dotBg = scene.add.circle(0, 0, 9, 0xcf7447).setStrokeStyle(1.2, INK);
  const dotTxt = scene.add
    .text(0, 0, '!', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '11px',
      color: '#ffffff',
    })
    .setOrigin(0.5);
  dotContainer.add([dotBg, dotTxt]);

  const labelContainer = scene.add.container(0, -64).setAlpha(0);
  const labelBg = scene.add.rectangle(0, 0, 108, 24, 0x101b1d, 0.9);
  labelBg.setStrokeStyle(1, 0x4b5b54, 0.8);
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

  root.add([shadow, bodyContainer, labelContainer, dotContainer]);

  scene.tweens.add({
    targets: dotContainer,
    y: -88,
    duration: 500,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  if (typeof npc.onClick === 'function') {
    const hitZone = scene.add
      .zone(0, -10, 44, 68)
      .setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', () => npc.onClick(npc.id));
    root.add(hitZone);
  }

  let walkCycle = 0;

  return {
    container: root,
    setActive(active) {
      dotContainer.setVisible(active);
      labelContainer.setAlpha(active ? 1 : 0);
    },
    setWalking(isMoving, dt = 0.016, dir = 1) {
      bodyContainer.scaleX = dir < 0 ? -1 : 1;
      if (legLeftG && legRightG) {
        if (isMoving) {
          walkCycle += dt * 10;
          const swing = Math.sin(walkCycle) * 0.4;
          legLeftG.rotation = swing;
          legRightG.rotation = -swing;
          bodyContainer.y = -Math.abs(Math.sin(walkCycle)) * 1.4;
        } else {
          legLeftG.rotation = 0;
          legRightG.rotation = 0;
          bodyContainer.y = 0;
        }
      }
    },
  };
}
