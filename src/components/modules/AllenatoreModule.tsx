import React, { useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { useProgress } from '../../context/ProgressContext';
import { EN, GUITAR_TUNINGS, IT } from '../../data/theory';
import {
  CHORD_DEFS,
  CONTEXT_LABEL,
  DegreeDef,
  MAX_POS_FRET,
  Position,
  SCALE_DEFS,
  SHAPE_EN,
  SHAPE_IT,
  STD_TUNING,
  cagedScalePositions,
  chordShapes,
  classicalPositions,
  contextScale,
  positionLabel,
  spell,
} from '../../data/positions';
import { FretHighlightMap } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { PixelIcon } from '../ui/PixelIcon';

type TrainerTab = 'quiz' | 'notes' | 'scale' | 'chord';
type PosSystem = 'trad' | 'caged';

const STD_NAME = 'Standard · E A D G B E';
const IT_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const EN_FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const NATURAL = [0, 2, 4, 5, 7, 9, 11];
const STR_NAME = ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª'];
const QUIZ_MAX_FRET = 15;

interface QuizTarget {
  s: number;
  f: number;
  m: number;
  pc: number;
}

export const AllenatoreModule: React.FC = () => {
  const { state: progress, addXp } = useProgress();
  const lang = progress.audio.notation; // 'EN' | 'IT', dalle impostazioni dell'app
  const sharp = lang === 'IT' ? IT : EN;
  const flat = lang === 'IT' ? IT_FLAT : EN_FLAT;
  const other = lang === 'IT' ? EN : IT;
  const noteName = (pc: number) => (sharp[pc] === flat[pc] ? sharp[pc] : `${sharp[pc]}/${flat[pc]}`);

  // Impostazioni comuni
  const [tab, setTab] = useState<TrainerTab>('quiz');
  const [tuningName, setTuningName] = useState<string>(STD_NAME);
  const [leftHanded, setLeftHanded] = useState(false);
  const usesStandard = tab === 'scale' || tab === 'chord';
  const strings = usesStandard ? STD_TUNING : GUITAR_TUNINGS[tuningName];

  // ---------- Quiz note ----------
  const [quizMode, setQuizMode] = useState<'all' | 'one'>('all');
  const [quizString, setQuizString] = useState(5);
  const [naturalsOnly, setNaturalsOnly] = useState(false);
  const [score, setScore] = useState({ ok: 0, total: 0, streak: 0 });
  const [miss, setMiss] = useState<Record<number, number>>({});
  const [answer, setAnswer] = useState<number | null>(null);
  const [hint, setHint] = useState(0);

  const makeTarget = (strs: number[], mode = quizMode, str = quizString, nat = naturalsOnly): QuizTarget => {
    const list = mode === 'one' ? [str] : [0, 1, 2, 3, 4, 5];
    const cand: QuizTarget[] = [];
    list.forEach((s) => {
      for (let f = 0; f <= QUIZ_MAX_FRET; f++) {
        const pc = (strs[s] + f) % 12;
        if (nat && !NATURAL.includes(pc)) continue;
        cand.push({ s, f, m: strs[s] + f, pc });
      }
    });
    return cand[Math.floor(Math.random() * cand.length)];
  };
  const [target, setTarget] = useState<QuizTarget>(() => makeTarget(GUITAR_TUNINGS[STD_NAME]));

  const nextQuestion = (opts: { strs?: number[]; mode?: 'all' | 'one'; str?: number; nat?: boolean } = {}) => {
    const t = makeTarget(opts.strs ?? GUITAR_TUNINGS[tuningName], opts.mode, opts.str, opts.nat);
    setTarget(t);
    setAnswer(null);
    // Note già sbagliate almeno due volte partono con il primo suggerimento.
    setHint((miss[t.pc] ?? 0) >= 2 ? 1 : 0);
  };

  const handleAnswer = (pc: number) => {
    if (answer !== null) return;
    setAnswer(pc);
    const ok = pc === target.pc;
    setScore((sc) => ({ ok: sc.ok + (ok ? 1 : 0), total: sc.total + 1, streak: ok ? sc.streak + 1 : 0 }));
    if (ok) addXp(10);
    else setMiss((mm) => ({ ...mm, [target.pc]: (mm[target.pc] ?? 0) + 1 }));
    audioEngine.playTone(target.m, 0, 0.9);
  };

  // Tre livelli di aiuto: riferimento sul manico, promemoria sui nomi, risposta.
  const hintLines = (): string[] => {
    const strs = GUITAR_TUNINGS[tuningName];
    const t = target;
    const open = strs[t.s] % 12;
    const lines: string[] = [];
    if (hint >= 1) {
      const toNext = t.s > 0 ? strs[t.s - 1] - strs[t.s] : null;
      let ref: string;
      if (t.f === 0) ref = `è la ${STR_NAME[t.s]} corda a vuoto: ${noteName(open)}.`;
      else if (t.f === 12) ref = `il 12° tasto ripete la corda a vuoto un’ottava sopra: ${noteName(open)}.`;
      else if (toNext !== null && t.f === toNext) ref = `questo tasto suona come la corda a vuoto subito più acuta (${noteName(strs[t.s - 1] % 12)}).`;
      else if (t.f > 12) ref = `dopo il 12° tasto tutto si ripete: il tasto ${t.f} suona come il tasto ${t.f - 12}.`;
      else ref = `parti dalla corda a vuoto (${noteName(open)}) e sali di ${t.f} ${t.f === 1 ? 'tasto' : 'tasti'}: ogni tasto è un semitono.`;
      lines.push(`Riferimento: ${ref}`);
    }
    if (hint >= 2) {
      lines.push(
        `Promemoria: tra Mi–Fa e Si–Do non c’è nessuna nota in mezzo; tra le altre naturali c’è un tasto alterato.${
          tuningName === STD_NAME ? ' Corde a vuoto dalla 6ª: Mi La Re Sol Si Mi.' : ''
        }`
      );
    }
    if (hint >= 3) lines.push(`Risposta: ${noteName(target.pc)}.`);
    return lines;
  };

  // ---------- Note ----------
  const [notePc, setNotePc] = useState(0);
  const [picked, setPicked] = useState<{ s: number; f: number } | null>(null);

  // ---------- Scale e accordi ----------
  const [system, setSystem] = useState<PosSystem>('trad');
  const [root, setRoot] = useState(0);
  const [scaleName, setScaleName] = useState('Maggiore');
  const [chordName, setChordName] = useState('Maggiore');
  const [posIdx, setPosIdx] = useState(0);
  const [showDegrees, setShowDegrees] = useState(false);
  const [showRest, setShowRest] = useState(false);
  // Negli accordi: cosa scrivere sui pallini (dita di default) e se mostrare la scala intorno.
  const [chordLabel, setChordLabel] = useState<'finger' | 'note' | 'deg'>('finger');
  const [showCtx, setShowCtx] = useState(false);
  const [pulseKey, setPulseKey] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const stopTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setPulseKey(null);
  };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const positions: Position[] = useMemo(() => {
    if (tab === 'scale') return system === 'trad' ? classicalPositions(scaleName, root) : cagedScalePositions(scaleName, root);
    if (tab === 'chord') return chordShapes(root, chordName);
    return [];
  }, [tab, system, scaleName, chordName, root]);
  const sel = positions[Math.min(posIdx, Math.max(0, positions.length - 1))];

  const shapeName = (sh?: string) => (sh ? (lang === 'IT' ? SHAPE_IT[sh] : SHAPE_EN[sh]) : '');
  const spelledMap = (def: DegreeDef, r: number) => {
    const map: Record<number, { name: string; deg: string; i: number }> = {};
    def.iv.forEach((iv, i) => {
      map[(r + iv) % 12] = { name: spell(r, def.minor, iv, def.let[i], lang), deg: def.deg[i], i };
    });
    return map;
  };

  // ---------- Pallini sul manico ----------
  const highlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    if (tab === 'quiz') {
      hl[`${target.s}-${target.f}`] =
        answer === null
          ? { cls: 'ask', txt: '?' }
          : { cls: answer === target.pc ? 'hit' : 'miss', txt: sharp[target.pc] };
      return hl;
    }
    if (tab === 'notes') {
      strings.forEach((openM, s) => {
        for (let f = 0; f <= MAX_POS_FRET; f++) if ((openM + f) % 12 === notePc) hl[`${s}-${f}`] = { cls: 'root', txt: sharp[notePc] };
      });
      if (picked) {
        const pc = (strings[picked.s] + picked.f) % 12;
        hl[`${picked.s}-${picked.f}`] = { cls: pc === notePc ? 'root' : 'in', txt: sharp[pc], ring: 'start' };
      }
      return hl;
    }
    if (!sel) return hl;
    const label = (n: { name: string; deg: string }) => ((tab === 'chord' ? chordLabel === 'deg' : showDegrees) ? n.deg : n.name);
    if (tab === 'scale') {
      const names = spelledMap(SCALE_DEFS[scaleName], root);
      if (showRest) {
        STD_TUNING.forEach((openM, s) => {
          for (let f = 0; f <= MAX_POS_FRET; f++) {
            const n = names[(openM + f) % 12];
            if (n) hl[`${s}-${f}`] = { cls: 'ghost', txt: label(n) };
          }
        });
      }
      const first = [...sel.notes].sort((a, b) => a.m - b.m).find((n) => n.d === 0);
      sel.notes.forEach((n) => {
        const info = names[n.m % 12];
        const key = `${n.s}-${n.f}`;
        hl[key] = {
          cls: info.i === 0 ? 'root' : 'in',
          txt: label(info),
          ring: first && first.s === n.s && first.f === n.f ? 'start' : n.chord ? 'chord' : undefined,
          pulse: pulseKey === key,
        };
      });
      return hl;
    }
    const ch = CHORD_DEFS[chordName];
    const chordNames = spelledMap(ch, root);
    if (showRest) {
      STD_TUNING.forEach((openM, s) => {
        for (let f = 0; f <= MAX_POS_FRET; f++) {
          const n = chordNames[(openM + f) % 12];
          if (n) hl[`${s}-${f}`] = { cls: 'ghost', txt: label(n) };
        }
      });
    }
    if (ch.ctx && showCtx) {
      const ctxNames = spelledMap(contextScale(ch.ctx), root);
      for (let s = 0; s < 6; s++) {
        for (let f = Math.max(0, sel.lo - 1); f <= Math.min(MAX_POS_FRET, sel.hi + 1); f++) {
          const pc = (STD_TUNING[s] + f) % 12;
          const onBarre = sel.barre && f === sel.barre.fret && s >= sel.barre.from && s <= sel.barre.to;
          if (ctxNames[pc] && !chordNames[pc] && !onBarre) hl[`${s}-${f}`] = { cls: 'ctx', txt: label(ctxNames[pc]) };
        }
      }
    }
    (sel.muted ?? []).forEach((s) => { hl[`${s}-0`] = { cls: 'mute', txt: '×' }; });
    sel.notes.forEach((n) => {
      const info = chordNames[n.m % 12];
      const key = `${n.s}-${n.f}`;
      const txt =
        chordLabel === 'finger' ? (n.f === 0 ? '0' : String(sel.fingers?.[key] ?? '')) : chordLabel === 'deg' ? info.deg : info.name;
      hl[key] = { cls: info.i === 0 ? 'root' : 'in', txt, pulse: pulseKey === key };
    });
    return hl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, target, answer, strings, notePc, picked, sel, showDegrees, showRest, showCtx, chordLabel, scaleName, chordName, root, lang, pulseKey]);

  const zone: [number, number] | null =
    sel && usesStandard ? (tab === 'chord' ? [Math.max(0, sel.lo - 1), sel.hi + 1] : [sel.lo, sel.hi]) : null;

  // ---------- Riproduzione ----------
  const runSequence = (seq: { s: number; f: number; m: number }[], step: number) => {
    stopTimers();
    seq.forEach((n, i) => {
      audioEngine.playTone(n.m, i * step, 0.6);
      timers.current.push(window.setTimeout(() => setPulseKey(`${n.s}-${n.f}`), i * step * 1000));
    });
    timers.current.push(window.setTimeout(() => setPulseKey(null), seq.length * step * 1000 + 300));
  };
  const playMain = () => {
    if (!sel) return;
    const notes = [...sel.notes].sort((a, b) => a.m - b.m);
    if (tab === 'scale') {
      const firstT = notes.findIndex((n) => n.d === 0);
      let lastT = -1;
      notes.forEach((n, i) => { if (n.d === 0) lastT = i; });
      const up = notes.slice(firstT, lastT + 1);
      runSequence([...up, ...up.slice(0, -1).reverse()], 0.24);
    } else {
      stopTimers();
      audioEngine.playChordStrum(notes.map((n) => n.m), 0.04, 1.4);
    }
  };
  const playAll = () => {
    if (sel) runSequence([...sel.notes].sort((a, b) => a.m - b.m), tab === 'scale' ? 0.2 : 0.32);
  };

  const changeTab = (t: TrainerTab) => {
    stopTimers();
    setTab(t);
    setPicked(null);
    setPosIdx(0);
  };

  // ---------- Testi informativi ----------
  const rootIsMinor = tab === 'scale' ? SCALE_DEFS[scaleName].minor : CHORD_DEFS[chordName].minor;
  const rootOptions = Array.from({ length: 12 }, (_, pc) => spell(pc, rootIsMinor, 0, 0, lang));

  const infoText = (): React.ReactNode => {
    if (tab === 'notes') {
      if (!picked) {
        return (
          <>
            Tutti i <strong>{noteName(notePc)}</strong> sul manico: la stessa nota torna su ogni corda e si ripete ogni 12 tasti.
          </>
        );
      }
      const m = strings[picked.s] + picked.f;
      return (
        <>
          <strong>{noteName(m % 12)}</strong> ({EN[m % 12]}
          {Math.floor(m / 12) - 1}) · {STR_NAME[picked.s]} corda, tasto {picked.f}. L’ottava è quella del suono reale: la chitarra suona un’ottava sotto lo scritto.
        </>
      );
    }
    if (!sel) return null;
    if (tab === 'scale') {
      const names = spelledMap(SCALE_DEFS[scaleName], root);
      const first = [...sel.notes].sort((a, b) => a.m - b.m).find((n) => n.d === 0)!;
      return (
        <>
          Parti da <strong>{names[root].name}</strong>: {STR_NAME[first.s]} corda, tasto {first.f} (cerchiato tratteggiato).{' '}
          {positionLabel(sel)}: indice al {sel.p}° tasto, un dito per tasto · tasti {sel.lo}–{sel.hi}.{' '}
          {system === 'trad'
            ? 'La scala va dalla tonica più grave alla più acuta della posizione.'
            : `Scala costruita attorno all’accordo in forma di ${shapeName(sel.shape)}: le note con l’anello arancio sono l’accordo.`}
        </>
      );
    }
    const ch = CHORD_DEFS[chordName];
    const names = spelledMap(ch, root);
    const tones = ch.iv.map((iv) => names[(root + iv) % 12]).map((n) => `${n.name} (${n.deg})`).join(' · ');
    return (
      <>
        <strong>
          {names[root].name} {chordName}
        </strong>
        , {positionLabel(sel)}, forma di {shapeName(sel.shape)}: {tones}. Tasti {sel.lo}–{sel.hi}.{' '}
        {ch.ctx && showCtx
          ? `I pallini bianchi sono la scala ${CONTEXT_LABEL[ch.ctx]} intorno all’accordo: non fanno parte della presa, servono per melodie e assoli.`
          : ''}
      </>
    );
  };

  const weak = Object.entries(miss).filter(([, v]) => v >= 2);

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 00</p>
          <h2 className="mod-title">Allenatore del manico</h2>
          <p className="mod-desc">
            Riconosci le note, trova ogni nota sul manico e studia scale e accordi una posizione alla volta.
          </p>
        </div>
      </div>

      <section className="sec-block">
        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <label className="ctrl-lbl">
              <span>Accordatura</span>
              <select
                className="gt-select"
                value={tuningName}
                onChange={(e) => {
                  setTuningName(e.target.value);
                  setPicked(null);
                  nextQuestion({ strs: GUITAR_TUNINGS[e.target.value] });
                }}
              >
                {Object.keys(GUITAR_TUNINGS).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className={`btn-sec${leftHanded ? ' on' : ''}`}
              onClick={() => setLeftHanded((l) => !l)}
              aria-pressed={leftHanded}
            >
              <span>Mancino: {leftHanded ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="tabs-bar" role="tablist" aria-label="Modalità Allenatore">
            {(
              [
                ['quiz', 'Quiz note'],
                ['notes', 'Note'],
                ['scale', 'Scale'],
                ['chord', 'Accordi'],
              ] as [TrainerTab, string][]
            ).map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => changeTab(k)}>
                {l}
              </button>
            ))}
          </div>

          {tab === 'quiz' && (
            <div className="row">
              <label className="ctrl-lbl">
                <span>Corde</span>
                <select
                  className="gt-select"
                  value={quizMode}
                  onChange={(e) => {
                    const mode = e.target.value as 'all' | 'one';
                    setQuizMode(mode);
                    nextQuestion({ mode });
                  }}
                >
                  <option value="all">Tutte le corde</option>
                  <option value="one">Una corda</option>
                </select>
              </label>
              {quizMode === 'one' && (
                <label className="ctrl-lbl">
                  <span>Corda</span>
                  <select
                    className="gt-select"
                    value={quizString}
                    onChange={(e) => {
                      setQuizString(Number(e.target.value));
                      nextQuestion({ str: Number(e.target.value) });
                    }}
                  >
                    {GUITAR_TUNINGS[tuningName].map((m, i) => (
                      <option key={i} value={i}>
                        {STR_NAME[i]} corda · {sharp[m % 12]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button
                type="button"
                className={`btn-sec${naturalsOnly ? ' on' : ''}`}
                aria-pressed={naturalsOnly}
                onClick={() => {
                  setNaturalsOnly(!naturalsOnly);
                  nextQuestion({ nat: !naturalsOnly });
                }}
              >
                <span>Solo note naturali: {naturalsOnly ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          )}

          {tab === 'notes' && (
            <div className="row">
              <label className="ctrl-lbl">
                <span>Evidenzia la nota</span>
                <select
                  className="gt-select"
                  value={notePc}
                  onChange={(e) => {
                    setNotePc(Number(e.target.value));
                    setPicked(null);
                    audioEngine.playTone(48 + Number(e.target.value), 0, 0.9);
                  }}
                >
                  {sharp.map((_, pc) => (
                    <option key={pc} value={pc}>
                      {noteName(pc)}
                    </option>
                  ))}
                </select>
              </label>
              <span className="sec-spec">Oppure tocca una casella per sentirla e leggerne nome, corda, tasto e ottava.</span>
            </div>
          )}

          {usesStandard && (
            <>
              <div className="row">
                <div className="row" style={{ margin: 0, gap: 4 }} role="group" aria-label="Sistema delle posizioni">
                  <button type="button" className={`btn-sec${system === 'trad' ? ' on' : ''}`} onClick={() => { setSystem('trad'); setPosIdx(0); }}>
                    Tradizionale
                  </button>
                  <button type="button" className={`btn-sec${system === 'caged' ? ' on' : ''}`} onClick={() => { setSystem('caged'); setPosIdx(0); }}>
                    CAGED
                  </button>
                </div>
                <label className="ctrl-lbl">
                  <span>Tonica</span>
                  <select className="gt-select" value={root} onChange={(e) => { setRoot(Number(e.target.value)); setPosIdx(0); }}>
                    {rootOptions.map((n, pc) => (
                      <option key={pc} value={pc}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ctrl-lbl">
                  <span>{tab === 'scale' ? 'Scala' : 'Accordo'}</span>
                  <select
                    className="gt-select"
                    value={tab === 'scale' ? scaleName : chordName}
                    onChange={(e) => {
                      if (tab === 'scale') setScaleName(e.target.value);
                      else setChordName(e.target.value);
                      setPosIdx(0);
                    }}
                  >
                    {Object.keys(tab === 'scale' ? SCALE_DEFS : CHORD_DEFS).map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </label>
                {tab === 'scale' ? (
                  <button type="button" className={`btn-sec${showDegrees ? ' on' : ''}`} aria-pressed={showDegrees} onClick={() => setShowDegrees(!showDegrees)}>
                    <span>Gradi: {showDegrees ? 'ON' : 'OFF'}</span>
                  </button>
                ) : (
                  <div className="row" style={{ margin: 0, gap: 4 }} role="group" aria-label="Sui pallini">
                    {(
                      [
                        ['finger', 'Dita'],
                        ['note', 'Note'],
                        ['deg', 'Gradi'],
                      ] as ['finger' | 'note' | 'deg', string][]
                    ).map(([k, l]) => (
                      <button key={k} type="button" className={`btn-sec${chordLabel === k ? ' on' : ''}`} aria-pressed={chordLabel === k} onClick={() => setChordLabel(k)}>
                        {l}
                      </button>
                    ))}
                  </div>
                )}
                {tab === 'chord' && CHORD_DEFS[chordName].ctx && (
                  <button type="button" className={`btn-sec${showCtx ? ' on' : ''}`} aria-pressed={showCtx} onClick={() => setShowCtx(!showCtx)}>
                    <span>Scala intorno: {showCtx ? 'ON' : 'OFF'}</span>
                  </button>
                )}
                <button type="button" className={`btn-sec${showRest ? ' on' : ''}`} aria-pressed={showRest} onClick={() => setShowRest(!showRest)}>
                  <span>Resto del manico: {showRest ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              <p className="sec-spec">
                {tab === 'scale'
                  ? system === 'trad'
                    ? 'Posizioni della scala dal capotasto in su · posizione = tasto dove appoggi l’indice'
                    : 'Forme CAGED della scala dal capotasto in su'
                  : system === 'trad'
                    ? 'Posizioni dell’accordo dal capotasto in su'
                    : 'Forme CAGED dell’accordo dal capotasto in su'}
                {tuningName !== STD_NAME ? ' · scale e accordi per posizione usano l’accordatura standard' : ''}
              </p>
              <div className="row" style={{ flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: 4 }}>
                {positions.map((p, i) => {
                  const title = system === 'trad' ? positionLabel(p) : `Forma di ${shapeName(p.shape)}`;
                  const sub =
                    system === 'trad'
                      ? `${tab === 'chord' ? `forma di ${shapeName(p.shape)} · ` : ''}tasti ${p.lo}–${p.hi}`
                      : `${positionLabel(p).replace('Posizione', 'pos.')} · tasti ${p.lo}–${p.hi}`;
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`btn-sec${i === posIdx ? ' on' : ''}`}
                      aria-pressed={i === posIdx}
                      style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2, minHeight: 54 }}
                      onClick={() => { stopTimers(); setPosIdx(i); }}
                    >
                      <span>{title}</span>
                      <span style={{ fontWeight: 400, opacity: 0.75 }}>{sub}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <Fretboard
            strings={strings}
            maxFret={MAX_POS_FRET}
            highlights={highlights}
            leftHanded={leftHanded}
            zone={zone}
            barre={tab === 'chord' && sel ? sel.barre ?? null : null}
            label="Manico Allenatore"
            onCellClick={(s, f) => {
              if (tab === 'notes') setPicked({ s, f });
            }}
          />

          {tab === 'quiz' ? (
            <div className="card">
              <div className="quiz-hud">
                <span>Che nota c’è sul tasto evidenziato?</span>
                <span className="tabular-nums">
                  Punteggio: {score.ok}/{score.total} · Serie: {score.streak}
                </span>
              </div>
              <div className="trn-answers" style={naturalsOnly ? { gridTemplateColumns: 'repeat(7, 1fr)' } : undefined}>
                {(naturalsOnly ? NATURAL : [...Array(12).keys()]).map((pc) => {
                  const state = answer === null ? '' : pc === target.pc ? 'ok' : pc === answer ? 'no' : '';
                  return (
                    <button
                      key={pc}
                      type="button"
                      disabled={answer !== null}
                      onClick={() => handleAnswer(pc)}
                      style={
                        state === 'ok'
                          ? { background: 'var(--ok-soft)', borderColor: 'var(--ok)', color: 'var(--ok)' }
                          : state === 'no'
                            ? { background: 'var(--bad-soft)', borderColor: 'var(--bad)', color: 'var(--bad)' }
                            : undefined
                      }
                    >
                      {sharp[pc]}
                      <br />
                      <small>{sharp[pc] === flat[pc] ? other[pc] : `${flat[pc]} · ${other[pc]}`}</small>
                    </button>
                  );
                })}
              </div>
              <div className="row" style={{ marginTop: 12 }}>
                <button type="button" className="btn-sec" onClick={() => audioEngine.playTone(target.m, 0, 0.9)}>
                  <PixelIcon name="headphones" />
                  <span>Ascolta la nota</span>
                </button>
                <button type="button" className="btn-sec" disabled={answer !== null || hint >= 3} onClick={() => setHint((h) => Math.min(3, h + 1))}>
                  <PixelIcon name="bookmark" />
                  <span>Suggerimento</span>
                </button>
                <button type="button" className="btn-primary" onClick={() => nextQuestion()}>
                  <span>Prossima</span>
                  <PixelIcon name="forward" />
                </button>
              </div>
              {answer !== null && (
                <div className="quiz-fb" aria-live="polite">
                  {answer === target.pc
                    ? `✓ Esatto: ${noteName(target.pc)} (+10 XP)`
                    : `✕ Era ${noteName(target.pc)} · ${STR_NAME[target.s]} corda, tasto ${target.f}`}
                </div>
              )}
              {answer === null && hint > 0 && (
                <div className="quiz-fb">
                  {hintLines().map((l) => (
                    <div key={l}>{l}</div>
                  ))}
                </div>
              )}
              {weak.length > 0 && (
                <div className="row">
                  <span className="sec-spec">Da ripassare:</span>
                  {weak.map(([pc, v]) => (
                    <span key={pc} className="mono-inline" style={{ color: 'var(--bad)', borderColor: 'var(--bad)' }}>
                      {noteName(Number(pc))} · {v} errori
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="card">
              <p style={{ margin: 0 }}>{infoText()}</p>
              {tab === 'chord' && sel && (
                <>
                  <p className="sec-spec" style={{ marginTop: 10 }}>
                    Come si suona, dalla 6ª alla 1ª corda
                    {sel.barre
                      ? ` · barré: l’indice (1) preme tutte le corde dalla ${STR_NAME[sel.barre.to]} alla ${STR_NAME[sel.barre.from]} al ${sel.barre.fret}° tasto`
                      : ''}
                  </p>
                  <div className="row" style={{ marginTop: 4 }}>
                    {[5, 4, 3, 2, 1, 0].map((s) => {
                      const n = sel.notes.find((x) => x.s === s);
                      const txt = !n
                        ? 'non suonare'
                        : n.f === 0
                          ? 'a vuoto'
                          : `tasto ${n.f} · dito ${sel.fingers?.[`${n.s}-${n.f}`] ?? ''}`;
                      return (
                        <span key={s} className="mono-inline">
                          {STR_NAME[s]}: {txt}
                        </span>
                      );
                    })}
                  </div>
                  <div className="row" style={{ marginTop: 4, gap: 14 }}>
                    <span className="sec-spec"><span className="dot root legend-dot">1</span> tonica</span>
                    <span className="sec-spec"><span className="dot in legend-dot">2</span> altre note dell’accordo</span>
                    {sel.barre && <span className="sec-spec"><span className="legend-barre" /> barré dell’indice</span>}
                    <span className="sec-spec"><span className="legend-x">×</span> corda da non suonare</span>
                    <span className="sec-spec"><span className="dot in legend-dot">0</span> corda a vuoto</span>
                    {showCtx && <span className="sec-spec"><span className="dot ctx legend-dot"> </span> scala intorno (non si suona)</span>}
                    <span className="sec-spec">Numeri sui pallini = dita: 1 indice, 2 medio, 3 anulare, 4 mignolo</span>
                  </div>
                </>
              )}
              <div className="row" style={{ marginBottom: 0 }}>
                {tab === 'notes' ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => audioEngine.playTone(picked ? strings[picked.s] + picked.f : 48 + notePc, 0, 0.9)}
                  >
                    <PixelIcon name="play" />
                    <span>Ascolta</span>
                  </button>
                ) : (
                  <>
                    <button type="button" className="btn-primary" onClick={playMain}>
                      <PixelIcon name="play" />
                      <span>{tab === 'scale' ? 'Ascolta dalla tonica' : 'Pennata'}</span>
                    </button>
                    <button type="button" className="btn-sec" onClick={playAll}>
                      <PixelIcon name="playlist" />
                      <span>{tab === 'scale' ? 'Tutta la posizione' : 'Arpeggio'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="sec-block">
        <div className="sec-head">
          <h3 className="sec-title">Come funziona</h3>
        </div>
        <div className="dev-grid">
          {(tab === 'quiz'
            ? [
                ['Quiz note', 'Un tasto si accende: scegli la nota. Puoi allenarti su tutte le corde o su una sola, e limitarti alle note naturali.'],
                ['Suggerimenti', 'Prima un riferimento sul manico, poi un promemoria sui nomi, infine la risposta.'],
                ['Da ripassare', 'Le note sbagliate due volte compaiono in elenco e, quando tornano, partono già con il primo suggerimento.'],
              ]
            : tab === 'notes'
              ? [
                  ['Una nota ovunque', 'Scegli una nota per vederla su ogni corda: impari le forme che si ripetono.'],
                  ['Tocca e ascolta', 'Ogni casella suona la sua nota e ne mostra nome, corda, tasto e ottava reale.'],
                  ['Accordature', 'Con le accordature alternative cambiano le corde a vuoto e quindi tutta la mappa.'],
                ]
              : system === 'trad'
                ? [
                    ['Cos’è una posizione', 'Il numero romano è il tasto dove appoggi l’indice: in V posizione l’indice sta al 5° tasto e ogni dito copre un tasto. A volte un dito si allunga di un tasto.'],
                    ['Dalla tonica alla tonica', 'In ogni posizione la scala parte dalla tonica più grave e arriva alla più acuta, come nei diagrammi di Steve Vai.'],
                    ['Posizione aperta', 'La I posizione usa anche le corde a vuoto: è la classica scala di Do dal 3° tasto della 5ª corda.'],
                  ]
                : [
                    ['Le 5 forme CAGED', 'Ogni forma prende il nome dall’accordo aperto da cui deriva (Do, La, Sol, Mi, Re).'],
                    ['Forma e posizione', 'Il nome della forma dice lo schema, il numero romano dice dove sta l’indice: sono due informazioni diverse.'],
                    ['Approfondisci', 'Il sistema CAGED è spiegato per intero nei moduli 05 e 06.'],
                  ]
          ).map(([t, d]) => (
            <div key={t} className="dev-card">
              <p className="dev-title">{t}</p>
              <p className="dev-meta">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
