export const WAIT_OPTIONS = [15, 30, 45, 60];

export const CLUE_ORDER = ['notice', 'clock', 'painting', 'drawer'];

export const CLUE_LABELS = {
  notice: 'Notice board acrostic',
  clock: 'The measured pause',
  painting: 'The marked corridor',
  drawer: 'Reception drawer note',
};

export const HINTS = [
  'The room has an order: posted, measured, pictured, filed.',
  'Start with the mandatory notices on the left wall.',
  'The clock has one number too many. Watch where its hand stops.',
  "The painting's marked path gives the third digit.",
  'The reception drawer wants a symbol from elsewhere.',
];

export const PALETTE = {
  ink: 0x132229,
  blue: 0x172d38,
  deep: 0x0b171d,
  sage: 0x87917b,
  cream: 0xe8ddc2,
  orange: 0xcf7447,
  amber: 0xe2a550,
  brown: 0x392b25,
  paper: 0xe4dbc4,
  paperDark: 0xded5be,
  inkText: '#263334',
  creamHex: '#e8ddc2',
  orangeHex: '#cf7447',
  amberHex: '#e2a550',
  sageHex: '#9b9e8a',
};

/**
 * Shared game state across all Phaser scenes for The Waiting Room.
 */
export const gameState = {
  ticket: { number: 0, minutes: 0 },
  preferredMinutes: null,
  characterGender: 'he',
  departureCode: '1307',
  remaining: 0,
  clues: [],
  items: [],
  heldLitter: [],
  pickedLitterIds: [],
  litterThrown: 0,
  documents: 0,
  drawerOpen: false,
  cabinetSolved: false,
  cabinetPattern: [false, false, false],
  vendingDispense: 0,
  hintIndex: 0,
  muted: false,
  music: true,
  volume: 0.45,
};

/**
 * Generates a fresh waiting-room run and resets per-run progress.
 */
export function startNewRun(preferredMinutes = gameState.preferredMinutes) {
  const minutes = WAIT_OPTIONS.includes(preferredMinutes)
    ? preferredMinutes
    : WAIT_OPTIONS[Math.floor(Math.random() * WAIT_OPTIONS.length)];
  const number = 100 + Math.floor(Math.random() * 899);
  const departureCode = String(1000 + Math.floor(Math.random() * 9000));

  gameState.ticket = { number, minutes };
  gameState.departureCode = departureCode;
  gameState.remaining = minutes * 60;
  gameState.clues = [];
  gameState.items = [];
  gameState.heldLitter = [];
  gameState.pickedLitterIds = [];
  gameState.litterThrown = 0;
  gameState.drawerOpen = false;
  gameState.cabinetSolved = false;
  gameState.cabinetPattern = [false, false, false];
  gameState.vendingDispense = 0;
  gameState.hintIndex = 0;

  return gameState;
}

export function addClue(id) {
  if (!gameState.clues.includes(id)) {
    gameState.clues.push(id);
  }
}

export function addItem(item) {
  if (!gameState.items.includes(item)) {
    gameState.items.push(item);
  }
}

export function addDocumentFragment() {
  gameState.documents = Math.min(3, gameState.documents + 1);
  addItem('Document fragment');
}

export function formatTime(seconds) {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const secs = String(clamped % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}
