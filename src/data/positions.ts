// Posizioni di scale e accordi sul manico (accordatura standard).
// Fonte delle regole: Vaideology (posizione = tasto dell'indice, un dito per tasto)
// e il sistema CAGED. Vedi docs/prototipi/ per il prototipo di riferimento.

// Corde a vuoto dalla 1ª (Mi cantino) alla 6ª (Mi grave), in MIDI.
export const STD_TUNING = [64, 59, 55, 50, 45, 40];
export const MAX_POS_FRET = 17;
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];

const LETTERS_EN = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTERS_IT = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];

export interface DegreeDef {
  iv: number[];   // semitoni dalla tonica
  let: number[];  // offset di lettera, per scrivere la nota giusta (Mi♭ e non Re♯)
  deg: string[];  // etichetta del grado
  minor: boolean; // tonalità minore (decide come si scrive la tonica)
}

export const SCALE_DEFS: Record<string, DegreeDef> = {
  Maggiore: { iv: [0, 2, 4, 5, 7, 9, 11], let: [0, 1, 2, 3, 4, 5, 6], deg: ['1', '2', '3', '4', '5', '6', '7'], minor: false },
  'Minore naturale': { iv: [0, 2, 3, 5, 7, 8, 10], let: [0, 1, 2, 3, 4, 5, 6], deg: ['1', '2', '♭3', '4', '5', '♭6', '♭7'], minor: true },
  'Pentatonica maggiore': { iv: [0, 2, 4, 7, 9], let: [0, 1, 2, 4, 5], deg: ['1', '2', '3', '5', '6'], minor: false },
  'Pentatonica minore': { iv: [0, 3, 5, 7, 10], let: [0, 2, 3, 4, 6], deg: ['1', '♭3', '4', '5', '♭7'], minor: true },
  Blues: { iv: [0, 3, 5, 6, 7, 10], let: [0, 2, 3, 4, 4, 6], deg: ['1', '♭3', '4', '♭5', '5', '♭7'], minor: true },
};

// Scale usate solo come "contorno" degli accordi.
const CTX_DEFS: Record<string, DegreeDef> = {
  Misolidio: { iv: [0, 2, 4, 5, 7, 9, 10], let: [0, 1, 2, 3, 4, 5, 6], deg: ['1', '2', '3', '4', '5', '6', '♭7'], minor: false },
  Dorico: { iv: [0, 2, 3, 5, 7, 9, 10], let: [0, 1, 2, 3, 4, 5, 6], deg: ['1', '2', '♭3', '4', '5', '6', '♭7'], minor: true },
};
export const contextScale = (name: string): DegreeDef => SCALE_DEFS[name] ?? CTX_DEFS[name];
export const CONTEXT_LABEL: Record<string, string> = {
  Maggiore: 'maggiore', 'Minore naturale': 'minore naturale', Misolidio: 'misolidia', Dorico: 'dorica',
};

export interface ChordDef extends DegreeDef {
  ctx: string | null; // scala di contorno, se ha senso
}
export const CHORD_DEFS: Record<string, ChordDef> = {
  Maggiore: { iv: [0, 4, 7], let: [0, 2, 4], deg: ['1', '3', '5'], minor: false, ctx: 'Maggiore' },
  Minore: { iv: [0, 3, 7], let: [0, 2, 4], deg: ['1', '♭3', '5'], minor: true, ctx: 'Minore naturale' },
  '7': { iv: [0, 4, 7, 10], let: [0, 2, 4, 6], deg: ['1', '3', '5', '♭7'], minor: false, ctx: 'Misolidio' },
  Maj7: { iv: [0, 4, 7, 11], let: [0, 2, 4, 6], deg: ['1', '3', '5', '7'], minor: false, ctx: 'Maggiore' },
  m7: { iv: [0, 3, 7, 10], let: [0, 2, 4, 6], deg: ['1', '♭3', '5', '♭7'], minor: true, ctx: 'Dorico' },
  sus4: { iv: [0, 5, 7], let: [0, 3, 4], deg: ['1', '4', '5'], minor: false, ctx: null },
  Diminuito: { iv: [0, 3, 6], let: [0, 2, 4], deg: ['1', '♭3', '♭5'], minor: true, ctx: null },
  Aumentato: { iv: [0, 4, 8], let: [0, 2, 4], deg: ['1', '3', '♯5'], minor: false, ctx: null },
};

// Tonica scritta come si usa: tonalità maggiori con i bemolli, minori con i diesis più comuni.
const ROOTS_MAJ = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const ROOTS_MIN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];

const mod12 = (n: number) => ((n % 12) + 12) % 12;

// Nome corretto di una nota della scala o dell'accordo (lettera + alterazione).
export function spell(rootPc: number, minor: boolean, semis: number, letOff: number, lang: 'EN' | 'IT'): string {
  const rootName = (minor ? ROOTS_MIN : ROOTS_MAJ)[rootPc];
  const letter = (LETTERS_EN.indexOf(rootName[0]) + letOff) % 7;
  let acc = mod12(rootPc + semis - LETTER_PC[letter]);
  if (acc > 6) acc -= 12;
  const sign = acc === 0 ? '' : acc === 1 ? '♯' : acc === 2 ? '𝄪' : acc === -1 ? '♭' : '𝄫';
  return (lang === 'IT' ? LETTERS_IT : LETTERS_EN)[letter] + sign;
}

export interface PosNote {
  s: number;       // corda (0 = 1ª)
  f: number;       // tasto
  m: number;       // MIDI
  d: number;       // indice del grado nella scala (-1 se non c'è)
  chord?: boolean; // nota dell'accordo (vista CAGED delle scale)
}

export interface Position {
  p: number;        // posizione: tasto dell'indice
  notes: PosNote[];
  lo: number;
  hi: number;
  open: boolean;    // usa corde a vuoto
  shape?: string;   // forma CAGED (C, A, G, E, D)
  muted?: number[]; // corde da non suonare (accordi)
  barre?: Barre | null;             // barré dell'indice (accordi)
  fingers?: Record<string, number>; // dito per ogni nota premuta, chiave "corda-tasto" (accordi)
}

export interface Barre {
  fret: number;
  from: number; // corda più acuta coperta (indice 0 = 1ª)
  to: number;   // corda più grave coperta
}

// Barré: il tasto più basso premuto compare su almeno due corde e tutte le corde in mezzo
// sono suonate allo stesso tasto o più su (nessuna corda a vuoto o muta in mezzo).
function findBarre(notes: PosNote[], muted: number[]): Barre | null {
  const fretted = notes.filter((n) => n.f > 0);
  if (!fretted.length) return null;
  const fmin = Math.min(...fretted.map((n) => n.f));
  const onMin = fretted.filter((n) => n.f === fmin).map((n) => n.s);
  if (onMin.length < 2) return null;
  const from = Math.min(...onMin), to = Math.max(...onMin);
  for (let s = from; s <= to; s++) {
    const n = notes.find((x) => x.s === s);
    if (!n || muted.includes(s) || n.f < fmin) return null;
  }
  return { fret: fmin, from, to };
}

// Diteggiatura: l'indice prende il barré, se c'è; le altre note ricevono le dita in ordine di tasto
// (a parità di tasto dalla corda più grave). Se le dita non bastano, le note allo stesso tasto
// prendono lo stesso dito (piccolo barré, come nella forma di La).
function findFingers(notes: PosNote[], barre: Barre | null): Record<string, number> {
  const out: Record<string, number> = {};
  const key = (n: PosNote) => `${n.s}-${n.f}`;
  const fretted = notes.filter((n) => n.f > 0);
  if (barre) fretted.filter((n) => n.f === barre.fret).forEach((n) => { out[key(n)] = 1; });
  const first = barre ? 2 : 1;
  const rest = fretted.filter((n) => out[key(n)] === undefined).sort((a, b) => a.f - b.f || b.s - a.s);
  if (rest.length <= 5 - first) {
    rest.forEach((n, i) => { out[key(n)] = first + i; });
    return out;
  }
  let finger = first - 1;
  [...new Set(rest.map((n) => n.f))].forEach((f) => {
    finger = Math.min(4, finger + 1);
    rest.filter((n) => n.f === f).forEach((n) => { out[key(n)] = finger; });
  });
  return out;
}

// Percorre la scala in posizione p: un dito per tasto (p..p+3), al massimo un tasto di estensione.
function walkPosition(iv: number[], rootPc: number, p: number, start: { s: number; f: number; m: number }) {
  const inScale = (m: number) => iv.includes(mod12(m - rootPc));
  const okIn = (f: number) => f >= p && f <= p + 3;
  const okExt = (f: number) => f >= Math.max(0, p - 1) && f <= p + 4;
  const notes = [{ ...start }];
  let s = start.s;
  for (let m = start.m + 1; m <= start.m + 40; m++) {
    if (!inScale(m)) continue;
    const f1 = m - STD_TUNING[s];
    const f2 = s > 0 ? m - STD_TUNING[s - 1] : -99;
    let pick: { s: number; f: number } | null = null;
    if (p <= 1 && f2 === 0) pick = { s: s - 1, f: 0 };      // in I posizione si usano le corde a vuoto
    else if (s > 0 && okIn(f2)) pick = { s: s - 1, f: f2 };
    else if (okIn(f1)) pick = { s, f: f1 };
    else if (s > 0 && okExt(f2)) pick = { s: s - 1, f: f2 }; // estensione dell'indice
    else if (okExt(f1)) pick = { s, f: f1 };                 // estensione del mignolo
    if (!pick) break;
    s = pick.s;
    notes.push({ s: pick.s, f: pick.f, m });
  }
  return notes;
}

// Una posizione classica: dalla tonica più grave (6ª, 5ª o 4ª corda) alla tonica più acuta raggiungibile.
function classicalPosition(scaleName: string, rootPc: number, p: number): Position | null {
  const { iv } = SCALE_DEFS[scaleName];
  let start: { s: number; f: number; m: number } | null = null;
  for (const s of [5, 4, 3]) {
    for (let f = Math.max(0, p - 1); f <= p + 4; f++) {
      const m = STD_TUNING[s] + f;
      const inWin = (f >= p && f <= p + 3) || (p === 1 && f === 0);
      if (mod12(m - rootPc) === 0 && inWin && (!start || m < start.m)) start = { s, f, m };
    }
    if (start) break;
  }
  if (!start) return null;
  const walked = walkPosition(iv, rootPc, p, start);
  let last = -1;
  walked.forEach((n, i) => { if (mod12(n.m - rootPc) === 0) last = i; });
  const out = walked.slice(0, last + 1);
  if (out.length < iv.length + 1) return null;               // serve almeno un'ottava
  const notes: PosNote[] = out.map((n) => ({ ...n, d: iv.indexOf(mod12(n.m - rootPc)) }));
  const frets = notes.map((n) => n.f);
  return { p, notes, lo: Math.min(...frets), hi: Math.max(...frets), open: frets.includes(0) };
}

// Posizioni tradizionali dal capotasto in su. Per ogni tonica di partenza tengo la più comoda
// (meno estensioni; a parità, tonica presa col 2° dito come nei diagrammi di Vai).
export function classicalPositions(scaleName: string, rootPc: number): Position[] {
  const best = new Map<string, Position & { score: number }>();
  for (let p = 1; p <= 12; p++) {
    const pos = classicalPosition(scaleName, rootPc, p);
    if (!pos) continue;
    const st = pos.notes[0];
    const stretch = pos.notes.filter((n) => n.f > 0 && (n.f < p || n.f > p + 3)).length;
    const finger = st.f === 0 ? 0 : st.f - p + 1;
    const score = stretch * 10 + (finger === 2 ? 0 : finger === 1 ? 1 : 2) - pos.notes.length * 0.01;
    const key = pos.open ? 'open' : `${st.s}:${st.f}`;
    const cur = best.get(key);
    if (!cur || score < cur.score) best.set(key, { ...pos, score });
  }
  return [...best.values()].sort((a, b) => a.p - b.p).map(({ score: _score, ...pos }) => pos);
}

// Forme CAGED: tasto di ogni corda (dalla 6ª alla 1ª) relativo alla tonica di riferimento;
// null = corda non suonata; rs = corda (6..1) dove sta la tonica di riferimento.
type ShapeDef = { rs: number; f: (number | null)[] };
const SHAPES: Record<string, Record<string, ShapeDef>> = {
  Maggiore: {
    C: { rs: 5, f: [null, 0, -1, -3, -2, -3] }, A: { rs: 5, f: [null, 0, 2, 2, 2, 0] },
    G: { rs: 6, f: [0, -1, -3, -3, -3, 0] }, E: { rs: 6, f: [0, 2, 2, 1, 0, 0] }, D: { rs: 4, f: [null, null, 0, 2, 3, 2] },
  },
  Minore: {
    C: { rs: 5, f: [null, 0, -2, -3, -2, null] }, A: { rs: 5, f: [null, 0, 2, 2, 1, 0] },
    G: { rs: 6, f: [0, -2, -3, -3, 0, 0] }, E: { rs: 6, f: [0, 2, 2, 0, 0, 0] }, D: { rs: 4, f: [null, null, 0, 2, 3, 1] },
  },
  '7': {
    C: { rs: 5, f: [null, 0, -1, 0, -2, -3] }, A: { rs: 5, f: [null, 0, 2, 0, 2, 0] },
    G: { rs: 6, f: [0, -1, -3, -3, -3, -2] }, E: { rs: 6, f: [0, 2, 0, 1, 0, 0] }, D: { rs: 4, f: [null, null, 0, 2, 1, 2] },
  },
  Maj7: {
    C: { rs: 5, f: [null, 0, -1, -3, -3, -3] }, A: { rs: 5, f: [null, 0, 2, 1, 2, 0] },
    G: { rs: 6, f: [0, -1, -3, -3, -3, -1] }, E: { rs: 6, f: [0, null, 1, 1, 0, null] }, D: { rs: 4, f: [null, null, 0, 2, 2, 2] },
  },
  m7: {
    C: { rs: 5, f: [null, 0, -2, 0, -2, null] }, A: { rs: 5, f: [null, 0, 2, 0, 1, 0] },
    E: { rs: 6, f: [0, 2, 0, 0, 0, 0] }, D: { rs: 4, f: [null, null, 0, 2, 1, 1] },
  },
  sus4: {
    A: { rs: 5, f: [null, 0, 2, 2, 3, 0] }, E: { rs: 6, f: [0, 2, 2, 2, 0, 0] }, D: { rs: 4, f: [null, null, 0, 2, 3, 3] },
  },
  Diminuito: {
    A: { rs: 5, f: [null, 0, 1, 2, 1, null] }, E: { rs: 6, f: [0, 1, 2, 0, null, null] }, D: { rs: 4, f: [null, null, 0, 1, 3, 1] },
  },
  Aumentato: {
    A: { rs: 5, f: [null, 0, 3, 2, 2, 1] }, E: { rs: 6, f: [0, 3, 2, 1, 1, 0] }, D: { rs: 4, f: [null, null, 0, 3, 3, 2] },
  },
};

// Forme dell'accordo ordinate lungo il manico; la posizione è il tasto più basso premuto (aperta se ci sono corde a vuoto).
export function chordShapes(rootPc: number, type: string): Position[] {
  const out: Position[] = [];
  for (const [name, sh] of Object.entries(SHAPES[type])) {
    let r = mod12(rootPc - STD_TUNING[sh.rs - 1]);
    const minRel = Math.min(...(sh.f.filter((x) => x !== null) as number[]));
    if (r + minRel < 0) r += 12;
    const notes: PosNote[] = [];
    const muted: number[] = [];
    sh.f.forEach((rel, i) => {
      const s = 5 - i;
      if (rel === null) { muted.push(s); return; }
      const f = r + rel;
      notes.push({ s, f, m: STD_TUNING[s] + f, d: -1 });
    });
    const frets = notes.map((n) => n.f);
    const fretted = frets.filter((f) => f > 0);
    const open = frets.includes(0);
    const barre = findBarre(notes, muted);
    out.push({
      p: open ? 1 : Math.min(...fretted), notes, lo: Math.min(...frets), hi: Math.max(...frets), open, shape: name, muted,
      barre, fingers: findFingers(notes, barre),
    });
  }
  return out.sort((a, b) => a.lo - b.lo);
}

// Scale per forme CAGED: la scala intera nella zona della forma dell'accordo di tonica.
export function cagedScalePositions(scaleName: string, rootPc: number): Position[] {
  const sc = SCALE_DEFS[scaleName];
  return chordShapes(rootPc, sc.minor ? 'Minore' : 'Maggiore').map((sh) => {
    const p = Math.max(1, sh.lo === 0 ? 1 : sh.lo);
    let start: { s: number; f: number; m: number } | null = null;
    for (let f = Math.max(0, p - 1); f <= p + 4 && !start; f++) {
      const m = STD_TUNING[5] + f;
      if (sc.iv.includes(mod12(m - rootPc))) start = { s: 5, f, m };
    }
    const chordKeys = new Set(sh.notes.map((n) => `${n.s}:${n.f}`));
    const notes: PosNote[] = walkPosition(sc.iv, rootPc, p, start!).map((n) => ({
      ...n, d: sc.iv.indexOf(mod12(n.m - rootPc)), chord: chordKeys.has(`${n.s}:${n.f}`),
    }));
    const frets = notes.map((n) => n.f);
    return { p, notes, lo: Math.min(...frets), hi: Math.max(...frets), open: frets.includes(0), shape: sh.shape };
  });
}

export const positionLabel = (q: Position) => `Posizione ${ROMAN[q.p]}${q.open ? ' (aperta)' : ''}`;
export const SHAPE_IT: Record<string, string> = { C: 'Do', A: 'La', G: 'Sol', E: 'Mi', D: 'Re' };
export const SHAPE_EN: Record<string, string> = { C: 'C', A: 'A', G: 'G', E: 'E', D: 'D' };
