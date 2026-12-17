import { audioEngine } from '../audio/audioEngine';
import { HintEntry, ModuleMeta, SearchEntry, TabPreset } from '../types/music';

export const EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const;
export const EN_ENH = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'] as const;
export const IT = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'] as const;
export const IT_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'] as const;

export const NATS: ReadonlyArray<[string, string, number]> = [
  ['Do', 'C', 0],
  ['Re', 'D', 2],
  ['Mi', 'E', 4],
  ['Fa', 'F', 5],
  ['Sol', 'G', 7],
  ['La', 'A', 9],
  ['Si', 'B', 11],
];

export const MNEM: Record<string, string> = {
  C: 'Cane',
  D: 'Dado',
  E: 'Elefante',
  F: 'Fungo',
  G: 'Gatto',
  A: 'Ape',
  B: 'Barca',
};

export const GUITAR_TUNINGS: Record<string, number[]> = {
  'Standard · E A D G B E': [64, 59, 55, 50, 45, 40],
  'Drop D · D A D G B E': [64, 59, 55, 50, 45, 38],
  'D Standard · D G C F A D': [62, 57, 53, 48, 43, 38],
  'Half step down · E♭ A♭ D♭ G♭ B♭ E♭': [63, 58, 54, 49, 44, 39],
  'Open G · D G D G B D': [62, 59, 55, 50, 43, 38],
  'DADGAD · D A D G A D': [62, 57, 55, 50, 45, 38],
};

export const TRN_TUNINGS: Record<'guitar' | 'bass' | 'uke', Record<string, number[]>> = {
  guitar: GUITAR_TUNINGS,
  bass: { 'Standard · E A D G': [43, 38, 33, 28] },
  uke: { 'Standard (re-entrant) · G C E A': [69, 64, 60, 67] },
};

export const SCALES: Record<string, number[]> = {
  Maggiore: [0, 2, 4, 5, 7, 9, 11],
  'Minore naturale': [0, 2, 3, 5, 7, 8, 10],
  'Pentatonica maggiore': [0, 2, 4, 7, 9],
  'Pentatonica minore': [0, 3, 5, 7, 10],
  Blues: [0, 3, 5, 6, 7, 10],
};

export const CHORDS: Record<string, number[]> = {
  Maggiore: [0, 4, 7],
  Minore: [0, 3, 7],
  '7': [0, 4, 7, 10],
  Maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  Diminuito: [0, 3, 6],
  Aumentato: [0, 4, 8],
  sus4: [0, 5, 7],
};

export interface CircleKey {
  maj: string;
  majEn: string;
  min: string;
  minEn: string;
  type: 'none' | 'sharp' | 'flat';
  count: number;
  arm: string;
  notes: number[];
}

export const CIRCLE_KEYS: CircleKey[] = [
  { maj: 'Do', majEn: 'C', min: 'La', minEn: 'Am', type: 'none', count: 0, arm: 'Nessuna alterazione', notes: [0, 2, 4, 5, 7, 9, 11] },
  { maj: 'Sol', majEn: 'G', min: 'Mi', minEn: 'Em', type: 'sharp', count: 1, arm: '1♯: Fa♯', notes: [7, 9, 11, 0, 2, 4, 6] },
  { maj: 'Re', majEn: 'D', min: 'Si', minEn: 'Bm', type: 'sharp', count: 2, arm: '2♯: Fa♯, Do♯', notes: [2, 4, 6, 7, 9, 11, 1] },
  { maj: 'La', majEn: 'A', min: 'Fa♯', minEn: 'F♯m', type: 'sharp', count: 3, arm: '3♯: Fa♯, Do♯, Sol♯', notes: [9, 11, 1, 2, 4, 6, 8] },
  { maj: 'Mi', majEn: 'E', min: 'Do♯', minEn: 'C♯m', type: 'sharp', count: 4, arm: '4♯: Fa♯, Do♯, Sol♯, Re♯', notes: [4, 6, 8, 9, 11, 1, 3] },
  { maj: 'Si', majEn: 'B', min: 'Sol♯', minEn: 'G♯m', type: 'sharp', count: 5, arm: '5♯: Fa♯, Do♯, Sol♯, Re♯, La♯', notes: [11, 1, 3, 4, 6, 8, 10] },
  { maj: 'Fa♯/Sol♭', majEn: 'F♯/G♭', min: 'Re♯/Mi♭', minEn: 'D♯m/E♭m', type: 'sharp', count: 6, arm: '6♯ (Fa♯..Mi♯) / 6♭ (Si♭..Sol♭)', notes: [6, 8, 10, 11, 1, 3, 5] },
  { maj: 'Re♭', majEn: 'D♭', min: 'Si♭', minEn: 'B♭m', type: 'flat', count: 5, arm: '5♭: Si♭, Mi♭, La♭, Re♭, Sol♭', notes: [1, 3, 5, 6, 8, 10, 0] },
  { maj: 'La♭', majEn: 'A♭', min: 'Fa', minEn: 'Fm', type: 'flat', count: 4, arm: '4♭: Si♭, Mi♭, La♭, Re♭', notes: [8, 10, 0, 1, 3, 5, 7] },
  { maj: 'Mi♭', majEn: 'E♭', min: 'Do', minEn: 'Cm', type: 'flat', count: 3, arm: '3♭: Si♭, Mi♭, La♭', notes: [3, 5, 7, 8, 10, 0, 2] },
  { maj: 'Si♭', majEn: 'B♭', min: 'Sol', minEn: 'Gm', type: 'flat', count: 2, arm: '2♭: Si♭, Mi♭', notes: [10, 0, 2, 3, 5, 7, 9] },
  { maj: 'Fa', majEn: 'F', min: 'Re', minEn: 'Dm', type: 'flat', count: 1, arm: '1♭: Si♭', notes: [5, 7, 9, 10, 0, 2, 4] },
];

export interface IntervalDef {
  semi: number;
  abbr: string;
  name: string;
  ex: string;
  feel: string;
  degLabel?: string;
}

export const INTERVALS_SIMPLE: IntervalDef[] = [
  { semi: 0, abbr: 'P1', name: 'Unisono Giusto', ex: 'Do – Do', feel: 'Identità assoluta, stabilità totale (rapporto 1:1).' },
  { semi: 1, abbr: 'm2', name: 'Seconda Minore', ex: 'Do – Re♭', feel: 'Tensione acuta e minacciosa (effetto "Lo Squalo").' },
  { semi: 2, abbr: 'M2', name: 'Seconda Maggiore', ex: 'Do – Re', feel: 'Passo melodico aperto, movimento naturale di scala.' },
  { semi: 3, abbr: 'm3', name: 'Terza Minore', ex: 'Do – Mi♭', feel: 'Malinconia, intimità, carattere scuro e blues.' },
  { semi: 4, abbr: 'M3', name: 'Terza Maggiore', ex: 'Do – Mi', feel: 'Luminosità, calore, carattere solare dell’accordo.' },
  { semi: 5, abbr: 'P4', name: 'Quarta Giusta', ex: 'Do – Fa', feel: 'Consonanza aperta e sospesa (rapporto 4:3).' },
  { semi: 6, abbr: 'A4/d5', name: 'Tritono (4ª Aum / 5ª Dim)', ex: 'Do – Fa♯ / Sol♭', feel: 'Massima instabilità (Diabolus in Musica); chiede risoluzione.' },
  { semi: 7, abbr: 'P5', name: 'Quinta Giusta', ex: 'Do – Sol', feel: 'Potenza e stabilità strutturale (Power Chord, rapporto 3:2).' },
  { semi: 8, abbr: 'm6', name: 'Sesta Minore', ex: 'Do – La♭', feel: 'Intensità drammatica, epica e malinconica.' },
  { semi: 9, abbr: 'M6', name: 'Sesta Maggiore', ex: 'Do – La', feel: 'Dolcezza cantabile, calore soul e jazz.' },
  { semi: 10, abbr: 'm7', name: 'Settima Minore', ex: 'Do – Si♭', feel: 'Spinta blues, funk e dominante verso la risoluzione.' },
  { semi: 11, abbr: 'M7', name: 'Settima Maggiore', ex: 'Do – Si', feel: 'Sospensione sognante, sensibile verso l’ottava.' },
  { semi: 12, abbr: 'P8', name: 'Ottava Giusta', ex: 'Do – Do↑', feel: 'Chiusura armonica perfetta (rapporto 2:1).' },
];

export const INTERVALS_COMPOUND: IntervalDef[] = [
  { semi: 13, abbr: '♭9', name: 'Nona Minore (♭9)', ex: 'Do – Re♭↑', feel: 'Tensione jazz/flamenco su accordi di dominante alterati.' },
  { semi: 14, abbr: '9', name: 'Nona Maggiore (9)', ex: 'Do – Re↑', feel: 'Colore arioso, moderno (add9, Maj9).' },
  { semi: 15, abbr: '♯9', name: 'Nona Aumentata (♯9)', ex: 'Do – Re♯↑', feel: 'Il celebre "Hendrix Chord" (7♯9), grinta blues-rock.' },
  { semi: 17, abbr: '11', name: 'Undicesima Giusta (11)', ex: 'Do – Fa↑', feel: 'Ampiezza modale aperta, tipica di voicings quartali.' },
  { semi: 18, abbr: '♯11', name: 'Undicesima Aumentata (♯11)', ex: 'Do – Fa♯↑', feel: 'Colore Lidio cinematografico e sospeso.' },
  { semi: 21, abbr: '13', name: 'Tredicesima Maggiore (13)', ex: 'Do – La↑', feel: 'Estensione ricca e sofisticata su accordi dominanti e Maj7.' },
];

// Modulo 05: Scale CAGED & 3NPS (offset relativi alla tonica su corda 6 o 5)
export interface CagedBoxDef {
  id: 'C' | 'A' | 'G' | 'E' | 'D';
  label: string;
  anchorString: string;
  minOff: number;
  maxOff: number;
  tip: string;
}

export const CAGED_BOXES: CagedBoxDef[] = [
  { id: 'E', label: 'Box E (Posizione 1)', anchorString: 'Tonica su 6ª corda (indice)', minOff: 0, maxOff: 3, tip: 'La diteggiatura fondamentale con tonica sul Mi basso.' },
  { id: 'D', label: 'Box D (Posizione 2)', anchorString: 'Tonica su 4ª corda', minOff: 2, maxOff: 5, tip: 'Ideale per collegare il registro medio-acuto sulle corde 4–1.' },
  { id: 'C', label: 'Box C (Posizione 3)', anchorString: 'Tonica su 5ª corda (mignolo) e 2ª corda', minOff: 4, maxOff: 8, tip: 'Estensione fluida verso l’alto con stretching comodo sul 5°/8°.' },
  { id: 'A', label: 'Box A (Posizione 4)', anchorString: 'Tonica su 5ª corda (indice)', minOff: 7, maxOff: 10, tip: 'Gemella della forma di La; comodissima per arpeggi e sweep.' },
  { id: 'G', label: 'Box G (Posizione 5)', anchorString: 'Tonica su 6ª corda (mignolo)', minOff: 9, maxOff: 13, tip: 'Copre l’estremità acuta prima del ritorno al Box E all’ottava.' },
];

// Modulo 06: Voicings & Spellings
export interface ChordSpec {
  id: string;
  name: string;
  symbol: string;
  intervals: number[];
  formula: string;
  useCase: string;
}

export const CHORD_SPECS: ChordSpec[] = [
  { id: 'maj', name: 'Triade Maggiore', symbol: '', intervals: [0, 4, 7], formula: '1 · 3 · 5', useCase: 'Stabilità e risoluzione tonale (I, IV, V).' },
  { id: 'min', name: 'Triade Minore', symbol: 'm', intervals: [0, 3, 7], formula: '1 · ♭3 · 5', useCase: 'Colore introspettivo, II, III e VI grado maggiore.' },
  { id: 'dim', name: 'Triade Diminuita', symbol: 'dim', intervals: [0, 3, 6], formula: '1 · ♭3 · ♭5', useCase: 'Tensione sul VII grado con tritono interno.' },
  { id: 'aug', name: 'Triade Aumentata', symbol: 'aug', intervals: [0, 4, 8], formula: '1 · 3 · ♯5', useCase: 'Simmetrica a terze maggiori, sognante e di passaggio.' },
  { id: 'sus2', name: 'Sospesa 2ª (sus2)', symbol: 'sus2', intervals: [0, 2, 7], formula: '1 · 2 · 5', useCase: 'Niente terza: sonorità aperta, folk/prog rock.' },
  { id: 'sus4', name: 'Sospesa 4ª (sus4)', symbol: 'sus4', intervals: [0, 5, 7], formula: '1 · 4 · 5', useCase: 'Chiede risoluzione verso la 3ª maggiore o minore.' },
  { id: 'maj7', name: 'Settima Maggiore', symbol: 'Maj7', intervals: [0, 4, 7, 11], formula: '1 · 3 · 5 · 7', useCase: 'Calore jazz/fusion, accordo di riposo I o IV.' },
  { id: 'dom7', name: 'Settima di Dominante', symbol: '7', intervals: [0, 4, 7, 10], formula: '1 · 3 · 5 · ♭7', useCase: 'Contiene il tritono 3–♭7: spinge al I grado o regge il Blues.' },
  { id: 'm7', name: 'Minore Settima', symbol: 'm7', intervals: [0, 3, 7, 10], formula: '1 · ♭3 · 5 · ♭7', useCase: 'Cardine del II-V-I, funk e groove neo-soul.' },
  { id: 'm7b5', name: 'Semidiminuito', symbol: 'm7♭5', intervals: [0, 3, 6, 10], formula: '1 · ♭3 · ♭5 · ♭7', useCase: 'II grado delle cadenze minori.' },
  { id: 'dim7', name: 'Diminuito Settima', symbol: 'dim7', intervals: [0, 3, 6, 9], formula: '1 · ♭3 · ♭5 · 𝄫7', useCase: 'Simmetrico ogni 3 tasti; modulazioni rapide.' },
  { id: 'add9', name: 'Maggiore Add9', symbol: 'add9', intervals: [0, 4, 7, 2], formula: '1 · 3 · 5 · 9', useCase: 'Pop/rock arpeggiato brillante (es. Message in a Bottle).' },
  { id: '7s9', name: 'Hendrix (7♯9)', symbol: '7♯9', intervals: [0, 4, 7, 10, 3], formula: '1 · 3 · 5 · ♭7 · ♯9', useCase: 'Convivenza 3ª maggiore al basso e ♭3/♯9 al canto.' },
];

export interface VoicingPreset {
  id: string;
  label: string;
  family: 'Open/Barre' | 'Drop 2' | 'Shell Voicing';
  chordType: string;
  // offsets from root fret on low E (string 5) or A (string 4) — -1 means muted string, array order [s0..s5]
  baseString: 5 | 4;
  fretsRel: [number, number, number, number, number, number];
  desc: string;
}

export const VOICING_PRESETS: VoicingPreset[] = [
  { id: 'e-maj', label: 'Forma E Maggiore (Barre 6ª)', family: 'Open/Barre', chordType: 'Maggiore', baseString: 5, fretsRel: [0, 0, 1, 2, 2, 0], desc: 'Voicing completo a 6 corde derivato dal Mi aperto.' },
  { id: 'a-min7', label: 'Forma A Minore 7 (5ª)', family: 'Open/Barre', chordType: 'm7', baseString: 4, fretsRel: [0, 1, 0, 2, 0, -1], desc: 'Forma aperta/barre comoda sulle prime 5 corde.' },
  { id: 'shell-dom7', label: 'Shell Voicing 7 (1–♭7–3)', family: 'Shell Voicing', chordType: '7', baseString: 5, fretsRel: [-1, -1, 1, 0, -1, 0], desc: 'Solo tonica e guide tones (3ª e ♭7ª): zero impastamento nel mix.' },
  { id: 'shell-maj7', label: 'Shell Voicing Maj7 (1–7–3)', family: 'Shell Voicing', chordType: 'Maj7', baseString: 5, fretsRel: [-1, -1, 1, 1, -1, 0], desc: 'Voicing essenziale jazz su corde 6, 4 e 3.' },
  { id: 'drop2-maj7', label: 'Drop 2 Maj7 (Corde 4–1)', family: 'Drop 2', chordType: 'Maj7', baseString: 4, fretsRel: [0, 2, 1, -1, 0, -1], desc: 'Rivolto compatto sulle corde acute ideale per chord-melody.' },
  { id: 'hendrix-7s9', label: '7♯9 Hendrix Voicing (5ª)', family: 'Open/Barre', chordType: '7♯9', baseString: 4, fretsRel: [-1, 1, 0, -1, 0, -1], desc: 'Forma classica 0 / -1 / 0 / +1 con tonica su 5ª corda (es. E7♯9).' },
];

// Modulo 07: I 7 Modi Diatonici
export interface ModeSpec {
  id: string;
  degree: number;
  roman: string;
  name: string;
  intervals: number[];
  degLabels: string[];
  charIntervalSemi: number;
  charNoteName: string;
  chordPair: string;
  mood: string;
  songRef: string;
}

export const MODES_DIATONIC: ModeSpec[] = [
  { id: 'ionian', degree: 1, roman: 'I', name: 'Ionico (Maggiore)', intervals: [0, 2, 4, 5, 7, 9, 11], degLabels: ['1', '2', '3', '4', '5', '6', '7'], charIntervalSemi: 11, charNoteName: '4ª Giusta + 7ª Mag', chordPair: 'Maj7', mood: 'Solare, stabile, risolutivo.', songRef: 'Eric Johnson · Cliffs of Dover' },
  { id: 'dorian', degree: 2, roman: 'II', name: 'Dorico', intervals: [0, 2, 3, 5, 7, 9, 10], degLabels: ['1', '2', '♭3', '4', '5', '6', '♭7'], charIntervalSemi: 9, charNoteName: '6ª Maggiore (♮6)', chordPair: 'm7', mood: 'Minore groovy, sofisticato, fusion/funk.', songRef: 'Santana · Oye Como Va / Pink Floyd' },
  { id: 'phrygian', degree: 3, roman: 'III', name: 'Frigio', intervals: [0, 1, 3, 5, 7, 8, 10], degLabels: ['1', '♭2', '♭3', '4', '5', '♭6', '♭7'], charIntervalSemi: 1, charNoteName: '2ª Minore (♭2)', chordPair: 'm7 (sus♭9)', mood: 'Oscuro, spagnolo, metal ed esotico.', songRef: 'Metallica · Wherever I May Roam' },
  { id: 'lydian', degree: 4, roman: 'IV', name: 'Lidio', intervals: [0, 2, 4, 6, 7, 9, 11], degLabels: ['1', '2', '3', '♯4', '5', '6', '7'], charIntervalSemi: 6, charNoteName: '4ª Aumentata (♯4)', chordPair: 'Maj7♯11', mood: 'Sospeso, cinematografico, sognante.', songRef: 'Alan Silvestri · Ritorno al Futuro / Danny Elfman' },
  { id: 'mixolydian', degree: 5, roman: 'V', name: 'Misolidio', intervals: [0, 2, 4, 5, 7, 9, 10], degLabels: ['1', '2', '3', '4', '5', '6', '♭7'], charIntervalSemi: 10, charNoteName: '7ª Minore (♭7)', chordPair: '7 (Dominante)', mood: 'Rock-blues energico, aperto e diretto.', songRef: 'Lynyrd Skynyrd · Sweet Home Alabama / Beatles' },
  { id: 'aeolian', degree: 6, roman: 'VI', name: 'Eolio (Minore Naturale)', intervals: [0, 2, 3, 5, 7, 8, 10], degLabels: ['1', '2', '♭3', '4', '5', '♭6', '♭7'], charIntervalSemi: 8, charNoteName: '6ª Minore (♭6)', chordPair: 'm7(♭6)', mood: 'Malinconico, epico, classico del rock.', songRef: 'Iron Maiden / Gary Moore' },
  { id: 'locrian', degree: 7, roman: 'VII', name: 'Locrio', intervals: [0, 1, 3, 5, 6, 8, 10], degLabels: ['1', '♭2', '♭3', '4', '♭5', '♭6', '♭7'], charIntervalSemi: 6, charNoteName: '5ª Diminuita (♭5) + ♭2', chordPair: 'm7♭5', mood: 'Instabile, dissonante, privo di quinta giusta.', songRef: 'Passaggi su II–V minore / Progressive Metal' },
];

// Modulo 08: Alterate, Esotiche & Simmetriche
export interface ExoticScaleSpec {
  id: string;
  family: 'Minore Armonica' | 'Minore Melodica' | 'Simmetrica' | 'Esotica';
  name: string;
  intervals: number[];
  degLabels: string[];
  chordTarget: string;
  soundDesc: string;
}

export const EXOTIC_SCALES: ExoticScaleSpec[] = [
  { id: 'harm-min', family: 'Minore Armonica', name: 'Minore Armonica', intervals: [0, 2, 3, 5, 7, 8, 11], degLabels: ['1', '2', '♭3', '4', '5', '♭6', '7'], chordTarget: 'm(Maj7)', soundDesc: 'Salto di 1 tono e mezzo (♭6 → 7): neoclassica, drammatica (Malmsteen).' },
  { id: 'phryg-dom', family: 'Minore Armonica', name: 'Frigia Dominante (5° modo Arm.)', intervals: [0, 1, 4, 5, 7, 8, 10], degLabels: ['1', '♭2', '3', '4', '5', '♭6', '♭7'], chordTarget: '7♭9 / 7♭13', soundDesc: 'Tensione mediorientale e flamenco sopra accordi di dominante su I minore.' },
  { id: 'mel-min', family: 'Minore Melodica', name: 'Minore Melodica (Jazz Minor)', intervals: [0, 2, 3, 5, 7, 9, 11], degLabels: ['1', '2', '♭3', '4', '5', '6', '7'], chordTarget: 'm(Maj7) / m6', soundDesc: 'Scala maggiore con la ♭3: base dell’armonia jazz moderna.' },
  { id: 'lyd-dom', family: 'Minore Melodica', name: 'Lidia Dominante (4° modo Mel.)', intervals: [0, 2, 4, 6, 7, 9, 10], degLabels: ['1', '2', '3', '♯4', '5', '6', '♭7'], chordTarget: '7♯11', soundDesc: 'Unisce la ♯4 lidia alla ♭7 dominante: sound fusion brillante (Holdsworth).' },
  { id: 'altered', family: 'Minore Melodica', name: 'Superlocria / Alterata (7° modo Mel.)', intervals: [0, 1, 3, 4, 6, 8, 10], degLabels: ['1', '♭9', '♯9', '3', '♭5', '♯5', '♭7'], chordTarget: '7alt', soundDesc: 'Contiene tutte le tensioni alterate possibili sopra un accordo V7 prima della risoluzione.' },
  { id: 'dim-hw', family: 'Simmetrica', name: 'Diminuita Semitono–Tono (1/2–T)', intervals: [0, 1, 3, 4, 6, 7, 9, 10], degLabels: ['1', '♭9', '♯9', '3', '♯11', '5', '13', '♭7'], chordTarget: '7(♭9, 13)', soundDesc: '8 note simmetriche ogni 3 tasti: ideale su dominanti blues/jazz.' },
  { id: 'dim-wh', family: 'Simmetrica', name: 'Diminuita Tono–Semitono (T–1/2)', intervals: [0, 2, 3, 5, 6, 8, 9, 11], degLabels: ['1', '2', '♭3', '4', '♭5', '♭6', '6', '7'], chordTarget: 'dim7', soundDesc: 'Scala simmetrica per accordi diminuiti settima.' },
  { id: 'whole-tone', family: 'Simmetrica', name: 'Esatonale (Whole-Tone)', intervals: [0, 2, 4, 6, 8, 10], degLabels: ['1', '2', '3', '♯4', '♯5', '♭7'], chordTarget: '7♯5 / aug', soundDesc: 'Solo toni interi: sospesa nello spazio, priva di semitoni e attrazione tonale.' },
  { id: 'hungarian', family: 'Esotica', name: 'Minore Ungherese (Doppia Armonica Min.)', intervals: [0, 2, 3, 6, 7, 8, 11], degLabels: ['1', '2', '♭3', '♯4', '5', '♭6', '7'], chordTarget: 'm(Maj7♯11)', soundDesc: 'Due secondi aumentati (♭3–♯4 e ♭6–7): timbro tzigano e cinematografico.' },
  { id: 'hirajoshi', family: 'Esotica', name: 'Hirajoshi (Pentatonica Giapponese)', intervals: [0, 2, 3, 7, 8], degLabels: ['1', '2', '♭3', '5', '♭6'], chordTarget: 'm(add9, ♭6)', soundDesc: '5 note dal carattere contemplativo e tagliente tipico della tradizione giapponese e del metal moderno.' },
  { id: 'enigmatic', family: 'Esotica', name: 'Scala Enigmatica', intervals: [0, 1, 4, 6, 8, 10, 11], degLabels: ['1', '♭2', '3', '♯4', '♯5', '♯6', '7'], chordTarget: 'Maj7♯5 / 7alt', soundDesc: 'Scala asimmetrica creata da Verdi, usata spesso in ambito prog e sperimentale.' },
];

export const TAB_PRESETS: TabPreset[] = [
  {
    id: 'legato-slide',
    name: 'Legato & Slide (5h7 · 7p5 · 5s9)',
    bpm: 92,
    steps: [
      { s: 2, f: 5, dur: 0.5, sym: '♪', art: '', note: 'C4' },
      { s: 2, f: 7, dur: 0.5, sym: '♪', art: 'h', note: 'D4 (Hammer-On 5→7)' },
      { s: 2, f: 5, dur: 0.5, sym: '♪', art: 'p', note: 'C4 (Pull-Off 7→5)' },
      { s: 2, f: 9, dur: 1.0, sym: '♩', art: 's', fromF: 5, note: 'E4 (Slide 5→9)' },
      { s: 1, f: 8, dur: 1.5, sym: '♩.', art: 'vib', note: 'G4 (Vibrato)' },
    ],
  },
  {
    id: 'bend-vibrato',
    name: 'Bend, Pre-Bend & Vibrato (1 tono)',
    bpm: 84,
    steps: [
      { s: 2, f: 7, dur: 1.0, sym: '♩', art: 'b', toF: 9, note: 'D4 → E4 (Bend +1 tono)' },
      { s: 2, f: 9, dur: 1.0, sym: '♩', art: 'pb', fromF: 7, toF: 9, note: 'E4 → D4 (Pre-Bend + Release)' },
      { s: 1, f: 8, dur: 1.0, sym: '♩', art: 'vib', note: 'G4 (Vibrato espresso)' },
      { s: 0, f: 8, dur: 1.0, sym: '♩', art: '', note: 'C5 (Nota tenuta)' },
    ],
  },
  {
    id: 'pm-harmonics',
    name: 'Palm Mute Riff & Armonico Naturale',
    bpm: 108,
    steps: [
      { s: 5, f: 0, dur: 0.25, sym: '♬', art: 'pm', note: 'E2 (Palm Mute)' },
      { s: 5, f: 0, dur: 0.25, sym: '♬', art: 'pm', note: 'E2 (Palm Mute)' },
      { s: 5, f: 3, dur: 0.5, sym: '♪', art: 'pm', note: 'G2 (Palm Mute)' },
      { s: 5, f: 0, dur: 0.5, sym: '♪', art: 'pm', note: 'E2 (Palm Mute)' },
      { s: 2, f: 12, dur: 1.0, sym: '♩', art: 'nh', note: 'G4 ⟨12⟩ Armonico Naturale' },
      { s: 1, f: 7, dur: 1.5, sym: '♩.', art: 'nh', note: 'F♯5 ⟨7⟩ Armonico 3ª armonica' },
    ],
  },
  {
    id: 'lydian-phrase',
    name: 'Frase Lidia (Modulo 07 · Colore ♯4)',
    bpm: 96,
    steps: [
      { s: 3, f: 5, dur: 0.5, sym: '♪', art: '', note: 'G3 (Tonica)' },
      { s: 2, f: 4, dur: 0.5, sym: '♪', art: '', note: 'B3 (3ª Mag)' },
      { s: 2, f: 6, dur: 0.5, sym: '♪', art: 'h', note: 'C♯4 (♯4 Caratteristica!)' },
      { s: 2, f: 7, dur: 0.5, sym: '♪', art: 's', fromF: 6, note: 'D4 (5ª Giusta)' },
      { s: 1, f: 7, dur: 1.0, sym: '♩', art: 'vib', note: 'F♯4 (7ª Mag Vibrato)' },
      { s: 0, f: 5, dur: 1.0, sym: '♩', art: '', note: 'A4 (9ª Lidia)' },
    ],
  },
];

export interface ClefNote {
  step: number;
  midi: number;
  lbl: string;
}

export const CLEF_NOTES: Record<'treble' | 'bass', ClefNote[]> = {
  treble: [
    { step: 0, midi: 48, lbl: 'C4 (taglio)' },
    { step: 2, midi: 52, lbl: 'E4 (1ª lin)' },
    { step: 4, midi: 55, lbl: 'G4 (2ª lin)' },
    { step: 6, midi: 59, lbl: 'B4 (3ª lin)' },
    { step: 8, midi: 62, lbl: 'D5 (4ª lin)' },
    { step: 10, midi: 65, lbl: 'F5 (5ª lin)' },
  ],
  bass: [
    { step: 2, midi: 31, lbl: 'G2 (1ª lin)' },
    { step: 4, midi: 35, lbl: 'B2 (2ª lin)' },
    { step: 6, midi: 38, lbl: 'D3 (3ª lin)' },
    { step: 8, midi: 41, lbl: 'F3 (4ª lin)' },
    { step: 10, midi: 45, lbl: 'A3 (5ª lin)' },
  ],
};

export interface StaffFretTarget {
  label: string;
  clef: 'treble';
  step: number;
  soundMidi: number;
  hint: string;
}

export const STAFF_FRET_TARGETS: StaffFretTarget[] = [
  { label: 'Mi3 (1ª linea basso in Chiave di Sol)', clef: 'treble', step: 2, soundMidi: 52, hint: 'Ricorda la trasposizione -1 ottava: E4 scritto = E3 reale (2° tasto 4ª corda o 7° tasto 5ª corda).' },
  { label: 'Sol3 (2ª linea in Chiave di Sol)', clef: 'treble', step: 4, soundMidi: 55, hint: 'G4 scritto = G3 reale: 3ª corda a vuoto o 5° tasto 4ª corda.' },
  { label: 'Si3 (3ª linea in Chiave di Sol)', clef: 'treble', step: 6, soundMidi: 59, hint: 'B4 scritto = B3 reale: 2ª corda a vuoto o 4° tasto 3ª corda.' },
  { label: 'Do4 (3° spazio in Chiave di Sol)', clef: 'treble', step: 7, soundMidi: 60, hint: 'C5 scritto = C4 reale: 1° tasto 2ª corda o 5° tasto 3ª corda.' },
  { label: 'Do3 (Taglio addizionale sotto il rigo)', clef: 'treble', step: 0, soundMidi: 48, hint: 'C4 scritto = C3 reale: 3° tasto della 5ª corda (La).' },
];

export const HINTS_MAP: Record<string, HintEntry> = {
  m1h1: {
    id: 'm1h1',
    eyebrow: 'HINT 01 · MODULO 1 · PITAGORA',
    title: 'Il Monocordo di Pitagora e la Divisione a Metà',
    paragraphs: [
      'Pitagora scoprì che pizzicando una corda tesa a metà esatta della sua lunghezza la frequenza raddoppia (rapporto 2:1), producendo esattamente l’ottava superiore.',
      'Sulla chitarra quel punto fisico corrisponde al 12° tasto: la metà esatta tra il capotasto (tasto 0) e il ponte!',
    ],
    actionLabel: 'Ascolta Mi basso (0) vs Tasto 12',
    action: () => {
      audioEngine.playTone(40, 0, 0.7, { forceSound: true });
      audioEngine.playTone(52, 0.55, 0.9, { forceSound: true });
    },
  },
  m1h2: {
    id: 'm1h2',
    eyebrow: 'HINT 02 · MODULO 1 · MATEMATICA',
    title: 'La Magia della Radice 12ª di 2',
    paragraphs: [
      'Nel temperamento equabile, passando da un tasto al successivo la frequenza si moltiplica per ¹²√2 ≈ 1,059463.',
      'Moltiplicando 12 volte consecutive ((¹²√2)¹²) si ottiene esattamente 2, cioè il raddoppio esatto dell’ottava su tutte e 12 le tonalità.',
    ],
  },
  m1h3: {
    id: 'm1h3',
    eyebrow: 'HINT 03 · MODULO 1 · TRASPOSIZIONE',
    title: 'La Chitarra che "Inganna" il Pentagramma',
    paragraphs: [
      'Quando leggi un Do centrale (C4) sullo spartito in Chiave di Sol e premi il 3° tasto della 5ª corda, stai emettendo fisicamente un Do3 (~130,8 Hz) anziché 261,6 Hz.',
      'La chitarra traspone infatti tutto ciò che leggi esattamente un’ottava più in basso.',
    ],
    actionLabel: 'Confronta Do4 (261,6 Hz) e Do3 (130,8 Hz)',
    action: () => {
      audioEngine.playTone(60, 0, 0.65, { forceSound: true });
      audioEngine.playTone(48, 0.6, 0.9, { forceSound: true });
    },
  },
  m2h1: {
    id: 'm2h1',
    eyebrow: 'HINT 01 · MODULO 2 · PITAGORA',
    title: 'I Rapporti Armonici Pitagorici (2:1, 3:2, 4:3)',
    paragraphs: [
      'Pitagora scoprì che i tre intervalli più consonanti derivano dai rapporti tra i primi quattro numeri interi: Ottava (2:1), Quinta Giusta (3:2) e Quarta Giusta (4:3).',
      'Quando le vibrazioni si riallineano così spesso, l’orecchio percepisce stabilità assoluta: ecco perché si chiamano intervalli giusti.',
    ],
    actionLabel: 'Ascolta Ottava, Quinta e Quarta da Do',
    action: () => {
      audioEngine.playTone(48, 0, 0.5, { forceSound: true });
      audioEngine.playTone(60, 0.35, 0.6, { forceSound: true });
      audioEngine.playTone(48, 1.1, 0.5, { forceSound: true });
      audioEngine.playTone(55, 1.45, 0.6, { forceSound: true });
      audioEngine.playTone(48, 2.2, 0.5, { forceSound: true });
      audioEngine.playTone(53, 2.55, 0.6, { forceSound: true });
    },
  },
  m2h2: {
    id: 'm2h2',
    eyebrow: 'HINT 02 · MODULO 2 · TRITONO',
    title: 'Il Tritono e il Diabolus in Musica',
    paragraphs: [
      'La Quarta Aumentata / Quinta Diminuita (6 semitoni) divide l’ottava esattamente a metà con un rapporto di frequenza irrazionale (√2 : 1).',
      'Nel Medioevo veniva chiamato Diabolus in Musica per la tensione acustica; oggi è il motore della settima di dominante nel blues e del metal.',
    ],
    actionLabel: 'Ascolta il Tritono (Do – Fa♯)',
    action: () => {
      audioEngine.playTone(48, 0, 1.1, { forceSound: true });
      audioEngine.playTone(54, 0, 1.1, { forceSound: true });
    },
  },
  m2h3: {
    id: 'm2h3',
    eyebrow: 'HINT 03 · MODULO 2 · REGOLA DEL 9',
    title: 'La "Regola del 9" per l’Inversione degli Intervalli',
    paragraphs: [
      'Quando ribalti un intervallo portando la nota grave all’ottava superiore, la somma numerica dà sempre 9 (3ª invertita → 6ª perché 3 + 6 = 9).',
      'Le qualità si invertono: Maggiore ↔ Minore, Aumentato ↔ Diminuito, mentre Giusto resta Giusto. Esempio: Do–Mi (3ªM) diventa Mi–Do (6ªm).',
    ],
    actionLabel: 'Ascolta Do–Mi (3ªM) poi Mi–Do (6ªm)',
    action: () => {
      audioEngine.playTone(48, 0, 0.5, { forceSound: true });
      audioEngine.playTone(52, 0.35, 0.6, { forceSound: true });
      audioEngine.playTone(52, 1.1, 0.5, { forceSound: true });
      audioEngine.playTone(60, 1.45, 0.7, { forceSound: true });
    },
  },
  m3h1: {
    id: 'm3h1',
    eyebrow: 'HINT 01 · MODULO 3 · ACUSTICA',
    title: 'Il Paradosso del Circolo Pitagorico vs Temperamento Equabile',
    paragraphs: [
      'Impilando 12 quinte pure pitagoriche (rapporto 3:2), il valore ottenuto è (3/2)¹² ≈ 129,746, diverso dalle 7 ottave pure (2⁷ = 128). Questa discrepanza si chiama comma pitagorica.',
      'Il temperamento equabile riduce impercettibilmente la quinta a 2^(7/12) ≈ 1,4983 affinché l’anello delle 12 tonalità si chiuda perfettamente.',
    ],
  },
  m3h2: {
    id: 'm3h2',
    eyebrow: 'HINT 02 · MODULO 3 · NOTAZIONE',
    title: 'Perché la Chitarra usa la Chiave di Violino d’Ottava',
    paragraphs: [
      'Senza la trasposizione d’ottava, le corde gravi della chitarra (Mi2, La2, Re3) richiederebbero continuamente la Chiave di Basso o troppi tagli addizionali.',
      'Scrivendo tutto un’ottava sopra in Chiave di Sol, ogni chitarrista legge l’intero strumento su un solo rigo continuo.',
    ],
  },
  m3h3: {
    id: 'm3h3',
    eyebrow: 'HINT 03 · MODULO 3 · TRUCCO ARMATURA',
    title: 'Il Trucco Visivo per Trovare la Tonalità',
    paragraphs: [
      'Diesis (♯): guarda l’ultimo diesis più a destra e sali di 1 semitono (es. Fa♯, Do♯, Sol♯ → Sol♯ + 1 = La Maggiore).',
      'Bemolli (♭): il penultimo bemolle è direttamente la tonica Maggiore (es. Si♭, Mi♭, La♭ → Mi♭ Maggiore). Eccezione unica: 1 solo bemolle (Si♭) = Fa Maggiore.',
    ],
  },
  m4h1: {
    id: 'm4h1',
    eyebrow: 'HINT 01 · MODULO 4 · ONDE STAZIONARIE',
    title: 'I "Punti Fantasma" di Joseph Sauveur (1701)',
    paragraphs: [
      'Nel 1701 il fisico Joseph Sauveur pose minuscoli pezzettini di carta lungo una corda vibrante e notò che nei nodi la carta non cadeva.',
      'Sfiorando il 12° o il 7° tasto azzeri l’onda fondamentale nel nodo, lasciando risuonare solo l’armonica acuta.',
    ],
  },
  m4h2: {
    id: 'm4h2',
    eyebrow: 'HINT 02 · MODULO 4 · STORIA',
    title: 'La Tablatura è più Antica del Pentagramma Moderno',
    paragraphs: [
      'La tablatura nacque nel Rinascimento (XV–XVI secolo) per liuto e vihuela: i musicisti leggevano lettere e numeri sulle linee delle corde molto prima dell’affermazione universale della notazione moderna.',
    ],
  },
  m4h3: {
    id: 'm4h3',
    eyebrow: 'HINT 03 · MODULO 4 · FISICA DEL BEND',
    title: 'Come Funziona la Fisica del Bend (f ∝ √T)',
    paragraphs: [
      'Quando esegui un bend spingendo la corda, la lunghezza vibrante tra tasto e ponte quasi non cambia: è la tensione (T) ad aumentare rapidamente.',
      'Poiché la frequenza è proporzionale alla radice quadrata della tensione (f ∝ √T), il pitch sale con fluidità vocale.',
    ],
    actionLabel: 'Ascolta un Bend di 1 tono (5 → 7)',
    action: () => audioEngine.playTone(55, 0, 1.0, { art: 'b', toMidi: 57, forceSound: true }),
  },
  m5h1: {
    id: 'm5h1',
    eyebrow: 'HINT 01 · MODULO 5 · STORIA',
    title: 'La Pentatonica Primordiale e i Tasti Neri del Pianoforte',
    paragraphs: [
      'La scala pentatonica è la struttura musicale più antica e diffusa dell’umanità, presente nella musica tradizionale asiatica, africana e nativo-americana.',
      'Trasponendo la scala pentatonica di un semitono su uno strumento a tastiera (Fa♯ Maggiore / Mi♭ Minore), le sue 5 note corrispondono esattamente ai 5 tasti neri del pianoforte.',
    ],
    actionLabel: 'Ascolta Pentatonica sui 5 "Tasti Neri" (F♯)',
    action: () => {
      [0, 2, 4, 7, 9, 12].forEach((s, i) => audioEngine.playTone(54 + s, i * 0.2, 0.45, { forceSound: true }));
    },
  },
  m5h2: {
    id: 'm5h2',
    eyebrow: 'HINT 02 · MODULO 5 · ARMONIA',
    title: 'Perché la Pentatonica "Non Sbaglia Mai"?',
    paragraphs: [
      'La scala pentatonica maggiore elimina il 4° e il 7° grado della scala diatonica, cioè esattamente le due note che formano l’intervallo instabile di tritono.',
      'Rimuovendo i semitoni di tensione (tra 3ª–4ª e 7ª–8ª), ogni nota risulta gradevole e cantabile su quasi qualsiasi accordo di accompagnamento.',
    ],
  },
  m5h3: {
    id: 'm5h3',
    eyebrow: 'HINT 03 · MODULO 5 · BLUES',
    title: 'La Magia della ♭5 e l’Origine delle "Blue Notes"',
    paragraphs: [
      'La ♭5 della scala blues nasce dal tentativo dei canti tradizionali afroamericani di riprodurre con la voce o con il bend sulla chitarra le micro-intonazioni flessibili tra 4ª giusta e 5ª giusta.',
      'Crea un’espressione ruvida e vocale che rende inconfondibile il fraseggio rock-blues.',
    ],
    actionLabel: 'Ascolta Scala Blues di La (con ♭5)',
    action: () => {
      [0, 3, 5, 6, 7, 10, 12].forEach((s, i) => audioEngine.playTone(45 + s, i * 0.2, 0.45, { forceSound: true }));
    },
  },
  m6h1: {
    id: 'm6h1',
    eyebrow: 'HINT 01 · MODULO 6 · ARMONIA',
    title: 'Perché l’Armonia Occidentale si Costruisce per Terze?',
    paragraphs: [
      'Nella musica rinascimentale e barocca, la terza maggiore (rapporto 5:4) e la terza minore (6:5) vennero riconosciute come le consonanze più dolci e stabili dopo l’ottava e la quinta.',
      'Sovrapporre terze è diventato il metodo naturale per costruire accordi ricchi senza generare battimenti acustici sgradevoli.',
    ],
  },
  m6h2: {
    id: 'm6h2',
    eyebrow: 'HINT 02 · MODULO 6 · VOICINGS',
    title: 'Drop Voicings e Shell Voicings per i Chitarristi',
    paragraphs: [
      'I Drop Voicings abbassano di un’ottava una voce interna di un accordo stretto, trasformando diteggiature impossibili su corde adiacenti in prese comode a 4 dita.',
      'I Shell Voicings tengono invece solo Tonica, 3ª e 7ª (Guide Tones) evitando di impastare il registro grave in band.',
    ],
    actionLabel: 'Ascolta Shell Voicing A7 (1 – ♭7 – 3)',
    action: () => {
      audioEngine.playChordStrum([45, 55, 61], 0.04, 1.1, true);
    },
  },
  m6h3: {
    id: 'm6h3',
    eyebrow: 'HINT 03 · MODULO 6 · ESTENSIONI',
    title: 'Il Segreto della 5ª Omessa negli Accordi di 13ª',
    paragraphs: [
      'Quando leggi una sigla complessa come G13, non devi premere 7 note contemporaneamente: la 5ª e l’11ª vengono quasi sempre omesse per ragioni fisiche e di pulizia sonora.',
      'Mantenendo solo Radice, 3ª, 7ª e 13ª l’accordo risulta subito leggibile, arioso e definito.',
    ],
  },
  m7h1: {
    id: 'm7h1',
    eyebrow: 'HINT 01 · MODULO 7 · STORIA',
    title: 'I Modi e l’Ethos delle Antiche Tribù Greche',
    paragraphs: [
      'I nomi dei modi (Ionio, Dorico, Frigio, Lidio, Misolidio, Eolio, Locrio) derivano dalle antiche popolazioni della Grecia classica, ma ci sono arrivati attraverso i teorici medievali, che li assegnarono a scale diverse da quelle greche: il Frigio greco, per esempio, corrisponde all’incirca al nostro Dorico.',
      'I greci ritenevano che ogni modo plasmasse l’umore e il carattere dell’ascoltatore (l’Ethos): Aristotele considerava il Frigio eccitante e orgiastico, Platone giudicava i modi lidi molli e adatti ai banchetti. Le sensazioni che oggi associamo ai modi moderni (il Lidio sognante, il Frigio scuro) sono una convenzione molto più recente.',
    ],
  },
  m7h2: {
    id: 'm7h2',
    eyebrow: 'HINT 02 · MODULO 7 · ACUSTICA',
    title: 'Perché il Locrio è Stato Evitato per Secoli?',
    paragraphs: [
      'Il modo Locrio non possiede una quinta giusta (P5) sulla propria tonica, ma una quinta diminuita (♭5).',
      'La mancanza di una quinta stabile impedisce di costruire una triade maggiore o minore di riposo, rendendolo il modo più instabile dell’intero sistema diatonico.',
    ],
  },
  m7h3: {
    id: 'm7h3',
    eyebrow: 'HINT 03 · MODULO 7 · ORECCHIO MODALE',
    title: 'Il Trucco Parallelo e il Drone sulla Tonica',
    paragraphs: [
      'Anziché pensare ai modi solo come gradi derivati di una scala madre diversa, confrontali in modalità parallela partendo dalla stessa tonica (es. Do Lidio vs Do Dorico) attivando il Drone continuo.',
      'Solo ancorando l’orecchio su una nota pedale fissa si percepisce davvero la nota caratteristica (♯4, ♮6, ♭2).',
    ],
    actionLabel: 'Ascolta Cadenza Lidia (La + Sol♯/Re♯)',
    action: () => {
      audioEngine.playTone(45, 0, 1.6, { forceSound: true });
      [0, 2, 4, 6, 7, 9, 11, 12].forEach((s, i) => audioEngine.playTone(57 + s, i * 0.22, 0.45, { forceSound: true }));
    },
  },
  m8h1: {
    id: 'm8h1',
    eyebrow: 'HINT 01 · MODULO 8 · IMPROVVIZZAZIONE',
    title: 'Il Trucco "Sulla Coda" per la Scala Alterata',
    paragraphs: [
      'Per suonare la complessa Scala Alterata (7° modo della minore melodica) sopra un accordo di dominante come G7alt, non serve memorizzare un nuovo pattern da zero.',
      'Basta suonare la Scala Minore Melodica esattamente un semitono sopra la tonica (ossia La♭ minore melodica sopra Sol7alt)!',
    ],
  },
  m8h2: {
    id: 'm8h2',
    eyebrow: 'HINT 02 · MODULO 8 · IMPRESSIONISMO',
    title: 'La Scala Esatonale e l’Atemporalità di Debussy',
    paragraphs: [
      'Poiché nella scala esatonale (Whole-Tone) tutti gli intervalli sono esattamente di 1 tono intero, non esistono sensibili né quinte giuste.',
      'Compositori come Claude Debussy la usavano per creare una sensazione di sospensione temporale e di sogno, priva di attrazione verso una tonica.',
    ],
    actionLabel: 'Ascolta Scala Esatonale di Do',
    action: () => {
      [0, 2, 4, 6, 8, 10, 12].forEach((s, i) => audioEngine.playTone(48 + s, i * 0.22, 0.45, { forceSound: true }));
    },
  },
  m8h3: {
    id: 'm8h3',
    eyebrow: 'HINT 03 · MODULO 8 · SIMMETRIA',
    title: 'Salto di 2ª Aumentata & le 3 Scale Diminuite',
    paragraphs: [
      'Tra il 6° e il 7° grado della scala minore armonica c’è un salto di 3 semitoni (1 tono e mezzo), unico tra le scale eptatoniche, che evoca subito atmosfere mediorientali e neoclassiche.',
      'La scala diminuita invece si ripete identica ogni 3 semitoni: per questo esistono in totale solo 3 scale diminuite distinte su tutte le 12 tonalità.',
    ],
  },
  m9h1: {
    id: 'm9h1',
    eyebrow: 'HINT 01 · MODULO 9 · RITMICA',
    title: 'Nested Tuplets e Raggruppamenti Dispari',
    paragraphs: [
      'Un 7/8 non si conta in modo piatto fino a 7: si interiorizza raggruppandolo in cellule binarie e ternarie (2+2+3 oppure 3+2+2), trasformando la matematica in un groove naturale.',
      'Nei poliritmi più avanzati si incontrano persino gruppi irregolari annidati (terzine inserite dentro quintine).',
    ],
  },
  m9h2: {
    id: 'm9h2',
    eyebrow: 'HINT 02 · MODULO 9 · COMBINATORIA',
    title: '479 Milioni di Combinazioni Dodecafoniche (12!)',
    paragraphs: [
      'Utilizzando le 12 note della scala cromatica ciascuna una sola volta prima di ripeterne una, un compositore ha a disposizione 12! = 479.001.600 permutazioni possibili di serie dodecafoniche.',
    ],
  },
  m9h3: {
    id: 'm9h3',
    eyebrow: 'HINT 03 · MODULO 9 · STORIA',
    title: 'Il "Valzer Zoppicante" in 5/4 di Čajkovskij',
    paragraphs: [
      'Nel secondo movimento della sua Sesta Sinfonia (La Patetica), Čajkovskij scelse il tempo insolito di 5/4.',
      'Poiché l’orecchio divide naturalmente la misura in 2+3, il brano produce la sensazione elegante di un valzer asimmetrico.',
    ],
  },
};

export interface RealSongHint {
  tag: string;
  title: string;
  desc: string;
}

export const REAL_SONGS_BY_MODULE: Record<number, RealSongHint[]> = {
  1: [
    { tag: 'DROP D · D A D G B E', title: 'Killing in the Name / Heart-Shaped Box', desc: 'Rage Against the Machine & Nirvana: 6ª corda in Re per riff gravi e power chord con un dito.' },
    { tag: 'HALF-STEP DOWN · E♭', title: "Voodoo Child / Sweet Child O' Mine", desc: "Jimi Hendrix & Guns N' Roses: tensione ridotta sulle corde, bend ampi e timbro più caldo." },
    { tag: 'DADGAD · MODALE', title: 'Kashmir — Led Zeppelin', desc: 'Sonorità orchestrale e ipnotica sfruttando la risonanza delle corde vuote in Re e La.' },
  ],
  2: [
    { tag: 'm2 · 1 SEMITONO', title: 'Tema de Lo Squalo — J. Williams', desc: 'Alternanza ossessiva di 2ª minore: tensione drammatica e senso di pericolo.' },
    { tag: 'P5 · 7 SEMITONI', title: 'Smoke on the Water — Deep Purple', desc: 'Riff costruito su quinte giuste suonate in biconcordi (double stops).' },
    { tag: 'DECIME / M3 & m3', title: 'Blackbird — The Beatles', desc: 'Decime (terze all’ottava sopra) lungo tutto il manico per armonia ariosa.' },
    { tag: 'TRITONO · 6 SEMITONI', title: 'Black Sabbath / I Simpson', desc: 'Da riff oscuro Heavy Metal (Black Sabbath) a tema satirico (Danny Elfman).' },
    { tag: 'm7 · 10 SEMITONI', title: 'The Winner Takes It All / Watermelon Man', desc: 'ABBA & Herbie Hancock: spinta melodica inconfondibile di 7ª minore.' },
  ],
  3: [
    { tag: 'MODULAZIONE PER QUINTE', title: 'Fly Me to the Moon — Frank Sinatra', desc: 'Progressione Am → Dm → G → C → F → Bm7♭5 → E7 che segue il Circolo delle Quinte.' },
    { tag: 'QUINTE & RELATIVE', title: 'Hotel California — Eagles', desc: 'Strofa costruita attraverso relazioni di quinta e relative minori (Bm → F♯7 → A → E…).' },
    { tag: 'POLARITÀ C / Am', title: 'Stairway to Heaven — Led Zeppelin', desc: 'Inizia nella sfera di La minore (Am) e si apre nella relativa Do maggiore (C).' },
    { tag: 'POLARITÀ G / Em · 1♯', title: 'Wonderwall — Oasis', desc: 'Oscillazione costante tra Mi minore (Em) e Sol maggiore (G) con 1 diesis in chiave (Fa♯).' },
  ],
  4: [
    { tag: 'ARMONICI NATURALI (N.H.)', title: 'Nothing Else Matters / Red Barchetta', desc: 'Metallica & Rush: arpeggi e cascate cristalline sui nodi del 12°, 7° e 5° tasto.' },
    { tag: 'BEND & VIBRATO VOCALE', title: 'Comfortably Numb — Pink Floyd', desc: 'David Gilmour combina bend da 1 e 1,5 toni con vibrato ampio e controllato.' },
    { tag: 'PALM MUTE (P.M.)', title: 'Master of Puppets — Metallica', desc: 'Riff in sedicesimi a pennata verso il basso (downpicking) con palm mute serrato.' },
    { tag: 'PINCH HARMONICS (A.H.)', title: 'Cemetery Gates — Pantera', desc: 'Dimebag Darrell alterna bend espressivi e armonici artificiali urlanti.' },
  ],
  5: [
    { tag: 'PENTATONICA MINORE', title: 'Voodoo Child (Slight Return) — Jimi Hendrix', desc: 'Il riff e gli assoli portanti sono il manifesto della pentatonica minore di Mi con bend e vibrato.' },
    { tag: '1° BOX PENTATONICO', title: 'Stairway to Heaven — Led Zeppelin', desc: 'Il celebre assolo di Jimmy Page si sviluppa attorno al 1° box della pentatonica minore di La.' },
    { tag: 'SCALA BLUES & ♭5', title: 'Sunshine of Your Love — Cream / Eric Clapton', desc: 'Il riff principale applica la scala blues di Re evidenziando con forza la ♭5 (La♭).' },
    { tag: 'BLUES ESPRESSIVO', title: 'The Thrill Is Gone — B.B. King', desc: 'Assolo basato sulla scala blues di Si minore dove ogni singola nota respira con dinamica.' },
    { tag: 'MAGGIORE + MINORE', title: 'Crossroads — Eric Clapton / Cream', desc: 'Alternanza continua tra pentatonica minore e maggiore di La per il contrasto dolce-amaro del blues.' },
  ],
  6: [
    { tag: 'BICONCORDI DI TERZE', title: 'Brown Eyed Girl — Van Morrison', desc: 'L’introduzione si sviluppa interamente su biconcordi di terze lungo il manico.' },
    { tag: 'DOUBLE STOPS & ABBELLIMENTI', title: 'The Wind Cries Mary — Jimi Hendrix', desc: 'Eleganti biconcordi e risoluzioni melodiche per colorare gli accordi della progressione.' },
    { tag: 'VOICINGS APERTI / FUSION', title: "Cause We've Ended As Lovers — Jeff Beck", desc: 'Armonia sofisticata con voicings aperti e sostituzioni armoniche ad alta tensione espressiva.' },
    { tag: 'ARMONIZZAZIONE DIATONICA', title: 'Sunday Morning — Maroon 5', desc: 'Costruita sulla classica progressione diatonica II–V–I (Dm7 → G7 → Cmaj7).' },
  ],
  7: [
    { tag: 'MODO DORICO (♮6)', title: 'Oye Como Va — Santana', desc: 'Progressione dorica in La minore (Am7 → D7) dove il D7 evidenzia la 6ª maggiore Fa♯.' },
    { tag: 'DORICO ROCK', title: 'Breathe / Another Brick in the Wall Pt. 2 — Pink Floyd', desc: 'Riff e assoli sul modo Dorico per creare tensione groovy senza l’oscurità del minore naturale.' },
    { tag: 'MODO LIDIO (♯4)', title: 'Tema di Ritorno al Futuro / Sigla dei Simpson', desc: 'Alan Silvestri e Danny Elfman sfruttano la 4ª aumentata per un tocco brillante e sospeso.' },
    { tag: 'MODO MISOLIDIO (♭7)', title: 'Sweet Home Alabama / Norwegian Wood', desc: 'Lynyrd Skynyrd & The Beatles: uso della settima minore (♭VII) per un timbro rock-folk diretto.' },
    { tag: 'MODO FRIGIO (♭2)', title: 'Symphony of Destruction — Megadeth', desc: 'Riff metal basato sul modo Frigio di Fa sfruttando il semitono aggressivo Fa–Sol♭.' },
  ],
  8: [
    { tag: 'FRIGIA DOMINANTE', title: 'Gates of Babylon — Rainbow', desc: 'Il celebre assolo di Ritchie Blackmore impiega il 5° modo della minore armonica per un timbro epico.' },
    { tag: 'MINORE ARMONICA', title: 'Far Beyond the Sun — Yngwie Malmsteen', desc: 'Manifesto della chitarra neoclassica tra scala minore armonica e arpeggi diminuiti.' },
    { tag: 'BIZANTINA / SURF', title: 'Misirlou — Dick Dale', desc: 'Riff surf iconico costruito su scala doppia armonica/bizantina con tremolo picking.' },
    { tag: 'LIDIO DOMINANTE', title: 'Overture dei Simpson — Danny Elfman', desc: 'Uso magistrale del 4° modo della minore melodica (♯4 + ♭7) per brillantezza eccentrica.' },
    { tag: 'SCALA ESATONALE', title: 'You Are the Sunshine of My Life — Stevie Wonder', desc: 'L’arpeggio di apertura crea una transizione sognante tutta a toni interi (Whole-Tone).' },
  ],
  9: [
    { tag: 'TEMPO DISPARI 5/4 (3+2)', title: 'Take Five — The Dave Brubeck Quartet', desc: 'Il brano jazz più celebre in 5/4, guidato dall’ostinato ritmico diviso in 3 + 2.' },
    { tag: 'TEMPO DISPARI 7/4 (4+3)', title: 'Money — Pink Floyd', desc: 'Celebre riff di basso scritto in 7/4 asimmetrico prima dell’apertura in 4/4 per l’assolo.' },
    { tag: 'POLIMETRIA 13/8 vs 12/8', title: 'Frame by Frame — King Crimson', desc: 'Due chitarre intrecciano pattern di lunghezza diversa (13/8 contro 12/8) creando sfasamento ipnotico.' },
    { tag: 'POLIRITMIA & POLYMETER', title: 'Bleed — Meshuggah', desc: 'Suddivisioni asimmetriche e raggruppamenti poliritmici su un impulso di base costante.' },
    { tag: 'DODECAFONIA & SERIALISMO', title: 'Variationen für Orchester, op. 31 — A. Schoenberg', desc: 'Opera emblematica che sviluppa una serie di 12 suoni nelle quattro forme P, R, I e RI.' },
  ],
};

export const MODULES_META: ModuleMeta[] = [
  { index: 0, code: '00', title: 'Allenatore del manico', shortTitle: 'Allenatore', eyebrow: '00 · SIMULATORE PRINCIPALE', sub: 'Simulatore interattivo di tastiera (Chitarra, Basso, Ukulele) · Quiz, Note, Scale, Accordi' },
  { index: 1, code: '01', title: 'Il Manico e la Mappa delle Note', shortTitle: 'Note & Manico', eyebrow: 'MODULO 01 · FRETBOARD MAPPING', sub: 'Sistema temperato equabile, alterazioni, enarmonia, chitarra traspositrice, accordature e Listen Intensely.' },
  { index: 2, code: '02', title: 'La Geometria degli Intervalli & Ear Training', shortTitle: 'Intervalli', eyebrow: 'MODULO 02 · GEOMETRIA & EAR TRAINING', sub: 'Intervalli semplici e composti, forme fisse sul manico, eccezione corda di Si (B) e ascolto esperienziale.' },
  { index: 3, code: '03', title: 'Notazione Musicale, Chiavi e Circolo delle Quinte', shortTitle: 'Notazione & Quinte', eyebrow: 'MODULO 03 · NOTAZIONE & TONALITÀ', sub: 'Pentagramma, chiavi (Sol, Fa), lettura trasposta sul manico, armature e Circolo delle Quinte sincronizzato.' },
  { index: 4, code: '04', title: 'Ritmo Base, Tablatura e Articolazioni Espressive', shortTitle: 'Ritmo & TAB', eyebrow: 'MODULO 04 · RITMO, TAB & ARTICOLAZIONI', sub: 'Valori ritmici, costruttore misure, TAB player 6/7/8 corde con articolazioni e fisica degli armonici.' },
  { index: 5, code: '05', title: 'Scale Diatoniche, Pentatoniche & Blues', shortTitle: 'Scale & CAGED', eyebrow: 'MODULO 05 · SCALE, CAGED & 3NPS', sub: 'Costruzione T-T-S-T-T-T-S, box CAGED, diteggiature 3NPS, Pentatonica Maggiore/Minore, Blue Note e brani reali.' },
  { index: 6, code: '06', title: 'Costruzione Accordi, Chord Spelling & Voicings', shortTitle: 'Accordi & Voicings', eyebrow: 'MODULO 06 · ARMONIA & VOICINGS', sub: 'Triadi, quadriadi, estensioni (9/11/13), Drop 2, Shell Voicings e forme CAGED con strum realistico.' },
  { index: 7, code: '07', title: 'Il Sistema Modale Diatonico', shortTitle: 'Sistema Modale', eyebrow: 'MODULO 07 · MODI DIATONICI & DRONE', sub: 'I 7 modi della scala maggiore, confronto Parent vs Parallel, note caratteristiche e Drone continuo dal vivo.' },
  { index: 8, code: '08', title: 'Modi Minori Alterati, Scale Esotiche & Simmetriche', shortTitle: 'Alterate & Esotiche', eyebrow: 'MODULO 08 · ARMONICA, MELODICA & ESOTICHE', sub: 'Minore Armonica, Melodica (Lidia Dominante, Alterata), Diminuite, Esatonale, Hirajoshi e Ungherese.' },
  { index: 9, code: '09', title: 'Ritmo Avanzato, Poliritmi & Dodecafonia', shortTitle: 'Poliritmi & 12-Tone', eyebrow: 'MODULO 09 · METRI DISPARI, POLIRITMI & 12-TONE', sub: 'Metri dispari (5/4, 7/8, 11/8), Poliritmo Trainer a due tracce e Matrice Dodecafonica 12×12 interattiva.' },
];

export const SEARCH_INDEX: SearchEntry[] = [
  { mod: 0, sec: '', title: 'Allenatore del manico (Quiz, Note, Scale, Accordi)', tag: '00 · ALLENATORE' },
  { mod: 1, sec: 'm1-1', title: 'Sistema cromatico e temperamento equabile (12 semitoni)', tag: 'MOD 01 · 1.1' },
  { mod: 1, sec: 'm1-2', title: 'Note naturali, alterazioni (♯, ♭, ♮, ×, ♭♭) e salto Mi–Fa / Si–Do', tag: 'MOD 01 · 1.2' },
  { mod: 1, sec: 'm1-3', title: 'Enarmonia: due nomi per lo stesso tasto (Do♯ = Re♭)', tag: 'MOD 01 · 1.3' },
  { mod: 1, sec: 'm1-4', title: 'Listen Intensely & Chitarra come strumento traspositore d’ottava', tag: 'MOD 01 · 1.4' },
  { mod: 1, sec: 'm1-hints', title: 'UX Hints & Brani Reali Modulo 1 (Killing in the Name, Voodoo Child, Kashmir)', tag: 'MOD 01 · HINTS' },
  { mod: 2, sec: 'm2-1', title: 'Intervalli melodici vs armonici e nomenclatura', tag: 'MOD 02 · 2.1' },
  { mod: 2, sec: 'm2-2', title: 'Classificazione intervalli semplici (0–12) e composti (9ª, 11ª, 13ª)', tag: 'MOD 02 · 2.2' },
  { mod: 2, sec: 'm2-3', title: 'Geometria degli intervalli & Eccezione 2ª corda (Si)', tag: 'MOD 02 · 2.3' },
  { mod: 2, sec: 'm2-4', title: 'UX Hints, Regola del 9 & Brani Reali (Lo Squalo, Smoke on the Water, Blackbird)', tag: 'MOD 02 · HINTS' },
  { mod: 3, sec: 'm3-1', title: 'Pentagramma, linee di taglio e chiavi (Sol, Fa)', tag: 'MOD 03 · 3.1' },
  { mod: 3, sec: 'm3-2', title: 'Armature di chiave (Diesis e Bemolli) e trucchi visivi', tag: 'MOD 03 · 3.2' },
  { mod: 3, sec: 'm3-3', title: 'Circolo delle Quinte interattivo & Brani (Fly Me to the Moon, Hotel California)', tag: 'MOD 03 · 3.3' },
  { mod: 4, sec: 'm4-1', title: 'Metronomo, suddivisioni e costruttore misura 4/4', tag: 'MOD 04 · 4.1' },
  { mod: 4, sec: 'm4-2', title: 'Tablatura 6/7/8 corde e Player interattivo con articolazioni', tag: 'MOD 04 · 4.2' },
  { mod: 4, sec: 'm4-3', title: 'Fisica degli Armonici & Brani (Nothing Else Matters, Comfortably Numb)', tag: 'MOD 04 · 4.3' },
  { mod: 5, sec: 'm5-1', title: 'Costruzione Scala Maggiore (T-T-S-T-T-T-S) e Pentatonica/Blues', tag: 'MOD 05 · 5.1' },
  { mod: 5, sec: 'm5-2', title: 'Sistema CAGED, 3NPS & Brani Reali (Voodoo Child, Sunshine of Your Love)', tag: 'MOD 05 · 5.2' },
  { mod: 6, sec: 'm6-1', title: 'Costruzione Triadi, Quadriadi ed Estensioni (Chord Spelling)', tag: 'MOD 06 · 6.1' },
  { mod: 6, sec: 'm6-2', title: 'Voicing CAGED, Drop 2, Shell Voicings & Brani (Brown Eyed Girl, Jeff Beck)', tag: 'MOD 06 · 6.2' },
  { mod: 7, sec: 'm7-1', title: 'I 7 Modi Diatonici (Ionico → Locrio), Drone & Brani (Oye Como Va, Ritorno al Futuro)', tag: 'MOD 07 · 7.1' },
  { mod: 8, sec: 'm8-1', title: 'Minore Armonica, Melodica, Simmetriche, Esotiche & Brani (Malmsteen, Misirlou)', tag: 'MOD 08 · 8.1' },
  { mod: 9, sec: 'm9-1', title: 'Metri Dispari (5/4, 7/8, 11/8) & Brani (Take Five, Money)', tag: 'MOD 09 · 9.1' },
  { mod: 9, sec: 'm9-2', title: 'Poliritmo Trainer (3:2, 4:3, 5:4) & Brani (Frame by Frame, Bleed)', tag: 'MOD 09 · 9.2' },
  { mod: 9, sec: 'm9-3', title: 'Matrice Dodecafonica 12×12 (P, R, I, RI) su Manico', tag: 'MOD 09 · 9.3' },
];
