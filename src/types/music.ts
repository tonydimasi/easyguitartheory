export type IconName =
  | 'add'
  | 'back'
  | 'bookmark'
  | 'check'
  | 'forward'
  | 'headphones'
  | 'metronome'
  | 'music-note'
  | 'mute'
  | 'pause'
  | 'play'
  | 'playlist'
  | 'repeat'
  | 'rewind'
  | 'search'
  | 'settings'
  | 'stop'
  | 'volume';

export type Articulation = '' | 'h' | 'p' | 's' | 'b' | 'pb' | 'vib' | 'pm' | 'nh' | 'ah';

export type TonePreset = 'acoustic' | 'clean' | 'crunch';

export type NotationMode = 'EN' | 'IT';

export interface FretHighlight {
  // ghost = nota fuori posizione in trasparenza · ctx = scala di contorno · mute = corda da non suonare
  cls: 'root' | 'in' | 'lite' | 'amber' | 'ask' | 'hit' | 'miss' | 'ghost' | 'ctx' | 'mute';
  txt: string;
  ring?: 'start' | 'chord'; // start = nota di partenza (tratteggio) · chord = nota dell'accordo
  pulse?: boolean;          // nota che sta suonando
}

export type FretHighlightMap = Record<string, FretHighlight>;

export interface BoardBeam {
  s1: number;
  f1: number;
  s2: number;
  f2: number;
}

export interface TabStep {
  s: number;
  f: number;
  dur: number;
  sym: string;
  art: Articulation;
  fromF?: number;
  toF?: number;
  note: string;
}

export interface TabPreset {
  id: string;
  name: string;
  bpm: number;
  steps: TabStep[];
}

export interface QuizOption {
  v: string | number;
  l: string;
}

export interface QuizQuestion {
  prompt: string;
  sub?: string;
  audio?: () => void;
  audioLabel?: string;
  board?: FretHighlightMap;
  boardStrings?: number[];
  boardMaxFret?: number;
  boardSelect?: (s: number, f: number) => {
    ok: boolean;
    hl?: FretHighlightMap;
    explain: string;
  };
  opts?: QuizOption[];
  ans?: string | number;
  explain: string;
}

export interface HintEntry {
  id: string;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  formula?: string;
  actionLabel?: string;
  action?: () => void;
}

export interface SearchEntry {
  mod: number;
  sec?: string;
  title: string;
  tag: string;
}

export interface ModuleMeta {
  index: number;
  code: string;
  title: string;
  shortTitle: string;
  sub: string;
  eyebrow: string;
}

export interface QuizStat {
  attempts: number;
  bestScore: number;
  lastScore: number;
  total: number;
}

export interface AudioSettings {
  soundEnabled: boolean;
  volume: number;
  tonePreset: TonePreset;
  notation: NotationMode;
}

export interface UserProgressState {
  xp: number;
  lastModule: number;
  bookmarks: number[];
  completedModules: number[];
  quizStats: Record<string, QuizStat>;
  audio: AudioSettings;
}
