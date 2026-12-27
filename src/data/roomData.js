import { addClue, addDocumentFragment, addItem, formatTime, gameState } from '../state/gameState.js';
import { playSound } from '../audio/soundEngine.js';

export const ROOM_WIDTH = 960;
export const ROOM_HEIGHT = 540;

/**
 * Interactive room objects using percentage coordinates (0-100) ported from App.tsx.
 */
export const ROOM_OBJECTS = [
  { id: 'exit', label: 'EXIT 13', x: 92, y: 56, w: 9, h: 31, range: 16 },
  { id: 'clock', label: 'wrong clock', x: 66.7, y: 54, w: 8, h: 14, range: 16 },
  { id: 'painting', label: 'painting', x: 54, y: 54, w: 13, h: 18, range: 16 },
  { id: 'notice', label: 'notice board', x: 32.5, y: 54, w: 12, h: 15, range: 16 },
  { id: 'radio', label: 'radio', x: 61.8, y: 63, w: 8, h: 12, range: 15 },
  { id: 'books', label: 'bookshelf', x: 13.8, y: 55, w: 10, h: 30, range: 16 },
  { id: 'coffee', label: 'coffee machine', x: 76.5, y: 55, w: 9, h: 22, range: 16 },
  { id: 'cabinet', label: 'cabinet', x: 10, y: 77, w: 12, h: 22, range: 17 },
  { id: 'desk', label: 'reception desk', x: 77.1, y: 76, w: 24, h: 20, range: 18 },
  { id: 'window', label: 'window', x: 42.5, y: 54, w: 8, h: 20, range: 16 },
  { id: 'vending', label: 'queue vending machine', x: 23.1, y: 55, w: 8, h: 24, range: 16 },
];

/**
 * Room collision boxes in percentage coordinates (0-100) aligned to player feet.
 */
export const OBSTACLES = [
  { x: 0, y: 0, w: 100, h: 52.5 },     // Back wall & ceiling (feet stop flush at baseboard)
  { x: 0, y: 90, w: 100, h: 10 },      // Bottom boundary
  { x: 0, y: 0, w: 3, h: 100 },        // Left boundary
  { x: 97, y: 0, w: 3, h: 100 },       // Right boundary
  { x: 9.0, y: 52, w: 9.6, h: 5.5 },   // Archive bookshelf
  { x: 19.5, y: 52, w: 7.5, h: 5.5 },  // Queue vending machine
  { x: 72.1, y: 52, w: 8.8, h: 5.5 },  // Almost Coffee machine
  { x: 82.0, y: 52, w: 4.5, h: 5.5 },  // Water cooler & fern
  { x: 26.8, y: 56, w: 13.8, h: 6.5 }, // Mustard 2-seater sofa
  { x: 40.4, y: 56, w: 9.4, h: 6.5 },  // Olive vintage armchair
  { x: 49.8, y: 56, w: 8.0, h: 6.5 },  // Purple vintage armchair
  { x: 58.3, y: 56, w: 7.0, h: 7.0 },  // Radio side table
  { x: 37.5, y: 71, w: 10.0, h: 5.0 }, // Center coffee table on rug
  { x: 4.1, y: 65, w: 11.8, h: 17.0 }, // Restricted cabinet
  { x: 65.5, y: 67, w: 23.2, h: 15.0 },// Reception desk (walkable behind & in front)
  { x: 18.8, y: 72.5, w: 2.4, h: 2.2 },// Standing NPC: Morrow
  { x: 83.2, y: 57, w: 2.2, h: 1.8 },  // Ambient visitor near water cooler
];

export const NPC_DATA = [
  { id: 'receptionist', name: 'Ms. Vale', role: 'RECEPTION', x: 77.3, y: 69, color: 0xd98652, variant: 'receptionist', talkRange: 18 },
  { id: 'oldman', name: 'Mr. Thorne', role: 'TICKET 000', x: 30.6, y: 58, color: 0xa4ad8c, variant: 'newspaper', seated: true, talkRange: 13 },
  { id: 'woman', name: 'Iris', role: 'WAITING', x: 45.2, y: 58, color: 0xd8b389, variant: 'phone', seated: true, talkRange: 13 },
  { id: 'worker', name: 'Morrow', role: 'MAINTENANCE', x: 20.0, y: 75.6, color: 0xc8994d, variant: 'worker', talkRange: 12 },
];

export const STRANGER_CONFIG = {
  id: 'stranger',
  name: 'The Stranger',
  role: 'NO TICKET',
  x: 54,
  y: 54.5,
  color: 0x6f8177,
  variant: 'stranger',
  talkRange: 12,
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
