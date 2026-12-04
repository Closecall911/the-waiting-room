import { addClue, addDocumentFragment, addItem, formatTime, gameState } from '../state/gameState.js';
import { playSound } from '../audio/soundEngine.js';

export const ROOM_WIDTH = 960;
export const ROOM_HEIGHT = 540;

/**
 * Interactive room objects using percentage coordinates (0-100) ported from App.tsx.
 */
export const ROOM_OBJECTS = [
  { id: 'exit', label: 'EXIT 13', x: 88, y: 21, w: 8, h: 29, range: 12 },
  { id: 'clock', label: 'wrong clock', x: 68, y: 15, w: 8, h: 10, range: 13 },
  { id: 'painting', label: 'painting', x: 45, y: 14, w: 13, h: 18, range: 15 },
  { id: 'notice', label: 'notice board', x: 23, y: 17, w: 12, h: 14, range: 15 },
  { id: 'radio', label: 'radio', x: 54, y: 51, w: 9, h: 8, range: 13 },
  { id: 'books', label: 'bookshelf', x: 3, y: 23, w: 11, h: 32, range: 15 },
  { id: 'coffee', label: 'coffee machine', x: 74, y: 40, w: 10, h: 20, range: 15 },
  { id: 'cabinet', label: 'cabinet', x: 4, y: 62, w: 13, h: 24, range: 16 },
  { id: 'desk', label: 'reception desk', x: 63, y: 66, w: 28, h: 15, range: 15 },
  { id: 'window', label: 'window', x: 35, y: 8, w: 7, h: 20, range: 14 },
  { id: 'vending', label: 'queue vending machine', x: 18, y: 36, w: 7, h: 19, range: 14 },
];

/**
 * Room collision boxes in percentage coordinates (0-100) ported from App.tsx.
 */
export const OBSTACLES = [
  { x: 0, y: 0, w: 100, h: 9 },
  { x: 0, y: 90, w: 100, h: 10 },
  { x: 0, y: 0, w: 3, h: 100 },
  { x: 97, y: 0, w: 3, h: 100 },
  { x: 62, y: 66, w: 31, h: 18 },
  { x: 23, y: 55, w: 25, h: 11 },
  { x: 4, y: 62, w: 14, h: 25 },
  { x: 74, y: 39, w: 11, h: 22 },
  { x: 3, y: 22, w: 12, h: 34 },
  { x: 16, y: 35, w: 8, h: 21 },
];

export const NPC_DATA = [
  { id: 'receptionist', name: 'Ms. Vale', role: 'RECEPTION', x: 76, y: 62, color: 0xd98652 },
  { id: 'oldman', name: 'Mr. Thorne', role: 'TICKET 000', x: 28, y: 51, color: 0xa4ad8c },
  { id: 'woman', name: 'Iris', role: 'WAITING', x: 43, y: 51, color: 0xd8b389 },
  { id: 'worker', name: 'Morrow', role: 'MAINTENANCE', x: 17, y: 70, color: 0xc8994d },
];

export const STRANGER_CONFIG = {
  id: 'stranger',
  name: 'The Stranger',
  role: 'NO TICKET',
  x: 57,
  y: 39,
  color: 0x6f8177,
};

export const ATMOSPHERIC_EVENTS = [
  'THE CLOCK COUGHS ONCE.',
  'NOW SERVING: —1',
  'A CHAIR MOVES WHEN YOU BLINK.',
  'THE RADIO WHISPERS YOUR TICKET NUMBER.',
  "THE RECEPTIONIST'S SHADOW WAVES.",
];

export const KEYPAD_ERRORS = [
  'CODE DECLINED. PLEASE PANIC QUIETLY.',
  'INCORRECT. YOUR CONFIDENCE HAS BEEN FILED.',
  'THE DOOR PRETENDS NOT TO KNOW YOU.',
];

export function pctX(pct) {
  return (pct / 100) * ROOM_WIDTH;
}

export function pctY(pct) {
  return (pct / 100) * ROOM_HEIGHT;
}

export function pxToPctX(px) {
  return (px / ROOM_WIDTH) * 100;
}

export function pxToPctY(py) {
  return (py / ROOM_HEIGHT) * 100;
}

export function isPointBlocked(px, py) {
  return OBSTACLES.some(
    (o) =>
      px > o.x - 1.3 &&
      px < o.x + o.w + 1.3 &&
      py > o.y - 2.2 &&
      py < o.y + o.h + 1
  );
}

/**
 * Resolves interaction outcome for a room object id.
 * Returns { type: 'panel', panel } or { type: 'scene', scene, effect? }.
 */
export function resolveObjectInteraction(id) {
  const code = gameState.departureCode;
  playSound('click');

  switch (id) {
    case 'notice':
      addClue('notice');
      return {
        type: 'scene',
        scene: {
          title: 'NOTICE BOARD',
          text: `The mandatory notices are aggressively ordinary. Their first lines spell ORDER. Pinholes around the first notice form a clean ${code[0]}. The margin says: FIRST, POSTED.`,
          choices: [{ label: 'Take document fragment', action: 'document' }],
        },
      };
    case 'clock':
      addClue('clock');
      return {
        type: 'scene',
        scene: {
          title: 'THE UNRELIABLE CLOCK',
          text: `The second hand runs backwards, but every ${code[1]} ticks it hesitates. A brass plate reads: SECOND, MEASURED.`,
        },
      };
    case 'painting':
      addClue('painting');
      addItem('Chalk symbol');
      return {
        type: 'scene',
        scene: {
          title: 'DEPARTURES IN OIL',
          text: `The marked corridor folds into ${code[2]} impossible corners. Its crescent matches your ticket. A label reads: THIRD, PICTURED. You copy the symbol.`,
        },
      };
    case 'radio':
      playSound('radio');
      return {
        type: 'scene',
        effect: 'radio',
        scene: {
          title: `BROADCAST ${code[1]}.${code[3]}`,
          text: `Static resolves into a calm voice: “Posted digit ${code[0]}. Filed digit ${code[3]}. If you heard this, no you did not.”`,
        },
      };
    case 'books':
      addItem('Book: Civil Delays');
      return {
        type: 'scene',
        scene: {
          title: 'CIVIL DELAYS, 1973',
          text: 'A hollow book contains a pencilled sentence: “Order is posted, then measured, then pictured, then filed.” One page is torn into a familiar shape.',
          choices: [{ label: 'Keep torn fragment', action: 'document' }],
        },
      };
    case 'coffee':
      addItem('Cup of almost-coffee');
      return {
        type: 'scene',
        scene: {
          title: 'BEVERAGE STATUS: PENDING',
          text: 'The machine dispenses a warm cup labelled ALMOST COFFEE. Under the cup: a faded maintenance symbol, three toggles reading DOWN, UP, DOWN.',
        },
      };
    case 'cabinet':
      return { type: 'panel', panel: 'cabinet' };
    case 'desk':
      return {
        type: 'scene',
        scene: {
          title: 'RECEPTION DESK',
          text: 'The desk drawer is locked. A tiny slot is exactly the shape of the crescent symbol.',
          choices: gameState.items.includes('Chalk symbol')
            ? [{ label: 'Insert the crescent tracing', action: 'drawer' }]
            : [{ label: 'I need something shaped like this', action: 'close' }],
        },
      };
    case 'window':
      return {
        type: 'scene',
        scene: {
          title: 'THE WINDOW',
          text: `A shadow crosses a room that should be empty. Your reflection holds a form stamped ${code[0]}—${code[2]}, confirming the posted and pictured findings.`,
          choices: [{ label: 'Take document fragment from sill', action: 'document' }],
        },
      };
    case 'vending':
      gameState.vendingDispense += 1;
      playSound('print');
      return {
        type: 'scene',
        effect: 'vending',
        scene: {
          title: 'QUEUE STATUS TICKET',
          text: `The machine dispenses a fresh slip stamped WAIT NOW: ${formatTime(gameState.remaining)}. Beneath it, in tiny type: “FILE CLASS ${code[3]} — LAST IN ORDER.”`,
        },
      };
    case 'exit':
      return { type: 'panel', panel: 'keypad' };
    default:
      return null;
  }
}

/**
 * Resolves dialogue entry for an NPC id.
 */
export function resolveNpcTalk(id) {
  playSound('click');
  const talks = {
    receptionist: {
      title: 'MS. VALE — RECEPTIONIST',
      text: 'Her smile arrives a moment after the rest of her face. “Your wait is already in progress. Questions are not.”',
      choices: [
        { label: 'Ask about the locked drawer', action: 'vale-drawer' },
        { label: 'Ask who built this place', action: 'vale-lie' },
      ],
    },
    oldman: {
      title: 'MR. THORNE — TICKET 000',
      text: '“They gave me a zero. Very efficient. Zero minutes can take forever here.”',
      choices: [
        { label: 'Ask about the clock', action: 'old-clock' },
        { label: 'Ask how to leave', action: 'old-leave' },
      ],
    },
    woman: {
      title: 'IRIS — WAITING',
      text: '“I had a name on arrival. Now I have a number. Do you think that counts as progress?”',
      choices: [
        { label: 'Show her your ticket', action: 'iris-ticket' },
        { label: 'Ask about the radio', action: 'iris-radio' },
      ],
    },
    worker: {
      title: 'MORROW — MAINTENANCE',
      text: '“Nothing\'s broken. That\'s the problem.” His toolbox contains three unlabeled switches.',
      choices: [
        { label: 'Ask about the cabinet', action: 'worker-cabinet' },
        { label: 'Ask about the exit', action: 'worker-exit' },
      ],
    },
    stranger: {
      title: 'THE STRANGER',
      text: '“Your number was called yesterday.” They glance toward the painting. “Or tomorrow. The acoustics are bad.”',
      choices: [
        { label: 'Ask for proof', action: 'stranger-proof' },
        { label: 'Follow their gaze', action: 'stranger-gaze' },
      ],
    },
  };

  return talks[id] || null;
}

/**
 * Resolves a dialogue choice action.
 */
export function resolveChoiceAction(action) {
  playSound('click');
  const code = gameState.departureCode;

  if (action === 'document') {
    addDocumentFragment();
    return {
      expression: 'surprised',
      scene: {
        title: 'FRAGMENT FOUND',
        text: 'A torn section of an official form. The watermark shows a door where no door should be.',
      },
    };
  }

  if (action === 'drawer') {
    gameState.drawerOpen = true;
    addClue('drawer');
    addItem('Drawer memorandum');
    return {
      expression: 'surprised',
      effect: 'drawer',
      scene: {
        title: `DRAWER ${code[3]}`,
        text: `The drawer slides open with an exhausted sigh. Inside: “FINAL DIGIT: ${code[3]}. Sequence follows civil procedure: posted, measured, pictured, filed.”`,
      },
    };
  }

  if (action === 'close') {
    return { close: true };
  }

  const responses = {
    'vale-drawer': '“Drawers open for symbols, not people. A more honest arrangement, really.”',
    'vale-lie': '“The building predates construction.” She stamps a blank form.',
    'old-clock': `“Don't count the numbers. Count the pause. This run, it catches every ${code[1]} ticks.”`,
    'old-leave': "“I tried waiting. I don't recommend it.”",
    'iris-ticket': `She turns it over. “The crescent is a direction, not decoration. The painted corridor bends ${code[2]} times.”`,
    'iris-radio': '“It speaks when it believes nobody is listening. Stand near it anyway.”',
    'worker-cabinet': '“Coffee maintenance convention: down, up, down. Never ask why.”',
    'worker-exit': '“Four digits. The room supplies them in bureaucratic order.”',
    'stranger-proof': 'They hand you a paper corner, then seem surprised to still have a hand.',
    'stranger-gaze': 'The third corridor in the painting is darker than the others.',
  };

  if (action === 'stranger-proof') {
    addDocumentFragment();
  }

  return {
    scene: {
      title: 'CONVERSATION',
      text: responses[action] || 'The room declines to elaborate.',
    },
  };
}
