import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Point = { x: number; y: number };
type Panel = null | "inventory" | "settings" | "keypad" | "cabinet" | "pause";
type ClueId = "notice" | "clock" | "painting" | "drawer";
type Direction = "left" | "right" | "up" | "down";
type Expression = "neutral" | "focused" | "surprised" | "relieved";

const WAIT_OPTIONS = [15, 30, 45, 60];
const CLUE_LABELS: Record<ClueId, string> = {
  notice: "Notice board acrostic",
  clock: "The measured pause",
  painting: "The marked corridor",
  drawer: "Reception drawer note",
};

const objects = [
  { id: "exit", label: "EXIT 13", x: 88, y: 21, w: 8, h: 29, range: 12 },
  { id: "clock", label: "wrong clock", x: 68, y: 15, w: 8, h: 10, range: 13 },
  { id: "painting", label: "painting", x: 45, y: 14, w: 13, h: 18, range: 15 },
  { id: "notice", label: "notice board", x: 23, y: 17, w: 12, h: 14, range: 15 },
  { id: "radio", label: "radio", x: 54, y: 51, w: 9, h: 8, range: 13 },
  { id: "books", label: "bookshelf", x: 3, y: 23, w: 11, h: 32, range: 15 },
  { id: "coffee", label: "coffee machine", x: 74, y: 40, w: 10, h: 20, range: 15 },
  { id: "cabinet", label: "cabinet", x: 4, y: 62, w: 13, h: 24, range: 16 },
  { id: "desk", label: "reception desk", x: 63, y: 66, w: 28, h: 15, range: 15 },
  { id: "window", label: "window", x: 35, y: 8, w: 7, h: 20, range: 14 },
  { id: "vending", label: "queue vending machine", x: 18, y: 36, w: 7, h: 19, range: 14 },
] as const;

const obstacles = [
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

const npcData = [
  { id: "receptionist", name: "Ms. Vale", role: "RECEPTION", x: 76, y: 62, color: "#d98652" },
  { id: "oldman", name: "Mr. Thorne", role: "TICKET 000", x: 28, y: 51, color: "#a4ad8c" },
  { id: "woman", name: "Iris", role: "WAITING", x: 43, y: 51, color: "#d8b389" },
  { id: "worker", name: "Morrow", role: "MAINTENANCE", x: 17, y: 70, color: "#c8994d" },
] as const;

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8 };
  const paths: Record<string, React.ReactNode> = {
    bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    sound: <><path d="M5 10v4h3l4 3V7L8 10H5Z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /></>,
    pause: <><path d="M8 5v14M16 5v14" /></>,
    hint: <><circle cx="12" cy="12" r="9" /><path d="M9.8 9a2.4 2.4 0 1 1 3.2 2.3c-.8.4-1 1-1 1.7M12 17h.01" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  };
  return <svg {...common} aria-hidden="true">{paths[name]}</svg>;
}

function Character({ x, y, moving, interacting = false, direction = "down", expression = "neutral", escaped = false }: Point & { moving: boolean; interacting?: boolean; direction?: Direction; expression?: Expression; escaped?: boolean }) {
  return (
    <div className={`character face-${expression} direction-${direction} ${moving ? "walking" : "idle"} ${interacting ? "interacting" : ""} ${escaped ? "escaped-character" : ""}`} style={{ left: `${x}%`, top: `${y}%` }}>
      <div className="character-shadow" />
      <div className="character-head">
        <span className="hair" />
        <span className="ear" />
        <span className="brow brow-left" /><span className="brow brow-right" />
        <span className="eye eye-left" /><span className="eye eye-right" />
        <span className="mouth" />
      </div>
      <div className="character-neck" />
      <div className="character-body"><span className="lapel left-lapel" /><span className="lapel right-lapel" /><span className="ticket-pin">13</span><span className="coat-button" /></div>
      <div className="arm left-arm"><i /></div><div className="arm right-arm"><i /></div>
      <div className="leg left-leg"><i /></div><div className="leg right-leg"><i /></div>
    </div>
  );
}

function NPC({ name, role, x, y, color, active }: { name: string; role: string; x: number; y: number; color: string; active: boolean }) {
  return (
    <div className={`npc ${active ? "npc-active" : ""}`} style={{ left: `${x}%`, top: `${y}%`, "--npc-color": color } as React.CSSProperties}>
      {active && <span className="nearby-dot">!</span>}
      <div className="npc-head"><span /></div><div className="npc-body" />
      <span className="npc-label">{name}<small>{role}</small></span>
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState<"machine" | "printing" | "room" | "escaped">("machine");
  const [ticket, setTicket] = useState({ number: 0, minutes: 0 });
  const [departureCode, setDepartureCode] = useState("");
  const [remaining, setRemaining] = useState(0);
  const [player, setPlayer] = useState<Point>({ x: 51, y: 81 });
  const [moving, setMoving] = useState(false);
  const [direction, setDirection] = useState<Direction>("down");
  const [expression, setExpression] = useState<Expression>("neutral");
  const [panel, setPanel] = useState<Panel>(null);
  const [scene, setScene] = useState<{ title: string; text: string; choices?: { label: string; action: string }[] } | null>(null);
  const [clues, setClues] = useState<ClueId[]>([]);
  const [items, setItems] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [cabinetPattern, setCabinetPattern] = useState([false, false, false]);
  const [documents, setDocuments] = useState(0);
  const [event, setEvent] = useState("");
  const [flicker, setFlicker] = useState(false);
  const [stranger, setStranger] = useState<Point>({ x: 57, y: 39 });
  const [muted, setMuted] = useState(false);
  const [music, setMusic] = useState(true);
  const [volume, setVolume] = useState(0.45);
  const [hintIndex, setHintIndex] = useState(0);
  const [radioActive, setRadioActive] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [vendingDispense, setVendingDispense] = useState(0);
  const keys = useRef<Set<string>>(new Set());
  const audioRef = useRef<AudioContext | null>(null);
  const lastStep = useRef(0);
  const velocity = useRef<Point>({ x: 0, y: 0 });
  const expressionTimer = useRef<number | null>(null);
  const remainingRef = useRef(0);
  const doInteractRef = useRef<() => void>(() => undefined);
  remainingRef.current = remaining;

  const sound = useCallback((kind: "click" | "print" | "step" | "good" | "bad" | "radio" | "unlock") => {
    if (muted) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioRef.current) audioRef.current = new Ctx();
    const ctx = audioRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const settings = {
      click: [180, 0.04, "square"], print: [90, 0.34, "sawtooth"], step: [65, 0.03, "sine"],
      good: [520, 0.28, "sine"], bad: [105, 0.25, "square"], radio: [240, 0.35, "sawtooth"], unlock: [160, 0.8, "triangle"],
    } as const;
    const [freq, duration, type] = settings[kind];
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (kind === "good") osc.frequency.exponentialRampToValueAtTime(880, now + duration);
    if (kind === "unlock") osc.frequency.exponentialRampToValueAtTime(70, now + duration);
    gain.gain.setValueAtTime(volume * 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(now + duration);
  }, [muted, volume]);

  const addClue = useCallback((id: ClueId) => setClues((v) => v.includes(id) ? v : [...v, id]), []);
  const addItem = useCallback((item: string) => setItems((v) => v.includes(item) ? v : [...v, item]), []);
  const showExpression = useCallback((next: Expression, duration = 1500) => {
    setExpression(next);
    if (expressionTimer.current) window.clearTimeout(expressionTimer.current);
    if (next !== "relieved") expressionTimer.current = window.setTimeout(() => setExpression("neutral"), duration);
  }, []);

  const startGame = () => {
    sound("click");
    const minutes = WAIT_OPTIONS[Math.floor(Math.random() * WAIT_OPTIONS.length)];
    const number = 100 + Math.floor(Math.random() * 899);
    const nextCode = String(1000 + Math.floor(Math.random() * 9000));
    setDepartureCode(nextCode);
    setTicket({ minutes, number }); setRemaining(minutes * 60); setPhase("printing");
    setPlayer({ x: 51, y: 81 }); setClues([]); setItems([]); setDocuments(0); setCode("");
    setDrawerOpen(false); setVendingDispense(0); setHintIndex(0); setExpression("neutral");
    setTimeout(() => sound("print"), 250);
    setTimeout(() => setPhase("room"), 2200);
  };

  const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
  const nearbyObject = useMemo(() => objects.find((o) => distance(player, o) < o.range), [player]);
  const nearbyNpc = useMemo(() => {
    const all = [...npcData, { id: "stranger", name: "The Stranger", role: "NO TICKET", x: stranger.x, y: stranger.y, color: "#6f8177" }];
    return all.find((n) => distance(player, n) < 11);
  }, [player, stranger]);

  const interactObject = useCallback((id: string) => {
    sound("click");
    showExpression("focused");
    const content: Record<string, () => void> = {
      notice: () => { addClue("notice"); setScene({ title: "NOTICE BOARD", text: `The mandatory notices are aggressively ordinary. Their first lines spell ORDER. Pinholes around the first notice form a clean ${departureCode[0]}. The margin says: FIRST, POSTED.`, choices: [{ label: "Take document fragment", action: "document" }] }); },
      clock: () => { addClue("clock"); setScene({ title: "THE UNRELIABLE CLOCK", text: `The second hand runs backwards, but every ${departureCode[1]} ticks it hesitates. A brass plate reads: SECOND, MEASURED.` }); },
      painting: () => { addClue("painting"); addItem("Chalk symbol"); setScene({ title: "DEPARTURES IN OIL", text: `The marked corridor folds into ${departureCode[2]} impossible corners. Its crescent matches your ticket. A label reads: THIRD, PICTURED. You copy the symbol.` }); },
      radio: () => { sound("radio"); setRadioActive(true); window.setTimeout(() => setRadioActive(false), 2400); setScene({ title: `BROADCAST ${departureCode[1]}.${departureCode[3]}`, text: `Static resolves into a calm voice: “Posted digit ${departureCode[0]}. Filed digit ${departureCode[3]}. If you heard this, no you did not.”` }); },
      books: () => { addItem("Book: Civil Delays"); setScene({ title: "CIVIL DELAYS, 1973", text: 'A hollow book contains a pencilled sentence: “Order is posted, then measured, then pictured, then filed.” One page is torn into a familiar shape.', choices: [{ label: "Keep torn fragment", action: "document" }] }); },
      coffee: () => { addItem("Cup of almost-coffee"); setScene({ title: "BEVERAGE STATUS: PENDING", text: "The machine dispenses a warm cup labelled ALMOST COFFEE. Under the cup: a faded maintenance symbol, three toggles reading DOWN, UP, DOWN." }); },
      cabinet: () => setPanel("cabinet"),
      desk: () => setScene({ title: "RECEPTION DESK", text: "The desk drawer is locked. A tiny slot is exactly the shape of the crescent symbol.", choices: items.includes("Chalk symbol") ? [{ label: "Insert the crescent tracing", action: "drawer" }] : [{ label: "I need something shaped like this", action: "close" }] }),
      window: () => setScene({ title: "THE WINDOW", text: `A shadow crosses a room that should be empty. Your reflection holds a form stamped ${departureCode[0]}—${departureCode[2]}, confirming the posted and pictured findings.`, choices: [{ label: "Take document fragment from sill", action: "document" }] }),
      vending: () => { setVendingDispense((n) => n + 1); sound("print"); setScene({ title: "QUEUE STATUS TICKET", text: `The machine dispenses a fresh slip stamped WAIT NOW: ${formatTime(remainingRef.current)}. Beneath it, in tiny type: “FILE CLASS ${departureCode[3]} — LAST IN ORDER.”` }); },
      exit: () => setPanel("keypad"),
    };
    content[id]?.();
  }, [addClue, addItem, departureCode, items, showExpression, sound]);

  const talk = useCallback((id: string) => {
    sound("click");
    const talks: Record<string, { title: string; text: string; choices: { label: string; action: string }[] }> = {
      receptionist: { title: "MS. VALE — RECEPTIONIST", text: "Her smile arrives a moment after the rest of her face. “Your wait is already in progress. Questions are not.”", choices: [{ label: "Ask about the locked drawer", action: "vale-drawer" }, { label: "Ask who built this place", action: "vale-lie" }] },
      oldman: { title: "MR. THORNE — TICKET 000", text: "“They gave me a zero. Very efficient. Zero minutes can take forever here.”", choices: [{ label: "Ask about the clock", action: "old-clock" }, { label: "Ask how to leave", action: "old-leave" }] },
      woman: { title: "IRIS — WAITING", text: "“I had a name on arrival. Now I have a number. Do you think that counts as progress?”", choices: [{ label: "Show her your ticket", action: "iris-ticket" }, { label: "Ask about the radio", action: "iris-radio" }] },
      worker: { title: "MORROW — MAINTENANCE", text: "“Nothing's broken. That's the problem.” His toolbox contains three unlabeled switches.", choices: [{ label: "Ask about the cabinet", action: "worker-cabinet" }, { label: "Ask about the exit", action: "worker-exit" }] },
      stranger: { title: "THE STRANGER", text: "“Your number was called yesterday.” They glance toward the painting. “Or tomorrow. The acoustics are bad.”", choices: [{ label: "Ask for proof", action: "stranger-proof" }, { label: "Follow their gaze", action: "stranger-gaze" }] },
    };
    setScene(talks[id]);
  }, [sound]);

  const choice = (action: string) => {
    sound("click");
    if (action === "document") { showExpression("surprised"); setDocuments((n) => Math.min(3, n + 1)); addItem("Document fragment"); setScene({ title: "FRAGMENT FOUND", text: "A torn section of an official form. The watermark shows a door where no door should be." }); return; }
    if (action === "drawer") { showExpression("surprised"); setDrawerOpen(true); addClue("drawer"); addItem("Drawer memorandum"); setScene({ title: `DRAWER ${departureCode[3]}`, text: `The drawer slides open with an exhausted sigh. Inside: “FINAL DIGIT: ${departureCode[3]}. Sequence follows civil procedure: posted, measured, pictured, filed.”` }); return; }
    const responses: Record<string, string> = {
      "vale-drawer": "“Drawers open for symbols, not people. A more honest arrangement, really.”",
      "vale-lie": "“The building predates construction.” She stamps a blank form.",
      "old-clock": `“Don't count the numbers. Count the pause. This run, it catches every ${departureCode[1]} ticks.”`,
      "old-leave": "“I tried waiting. I don't recommend it.”",
      "iris-ticket": `She turns it over. “The crescent is a direction, not decoration. The painted corridor bends ${departureCode[2]} times.”`,
      "iris-radio": "“It speaks when it believes nobody is listening. Stand near it anyway.”",
      "worker-cabinet": "“Coffee maintenance convention: down, up, down. Never ask why.”",
      "worker-exit": "“Four digits. The room supplies them in bureaucratic order.”",
      "stranger-proof": "They hand you a paper corner, then seem surprised to still have a hand.",
      "stranger-gaze": "The third corridor in the painting is darker than the others.",
    };
    if (action === "stranger-proof") { setDocuments((n) => Math.min(3, n + 1)); addItem("Document fragment"); }
    setScene({ title: "CONVERSATION", text: responses[action] || "The room declines to elaborate." });
  };

  const doInteract = useCallback(() => {
    if (panel || scene) return;
    if (nearbyNpc) talk(nearbyNpc.id);
    else if (nearbyObject) interactObject(nearbyObject.id);
  }, [interactObject, nearbyNpc, nearbyObject, panel, scene, talk]);
  doInteractRef.current = doInteract;

  useEffect(() => {
    if (phase !== "room" || panel === "pause") return;
    const t = window.setInterval(() => setRemaining((r) => {
      if (r <= 1) { setPhase("escaped"); return 0; }
      return r - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [phase, panel]);

  useEffect(() => {
    if (phase !== "room") return;
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) { e.preventDefault(); keys.current.add(k); }
      if ((k === "e" || k === "enter") && !e.repeat) doInteractRef.current();
      if (k === "escape") { setScene(null); setPanel(null); }
    };
    const onUp = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", onDown); window.addEventListener("keyup", onUp);
    let frame = 0;
    let previousTime = performance.now();
    const loop = (time: number) => {
      const delta = Math.min((time - previousTime) / 1000, 0.033);
      previousTime = time;
      const k = keys.current; let inputX = 0; let inputY = 0;
      if (k.has("a") || k.has("arrowleft")) inputX -= 1;
      if (k.has("d") || k.has("arrowright")) inputX += 1;
      if (k.has("w") || k.has("arrowup")) inputY -= 1;
      if (k.has("s") || k.has("arrowdown")) inputY += 1;
      const magnitude = Math.hypot(inputX, inputY) || 1;
      const speed = 18;
      const targetX = inputX / magnitude * speed;
      const targetY = inputY / magnitude * speed;
      const smoothing = 1 - Math.exp(-16 * delta);
      velocity.current.x += (targetX - velocity.current.x) * smoothing;
      velocity.current.y += (targetY - velocity.current.y) * smoothing;
      if (!inputX && Math.abs(velocity.current.x) < 0.03) velocity.current.x = 0;
      if (!inputY && Math.abs(velocity.current.y) < 0.03) velocity.current.y = 0;
      const isMoving = Math.hypot(velocity.current.x, velocity.current.y) > 0.25 && !panel && !scene;
      setMoving(isMoving);
      if (inputX || inputY) {
        if (Math.abs(inputX) > Math.abs(inputY)) setDirection(inputX < 0 ? "left" : "right");
        else setDirection(inputY < 0 ? "up" : "down");
      }
      if (isMoving) {
        setPlayer((p) => {
          const dx = velocity.current.x * delta;
          const dy = velocity.current.y * delta;
          const blocked = (point: Point) => obstacles.some((o) => point.x > o.x - 1.3 && point.x < o.x + o.w + 1.3 && point.y > o.y - 2.2 && point.y < o.y + o.h + 1);
          const moveX = { x: Math.max(4, Math.min(95, p.x + dx)), y: p.y };
          const afterX = blocked(moveX) ? p : moveX;
          const moveY = { x: afterX.x, y: Math.max(12, Math.min(88, p.y + dy)) };
          return blocked(moveY) ? afterX : moveY;
        });
        if (time - lastStep.current > 330) { sound("step"); lastStep.current = time; }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", onDown); window.removeEventListener("keyup", onUp); };
  }, [panel, phase, scene, sound]);

  useEffect(() => {
    if (phase !== "room") return;
    const patrol = window.setInterval(() => setStranger((p) => p.x > 68 ? { x: 50, y: 38 } : { x: p.x + 2, y: p.y + (Math.random() - .5) * 3 }), 2200);
    const surprises = window.setInterval(() => {
      const events = ["THE CLOCK COUGHS ONCE.", "NOW SERVING: —1", "A CHAIR MOVES WHEN YOU BLINK.", "THE RADIO WHISPERS YOUR TICKET NUMBER.", "THE RECEPTIONIST'S SHADOW WAVES."];
      const text = events[Math.floor(Math.random() * events.length)];
      setEvent(text); setFlicker(Math.random() > .45);
      setTimeout(() => { setEvent(""); setFlicker(false); }, 2800);
    }, 26000);
    return () => { clearInterval(patrol); clearInterval(surprises); };
  }, [phase]);

  const moveButton = (key: string, down: boolean) => {
    sound("click");
    down ? keys.current.add(key) : keys.current.delete(key);
  };

  const submitCode = () => {
    if (code === departureCode) { sound("unlock"); showExpression("relieved"); setPanel(null); setMessage(""); setPhase("escaped"); }
    else { sound("bad"); setMessage(["CODE DECLINED. PLEASE PANIC QUIETLY.", "INCORRECT. YOUR CONFIDENCE HAS BEEN FILED.", "THE DOOR PRETENDS NOT TO KNOW YOU."][Math.floor(Math.random() * 3)]); setCode(""); }
  };

  const formatTime = (value: number) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  const hints = [
    "The room has an order: posted, measured, pictured, filed.",
    "Start with the mandatory notices on the left wall.",
    "The clock has one number too many. Watch where its hand stops.",
    "The painting's marked path gives the third digit.",
    "The reception drawer wants a symbol from elsewhere.",
  ];

  if (phase === "machine" || phase === "printing") {
    return (
      <main className="intro-stage">
        <div className="intro-grain" />
        <div className="building-sign"><span>DEPARTMENT OF</span> TEMPORAL AFFAIRS <small>PLEASE EXPECT DELAYS</small></div>
        <section className="ticket-machine" aria-label="Vintage ticket machine">
          <div className="machine-top"><span>Q-MATIC</span><i /></div>
          <div className="machine-screen">
            <small>CIVIC WAITING DIVISION</small>
            <strong>{phase === "printing" ? "PROCESSING" : "TAKE A NUMBER"}</strong>
            <span>{phase === "printing" ? "PLEASE REMAIN WHERE YOU ARE" : "SERVICE IS INEVITABLE"}</span>
          </div>
          <button className="machine-button" onClick={startGame} disabled={phase === "printing"} aria-label="Print waiting ticket"><span /></button>
          <div className="ticket-slot">
            <span>RECEIPT / FATE</span>
            {phase === "printing" && <div className="paper-ticket"><b>NO. {ticket.number}</b><small>YOUR WAITING TIME</small><strong>{ticket.minutes} MINUTES</strong><i>DO NOT LOSE YOURSELF</i></div>}
          </div>
          <div className="machine-vents" />
        </section>
        <div className="intro-copy"><span>THE WAITING ROOM</span><p>Press the illuminated button to receive your appointment with uncertainty.</p></div>
      </main>
    );
  }

  if (phase === "escaped") {
    const early = remaining > 0;
    return (
      <main className="escape-stage">
        <div className="open-door"><div className="door-light" /><Character x={50} y={83} moving={false} expression="relieved" escaped /><span>OUTSIDE<br />AT LAST</span></div>
        <div className="escape-copy"><small>DEPARTURE AUTHORISED / CODE {departureCode}</small><h1>{early ? "YOU REFUSED TO WAIT." : "YOUR WAIT IS COMPLETE."}</h1><p>{early ? `You escaped with ${formatTime(remaining)} still owed to the Department. They will invoice you.` : "The door opens normally. Somehow, that feels worse."}</p><button onClick={() => setPhase("machine")}>WAIT AGAIN</button></div>
      </main>
    );
  }

  return (
    <main className={`game-shell ${flicker ? "flicker" : ""}`}>
      <div className="room">
        <div className="ceiling"><span /><span /><span /></div>
        <div className="back-wall">
          <div className="wall-panel p1" /><div className="wall-panel p2" /><div className="wall-panel p3" />
          <button className="world-object notice-board" onClick={() => interactObject("notice")}><b>MANDATORY<br />NOTICES</b><i>REMAIN</i><i>OBSERVE</i><i>UNDERSTAND</i><i>RETURN</i></button>
          <button className="world-object strange-window" onClick={() => interactObject("window")}><span className="window-sky" /><i className="window-shadow" /></button>
          <button className="world-object mystery-painting" onClick={() => interactObject("painting")}><span /><span /><span className="marked" data-turns={departureCode[2]} /><span /></button>
          <button className="world-object wall-clock" onClick={() => interactObject("clock")} style={{ "--pause-digit": departureCode[1] || "0" } as React.CSSProperties}><i /><em /><b>{departureCode[1] || "?"}</b><span>II</span></button>
          <button className="world-object exit-door" onClick={() => interactObject("exit")}><b>EXIT 13</b><i className="keypad-mini" /><span>COMPLETE YOUR WAIT</span></button>
        </div>
        <div className="floor"><i /><i /><i /><i /><i /></div>
        <button className="world-object bookshelf" onClick={() => interactObject("books")}><b>ARCHIVE</b>{Array.from({ length: 12 }).map((_, i) => <i key={i} />)}</button>
        <button className="world-object cabinet" onClick={() => interactObject("cabinet")}><b>RESTRICTED</b><i /><i /><span>3</span></button>
        <button className="world-object coffee" onClick={() => interactObject("coffee")}><b>ALMOST<br />COFFEE</b><i /><span /></button>
        <button className={`world-object radio ${radioActive ? "broadcasting" : ""}`} onClick={() => interactObject("radio")}><i /><b>{departureCode[1]}.{departureCode[3]}</b><span /><em /></button>
        <button className="world-object room-vending" onClick={() => interactObject("vending")}><b>QUEUE<br />STATUS</b><span className="vending-window"><i /><i /><i /></span><em>PRINT</em>{vendingDispense > 0 && <div key={vendingDispense} className="room-ticket"><strong>{formatTime(remaining)}</strong><small>FILE {departureCode[3]}</small></div>}</button>
        <div className="chairs"><span /><span /><span /></div>
        <div className={`reception ${drawerOpen ? "drawer-open" : ""}`}><div className="desk-lamp" /><b>RECEPTION</b><span>PLEASE TAKE A SEAT. THEN ANOTHER.</span><div className="desk-drawer"><i>FILE {departureCode[3]}</i></div></div>
        {npcData.map((npc) => <NPC key={npc.id} {...npc} active={nearbyNpc?.id === npc.id} />)}
        <NPC name="The Stranger" role="NO TICKET" x={stranger.x} y={stranger.y} color="#6f8177" active={nearbyNpc?.id === "stranger"} />
        <Character {...player} moving={moving} interacting={Boolean(scene)} direction={direction} expression={expression} />
        {(nearbyObject || nearbyNpc) && !panel && !scene && <button className="interaction-prompt" onClick={doInteract}><kbd>E</kbd> {nearbyNpc ? `TALK TO ${nearbyNpc.name.toUpperCase()}` : `INSPECT ${nearbyObject?.label.toUpperCase()}`}</button>}
        {event && <div className="event-banner">{event}</div>}
      </div>

      <header className="hud">
        <div className="hud-ticket"><span>TICKET</span><b>{ticket.number}</b></div>
        <div className="hud-time"><span>WAIT REMAINING</span><b>{formatTime(remaining)}</b><i style={{ width: `${Math.max(0, remaining / (ticket.minutes * 60) * 100)}%` }} /></div>
        <div className="hud-actions">
          <button onClick={() => setPanel("inventory")} aria-label="Inventory"><Icon name="bag" /><span>{clues.length + items.length}</span></button>
          <button onClick={() => { setScene({ title: `HINT ${hintIndex + 1}`, text: hints[hintIndex] }); setHintIndex((n) => Math.min(hints.length - 1, n + 1)); }} aria-label="Hint"><Icon name="hint" /></button>
          <button onClick={() => setPanel("settings")} aria-label="Sound settings"><Icon name="sound" /></button>
          <button onClick={() => setPanel("pause")} aria-label="Pause"><Icon name="pause" /></button>
        </div>
      </header>

      <div className="clue-strip"><span>CASE FILE</span>{(["notice", "clock", "painting", "drawer"] as ClueId[]).map((c, i) => <i key={c} className={clues.includes(c) ? "found" : ""}>{clues.includes(c) ? i + 1 : "?"}</i>)}</div>

      <div className="mobile-controls">
        <button className="up" onPointerDown={() => moveButton("w", true)} onPointerUp={() => moveButton("w", false)}>↑</button>
        <button className="left" onPointerDown={() => moveButton("a", true)} onPointerUp={() => moveButton("a", false)}>←</button>
        <button className="down" onPointerDown={() => moveButton("s", true)} onPointerUp={() => moveButton("s", false)}>↓</button>
        <button className="right" onPointerDown={() => moveButton("d", true)} onPointerUp={() => moveButton("d", false)}>→</button>
        <button className="mobile-interact" onClick={doInteract}>INTERACT</button>
      </div>

      {scene && <div className="dialogue">
        <div className="dialogue-rule" /><small>TRANSCRIPT / ACTIVE</small><h2>{scene.title}</h2><p>{scene.text}</p>
        {scene.choices && <div className="choices">{scene.choices.map((c) => <button key={c.label} onClick={() => choice(c.action)}>{c.label}</button>)}</div>}
        <button className="close-button" onClick={() => setScene(null)} aria-label="Close dialogue"><Icon name="close" /></button>
      </div>}

      {panel && <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && setPanel(null)}>
        <section className="panel">
          <button className="close-button" onClick={() => setPanel(null)}><Icon name="close" /></button>
          {panel === "inventory" && <><small>PERSONAL EFFECTS / UNVERIFIED</small><h2>CASE FILE</h2><div className="inventory-grid">
            <div><h3>DISCOVERED CLUES</h3>{clues.length ? clues.map((c, i) => <article key={c}><b>0{i + 1}</b><span>{CLUE_LABELS[c]}</span></article>) : <p>Nothing filed. Start looking.</p>}</div>
            <div><h3>POCKET CONTENTS</h3>{items.length ? items.map((item) => <article key={item}><Icon name="eye" /><span>{item}</span></article>) : <p>Lint. Administrative lint.</p>}<p className="document-status">DOCUMENT REASSEMBLY: {documents}/3</p></div>
          </div></>}
          {panel === "settings" && <><small>AURAL COMPLIANCE</small><h2>SOUND CONTROL</h2><div className="settings-list"><label><span>Sound effects</span><button className={muted ? "" : "on"} onClick={() => setMuted(!muted)}>{muted ? "OFF" : "ON"}</button></label><label><span>Ambient music</span><button className={music ? "on" : ""} onClick={() => setMusic(!music)}>{music ? "ON" : "OFF"}</button></label><label><span>Master volume</span><input type="range" min="0" max="1" step=".05" value={volume} onChange={(e) => setVolume(Number(e.target.value))} /></label></div></>}
          {panel === "keypad" && <><small>DOOR CONTROL / MODEL 13</small><h2>DEPARTURE CODE</h2><div className="code-display">{code.padEnd(4, "—")}</div><div className="keypad">{[1,2,3,4,5,6,7,8,9].map((n) => <button key={n} onClick={() => { sound("click"); setCode((c) => (c + n).slice(0, 4)); }}>{n}</button>)}<button onClick={() => setCode("")}>CLR</button><button onClick={() => setCode((c) => (c + "0").slice(0, 4))}>0</button><button onClick={submitCode}>ENT</button></div>{message && <p className="error-message">{message}</p>}<p className="keypad-note">Four findings. Bureaucratic order.</p></>}
          {panel === "cabinet" && <><small>MAINTENANCE ACCESS</small><h2>THREE SWITCHES</h2><p>The labels have been removed. The coffee machine may remember their service position.</p><div className="switches">{cabinetPattern.map((up, i) => <button key={i} className={up ? "up" : ""} onClick={() => setCabinetPattern((p) => p.map((v, n) => n === i ? !v : v))}><i /></button>)}</div><button className="confirm" onClick={() => { if (!cabinetPattern[0] && cabinetPattern[1] && !cabinetPattern[2]) { sound("good"); addItem("Brass cabinet key"); setDocuments((n) => Math.min(3, n + 1)); setScene({ title: "CABINET OPEN", text: "Inside: a document fragment and a key tagged NOT A DOOR. Naturally." }); setPanel(null); } else { sound("bad"); setMessage("The cabinet emits a disappointed click."); } }}>TEST SEQUENCE</button>{message && <p className="error-message">{message}</p>}</>}
          {panel === "pause" && <div className="pause-content"><small>WAIT SUSPENDED</small><h2>TIME HAS BEEN ASKED TO STOP</h2><p>It has agreed, provisionally.</p><button className="confirm" onClick={() => setPanel(null)}>CONTINUE WAITING</button></div>}
        </section>
      </div>}
      <div className={`ambience ${music && !muted ? "active" : ""}`} />
    </main>
  );
}
