// Logica del prototipo: posizioni delle scale e forme CAGED degli accordi.
// Corde dall'alto (1ª, Mi cantino) al basso (6ª, Mi grave), come nella app.
const TUNING = [64, 59, 55, 50, 45, 40];
const MAX_FRET = 17;

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTERS_IT = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];

// Ogni scala: semitoni, offset di lettera per lo spelling, etichette dei gradi, tipo di tonalità.
const SCALES = {
  'Maggiore': { iv: [0, 2, 4, 5, 7, 9, 11], let: [0, 1, 2, 3, 4, 5, 6], deg: ['1', '2', '3', '4', '5', '6', '7'], minor: false },
  'Minore naturale': { iv: [0, 2, 3, 5, 7, 8, 10], let: [0, 1, 2, 3, 4, 5, 6], deg: ['1', '2', '♭3', '4', '5', '♭6', '♭7'], minor: true },
  'Pentatonica maggiore': { iv: [0, 2, 4, 7, 9], let: [0, 1, 2, 4, 5], deg: ['1', '2', '3', '5', '6'], minor: false },
  'Pentatonica minore': { iv: [0, 3, 5, 7, 10], let: [0, 2, 3, 4, 6], deg: ['1', '♭3', '4', '5', '♭7'], minor: true },
  'Blues': { iv: [0, 3, 5, 6, 7, 10], let: [0, 2, 3, 4, 4, 6], deg: ['1', '♭3', '4', '♭5', '5', '♭7'], minor: true },
};

const CHORDS = {
  // iv: semitoni · let: offset di lettera per lo spelling · deg: gradi · ctx: scala "di contorno" (null = nessuna)
  'Maggiore': { iv: [0, 4, 7], let: [0, 2, 4], deg: ['1', '3', '5'], ctx: 'Maggiore' },
  'Minore': { iv: [0, 3, 7], let: [0, 2, 4], deg: ['1', '♭3', '5'], ctx: 'Minore naturale', minor: true },
  '7': { iv: [0, 4, 7, 10], let: [0, 2, 4, 6], deg: ['1', '3', '5', '♭7'], ctx: 'Misolidio' },
  'Maj7': { iv: [0, 4, 7, 11], let: [0, 2, 4, 6], deg: ['1', '3', '5', '7'], ctx: 'Maggiore' },
  'm7': { iv: [0, 3, 7, 10], let: [0, 2, 4, 6], deg: ['1', '♭3', '5', '♭7'], ctx: 'Dorico', minor: true },
  'sus4': { iv: [0, 5, 7], let: [0, 3, 4], deg: ['1', '4', '5'], ctx: null },
  'Diminuito': { iv: [0, 3, 6], let: [0, 2, 4], deg: ['1', '♭3', '♭5'], ctx: null, minor: true },
  'Aumentato': { iv: [0, 4, 8], let: [0, 2, 4], deg: ['1', '3', '♯5'], ctx: null },
};

// Scale usate solo come contorno degli accordi (non compaiono nel menu delle scale).
const CTX_SCALES = {
  'Misolidio': { iv: [0, 2, 4, 5, 7, 9, 10], let: [0, 1, 2, 3, 4, 5, 6], deg: ['1', '2', '3', '4', '5', '6', '♭7'], minor: false },
  'Dorico': { iv: [0, 2, 3, 5, 7, 9, 10], let: [0, 1, 2, 3, 4, 5, 6], deg: ['1', '2', '♭3', '4', '5', '6', '♭7'], minor: true },
};
const ctxScale = (name) => SCALES[name] || CTX_SCALES[name];

// Tonalità: nome della tonica con lo spelling più usato per modo maggiore e minore.
const ROOTS_MAJ = [['C', 0], ['D♭', 1], ['D', 2], ['E♭', 3], ['E', 4], ['F', 5], ['F♯', 6], ['G', 7], ['A♭', 8], ['A', 9], ['B♭', 10], ['B', 11]];
const ROOTS_MIN = [['C', 0], ['C♯', 1], ['D', 2], ['E♭', 3], ['E', 4], ['F', 5], ['F♯', 6], ['G', 7], ['G♯', 8], ['A', 9], ['B♭', 10], ['B', 11]];

// Restituisce lettera (0-6) e alterazione della tonica a partire dal suo pitch class.
function rootSpelling(pc, minor) {
  const name = (minor ? ROOTS_MIN : ROOTS_MAJ)[pc][0];
  return { letter: LETTERS.indexOf(name[0]), name };
}

// Scrive il nome corretto di una nota (es. Mi♭ in Do minore, non Re♯).
function spell(rootPc, minor, semis, letOff, lang) {
  const r = rootSpelling(rootPc, minor);
  const letter = (r.letter + letOff) % 7;
  const pc = (rootPc + semis) % 12;
  let acc = ((pc - LETTER_PC[letter]) % 12 + 12) % 12;
  if (acc > 6) acc -= 12;
  const sign = acc === 0 ? '' : acc === 1 ? '♯' : acc === 2 ? '𝄪' : acc === -1 ? '♭' : '𝄫';
  return (lang === 'it' ? LETTERS_IT : LETTERS)[letter] + sign;
}

// Note di una scala in ordine ascendente su tutto il registro, con grado e indice.
function scaleMidis(rootPc, iv) {
  const out = [];
  for (let m = 36; m <= 96; m++) {
    const d = iv.indexOf(((m - rootPc) % 12 + 12) % 12);
    if (d >= 0) out.push({ m, d });
  }
  return out;
}

// Posizioni: N note consecutive della scala per corda, dalla 6ª alla 1ª.
// La posizione k parte dal grado k sulla 6ª corda; la posizione 1 parte dalla tonica.
// 7 note -> sistema 3 note per corda (7 posizioni); pentatonica -> 2 per corda (5 box).
// Blues -> box della pentatonica minore con la ♭5 aggiunta dentro il box.
function positions(scaleName, rootPc) {
  const sc = SCALES[scaleName];
  const base = scaleName === 'Blues' ? SCALES['Pentatonica minore'] : sc;
  const perString = base.iv.length === 7 ? 3 : 2;
  const all = scaleMidis(rootPc, base.iv);
  const res = [];
  for (let k = 0; k < base.iv.length; k++) {
    // Tasto più basso (0-11) della 6ª corda che suona il grado k.
    const pc = (rootPc + base.iv[k]) % 12;
    const f0 = ((pc - TUNING[5]) % 12 + 12) % 12;
    let i = all.findIndex((n) => n.m === TUNING[5] + f0);
    const notes = [];
    for (let s = 5; s >= 0; s--) {
      for (let j = 0; j < perString; j++, i++) {
        const n = all[i];
        notes.push({ s, f: n.m - TUNING[s], m: n.m, d: n.d });
      }
    }
    // Blues: aggiungo la ♭5 dove cade dentro l'estensione del box su ciascuna corda.
    if (scaleName === 'Blues') {
      const b5 = (rootPc + 6) % 12;
      const all = notes.map((n) => n.f);
      const lo = Math.min(...all), hi = Math.max(...all);
      for (let s = 0; s < 6; s++) {
        for (let f = lo; f <= hi; f++) {
          if ((TUNING[s] + f) % 12 === b5) notes.push({ s, f, m: TUNING[s] + f, d: -1 });
        }
      }
    }
    // Se il box scende sotto il capotasto lo sposto un'ottava sopra.
    if (notes.some((n) => n.f < 0)) notes.forEach((n) => { n.f += 12; n.m += 12; });
    // Rimappo i gradi sulla scala scelta (per il Blues la ♭5 è il grado 3).
    notes.forEach((n) => { n.d = sc.iv.indexOf(((n.m - rootPc) % 12 + 12) % 12); });
    notes.sort((a, b) => a.m - b.m);
    const frets = notes.map((n) => n.f);
    res.push({ k, startDeg: k, notes, lo: Math.min(...frets), hi: Math.max(...frets) });
  }
  return res;
}

// Forme CAGED: tasto di ogni corda (6ª -> 1ª) relativo al tasto r della tonica di riferimento.
// null = corda non suonata. rs = corda (6..1) su cui sta la tonica di riferimento.
const SHAPES = {
  Maggiore: {
    C: { rs: 5, f: [null, 0, -1, -3, -2, -3] },
    A: { rs: 5, f: [null, 0, 2, 2, 2, 0] },
    G: { rs: 6, f: [0, -1, -3, -3, -3, 0] },
    E: { rs: 6, f: [0, 2, 2, 1, 0, 0] },
    D: { rs: 4, f: [null, null, 0, 2, 3, 2] },
  },
  Minore: {
    C: { rs: 5, f: [null, 0, -2, -3, -2, null] },
    A: { rs: 5, f: [null, 0, 2, 2, 1, 0] },
    G: { rs: 6, f: [0, -2, -3, -3, 0, 0] },
    E: { rs: 6, f: [0, 2, 2, 0, 0, 0] },
    D: { rs: 4, f: [null, null, 0, 2, 3, 1] },
  },
  '7': {
    C: { rs: 5, f: [null, 0, -1, 0, -2, -3] },
    A: { rs: 5, f: [null, 0, 2, 0, 2, 0] },
    G: { rs: 6, f: [0, -1, -3, -3, -3, -2] },
    E: { rs: 6, f: [0, 2, 0, 1, 0, 0] },
    D: { rs: 4, f: [null, null, 0, 2, 1, 2] },
  },
  Maj7: {
    C: { rs: 5, f: [null, 0, -1, -3, -3, -3] },
    A: { rs: 5, f: [null, 0, 2, 1, 2, 0] },
    G: { rs: 6, f: [0, -1, -3, -3, -3, -1] },
    E: { rs: 6, f: [0, null, 1, 1, 0, null] },
    D: { rs: 4, f: [null, null, 0, 2, 2, 2] },
  },
  m7: {
    C: { rs: 5, f: [null, 0, -2, 0, -2, null] },
    A: { rs: 5, f: [null, 0, 2, 0, 1, 0] },
    E: { rs: 6, f: [0, 2, 0, 0, 0, 0] },
    D: { rs: 4, f: [null, null, 0, 2, 1, 1] },
  },
  sus4: {
    A: { rs: 5, f: [null, 0, 2, 2, 3, 0] },
    E: { rs: 6, f: [0, 2, 2, 2, 0, 0] },
    D: { rs: 4, f: [null, null, 0, 2, 3, 3] },
  },
  Diminuito: {
    A: { rs: 5, f: [null, 0, 1, 2, 1, null] },
    E: { rs: 6, f: [0, 1, 2, 0, null, null] },
    D: { rs: 4, f: [null, null, 0, 1, 3, 1] },
  },
  Aumentato: {
    A: { rs: 5, f: [null, 0, 3, 2, 2, 1] },
    E: { rs: 6, f: [0, 3, 2, 1, 1, 0] },
    D: { rs: 4, f: [null, null, 0, 3, 3, 2] },
  },
};

// Calcola le 5 forme per tonica e tipo, ordinate lungo il manico.
function chordShapes(rootPc, type) {
  const out = [];
  for (const [name, sh] of Object.entries(SHAPES[type])) {
    const rsIdx = sh.rs - 1; // indice nell'array TUNING (0 = 1ª corda)
    let r = ((rootPc - TUNING[rsIdx]) % 12 + 12) % 12;
    const minRel = Math.min(...sh.f.filter((x) => x !== null));
    if (r + minRel < 0) r += 12;
    const notes = [];
    sh.f.forEach((rel, i) => {
      const s = 5 - i; // f[0] è la 6ª corda
      if (rel === null) return;
      const f = r + rel;
      notes.push({ s, f, m: TUNING[s] + f });
    });
    const muted = sh.f.map((rel, i) => (rel === null ? 5 - i : -1)).filter((x) => x >= 0);
    const frets = notes.map((n) => n.f);
    out.push({ name, notes, muted, lo: Math.min(...frets), hi: Math.max(...frets) });
  }
  return out.sort((a, b) => a.lo - b.lo);
}


// ---------- Posizioni tradizionali (posizione = tasto dell'indice) ----------
// Romani per le etichette delle posizioni.
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];

// Diteggiatura di una scala in posizione p: un dito per tasto, tasti p..p+3,
// con al massimo un tasto di estensione (indice a p-1 o mignolo a p+4).
// La scala va dalla tonica più grave alla tonica più acuta raggiungibile, come nei diagrammi di Vai.
function classicalPosition(scaleName, rootPc, p) {
  const iv = SCALES[scaleName].iv;
  const inScale = (m) => iv.includes(((m - rootPc) % 12 + 12) % 12);
  const lo = p - 1, hi = p + 4;            // limiti con estensione
  const okIn = (f) => f >= p && f <= p + 3; // finestra senza estensione
  const okExt = (f) => f >= Math.max(0, lo) && f <= hi;
  // Tonica di partenza: la più grave sulla 6ª o 5ª corda dentro la finestra (estensione ammessa).
  let start = null;
  for (const s of [5, 4, 3]) {
    for (let f = Math.max(0, lo); f <= hi; f++) {
      const m = TUNING[s] + f;
      if ((m - rootPc) % 12 === 0 && (!start || m < start.m) && (okIn(f) || (p === 1 && f === 0))) start = { s, f, m };
    }
    if (start) break;                       // preferisco la 6ª corda
  }
  if (!start) return null;
  const notes = [{ ...start }];
  let s = start.s;
  for (let m = start.m + 1; m <= start.m + 36; m++) {
    if (!inScale(m)) continue;
    const f1 = m - TUNING[s];                     // stessa corda
    const f2 = s > 0 ? m - TUNING[s - 1] : -99;   // corda successiva (più acuta)
    let pick = null;
    if (p <= 1 && f2 === 0) pick = { s: s - 1, f: 0 };          // in I posizione si usano le corde a vuoto
    else if (s > 0 && okIn(f2)) pick = { s: s - 1, f: f2 };     // nella finestra sulla corda dopo
    else if (okIn(f1)) pick = { s, f: f1 };                     // nella finestra sulla stessa corda
    else if (s > 0 && okExt(f2)) pick = { s: s - 1, f: f2 };    // estensione dell'indice
    else if (okExt(f1)) pick = { s, f: f1 };                    // estensione del mignolo
    if (!pick) break;                                           // fuori dalla posizione: mi fermo
    s = pick.s;
    notes.push({ s: pick.s, f: pick.f, m });
  }
  // Taglio all'ultima tonica: la scala finisce sulla tonica più acuta raggiunta.
  let last = -1;
  notes.forEach((n, i) => { if ((n.m - rootPc) % 12 === 0) last = i; });
  const out = notes.slice(0, last + 1);
  if (out.length < iv.length + 1) return null;                  // serve almeno un'ottava
  out.forEach((n) => { n.d = iv.indexOf(((n.m - rootPc) % 12 + 12) % 12); });
  const frets = out.map((n) => n.f);
  const fretted = frets.filter((f) => f > 0);
  return { p, notes: out, lo: Math.min(...frets), hi: Math.max(...frets), open: frets.includes(0), loF: Math.min(...fretted) };
}

// Tutte le posizioni classiche utili per una tonalità, dal capotasto in su.
// Più posizioni vicine possono partire dalla stessa tonica: tengo la più comoda
// (meno estensioni; a parità, la tonica presa col 2° dito, come nei diagrammi di Vai).
// La I posizione con corde a vuoto resta sempre separata ("aperta").
function classicalPositions(scaleName, rootPc) {
  const best = new Map();                                   // tonica di partenza -> posizione migliore
  for (let p = 1; p <= 12; p++) {
    const pos = classicalPosition(scaleName, rootPc, p);
    if (!pos) continue;
    const st = pos.notes[0];
    pos.stretch = pos.notes.filter((n) => n.f > 0 && (n.f < p || n.f > p + 3)).length;
    pos.finger = st.f === 0 ? 0 : st.f - p + 1;             // dito che prende la tonica
    const key = pos.open ? 'open' : st.s + ':' + st.f;
    const cur = best.get(key);
    const score = (q) => q.stretch * 10 + (q.finger === 2 ? 0 : q.finger === 1 ? 1 : 2) + q.notes.length * -0.01;
    if (!cur || score(pos) < score(cur)) best.set(key, pos);
  }
  return [...best.values()].sort((a, b) => a.p - b.p);
}
if (typeof module !== 'undefined') module.exports = { TUNING, SCALES, CHORDS, CTX_SCALES, ctxScale, positions, chordShapes, spell, scaleMidis };
if (typeof module !== 'undefined') Object.assign(module.exports, { classicalPositions, classicalPosition, ROMAN });

// ---------- Scale per forme CAGED ----------
// Percorre la scala in posizione p da una nota di partenza, un dito per tasto con estensione di un tasto.
function walkPosition(iv, rootPc, p, start) {
  const inScale = (m) => iv.includes(((m - rootPc) % 12 + 12) % 12);
  const okIn = (f) => f >= p && f <= p + 3;
  const okExt = (f) => f >= Math.max(0, p - 1) && f <= p + 4;
  const notes = [{ ...start }];
  let s = start.s;
  for (let m = start.m + 1; m <= start.m + 40; m++) {
    if (!inScale(m)) continue;
    const f1 = m - TUNING[s];
    const f2 = s > 0 ? m - TUNING[s - 1] : -99;
    let pick = null;
    if (p <= 1 && f2 === 0) pick = { s: s - 1, f: 0 };
    else if (s > 0 && okIn(f2)) pick = { s: s - 1, f: f2 };
    else if (okIn(f1)) pick = { s, f: f1 };
    else if (s > 0 && okExt(f2)) pick = { s: s - 1, f: f2 };
    else if (okExt(f1)) pick = { s, f: f1 };
    if (!pick) break;
    s = pick.s;
    notes.push({ s: pick.s, f: pick.f, m });
  }
  return notes;
}

// Per ogni forma CAGED dell'accordo di tonica: la scala intera nella zona della forma
// (dalla nota più grave della 6ª corda alla più acuta della 1ª), con le note dell'accordo marcate.
function cagedScalePositions(scaleName, rootPc) {
  const sc = SCALES[scaleName];
  const iv = sc.iv;
  const shapes = chordShapes(rootPc, sc.minor ? 'Minore' : 'Maggiore');
  return shapes.map((sh) => {
    const p = Math.max(1, sh.lo === 0 ? 1 : sh.lo);         // posizione: tasto dell'indice sulla forma
    // Partenza: la nota di scala più grave sulla 6ª corda dentro la posizione (estensione ammessa).
    let start = null;
    for (let f = Math.max(0, p - 1); f <= p + 4 && !start; f++) {
      const m = TUNING[5] + f;
      if (iv.includes(((m - rootPc) % 12 + 12) % 12) && (f >= p || f === p - 1)) start = { s: 5, f, m };
    }
    const notes = walkPosition(iv, rootPc, p, start);
    notes.forEach((n) => { n.d = iv.indexOf(((n.m - rootPc) % 12 + 12) % 12); });
    const chordKeys = new Set(sh.notes.map((n) => n.s + ':' + n.f));
    notes.forEach((n) => { n.chord = chordKeys.has(n.s + ':' + n.f); });
    const frets = notes.map((n) => n.f);
    return { p, shape: sh.name, notes, lo: Math.min(...frets), hi: Math.max(...frets), open: frets.includes(0), shapeNotes: sh.notes };
  });
}
if (typeof module !== 'undefined') Object.assign(module.exports, { cagedScalePositions });
