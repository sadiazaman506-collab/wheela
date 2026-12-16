import React, { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2, Eraser, Play, Sparkles, Users, UtensilsCrossed, HelpCircle, Dices, ChevronDown, Shuffle, Trophy, Heart, Pencil, ArrowDownAZ, Settings, Palette, Image as ImageIcon, Smile, Save, FolderOpen, X, FilePlus, Volume2, VolumeX } from "lucide-react";

const PURPLE = "#4B2A85";
const COLORS = ["#4B2A85", "#FF6B5E", "#12A987", "#FFC94D", "#8B5CF6", "#FF8FA3", "#2AA8C9", "#FF9F45"];
const WHEEL_PALETTES: string[][] = [
  ["#FF6B5E", "#FF9F45", "#12A987", "#4B2A85", "#FFC94D", "#FFFFFF", "#2AA8C9"],
  ["#4B2A85", "#FF6B5E", "#2AA8C9", "#FFC94D", "#12A987", "#FFFFFF", "#FF9F45"],
  ["#2AA8C9", "#12A987", "#FF6B5E", "#4B2A85", "#FF9F45", "#FFC94D", "#FFFFFF"],
];
const DEFAULT_ENTRIES = ["Choice 1", "Choice 2", "Choice 3", "Choice 4", "Choice 5", "Choice 6", "Choice 7"].join("\n");
const FOOD = ["Pizza", "Burger", "Biryani", "Pasta", "Sushi", "Tacos"];
const PRESETS: Record<string, string[]> = {
  "What to Eat": FOOD,
  "Who Goes First": ["Ava", "Liam", "Maya", "Noah", "Zoe", "Leo", "Ruby", "Max"],
  "Yes/No": ["Yes", "No"],
  "Classroom": ["Aisha", "Ben", "Chloe", "Daniel", "Emma", "Finn", "Grace", "Hugo", "Ivy", "Jack"],
};
const FAQS = [
  { q: "Is Wheela free?", a: "Yes. Every wheel and picker on this page is free to use, as often as you like." },
  { q: "Do I need to sign up?", a: "No. There is no account, login, or signup. Open the page, add your options, and spin." },
  { q: "Is the spin really fair?", a: "Yes. Winners are chosen with your browser's cryptographically secure random generator, not a predictable pattern. Every option on the wheel has an equal chance." },
  { q: "Can I use Wheela in a classroom?", a: "Yes. Teachers use it to pick students, choose activities, split groups, and keep turns fair and visible." },
  { q: "Does Wheela save my names?", a: "No. Your spins stay in your browser. Saved wheels stay in this browser on this device." },
  { q: "Is Wheela safe to use for classrooms?", a: "Yes for fun picks. Don't put phone numbers, passwords, or very private names in a wheel you save or share." },
];
const EMOJIS = ["🎉", "🍕", "⭐", "🎲", "🍀", "🔥", "🌿", "💜"];

type SavedWheel = { id: string; value: { name: string; entries: string[] }; created_at?: string };

async function callRecords(action: string, args: Record<string, unknown>) {
  const collection = String(args.collection || "items");
  const key = `wheela:${collection}`;
  const read = (): any[] => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
  const write = (rows: any[]) => localStorage.setItem(key, JSON.stringify(rows));
  if (action === "records.list") return { records: read() };
  if (action === "records.create") { const rows = read(); const row = { id: String(Date.now()) + Math.random().toString(36).slice(2), value: args.value }; rows.push(row); write(rows); return row; }
  if (action === "records.replace") { const rows = read().map(r => r.id === args.id ? { ...r, value: args.value } : r); write(rows); return { id: args.id, value: args.value }; }
  if (action === "records.delete") { write(read().filter(r => r.id !== args.id)); return { deleted: true }; }
  throw new Error("Unsupported action");
}

function cryptoIndex(n: number) {
  if (n <= 1) return 0;
  const arr = new Uint32Array(1);
  const limit = Math.floor(4294967296 / n) * n;
  let x = 0;
  do { window.crypto.getRandomValues(arr); x = arr[0]; } while (x >= limit);
  return x % n;
}
function cryptoFloat(): number {
  const arr = new Uint32Array(1);
  window.crypto.getRandomValues(arr);
  return arr[0] / 4294967296;
}
function cryptoShuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = cryptoIndex(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function parseLines(text: string) {
  return text.split("\n").map(s => s.trim()).filter(Boolean);
}

/* ---------- Original sounds, generated with Web Audio API ---------- */
let sharedCtx: AudioContext | null = null;
let sharedNoise: AudioBuffer | null = null;
function ensureAudio(): AudioContext | null {
  try {
    if (!sharedCtx) {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctor) return null;
      sharedCtx = new Ctor();
    }
    if (sharedCtx.state === "suspended") void sharedCtx.resume();
    return sharedCtx;
  } catch { return null; }
}
function getNoise(ctx: AudioContext): AudioBuffer {
  if (sharedNoise) return sharedNoise;
  const len = ctx.sampleRate * 0.5;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  sharedNoise = buf;
  return buf;
}
function playTick() {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(2100, t);
    osc.frequency.exponentialRampToValueAtTime(1150, t + 0.022);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  } catch { /* sound is optional; never break the spin */ }
}
function playCelebration() {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + 0.01;
    // Winner sound: ONLY noise bursts — one short confetti pop plus
    // three quick claps. No pitched notes, no melody, no arpeggio,
    // no jingle, and no bubbling. Total duration is under 1 second.
    const playNoiseBurst = (at: number, duration: number, frequency: number, peak: number) => {
      const src = ctx.createBufferSource();
      src.buffer = getNoise(ctx);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = frequency;
      filter.Q.value = 0.9;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(peak, at + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(at);
      src.stop(at + duration + 0.02);
    };
    // One short confetti pop.
    playNoiseBurst(start, 0.07, 1900, 0.12);
    // Three quick claps — filtered noise only.
    playNoiseBurst(start + 0.12, 0.08, 1100, 0.07);
    playNoiseBurst(start + 0.24, 0.08, 1100, 0.07);
    playNoiseBurst(start + 0.36, 0.09, 1100, 0.07);
  } catch { /* sound is optional */ }
}
/* Pointer is fixed at the TOP center (12 o'clock, canvas angle -90deg, pointing DOWN).
   Drawing and winner math MUST share these same constants. */
const POINTER_ANGLE_DEG = -90;
const SLICE_START_OFFSET_DEG = 0;

function winnerIndexAtRotation(rotationDeg: number, count: number): number {
  if (count < 1) return 0;
  const seg = 360 / count;
  const rel = (((POINTER_ANGLE_DEG - SLICE_START_OFFSET_DEG - rotationDeg) % 360) + 360) % 360;
  return Math.floor(rel / seg) % count;
}

function useSpinTicks(rotation: number, spinning: boolean, count: number, soundOnRef: React.MutableRefObject<boolean>) {
  const lastRef = useRef(-1);
  useEffect(() => {
    if (!spinning) { lastRef.current = -1; return; }
    if (count < 2) return;
    const idx = winnerIndexAtRotation(rotation, count);
    if (lastRef.current === -1) { lastRef.current = idx; return; }
    if (idx !== lastRef.current) {
      lastRef.current = idx;
      if (soundOnRef.current) playTick();
    }
  }, [rotation, spinning, count, soundOnRef]);
}

function WheelCanvas({ options, rotation, size = 520, palette }: { options: string[]; rotation: number; size?: number; palette: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr; canvas.height = size * dpr;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    ctx.scale(dpr, dpr);
    const cx = size / 2, cy = size / 2, r = size / 2 - 8;
    ctx.clearRect(0, 0, size, size);
    const n = Math.max(options.length, 1);
    const seg = (Math.PI * 2) / n;
    options.forEach((label, i) => {
      const start = ((rotation + SLICE_START_OFFSET_DEG) * Math.PI / 180) + i * seg;
      const end = start + seg;
      const fill = palette[i % palette.length];
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, start, end); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = "#FFFCF3"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(start + seg / 2);
      ctx.fillStyle = fill === "#FFFFFF" ? PURPLE : "#fff"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
      const fontSize = n > 10 ? 13 : n > 7 ? 15 : 18;
      ctx.font = `700 ${fontSize}px Fredoka, Nunito, sans-serif`;
      const maxW = r - 48;
      let text = label;
      while (ctx.measureText(text).width > maxW && text.length > 3) text = text.slice(0, -1);
      if (text !== label) text = text.slice(0, -1) + "…";
      ctx.fillText(text, r - 16, 0);
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = PURPLE; ctx.stroke();
    ctx.fillStyle = PURPLE; ctx.font = "700 22px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("★", cx, cy + 1);
  }, [options, rotation, size, palette]);
  return <canvas ref={ref} width={size} height={size} className="h-auto w-full max-w-[520px]" aria-label={`Wheel with ${options.length} options`} />;
}

function useWheel(options: string[]) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const spinWith = (list: string[], onDone: (winner: string) => void) => {
    if (spinning || list.length < 2) return;
    const n = list.length;
    const seg = 360 / n;
    // 1) Pick a random winner first.
    const pickedIndex = cryptoIndex(n);
    // 2) Land in the MIDDLE of the winning slice, never near a border.
    // Jitter is limited to +/-15% of slice width from center, so the pointer
    // tip always sits in the middle 60% of the slice and never within 20% of
    // either white edge line.
    const jitterDeg = (cryptoFloat() - 0.5) * 0.3 * seg;
    // Slice i center angle = rotation + SLICE_START_OFFSET_DEG + i*seg + seg/2  ≡  POINTER_ANGLE_DEG (mod 360)
    const desiredMod = (((POINTER_ANGLE_DEG - SLICE_START_OFFSET_DEG - pickedIndex * seg - seg / 2 - jitterDeg) % 360) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (((desiredMod - currentMod) % 360) + 360) % 360;
    const turns = 7 + cryptoIndex(3); // 7-9 full turns
    const target = rotation + 360 * turns + delta;
    const start = rotation, end = target, duration = 7500, started = performance.now();
    setSpinning(true);
    const tick = (now: number) => {
      const t = Math.min((now - started) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 5);
      const current = start + (end - start) * eased;
      setRotation(current);
      if (t < 1) requestAnimationFrame(tick);
      else {
        // 3) Safety: if the final angle sits within 20% of a border, nudge
        // inward toward the slice center before showing the winner.
        let finalEnd = end;
        const rel = (((POINTER_ANGLE_DEG - SLICE_START_OFFSET_DEG - finalEnd) % 360) + 360) % 360;
        const posInSlice = rel % seg;
        const distToEdge = Math.min(posInSlice, seg - posInSlice);
        if (distToEdge < 0.2 * seg) {
          const delta = seg / 2 - posInSlice;
          finalEnd = finalEnd - delta;
        }
        setRotation(finalEnd);
        setSpinning(false);
        // 4) Double-check: recalculate winner from FINAL angle + pointer, display THAT.
        const recalculated = winnerIndexAtRotation(finalEnd, n);
        onDone(list[recalculated]);
      }
    };
    requestAnimationFrame(tick);
  };
  const spin = (onDone: (winner: string) => void) => spinWith(options, onDone);
  return { rotation, spinning, spin, spinWith };
}

function Confetti() {
  const pieces = useMemo(() => Array.from({ length: 48 }, (_, i) => ({
    left: `${(i * 37) % 100}%`, delay: `${(i % 12) * 0.08}s`, bg: COLORS[i % COLORS.length],
    w: 7 + (i % 3) * 4, h: 9 + (i % 4) * 3, round: i % 3 === 0,
  })), []);
  return <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">{pieces.map((p, i) => <span key={i} className="confetti-piece" style={{ left: p.left, animationDelay: p.delay, background: p.bg, width: p.w, height: p.h, borderRadius: p.round ? "50%" : 3 }} />)}</div>;
}

function WinnerModal({ winner, onClose, onDismiss, onRemove, soundOn, onToggleSound }: { winner: string; onClose: () => void; onDismiss: () => void; onRemove?: () => void; soundOn: boolean; onToggleSound: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onDismiss(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onDismiss]);
  return (
    <div onClick={(e) => { if (e.target === e.currentTarget) onDismiss(); }} className="fixed inset-0 z-50 overflow-y-auto bg-[#2C2244]/60 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="Winner">
      <div onClick={(e) => { if (e.target === e.currentTarget) onDismiss(); }} className="min-h-full flex items-center justify-center px-4">
        <div onClick={(e) => e.stopPropagation()} className="pop-in relative w-full max-w-md overflow-hidden rounded-[28px] bg-white p-6 text-center shadow-2xl sm:p-8">
          <Confetti />
          <div className="relative flex items-start justify-between gap-2">
            <button onClick={onToggleSound} aria-pressed={!soundOn} aria-label={soundOn ? "Mute sounds" : "Unmute sounds"} className="btn-press relative z-10 flex items-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-white px-3 py-2 text-sm font-extrabold text-[var(--ink)]">
              {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              {soundOn ? "Mute" : "Unmute"}
            </button>
            <button onClick={onDismiss} aria-label="Close winner popup" title="Close" className="btn-press relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--line)] bg-white text-[var(--ink)] hover:border-[var(--coral-deep)] hover:text-[var(--coral-deep)]"><X size={20} strokeWidth={3} /></button>
          </div>
          <div className="winner-bounce mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--sun)] text-3xl">🎉</div>
          <p className="font-bold uppercase tracking-[0.18em] text-[var(--coral-deep)]">The wheel has spoken</p>
          <h3 className="mt-2 text-4xl font-bold text-[var(--purple)] [overflow-wrap:anywhere] sm:text-5xl">{winner}</h3>
          <p className="mt-3 text-[var(--muted)]">Spin it. Pick it. Done.</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button onClick={onClose} className="btn-press rounded-full bg-[var(--purple)] px-6 py-3 font-extrabold text-white">Spin again</button>
            {onRemove && <button onClick={onRemove} className="btn-press rounded-full border-2 border-[var(--line)] px-6 py-3 font-extrabold text-[var(--ink)]">Remove winner</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return <div className="mb-6 max-w-2xl"><p className="mb-2 text-sm font-black uppercase tracking-[0.16em] text-[var(--coral-deep)]">{kicker}</p><h2 className="text-3xl font-semibold leading-tight text-[var(--purple-deep)] sm:text-4xl">{title}</h2>{sub && <p className="mt-2 text-base leading-relaxed text-[var(--muted)]">{sub}</p>}</div>;
}

type LegalPageKey = "about" | "privacy" | "terms" | "disclaimer";

function LegalPage({ page, onBack }: { page: LegalPageKey; onBack: () => void }) {
  const titles: Record<LegalPageKey, string> = {
    about: "About Wheela",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    disclaimer: "Disclaimer",
  };
  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
      <h1 className="text-[clamp(1.9rem,4vw,2.9rem)] font-semibold leading-[1.05] text-[var(--purple-deep)]">{titles[page]}</h1>
      <div className="mt-6 rounded-[28px] bg-white p-6 card-shadow sm:p-8">
        {page === "about" && (
          <div className="space-y-4 leading-relaxed text-[var(--muted)]">
            <p><strong className="text-[var(--ink)]">Wheela is a free fun wheel spinner.</strong></p>
            <p>For fun and fair play only. Spin to pick names, dinner, teams, yes/no for fun.</p>
            <p>Not for gambling, not for serious life decisions. For serious decisions, do Istikhara and seek advice.</p>
            <p>No account needed, spins stay in your browser.</p>
          </div>
        )}
        {page === "privacy" && (
          <div className="space-y-4 leading-relaxed text-[var(--muted)]">
            <p><strong className="text-[var(--ink)]">No account, no sign-up.</strong></p>
            <p>We do not collect names, emails, or wheel entries.</p>
            <p>Entries stay in your browser and are not sent to us.</p>
            <p>If ads run later (Google AdSense), Google may use cookies to show ads. You can block cookies in your browser.</p>
          </div>
        )}
        {page === "terms" && (
          <div className="space-y-4 leading-relaxed text-[var(--muted)]">
            <p><strong className="text-[var(--ink)]">Free to use for fun.</strong></p>
            <p>You are responsible for what you put on the wheel.</p>
            <p>Do not use for gambling, betting, or money decisions.</p>
            <p>We can change or stop the site anytime.</p>
          </div>
        )}
        {page === "disclaimer" && (
          <div className="space-y-4 leading-relaxed text-[var(--muted)]">
            <p><strong className="text-[var(--ink)]">Results are random for fun only</strong>, not advice, not fortune-telling, not a decision-maker for serious life choices.</p>
          </div>
        )}

      </div>
      <button onClick={onBack} className="btn-press mt-6 rounded-full bg-[var(--purple)] px-6 py-3 font-extrabold text-white">← Back to wheel</button>
    </main>
  );
}

export default function App() {
  const [entriesText, setEntriesText] = useState(DEFAULT_ENTRIES);
  const options = useMemo(() => parseLines(entriesText), [entriesText]);
  const [removeWinner, setRemoveWinner] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mainWheel = useWheel(options);

  const [savedWheels, setSavedWheels] = useState<SavedWheel[]>([]);
  const [showMyWheels, setShowMyWheels] = useState(false);
  const [showSave, setShowSave] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState("");
  const [loadedId, setLoadedId] = useState<string | null>(null);

  const [question, setQuestion] = useState("");
  const [ynWinner, setYnWinner] = useState<string | null>(null);
  const ynWheel = useWheel(["Yes", "No"]);
  const foodWheel = useWheel(FOOD);
  const [foodWinner, setFoodWinner] = useState<string | null>(null);

  const [openFaq, setOpenFaq] = useState(0);
  const [legalPage, setLegalPage] = useState<LegalPageKey | null>(null);
  const scrollToTopInstant = () => { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; };
  const openLegalPage = (page: LegalPageKey) => { setLegalPage(page); scrollToTopInstant(); requestAnimationFrame(() => { scrollToTopInstant(); }); };
  const backToWheel = () => { setLegalPage(null); scrollToTopInstant(); requestAnimationFrame(() => { scrollToTopInstant(); document.getElementById("wheel")?.scrollIntoView({ behavior: "auto", block: "start" }); }); };
  const [hasScrolled, setHasScrolled] = useState(false);
  const scrollToId = (id: string) => {
    setLegalPage(null);
    requestAnimationFrame(() => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); });
  };
  const [pickerText, setPickerText] = useState("Ava\nLiam\nMaya\nNoah\nZoe");
  const [pick, setPick] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [pickDisplay, setPickDisplay] = useState<string | null>(null);
  const pickTimerRef = useRef<number | null>(null);
  const [teamText, setTeamText] = useState("Ava\nLiam\nMaya\nNoah\nZoe\nLeo\nRuby\nMax");
  const [teams, setTeams] = useState<string[][] | null>(null);
  const [teamPicking, setTeamPicking] = useState(false);
  const teamTimerRef = useRef<number | null>(null);

  // Sound: default ON. Audio is unlocked on the first click/tap (browser rule).
  const [soundOn, setSoundOn] = useState(true);
  const soundOnRef = useRef(true);
  const [soundSettingId, setSoundSettingId] = useState<string | null>(null);
  const [soundSaving, setSoundSaving] = useState(false);

  const persistSound = async (next: boolean, existingId: string | null) => {
    setSoundSaving(true);
    try {
      if (existingId) {
        await callRecords("records.replace", { collection: "settings", id: existingId, value: { key: "sound", enabled: next } });
      } else {
        const created = await callRecords("records.create", { collection: "settings", value: { key: "sound", enabled: next }, idempotency_key: `sound-${Date.now()}-${cryptoIndex(1000000)}` });
        if (created?.id) setSoundSettingId(created.id);
      }
    } catch {
      // Sound still toggles for this visit even if the saved choice cannot be stored yet.
    } finally {
      setSoundSaving(false);
    }
  };
  const toggleSound = () => {
    ensureAudio();
    const next = !soundOn;
    setSoundOn(next);
    soundOnRef.current = next;
    void persistSound(next, soundSettingId);
  };

  // Unlock audio on first interaction, so later ticks/celebrations can play.
  useEffect(() => {
    const unlock = () => { ensureAudio(); };
    document.addEventListener("pointerdown", unlock);
    document.addEventListener("keydown", unlock);
    return () => {
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => { if (window.scrollY > 60) setHasScrolled(true); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ticks slow down naturally: they fire once per slice crossing, and the
  // wheel's eased rotation crosses slices more slowly as it stops.
  useSpinTicks(mainWheel.rotation, mainWheel.spinning, options.length, soundOnRef);
  useSpinTicks(ynWheel.rotation, ynWheel.spinning, 2, soundOnRef);
  useSpinTicks(foodWheel.rotation, foodWheel.spinning, FOOD.length, soundOnRef);

  // Celebration when a winner appears.
  useEffect(() => {
    if (winner && soundOnRef.current) playCelebration();
  }, [winner]);
  useEffect(() => {
    if (ynWinner && soundOnRef.current) playCelebration();
  }, [ynWinner]);
  useEffect(() => {
    if (foodWinner && soundOnRef.current) playCelebration();
  }, [foodWinner]);
  useEffect(() => {
    if (pick && soundOnRef.current) playCelebration();
  }, [pick]);

  const reloadRecords = async () => {
    try {
      const data = await callRecords("records.list", { collection: "wheels" });
      const records = Array.isArray(data?.records) ? data.records : [];
      setSavedWheels(records);
      setApiError("");
    } catch (e) {
      setApiError(e instanceof Error ? e.message : String(e));
    }
  };
  useEffect(() => {
    reloadRecords();
    // Load the saved sound choice, if one was stored earlier.
    (async () => {
      try {
        const data = await callRecords("records.list", { collection: "settings" });
        const records = Array.isArray(data?.records) ? data.records : [];
        const found = records.find((r: any) => r?.value?.key === "sound");
        if (found) {
          setSoundSettingId(found.id);
          const enabled = found.value.enabled !== false;
          setSoundOn(enabled);
          soundOnRef.current = enabled;
        }
      } catch { /* keep default ON for this visit */ }
    })();
  }, []);

  const handleMainSpin = () => {
    if (options.length < 2) { setNotice("Add at least two options to spin."); return; }
    ensureAudio();
    setNotice(""); mainWheel.spin(setWinner);
  };
  const handleSpinAgain = () => {
    if (!winner || mainWheel.spinning) return;
    ensureAudio();
    let nextOptions = options;
    if (removeWinner) {
      nextOptions = options.filter(o => o !== winner);
      if (nextOptions.length < 2) {
        setEntriesText(nextOptions.join("\n"));
        setWinner(null);
        setNotice("Winner removed. Add at least two entries to spin again.");
        return;
      }
      setEntriesText(nextOptions.join("\n"));
    }
    setWinner(null);
    setNotice("");
    // Close popup AND immediately auto-spin with the (possibly reduced) list.
    // spinWith uses nextOptions directly so removal takes effect this spin.
    mainWheel.spinWith(nextOptions, setWinner);
  };
  const handleNew = () => {
    setLegalPage(null);
    setEntriesText(""); setLoadedId(null); setShowSave(false); setShowMyWheels(false);
    setNotice("New wheel started. Type your entries, then save it when you are ready.");
    requestAnimationFrame(() => textareaRef.current?.focus());
  };
  const handleSaveClick = () => {
    if (options.length < 2) { setNotice("Add at least two entries before saving."); return; }
    setSaveName(loadedId ? (savedWheels.find(w => w.id === loadedId)?.value.name || "") : "");
    setShowSave(true); setShowMyWheels(false);
  };
  const commitSave = async () => {
    if (options.length < 2) { setNotice("Add at least two entries before saving."); return; }
    const name = saveName.trim() || `Wheel — ${options[0]}`;
    setSaving(true);
    let error: string | null = null;
    try {
      const key = `wheel-${Date.now()}-${cryptoIndex(1000000)}`;
      await callRecords("records.create", { collection: "wheels", value: { name, entries: options }, idempotency_key: key });
      await reloadRecords();
      setShowSave(false); setNotice(`Saved “${name}”. Find it under My wheels.`);
    } catch (e) { error = e instanceof Error ? e.message : String(e); setNotice(error); }
    setSaving(false);
  };
  const loadWheel = (w: SavedWheel) => {
    setEntriesText(w.value.entries.join("\n")); setLoadedId(w.id); setShowMyWheels(false);
    setNotice(`Loaded “${w.value.name}”.`);
  };
  const deleteWheel = async (w: SavedWheel) => {
    try { await callRecords("records.delete", { collection: "wheels", id: w.id }); await reloadRecords(); setNotice(`Deleted “${w.value.name}”.`); if (loadedId === w.id) setLoadedId(null); }
    catch (e) { setNotice(e instanceof Error ? e.message : String(e)); }
  };

  const doPick = () => {
    const list = parseLines(pickerText);
    if (list.length < 2 || picking) return;
    ensureAudio();
    // Pick the winner up front, but only reveal it after ~7.5s of
    // fast-then-slowing cycling, so it feels like a real spin.
    const final = list[cryptoIndex(list.length)];
    setPick(null);
    setPickDisplay(list[cryptoIndex(list.length)]);
    setPicking(true);
    const started = performance.now();
    const duration = 7500;
    const step = () => {
      const elapsed = performance.now() - started;
      if (elapsed >= duration) {
        setPick(final);
        setPickDisplay(null);
        setPicking(false);
        return;
      }
      const progress = elapsed / duration;
      setPickDisplay(list[cryptoIndex(list.length)]);
      if (soundOnRef.current) playTick();
      const delay = 70 + Math.pow(progress, 3) * 520;
      pickTimerRef.current = window.setTimeout(step, delay);
    };
    pickTimerRef.current = window.setTimeout(step, 80);
  };
  const doTeams = () => {
    const list = parseLines(teamText);
    if (list.length < 2 || teamPicking) return;
    ensureAudio();
    const makeTeams = (arr: string[]) => {
      const shuffled = cryptoShuffle(arr);
      return [shuffled.filter((_, i) => i % 2 === 0), shuffled.filter((_, i) => i % 2 === 1)];
    };
    const finalTeams = makeTeams(list);
    setTeamPicking(true);
    const started = performance.now();
    const duration = 7500;
    const step = () => {
      const elapsed = performance.now() - started;
      if (elapsed >= duration) {
        setTeams(finalTeams);
        setTeamPicking(false);
        if (soundOnRef.current) playCelebration();
        return;
      }
      const progress = elapsed / duration;
      setTeams(makeTeams(list));
      if (soundOnRef.current) playTick();
      const delay = 90 + Math.pow(progress, 3) * 520;
      teamTimerRef.current = window.setTimeout(step, delay);
    };
    teamTimerRef.current = window.setTimeout(step, 90);
  };
  const addEmoji = (emoji: string) => {
    const lines = entriesText.split("\n");
    if (!lines.length) setEntriesText(emoji);
    else { lines[lines.length - 1] = `${lines[lines.length - 1]} ${emoji}`.trim(); setEntriesText(lines.join("\n")); }
    setShowEmoji(false);
  };

  return (
    <div data-safe-area-inset-root className="min-h-[100dvh] overflow-x-clip bg-[var(--cream)]" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      <header data-safe-area-sticky-top className="sticky top-[var(--safe-area-inset-top)] z-40 border-b border-[var(--line)] bg-[var(--cream)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <a href="#top" className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--purple)] text-lg text-white">◉</span><span className="text-2xl font-bold text-[var(--purple)]">Wheela</span></a>
          <nav className="flex flex-wrap items-center gap-1 text-sm font-bold" aria-label="Main">
            <button onClick={handleNew} className="flex items-center gap-1 rounded-full px-3 py-2 hover:bg-white hover:text-[var(--purple)]"><FilePlus size={16} /> New</button>
            <button onClick={handleSaveClick} className="flex items-center gap-1 rounded-full px-3 py-2 hover:bg-white hover:text-[var(--purple)]"><Save size={16} /> Save</button>
            <a href="#how" className="rounded-full px-3 py-2 hover:bg-white hover:text-[var(--purple)]">How it works</a>
            <button onClick={() => setShowMyWheels(true)} className="flex items-center gap-1 rounded-full bg-[var(--purple)] px-3 py-2 text-white"><FolderOpen size={16} /> My wheels</button>
          </nav>
        </div>
      </header>

      <div data-safe-area-sticky-top className="sticky top-[calc(var(--safe-area-inset-top)+57px)] z-30 overflow-x-auto bg-[var(--cream)]/95 backdrop-blur">
        <nav aria-label="Wheels" className="mx-auto flex w-max max-w-full items-center gap-1 px-3 py-1.5">
          <button onClick={() => scrollToId("wheel")} className="whitespace-nowrap rounded-full bg-[var(--purple)] px-3 py-1.5 text-xs font-extrabold text-white">Main Wheel</button>
          <button onClick={() => scrollToId("yesno")} className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-[var(--purple)]">Yes / No Wheel</button>
          <button onClick={() => scrollToId("food")} className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-[var(--purple)]">Dinner Wheel</button>
          <button onClick={() => scrollToId("picker")} className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-[var(--purple)]">Random Picker</button>
          <button onClick={() => scrollToId("teams")} className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-[var(--purple)]">Team Picker</button>
        </nav>
      </div>

      {legalPage ? <LegalPage page={legalPage} onBack={backToWheel} /> : (
      <main id="top" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* HERO — wheel immediately visible */}
        <section id="wheel" className="scroll-mt-24 py-3 sm:py-5">
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:gap-8">
            <div>
              <h1 className="text-[clamp(1.9rem,4vw,2.9rem)] font-semibold leading-[1.05] text-[var(--purple-deep)]">Spin it. <span className="text-[var(--coral)]">Pick it.</span> Done.</h1>
              <p className="mt-1 text-[15px] leading-relaxed text-[var(--muted)]">Tap the wheel — or press SPIN. The wheel updates as you type.</p>
              <button onClick={() => scrollToId("yesno")} className="mt-1.5 text-left text-[13px] font-extrabold text-[var(--purple)] underline decoration-[var(--sun)] decoration-2 underline-offset-2">Also try: Yes/No Wheel • Dinner Wheel • Random Picker ↓</button>

              <div className="relative mx-auto mt-2 w-full max-w-[520px]">
                <button type="button" onClick={handleMainSpin} disabled={mainWheel.spinning || options.length < 2} className="relative block w-full cursor-pointer rounded-full disabled:cursor-not-allowed" aria-label={mainWheel.spinning ? "Spinning" : "Tap to spin wheel"}>
                  <WheelCanvas options={options.length ? options : ["Add options"]} rotation={mainWheel.rotation} palette={WHEEL_PALETTES[paletteIndex]} />
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-[clamp(1.7rem,5vw,2.6rem)] font-black leading-[1.05] text-white [text-shadow:0_3px_0_rgba(52,26,99,.45),0_6px_18px_rgba(0,0,0,.35)]">Tap to<br />spin wheel</span>
                </button>
                <div className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2" style={{ top: -6 }} aria-hidden="true">
                  <svg width="46" height="58" viewBox="0 0 46 58" fill="none" style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,.4))" }}><path d="M23 56L4 8Q23 -2 42 8L23 56z" fill="#E84E41" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" /></svg>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button onClick={handleMainSpin} disabled={mainWheel.spinning || options.length < 2} className="btn-press flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--coral)] px-6 py-3.5 text-base font-black text-white shadow-lg shadow-orange-200 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-10"><Play size={20} fill="currentColor" /> {mainWheel.spinning ? "Spinning…" : "SPIN"}</button>
                <button onClick={toggleSound} disabled={soundSaving} aria-pressed={soundOn} aria-label={soundOn ? "Turn sound off" : "Turn sound on"} title={soundOn ? "Sound on — tap to mute" : "Sound off — tap to unmute"} className="btn-press flex items-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-white px-4 py-3 font-extrabold text-[var(--ink)]">
                  {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  {soundOn ? "Sound on" : "Sound off"}
                </button>
                <button onClick={() => { setEntriesText(""); setLoadedId(null); setNotice("Entries cleared."); }} className="btn-press flex items-center gap-1 rounded-full border-2 border-[var(--line)] bg-white px-4 py-3 font-extrabold"><Eraser size={18} /> Clear</button>
                <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2"><span className="text-sm font-extrabold">Remove Winner</span><button role="switch" aria-checked={removeWinner} aria-label="Remove winner after spin" onClick={() => setRemoveWinner(!removeWinner)} className={`relative h-7 w-12 shrink-0 rounded-full ${removeWinner ? "bg-[var(--purple)]" : "bg-[#C9BFAE]"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${removeWinner ? "left-6" : "left-1"}`} /></button></div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-[var(--muted)]">Presets:</span>
                {Object.keys(PRESETS).map(name => <button key={name} onClick={() => { setEntriesText(PRESETS[name].join("\n")); setLoadedId(null); setNotice(`${name} wheel loaded.`); }} className="btn-press rounded-full bg-white px-3 py-2 text-sm font-extrabold text-[var(--purple)] hover:bg-[var(--purple-soft)]">{name}</button>)}
              </div>
              {options.length < 2 && <p className="mt-2 text-sm font-bold text-[var(--muted)]">Add at least two entries to spin.</p>}
            </div>

            <aside className="rounded-[28px] bg-white p-4 card-shadow sm:p-5 lg:mt-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-extrabold text-[var(--purple-deep)]">Entries</p>
                <div className="flex gap-1" aria-label="Entry tools">
                  <button title="Edit entries" aria-label="Edit entries" onClick={() => textareaRef.current?.focus()} className="rounded-full p-2 hover:bg-[var(--cream)]"><Pencil size={18} /></button>
                  <button title="Shuffle entries" aria-label="Shuffle entries" onClick={() => { if (options.length) { setEntriesText(cryptoShuffle(options).join("\n")); setNotice("Entries shuffled."); } }} className="rounded-full p-2 hover:bg-[var(--cream)]"><Shuffle size={18} /></button>
                  <button title="Sort entries" aria-label="Sort entries" onClick={() => { if (options.length) { setEntriesText([...options].sort((a, b) => a.localeCompare(b)).join("\n")); setNotice("Entries sorted A to Z."); } }} className="rounded-full p-2 hover:bg-[var(--cream)]"><ArrowDownAZ size={18} /></button>
                  <button title="Settings" aria-label="Settings" onClick={() => setShowSettings(!showSettings)} className={`rounded-full p-2 hover:bg-[var(--cream)] ${showSettings ? "bg-[var(--purple-soft)]" : ""}`}><Settings size={18} /></button>
                  <button title="Change wheel colours" aria-label="Change wheel colours" onClick={() => { setPaletteIndex((paletteIndex + 1) % WHEEL_PALETTES.length); setNotice("Wheel colours changed."); }} className="rounded-full p-2 hover:bg-[var(--cream)]"><Palette size={18} /></button>
                  <button title="Wheel images" aria-label="Wheel images" onClick={() => setNotice("Wheel images are not available yet.")} className="rounded-full p-2 hover:bg-[var(--cream)]"><ImageIcon size={18} /></button>
                </div>
              </div>

              {showSettings && <div className="mt-3 rounded-2xl bg-[var(--cream)] p-3"><p className="text-sm font-extrabold">Wheel settings</p><div className="mt-2 flex items-center justify-between gap-2"><span className="text-sm font-bold">Remove winner after each spin</span><button role="switch" aria-checked={removeWinner} aria-label="Remove winner after spin in settings" onClick={() => setRemoveWinner(!removeWinner)} className={`relative h-7 w-12 shrink-0 rounded-full ${removeWinner ? "bg-[var(--purple)]" : "bg-[#C9BFAE]"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${removeWinner ? "left-6" : "left-1"}`} /></button></div><p className="mt-2 text-xs font-semibold text-[var(--muted)]">Winners are chosen with your browser's secure random generator. Every entry has an equal chance.</p></div>}

              <label htmlFor="entries" className="sr-only">Entries</label>
              <textarea ref={textareaRef} id="entries" value={entriesText} onChange={e => setEntriesText(e.target.value)} rows={9} placeholder="Type/paste entries here" className="mt-3 w-full rounded-2xl border-2 border-[var(--line)] bg-[var(--cream)] p-3 text-[15px] font-semibold [overflow-wrap:anywhere]" />
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#2563EB] px-4 py-2 text-sm font-extrabold text-white">Entries: {options.length}</span>
                <button onClick={() => setShowEmoji(!showEmoji)} aria-label="Add emoji" className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--sun)] text-xl" title="Add emoji"><Smile size={20} /></button>
              </div>
              {showEmoji && <div className="mt-3 flex flex-wrap gap-2 rounded-2xl bg-[var(--cream)] p-2">{EMOJIS.map(e => <button key={e} onClick={() => addEmoji(e)} className="h-10 w-10 rounded-full bg-white text-xl hover:bg-[var(--sun)]" aria-label={`Add ${e}`}>{e}</button>)}</div>}
              {showSave && <div className="mt-3 rounded-2xl border-2 border-[var(--line)] p-3"><label htmlFor="save-name" className="block text-sm font-extrabold">Name this wheel</label><input id="save-name" value={saveName} onChange={e => setSaveName(e.target.value)} placeholder="e.g. Friday dinner" className="mt-2 w-full rounded-xl border-2 border-[var(--line)] bg-[var(--cream)] p-2.5 font-semibold [overflow-wrap:anywhere]" /><div className="mt-2 flex gap-2"><button onClick={commitSave} disabled={saving} className="btn-press flex-1 rounded-full bg-[var(--purple)] px-4 py-2.5 font-extrabold text-white disabled:opacity-60">{saving ? "Saving…" : "Save wheel"}</button><button onClick={() => setShowSave(false)} className="rounded-full border-2 border-[var(--line)] px-4 py-2.5 font-extrabold">Cancel</button></div><p className="mt-2 text-xs font-semibold text-[var(--muted)]">Saved wheels stay in this browser on this device.</p></div>}
              <p className="mt-3 min-h-[20px] text-sm font-bold text-[var(--coral-deep)]" aria-live="polite">{notice}</p>
              {apiError && <p className="mt-1 text-xs font-semibold text-[var(--muted)]">Saved wheels could not be loaded right now. Your wheel still spins in this tab.</p>}
              {loadedId && <p className="mt-1 text-xs font-extrabold text-[#08795F]">Loaded saved wheel — saving again will create a new copy.</p>}
            </aside>
          </div>
        </section>



        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <section id="yesno" className="scroll-mt-24 rounded-[32px] bg-[var(--purple)] p-5 text-white card-shadow sm:p-7">
            <div className="flex items-center gap-2 text-[var(--sun)]"><HelpCircle size={20} /><span className="text-xs font-black uppercase tracking-[0.18em]">Quick decision</span></div>
            <h2 className="mt-2 text-3xl font-semibold">Yes / No Wheel</h2><p className="mt-1 text-white/80">Stuck between two choices? Ask it out loud, then spin.</p>
            <label htmlFor="question" className="mt-5 block font-extrabold">Ask a question <span className="font-semibold text-white/70">(optional)</span></label>
            <input id="question" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Should we order dessert?" className="mt-2 w-full rounded-2xl border-2 border-white/20 bg-white/10 p-3 font-semibold text-white placeholder:text-white/60 [overflow-wrap:anywhere]" />
            <div className="relative mx-auto mt-5 w-fit"><div className="pointer-events-none relative z-10 mx-auto mb-[-14px] w-fit text-[var(--sun)]" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.35))" }}><svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22L5 2h14z" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg></div><button type="button" onClick={() => { ensureAudio(); ynWheel.spin(setYnWinner); }} disabled={ynWheel.spinning} className="block cursor-pointer rounded-full disabled:cursor-not-allowed" aria-label={ynWheel.spinning ? "Spinning" : "Tap to spin Yes / No wheel"}><WheelCanvas options={["Yes", "No"]} rotation={ynWheel.rotation} size={260} palette={WHEEL_PALETTES[0]} /></button></div>
            <button onClick={() => { ensureAudio(); ynWheel.spin(setYnWinner); }} disabled={ynWheel.spinning} className="btn-press mt-4 w-full rounded-full bg-[var(--sun)] py-3.5 font-black text-[var(--purple-deep)] disabled:opacity-60">{ynWheel.spinning ? "Spinning…" : "Spin Yes / No"}</button>
            {ynWinner && <div className="pop-in mt-4 rounded-2xl bg-white p-4 text-center text-[var(--purple-deep)]"><p className="text-xs font-black uppercase tracking-widest text-[var(--muted)]">Answer</p><p className="text-4xl font-bold">{ynWinner}</p>{question && <p className="mt-1 text-sm font-semibold [overflow-wrap:anywhere]">“{question}”</p>}<button onClick={() => { ensureAudio(); setYnWinner(null); ynWheel.spin(setYnWinner); }} disabled={ynWheel.spinning} className="btn-press mt-3 w-full rounded-full bg-[var(--purple)] py-2.5 font-extrabold text-white disabled:opacity-60">{ynWheel.spinning ? "Spinning…" : "Spin again"}</button></div>}
          </section>

          <section id="picker" className="scroll-mt-24 rounded-[32px] bg-white p-5 card-shadow sm:p-7">
            <div className="flex items-center gap-2 text-[var(--coral-deep)]"><Dices size={20} /><span className="text-xs font-black uppercase tracking-[0.18em]">No wheel needed</span></div>
            <h2 className="mt-2 text-3xl font-semibold text-[var(--purple-deep)]">Random Picker</h2><p className="mt-1 text-[var(--muted)]">Paste a list and pick one winner instantly.</p>
            <label htmlFor="picker-input" className="mt-5 block font-extrabold">Paste names or options</label>
            <textarea id="picker-input" value={pickerText} onChange={e => setPickerText(e.target.value)} rows={6} className="mt-2 w-full rounded-2xl border-2 border-[var(--line)] bg-[var(--cream)] p-3 font-semibold [overflow-wrap:anywhere]" />
            <button onClick={doPick} disabled={picking} className="btn-press mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--purple)] py-3.5 font-extrabold text-white disabled:opacity-60"><Sparkles size={18} /> {picking ? "Picking…" : "Pick one at random"}</button>
            <div className="mt-4 min-h-[104px] rounded-2xl bg-[var(--coral-soft)] p-5 text-center">{pick ? <><p className="text-xs font-black uppercase tracking-widest text-[var(--coral-deep)]">Picked for you</p><p className="mt-1 text-4xl font-bold text-[var(--purple-deep)] [overflow-wrap:anywhere]">{pick}</p></> : picking && pickDisplay ? <><p className="text-xs font-black uppercase tracking-widest text-[var(--coral-deep)]">Picking…</p><p className="mt-1 text-4xl font-bold text-[var(--purple-deep)] [overflow-wrap:anywhere]">{pickDisplay}</p></> : <p className="pt-5 font-bold text-[var(--muted)]">Your winner will appear here.</p>}</div>
          </section>

          <section id="food" className="scroll-mt-24 rounded-[32px] bg-[var(--mint-soft)] p-5 card-shadow sm:p-7">
            <div className="flex items-center gap-2 text-[#08795F]"><UtensilsCrossed size={20} /><span className="text-xs font-black uppercase tracking-[0.18em]">Dinner dilemma</span></div>
            <h2 className="mt-2 text-3xl font-semibold text-[var(--purple-deep)]">What To Eat?</h2><p className="mt-1 text-[var(--muted)]">End the “what should we eat?” debate in one spin.</p>
            <div className="relative mx-auto mt-4 w-fit"><div className="pointer-events-none relative z-10 mx-auto mb-[-14px] w-fit text-[var(--coral)]" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.35))" }}><svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22L5 2h14z" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg></div><button type="button" onClick={() => { ensureAudio(); foodWheel.spin(setFoodWinner); }} disabled={foodWheel.spinning} className="block cursor-pointer rounded-full disabled:cursor-not-allowed" aria-label={foodWheel.spinning ? "Spinning" : "Tap to spin Dinner wheel"}><WheelCanvas options={FOOD} rotation={foodWheel.rotation} size={260} palette={WHEEL_PALETTES[0]} /></button></div>
            <button onClick={() => { ensureAudio(); foodWheel.spin(setFoodWinner); }} disabled={foodWheel.spinning} className="btn-press mt-4 w-full rounded-full bg-[var(--purple)] py-3.5 font-extrabold text-white disabled:opacity-60">{foodWheel.spinning ? "Spinning…" : "Spin for dinner"}</button>
            {foodWinner && <div className="pop-in mt-4 rounded-2xl bg-white p-4 text-center"><p className="text-xs font-black uppercase tracking-widest text-[var(--muted)]">Tonight it's</p><p className="text-4xl font-bold text-[var(--purple)]">{foodWinner}</p><button onClick={() => { ensureAudio(); setFoodWinner(null); foodWheel.spin(setFoodWinner); }} disabled={foodWheel.spinning} className="btn-press mt-3 w-full rounded-full bg-[var(--purple)] py-2.5 font-extrabold text-white disabled:opacity-60">{foodWheel.spinning ? "Spinning…" : "Spin again"}</button></div>}
          </section>

          <section id="teams" className="scroll-mt-24 rounded-[32px] bg-white p-5 card-shadow sm:p-7">
            <div className="flex items-center gap-2 text-[var(--purple)]"><Users size={20} /><span className="text-xs font-black uppercase tracking-[0.18em]">Fair teams</span></div>
            <h2 className="mt-2 text-3xl font-semibold text-[var(--purple-deep)]">Team Picker</h2><p className="mt-1 text-[var(--muted)]">Paste names and split them into two random teams.</p>
            <label htmlFor="team-input" className="mt-5 block font-extrabold">Paste names</label>
            <textarea id="team-input" value={teamText} onChange={e => setTeamText(e.target.value)} rows={6} className="mt-2 w-full rounded-2xl border-2 border-[var(--line)] bg-[var(--cream)] p-3 font-semibold [overflow-wrap:anywhere]" />
            <button onClick={doTeams} disabled={teamPicking} className="btn-press mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--coral)] py-3.5 font-extrabold text-white disabled:opacity-60"><Shuffle size={18} /> {teamPicking ? "Shuffling…" : "Split into 2 teams"}</button>
            {teamPicking && <p className="mt-3 text-center text-sm font-extrabold text-[var(--muted)]" aria-live="polite">Shuffling teams…</p>}
            {teams && <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-[var(--purple-soft)] p-4"><h3 className="font-bold text-[var(--purple)]">Team Mint 🌿</h3><ul className="mt-2 space-y-1">{teams[0].map(n => <li key={n} className="font-semibold [overflow-wrap:anywhere]">• {n}</li>)}</ul></div><div className="rounded-2xl bg-[var(--coral-soft)] p-4"><h3 className="font-bold text-[var(--coral-deep)]">Team Coral 🍑</h3><ul className="mt-2 space-y-1">{teams[1].map(n => <li key={n} className="font-semibold [overflow-wrap:anywhere]">• {n}</li>)}</ul></div></div>}
          </section>
        </div>

        <section id="how" className="mt-14 scroll-mt-24">
          <SectionHeading kicker="How it works" title="Three steps to a decision" />
          <div className="grid gap-4 md:grid-cols-3">
            {[{ n: "1", t: "Add your options", d: "Type names, foods, activities, or anything else — one per line." }, { n: "2", t: "Spin the wheel", d: "Tap the wheel or press SPIN and watch the wheel slow down. Everyone can see it happen." }, { n: "3", t: "Accept the result", d: "The winner pops up with confetti. Spin again, or remove the winner and keep going." }].map(s => <article key={s.n} className="rounded-[28px] bg-white p-6 card-shadow"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--purple)] text-xl font-bold text-white">{s.n}</span><h3 className="mt-4 text-xl font-semibold text-[var(--purple-deep)]">{s.t}</h3><p className="mt-2 leading-relaxed text-[var(--muted)]">{s.d}</p></article>)}
          </div>
        </section>

        <section className="mt-14 grid gap-6 rounded-[32px] bg-[var(--purple)] p-6 text-white sm:p-9 lg:grid-cols-2">
          <div><p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--sun)]">Why Wheela is fair</p><h2 className="mt-2 text-3xl font-semibold sm:text-4xl">No favourites. No fixed spins.</h2><p className="mt-3 leading-relaxed text-white/80">Wheela uses your browser's cryptographically secure random generator — the same kind of randomness used for secure web features — to choose each winner. The result is not decided by timing, clicks, or a repeating pattern.</p><div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full bg-white/10 px-3 py-2 text-sm font-bold">✓ Equal chance for every option</span><span className="rounded-full bg-white/10 px-3 py-2 text-sm font-bold">✓ Visible spin, every time</span><span className="rounded-full bg-white/10 px-3 py-2 text-sm font-bold">✓ No account or tracking needed</span></div></div>
          <div className="rounded-[24px] bg-white p-6 text-[var(--ink)]"><h3 className="flex items-center gap-2 text-xl font-semibold text-[var(--purple-deep)]"><Trophy className="text-[var(--coral)]" /> Made for real moments</h3><ul className="mt-4 space-y-3 font-semibold text-[var(--muted)]"><li><strong className="text-[var(--ink)]">For teachers:</strong> pick students, choose groups, and make classroom turns feel fair.</li><li><strong className="text-[var(--ink)]">For friends &amp; family:</strong> settle dinner, movie night, chores, and who goes first.</li><li><strong className="text-[var(--ink)]">For giveaways:</strong> pick a winner in front of everyone, with a clear spin to show.</li></ul></div>
        </section>

        <section id="faq" className="mt-14 scroll-mt-24">
          <SectionHeading kicker="Questions" title="Frequently asked questions" />
          <div className="space-y-3">{FAQS.map((f, i) => { const open = openFaq === i; return <div key={f.q} className="rounded-2xl bg-white p-5 card-shadow"><button type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? -1 : i)} className="flex w-full cursor-pointer items-center justify-between gap-3 text-left font-extrabold text-[var(--purple-deep)]">{f.q}<ChevronDown className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} /></button>{open && <p className="mt-3 leading-relaxed text-[var(--muted)]">{f.a}</p>}</div>; })}</div>
        </section>
      </main>
      )}

      <footer className="bg-[var(--purple-deep)] px-4 py-10 text-white/85 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div className="max-w-md"><p className="flex items-center gap-2 text-2xl font-bold text-white"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg text-[var(--purple)]">◉</span>Wheela</p><p className="mt-3 text-sm leading-relaxed">Spin it. Pick it. Done.</p><p className="mt-4 rounded-2xl bg-white/10 p-4 text-xs leading-relaxed">For fun and fair play only. Not for gambling or serious life decisions. For serious decisions, do Istikhara and seek advice.</p></div>
            <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold" aria-label="Legal"><button onClick={() => openLegalPage("about")} className="hover:text-white">About</button><span aria-hidden="true" className="text-white/40">|</span><button onClick={() => openLegalPage("privacy")} className="hover:text-white">Privacy Policy</button><span aria-hidden="true" className="text-white/40">|</span><button onClick={() => openLegalPage("terms")} className="hover:text-white">Terms</button><span aria-hidden="true" className="text-white/40">|</span><button onClick={() => openLegalPage("disclaimer")} className="hover:text-white">Disclaimer</button></nav>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs"><p>© 2026 Wheela. All rights reserved.</p><p className="flex items-center gap-1">Made with <Heart size={13} className="text-[var(--coral)]" fill="currentColor" /> for fair decisions.</p></div>
        </div>
      </footer>

      {winner && <WinnerModal winner={winner} onClose={handleSpinAgain} onDismiss={() => setWinner(null)} onRemove={() => { setEntriesText(options.filter(o => o !== winner).join("\n")); setWinner(null); }} soundOn={soundOn} onToggleSound={toggleSound} />}
      {ynWinner && <WinnerModal winner={ynWinner} onClose={() => { ensureAudio(); setYnWinner(null); ynWheel.spin(setYnWinner); }} onDismiss={() => setYnWinner(null)} soundOn={soundOn} onToggleSound={toggleSound} />}
      {foodWinner && <WinnerModal winner={foodWinner} onClose={() => { ensureAudio(); setFoodWinner(null); foodWheel.spin(setFoodWinner); }} onDismiss={() => setFoodWinner(null)} soundOn={soundOn} onToggleSound={toggleSound} />}

      {showMyWheels && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2C2244]/60 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="My wheels">
          <div className="min-h-full flex items-center justify-center px-4">
            <div className="pop-in w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl sm:p-7">
              <div className="flex items-start justify-between gap-3"><div><h3 className="text-2xl font-semibold text-[var(--purple-deep)]">My wheels</h3><p className="mt-1 text-sm text-[var(--muted)]">Saved wheels stay in this browser on this device.</p></div><button onClick={() => setShowMyWheels(false)} aria-label="Close My wheels" className="rounded-full bg-[var(--cream)] p-2"><X size={18} /></button></div>
              {apiError && <p className="mt-4 rounded-2xl bg-[var(--coral-soft)] p-3 text-sm font-bold text-[var(--coral-deep)]">Saved wheels could not be loaded right now.</p>}
              {!apiError && savedWheels.length === 0 && <p className="mt-4 rounded-2xl bg-[var(--cream)] p-4 text-sm font-bold text-[var(--muted)]">No saved wheels yet. Build a wheel and press Save.</p>}
              <div className="mt-4 space-y-2">{savedWheels.map(w => <div key={w.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line)] p-3"><div className="min-w-0"><p className="font-extrabold text-[var(--purple-deep)] [overflow-wrap:anywhere]">{w.value.name}</p><p className="text-xs font-bold text-[var(--muted)]">{w.value.entries.length} entries • {w.value.entries.slice(0, 3).join(", ")}</p></div><div className="flex shrink-0 gap-2"><button onClick={() => loadWheel(w)} className="btn-press rounded-full bg-[var(--purple)] px-4 py-2 text-sm font-extrabold text-white">Load</button><button onClick={() => deleteWheel(w)} aria-label={`Delete ${w.value.name}`} className="rounded-full border border-[var(--line)] p-2 text-[var(--muted)] hover:text-[var(--coral-deep)]"><Trash2 size={16} /></button></div></div>)}</div>
              <button onClick={() => setShowMyWheels(false)} className="btn-press mt-5 w-full rounded-full border-2 border-[var(--line)] py-3 font-extrabold">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
