import Phaser from 'phaser';
import { playSound } from '../audio/soundEngine.js';
import {
  ATMOSPHERIC_EVENTS,
  isPointBlocked,
  NPC_DATA,
  pctX,
  pctY,
  pxToPctX,
  pxToPctY,
  resolveChoiceAction,
  resolveNpcTalk,
  resolveObjectInteraction,
  ROOM_HEIGHT,
  ROOM_OBJECTS,
  ROOM_WIDTH,
  STRANGER_CONFIG,
} from '../data/roomData.js';
import { createNpcSprite, createPlayerSprite } from '../entities/CharacterRenderer.js';
import { buildWaitingRoom } from '../objects/RoomBuilder.js';
import { CLUE_ORDER, formatTime, gameState, HINTS, PALETTE } from '../state/gameState.js';
import { RoomOverlays } from '../ui/RoomOverlays.js';

/**
 * Main interactive Phaser 3 scene porting the "room" phase, objects, NPCs, HUD, and puzzles.
 */
export default class WaitingRoomScene extends Phaser.Scene {
  constructor() {
    super({ key: 'WaitingRoomScene' });
  }

  create() {
    if (gameState.ticket.number === 0) {
      this.scene.start('TicketMachineScene');
      return;
    }

    this.playerPct = { x: 52, y: 84 };
    this.velocity = { x: 0, y: 0 };
    this.direction = 'down';
    this.lastStepAt = 0;
    this.nearbyObject = null;
    this.nearbyNpc = null;
    this.strangerMoving = false;
    this.strangerDir = 1;

    this.roomControllers = buildWaitingRoom(this, (id) => this.interactWithObject(id));

    // Create interactive investigative NPCs (fixed + patrolling Stranger)
    this.npcs = NPC_DATA.map((data) => ({
      ...data,
      sprite: createNpcSprite(this, {
        ...data,
        x: pctX(data.x),
        y: pctY(data.y),
        onClick: (id) => this.talkToNpc(id),
      }),
    }));

    this.strangerState = { ...STRANGER_CONFIG };
    this.strangerSprite = createNpcSprite(this, {
      ...this.strangerState,
      x: pctX(this.strangerState.x),
      y: pctY(this.strangerState.y),
      onClick: (id) => this.talkToNpc(id),
    });
    this.npcs.push({
      ...this.strangerState,
      sprite: this.strangerSprite,
    });

    // Ambient waiting-room visitors for lively atmosphere (purely environmental)
    const ambientReader = createNpcSprite(this, {
      id: 'ambient-reader',
      name: 'Visitor',
      role: 'READING',
      x: pctX(36.9),
      y: pctY(58.0),
      variant: 'reader',
      seated: true,
      scale: 0.9,
    });
    ambientReader.container.setDepth(78);

    const ambientCooler = createNpcSprite(this, {
      id: 'ambient-cooler',
      name: 'Visitor',
      role: 'WAITING',
      x: pctX(84.4),
      y: pctY(58.8),
      variant: 'cooler_guest',
      color: 0x5c7c85,
      scale: 0.9,
    });
    ambientCooler.container.setDepth(20 + 59);

    this.playerSprite = createPlayerSprite(
      this,
      pctX(this.playerPct.x),
      pctY(this.playerPct.y),
      1,
      gameState.characterGender
    );

    this.createHud();
    this.createInteractionPrompt();
    this.createEventBanner();

    this.overlays = new RoomOverlays(this, {
      onDialogueChoice: (action) => this.handleChoice(action),
      onStateChanged: () => this.refreshHud(),
      onSettingsChanged: () => {},
      onEscape: () => this.scene.start('EscapedScene'),
    });

    this.setupInput();
    this.setupTimers();
    this.refreshHud();
  }

  createHud() {
    this.hudLayer = this.add.container(0, 0).setDepth(130);

    // Top-left Ticket & Timer box
    const ticketBg = this.add
      .rectangle(58, 36, 80, 44, 0x0d1a1d, 0.88)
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
      .rectangle(174, 36, 152, 44, 0x0d1a1d, 0.88)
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

    this.hudLayer.add([
      ticketBg,
      ticketLabel,
      ticketValue,
      timeBg,
      timeLabel,
      this.timeValue,
      this.timeBar,
    ]);

    const lobbyBtn = this.add
      .rectangle(296, 36, 76, 38, 0x0d1a1d, 0.88)
      .setStrokeStyle(1, 0x667266)
      .setInteractive({ useHandCursor: true });
    const lobbyTxt = this.add
      .text(296, 36, '← LOBBY', {
        fontFamily: '"DM Mono", monospace',
        fontSize: '8.5px',
        color: '#ded4bc',
      })
      .setOrigin(0.5);
    lobbyBtn.on('pointerover', () => lobbyBtn.setStrokeStyle(1, PALETTE.amber));
    lobbyBtn.on('pointerout', () => lobbyBtn.setStrokeStyle(1, 0x667266));
    lobbyBtn.on('pointerdown', () => {
      playSound('click');
      this.scene.start('LobbyScene');
    });
    this.hudLayer.add([lobbyBtn, lobbyTxt]);

    // Top-right action buttons: Case File, Hint, Sound, Pause
    const actions = [
      { label: 'FILE', x: ROOM_WIDTH - 166, badge: true, onClick: () => this.overlays.openPanel('inventory') },
      { label: '?', x: ROOM_WIDTH - 120, onClick: () => this.showNextHint() },
      { label: 'VOL', x: ROOM_WIDTH - 74, onClick: () => this.overlays.openPanel('settings') },
      { label: 'II', x: ROOM_WIDTH - 28, onClick: () => this.overlays.openPanel('pause') },
    ];

    actions.forEach((act) => {
      const btn = this.add
        .rectangle(act.x, 36, 40, 38, 0x0d1a1d, 0.88)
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

      this.hudLayer.add([btn, txt]);

      if (act.badge) {
        const badgeCircle = this.add.circle(act.x + 15, 22, 7.5, PALETTE.orange);
        this.inventoryBadge = this.add
          .text(act.x + 15, 22, '0', {
            fontFamily: '"DM Mono", monospace',
            fontSize: '7.5px',
            color: '#ffffff',
          })
          .setOrigin(0.5);
        this.hudLayer.add([badgeCircle, this.inventoryBadge]);
      }
    });

    // Bottom-left Case File 4-clue strip
    const stripBg = this.add
      .rectangle(94, ROOM_HEIGHT - 28, 152, 28, 0x0c191b, 0.88)
      .setStrokeStyle(1, 0x4b5b54);
    const stripLabel = this.add.text(28, ROOM_HEIGHT - 33, 'CASE FILE', {
      fontFamily: '"DM Mono", monospace',
      fontSize: '7px',
      color: PALETTE.creamHex,
    });
    this.hudLayer.add([stripBg, stripLabel]);

    this.clueBoxes = CLUE_ORDER.map((clueId, idx) => {
      const bx = 98 + idx * 20;
      const by = ROOM_HEIGHT - 28;
      const box = this.add.rectangle(bx, by, 16, 16, 0x0c191b).setStrokeStyle(1, 0x5c675f);
      const txt = this.add
        .text(bx, by, '?', {
          fontFamily: '"DM Mono", monospace',
          fontSize: '8px',
          color: '#69726a',
        })
        .setOrigin(0.5);
      this.hudLayer.add([box, txt]);
      return { clueId, idx, box, txt };
    });
  }

  createInteractionPrompt() {
    this.promptContainer = this.add
      .container(ROOM_WIDTH / 2, ROOM_HEIGHT - 44)
      .setDepth(135)
      .setVisible(false);

    this.promptBg = this.add
      .rectangle(0, 0, 230, 30, 0x142327, 0.92)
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
      .text(12, 0, 'INSPECT', {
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
  }

  createEventBanner() {
    this.eventText = this.add
      .text(ROOM_WIDTH / 2, 92, '', {
        fontFamily: '"Newsreader", Georgia, serif',
        fontSize: '17px',
        color: '#dcb071',
        letterSpacing: 2,
      })
      .setOrigin(0.5)
      .setDepth(125)
      .setAlpha(0);

    this.flickerOverlay = this.add
      .rectangle(ROOM_WIDTH / 2, ROOM_HEIGHT / 2, ROOM_WIDTH, ROOM_HEIGHT, 0x090705, 0)
      .setDepth(120);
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
      const k = event.key.toLowerCase();
      if (this.overlays.activePanel === 'keypad') {
        this.overlays.handleKeyDown(event.key);
        if (event.key !== 'Escape') return;
      }

      if (k === 'escape') {
        if (this.overlays.isOpen()) {
          playSound('click');
          this.overlays.closeAll();
        }
        return;
      }

      if ((k === 'e' || k === 'enter') && !event.repeat && !this.overlays.isOpen()) {
        this.triggerNearbyInteract();
      }
    });
  }

  setupTimers() {
    // Wait countdown timer (1 second)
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

    // Stranger patrol along the back walkway (pauses briefly, then walks naturally)
    const strangerEntry = this.npcs[this.npcs.length - 1];
    this.time.addEvent({
      delay: 2400,
      loop: true,
      callback: () => {
        const prevX = this.strangerState.x;
        let nextX = prevX + this.strangerDir * 3.5;
        if (nextX >= 67) {
          nextX = 67;
          this.strangerDir = -1;
        } else if (nextX <= 42) {
          nextX = 42;
          this.strangerDir = 1;
        }
        this.strangerState.x = nextX;
        this.strangerState.y = Phaser.Math.Clamp(
          this.strangerState.y + (Math.random() - 0.5) * 1.2,
          53.0,
          54.5
        );
        strangerEntry.x = this.strangerState.x;
        strangerEntry.y = this.strangerState.y;

        this.strangerMoving = true;
        this.tweens.add({
          targets: this.strangerSprite.container,
          x: pctX(this.strangerState.x),
          y: pctY(this.strangerState.y),
          duration: 900,
          ease: 'Sine.easeInOut',
          onComplete: () => {
            this.strangerMoving = false;
          },
        });
      },
    });

    // Atmospheric events every 26s
    this.time.addEvent({
      delay: 26000,
      loop: true,
      callback: () => {
        const msg = ATMOSPHERIC_EVENTS[Math.floor(Math.random() * ATMOSPHERIC_EVENTS.length)];
        this.eventText.setText(msg);
        this.tweens.killTweensOf(this.eventText);
        this.eventText.setAlpha(0);
        this.tweens.add({
          targets: this.eventText,
          alpha: 1,
          duration: 450,
          yoyo: true,
          hold: 1900,
        });

        if (Math.random() > 0.45) {
          this.tweens.add({
            targets: this.flickerOverlay,
            alpha: { from: 0.55, to: 0 },
            duration: 180,
            repeat: 2,
          });
        }
      },
    });
  }

  update(_time, deltaMs) {
    const dt = Math.min(deltaMs / 1000, 0.033);
    const blockedByUi = this.overlays.isOpen();

    this.strangerSprite?.setWalking?.(this.strangerMoving && !blockedByUi, dt, this.strangerDir);

    let inputX = 0;
    let inputY = 0;
    if (!blockedByUi) {
      if (this.cursors.left.isDown || this.wasd.left.isDown) inputX -= 1;
      if (this.cursors.right.isDown || this.wasd.right.isDown) inputX += 1;
      if (this.cursors.up.isDown || this.wasd.up.isDown) inputY -= 1;
      if (this.cursors.down.isDown || this.wasd.down.isDown) inputY += 1;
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

    const moving = Math.hypot(this.velocity.x, this.velocity.y) > 0.25 && !blockedByUi;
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
      if (!isPointBlocked(nextX, this.playerPct.y)) {
        this.playerPct.x = nextX;
      }
      const nextY = Phaser.Math.Clamp(this.playerPct.y + dy, 52, 88);
      if (!isPointBlocked(this.playerPct.x, nextY)) {
        this.playerPct.y = nextY;
      }

      if (this.time.now - this.lastStepAt > 330) {
        playSound('step');
        this.lastStepAt = this.time.now;
      }
    }

    const px = pctX(this.playerPct.x);
    const py = pctY(this.playerPct.y);
    this.playerSprite.container.setPosition(px, py);
    this.playerSprite.container.setDepth(20 + Math.round(this.playerPct.y));
    this.playerSprite.updateAnimation(dt, {
      moving,
      direction: this.direction,
      interacting: this.overlays.hasScene,
    });

    // Update NPC depths and find nearest NPC / Object
    this.nearbyNpc = null;
    this.npcs.forEach((npc) => {
      const npcPctX = npc.id === 'stranger' ? pxToPctX(npc.sprite.container.x) : npc.x;
      const npcPctY = npc.id === 'stranger' ? pxToPctY(npc.sprite.container.y) : npc.y;
      npc.sprite.container.setDepth(20 + Math.round(npcPctY));
      const dist = Math.hypot(this.playerPct.x - npcPctX, this.playerPct.y - npcPctY);
      const isNear = dist < (npc.talkRange || 11);
      if (isNear && !this.nearbyNpc) {
        this.nearbyNpc = npc;
      }
      npc.sprite.setActive(this.nearbyNpc?.id === npc.id);
    });

    this.nearbyObject = ROOM_OBJECTS.find(
      (obj) => Math.hypot(this.playerPct.x - obj.x, this.playerPct.y - obj.y) < obj.range
    );

    const showPrompt = !blockedByUi && Boolean(this.nearbyNpc || this.nearbyObject);
    this.promptContainer.setVisible(showPrompt);
    if (showPrompt) {
      const label = this.nearbyNpc
        ? `TALK TO ${this.nearbyNpc.name.toUpperCase()}`
        : `INSPECT ${this.nearbyObject.label.toUpperCase()}`;
      this.promptText.setText(label);
      const boxWidth = Math.max(190, this.promptText.width + 64);
      this.promptBg.setSize(boxWidth, 30);
      const keyX = -boxWidth / 2 + 20;
      this.promptKeyBadge.setX(keyX);
      this.promptKeyTxt.setX(keyX);
    }
  }

  triggerNearbyInteract() {
    if (this.overlays.isOpen()) return;
    if (this.nearbyNpc) {
      this.talkToNpc(this.nearbyNpc.id);
    } else if (this.nearbyObject) {
      this.interactWithObject(this.nearbyObject.id);
    }
  }

  setPlayerExpression(expr, duration = 1500) {
    this.playerSprite.setExpression(expr);
    if (this.exprTimer) this.exprTimer.remove(false);
    if (expr !== 'relieved') {
      this.exprTimer = this.time.delayedCall(duration, () => {
        this.playerSprite.setExpression('neutral');
      });
    }
  }

  interactWithObject(id) {
    this.setPlayerExpression('focused');
    const result = resolveObjectInteraction(id);
    if (!result) return;

    if (result.effect === 'radio') {
      this.roomControllers.pulseRadio?.();
    } else if (result.effect === 'vending') {
      this.roomControllers.dispenseVendingTicket?.();
    }

    if (result.type === 'panel') {
      this.overlays.openPanel(result.panel);
    } else if (result.type === 'scene') {
      this.overlays.showDialogue(result.scene);
    }
    this.refreshHud();
  }

  talkToNpc(id) {
    const dialogue = resolveNpcTalk(id);
    if (dialogue) {
      this.overlays.showDialogue(dialogue);
    }
  }

  handleChoice(action) {
    const res = resolveChoiceAction(action);
    if (res.close) {
      this.overlays.closeDialogue();
      return;
    }
    if (res.expression) {
      this.setPlayerExpression(res.expression);
    }
    if (res.effect === 'drawer') {
      this.roomControllers.openDrawer?.();
    }
    if (res.scene) {
      this.overlays.showDialogue(res.scene);
    }
    this.refreshHud();
  }

  showNextHint() {
    const idx = gameState.hintIndex;
    this.overlays.showDialogue({
      title: `HINT ${idx + 1}`,
      text: HINTS[idx],
    });
    gameState.hintIndex = Math.min(HINTS.length - 1, idx + 1);
  }

  refreshTimer() {
    this.timeValue.setText(formatTime(gameState.remaining));
    const total = Math.max(1, gameState.ticket.minutes * 60);
    const ratio = Phaser.Math.Clamp(gameState.remaining / total, 0, 1);
    this.timeBar.width = 150 * ratio;
  }

  refreshHud() {
    this.refreshTimer();
    this.inventoryBadge.setText(String(gameState.clues.length + gameState.items.length));
    this.clueBoxes.forEach(({ clueId, idx, box, txt }) => {
      const found = gameState.clues.includes(clueId);
      box.setFillStyle(found ? PALETTE.orange : 0x0c191b);
      box.setStrokeStyle(1, found ? PALETTE.orange : 0x5c675f);
      txt.setText(found ? String(idx + 1) : '?');
      txt.setColor(found ? '#ffffff' : '#69726a');
    });
  }
}
