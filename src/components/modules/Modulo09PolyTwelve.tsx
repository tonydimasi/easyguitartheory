import React, { useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { EN, GUITAR_TUNINGS } from '../../data/theory';
import { FretHighlightMap, QuizQuestion } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { Lesson } from '../ui/Lesson';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo09Props {
  onOpenHint: (id: string) => void;
}

const ODD_METERS = [
  { id: '5/4-32', label: '5/4 (3 + 2)', groups: [3, 2], bpm: 128 },
  { id: '5/4-23', label: '5/4 (2 + 3)', groups: [2, 3], bpm: 128 },
  { id: '7/8-223', label: '7/8 (2 + 2 + 3)', groups: [2, 2, 3], bpm: 168 },
  { id: '7/8-322', label: '7/8 (3 + 2 + 2)', groups: [3, 2, 2], bpm: 168 },
  { id: '11/8-3332', label: '11/8 (3 + 3 + 3 + 2)', groups: [3, 3, 3, 2], bpm: 176 },
];

function makeInitialRow(): number[] {
  return [0, 11, 7, 8, 3, 1, 2, 10, 6, 5, 4, 9];
}

export const Modulo09PolyTwelve: React.FC<Modulo09Props> = ({ onOpenHint }) => {
  // 9.1 Odd Meters
  const [oddIdx, setOddIdx] = useState<number>(2); // 7/8 (2+2+3)
  const [oddRunning, setOddRunning] = useState<boolean>(false);
  const [oddBeat, setOddBeat] = useState<number>(-1);
  const activeOdd = ODD_METERS[oddIdx];

  const oddAccents = useMemo(() => {
    const list: boolean[] = [];
    activeOdd.groups.forEach((g) => {
      for (let i = 0; i < g; i++) list.push(i === 0);
    });
    return list;
  }, [activeOdd]);

  useEffect(() => {
    if (!oddRunning) {
      setOddBeat(-1);
      return;
    }
    const ac = audioEngine.ensureContext();
    let nextTime = ac.currentTime + 0.04;
    let cursor = 0;
    const stepSec = 60 / activeOdd.bpm;
    let timer = 0;
    const uiTimers: number[] = [];

    const tick = () => {
      const now = ac.currentTime;
      while (nextTime < now + 0.1) {
        const idx = cursor % oddAccents.length;
        const when = Math.max(0, nextTime - now);
        audioEngine.playClick(oddAccents[idx], when, oddAccents[idx] ? 1360 : 820);
        const uiMs = when * 1000;
        uiTimers.push(window.setTimeout(() => setOddBeat(idx), uiMs));
        nextTime += stepSec;
        cursor++;
      }
      timer = window.setTimeout(tick, 25);
    };
    tick();
    return () => {
      window.clearTimeout(timer);
      uiTimers.forEach((id) => window.clearTimeout(id));
    };
  }, [oddRunning, activeOdd, oddAccents]);

  // 9.2 Polyrhythm Trainer (A against B in 1 measure)
  const [polyA, setPolyA] = useState<number>(3);
  const [polyB, setPolyB] = useState<number>(2);
  const [polyBpm, setPolyBpm] = useState<number>(80);
  const [polyRunning, setPolyRunning] = useState<boolean>(false);
  const [hitA, setHitA] = useState<number>(-1);
  const [hitB, setHitB] = useState<number>(-1);
  const polyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!polyRunning) {
      setHitA(-1);
      setHitB(-1);
      return;
    }
    const ac = audioEngine.ensureContext();
    const cycleSec = (60 / polyBpm) * polyA; // A beats per bar at polyBpm
    let barStart = ac.currentTime + 0.05;
    let scheduledBars = 0;

    const polyUiTimers: number[] = [];

    const scheduleBar = (startAt: number) => {
      const now = ac.currentTime;
      for (let i = 0; i < polyA; i++) {
        const t = startAt + (i * cycleSec) / polyA;
        const when = Math.max(0, t - now);
        audioEngine.playClick(i === 0, when, i === 0 ? 1420 : 1040);
        polyUiTimers.push(window.setTimeout(() => setHitA(i), when * 1000));
      }
      for (let j = 0; j < polyB; j++) {
        const t = startAt + (j * cycleSec) / polyB;
        const when = Math.max(0, t - now);
        audioEngine.playClick(false, when, 560);
        polyUiTimers.push(window.setTimeout(() => setHitB(j), when * 1000));
      }
    };

    scheduleBar(barStart);
    scheduledBars = 1;

    const loop = () => {
      const now = ac.currentTime;
      if (now + 0.25 >= barStart + scheduledBars * cycleSec) {
        scheduleBar(barStart + scheduledBars * cycleSec);
        scheduledBars++;
      }
      polyTimerRef.current = window.setTimeout(loop, 40);
    };
    loop();

    return () => {
      if (polyTimerRef.current !== null) {
        window.clearTimeout(polyTimerRef.current);
        polyTimerRef.current = null;
      }
      polyUiTimers.forEach((id) => window.clearTimeout(id));
    };
  }, [polyRunning, polyA, polyB, polyBpm]);

  // 9.3 12-Tone Dodecaphonic Matrix
  const [primeRow, setPrimeRow] = useState<number[]>(makeInitialRow);
  const [selForm, setSelForm] = useState<'P' | 'R' | 'I' | 'RI'>('P');
  const [selIndex, setSelIndex] = useState<number>(0);
  const [playingRowIdx, setPlayingRowIdx] = useState<number>(-1);
  // Timer dell'evidenziazione della serie: tenuti in un ref per poterli
  // cancellare a una nuova riproduzione o quando il modulo viene smontato.
  const rowTimersRef = useRef<number[]>([]);

  const clearRowTimers = () => {
    rowTimersRef.current.forEach((id) => window.clearTimeout(id));
    rowTimersRef.current = [];
  };

  useEffect(() => clearRowTimers, []);

  const matrix = useMemo(() => {
    const inv0 = primeRow.map((pc) => (primeRow[0] - (pc - primeRow[0]) + 12) % 12);
    return inv0.map((startPc) => {
      const offset = (startPc - primeRow[0] + 12) % 12;
      return primeRow.map((pc) => (pc + offset) % 12);
    });
  }, [primeRow]);

  const activeSequence = useMemo(() => {
    if (selForm === 'P') return matrix[selIndex];
    if (selForm === 'R') return [...matrix[selIndex]].reverse();
    if (selForm === 'I') return matrix.map((row) => row[selIndex]);
    return matrix.map((row) => row[selIndex]).reverse();
  }, [matrix, selForm, selIndex]);

  const stdStrings = GUITAR_TUNINGS['Standard · E A D G B E'];

  const twelveHighlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    const orderMap = new Map<number, number>();
    activeSequence.forEach((pc, idx) => orderMap.set(pc, idx + 1));
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 12; f++) {
        const pc = (stdStrings[s] + f) % 12;
        const step = orderMap.get(pc);
        if (step !== undefined && f >= 3 && f <= 10) {
          hl[`${s}-${f}`] = {
            cls: step === 1 ? 'root' : step - 1 === playingRowIdx ? 'amber' : 'in',
            txt: `${step}:${EN[pc]}`,
          };
        }
      }
    }
    return hl;
  }, [activeSequence, playingRowIdx, stdStrings]);

  const playTwelveRow = () => {
    clearRowTimers();
    activeSequence.forEach((pc, idx) => {
      const when = idx * 0.24;
      audioEngine.playTone(48 + pc, when, 0.36);
      rowTimersRef.current.push(window.setTimeout(() => setPlayingRowIdx(idx), when * 1000));
    });
    rowTimersRef.current.push(
      window.setTimeout(() => setPlayingRowIdx(-1), activeSequence.length * 240 + 100)
    );
  };

  const shuffleRow = () => {
    const arr = Array.from({ length: 12 }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setPrimeRow(arr);
  };

  const genPolyQuiz = (): QuizQuestion => {
    const pool: QuizQuestion[] = [
      {
        prompt: 'In un poliritmo 3:2 suonato su una singola misura, cosa succede nello stesso arco di tempo?',
        opts: [
          { v: 'a', l: 'Una mano esegue 3 battiti equidistanti mentre l’altra ne esegue 2' },
          { v: 'b', l: 'Si alterna una misura in 3/4 e una in 2/4' },
          { v: 'c', l: 'La velocità raddoppia ogni tre battute' },
          { v: 'd', l: 'Si suona solo sui tempi pari' },
        ],
        ans: 'a',
        explain: 'Il poliritmo sovrappone due suddivisioni diverse (3 contro 2) all’interno della stessa durata di battuta.',
      },
      {
        prompt: 'Qual è la regola cardine della serie dodecafonica (Twelve-Tone)?',
        opts: [
          { v: 'a', l: 'Tutte e 12 le note cromatiche devono comparire prima che una possa ripetersi' },
          { v: 'b', l: 'Si usano solo le 7 note della scala maggiore' },
          { v: 'c', l: 'La tonica va ripetuta ad ogni battito forte' },
          { v: 'd', l: 'È obbligatoria l’accordatura Drop D' },
        ],
        ans: 'a',
        explain: 'La dodecafonia elimina il centro tonale facendo ruotare tutte le 12 altezze cromatiche con pari importanza.',
      },
      {
        prompt: 'Come si legge tipicamente una misura in 7/8 nel progressive rock?',
        opts: [
          { v: 'a', l: 'Come raggruppamento asimmetrico (es. 2+2+3 oppure 3+2+2)' },
          { v: 'b', l: 'Sempre come 7 battiti lenti indipendenti' },
          { v: 'c', l: 'Equivale esattamente a un 4/4 terzinato' },
          { v: 'd', l: 'Ha 7 semibrevi per battuta' },
        ],
        ans: 'a',
        explain: 'I tempi dispari si interiorizzano raggruppandoli in cellule binarie (2) e ternarie (3).',
      },
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 09 · METRI DISPARI, POLIRITMI & 12-TONE</p>
          <h2 className="mod-title">Ritmo Avanzato, Poliritmi & Dodecafonia</h2>
          <p className="mod-desc">
            Raggruppamenti asimmetrici nei tempi dispari (5/4, 7/8, 11/8), Poliritmo Trainer a due tracce e Matrice Dodecafonica 12×12 proiettata sul manico.
          </p>
        </div>
      </div>

      {/* 9.1 Odd Meters */}
      <section className="sec-block" id="m9-1">
        <div className="sec-head">
          <p className="eyebrow">09.1 · METRI DISPARI</p>
          <h3 className="sec-title">Tempi Dispari e Raggruppamenti Asimmetrici (5/4, 7/8, 11/8)</h3>
          <p className="sec-spec">Cellule binarie (2) e ternarie (3) · Gli accenti arancioni guidano l’appoggio ritmico</p>
        </div>
        <Lesson id="m09-1" />

        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              {ODD_METERS.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  className={`btn-sec${oddIdx === idx ? ' on' : ''}`}
                  onClick={() => setOddIdx(idx)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setOddRunning((r) => !r)}
            >
              <PixelIcon name={oddRunning ? 'stop' : 'play'} />
              <span>{oddRunning ? 'Ferma Metro Dispari' : `Ascolta ${activeOdd.label}`}</span>
            </button>
          </div>

          <div className="row">
            {oddAccents.map((acc, i) => (
              <div key={i} className={`beat-btn${acc ? ' acc' : ''}${oddBeat === i ? ' pulse' : ''}`}>
                <span>{i + 1}</span>
                <small style={{ fontSize: '9px' }}>{acc ? 'ACC' : '·'}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9.2 Polyrhythm Trainer */}
      <section className="sec-block" id="m9-2">
        <div className="sec-head">
          <p className="eyebrow">09.2 · POLIRITMO TRAINER</p>
          <h3 className="sec-title">Sovrapposizione Poliritmica Sincronizzata ({polyA} contro {polyB})</h3>
          <p className="sec-spec">Traccia A (arancio, acuta) vs Traccia B (blu, grave) sullo stesso ciclo temporale</p>
        </div>
        <Lesson id="m09-2" />

        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              {(
                [
                  [3, 2],
                  [4, 3],
                  [5, 4],
                  [5, 3],
                ] as const
              ).map(([a, b]) => (
                <button
                  key={`${a}:${b}`}
                  type="button"
                  className={`btn-sec${polyA === a && polyB === b ? ' on' : ''}`}
                  onClick={() => {
                    setPolyA(a);
                    setPolyB(b);
                  }}
                >
                  {a} : {b}
                </button>
              ))}

              <label className="ctrl-lbl tabular-nums">
                <span>BPM Traccia A: {polyBpm}</span>
                <input
                  type="range"
                  className="gt-range"
                  min={50}
                  max={130}
                  value={polyBpm}
                  onChange={(e) => setPolyBpm(Number(e.target.value))}
                />
              </label>
            </div>

            <button type="button" className="btn-primary" onClick={() => setPolyRunning((v) => !v)}>
              <PixelIcon name={polyRunning ? 'stop' : 'play'} />
              <span>{polyRunning ? 'Stop Poliritmo' : `Avvia ${polyA}:${polyB}`}</span>
            </button>
          </div>

          <div className="card">
            <p className="eyebrow">TRACCIA A ({polyA} SUDDIVISIONI)</p>
            <div className="poly-track" style={{ gridTemplateColumns: `repeat(${polyA}, minmax(40px, 1fr))`, marginTop: '6px' }}>
              {Array.from({ length: polyA }, (_, i) => (
                <div key={i} className={`poly-cell${hitA === i ? ' active-a' : ''}`}>
                  A{i + 1}
                </div>
              ))}
            </div>

            <p className="eyebrow" style={{ marginTop: '14px', color: 'var(--cobalt)' }}>
              TRACCIA B ({polyB} SUDDIVISIONI)
            </p>
            <div className="poly-track" style={{ gridTemplateColumns: `repeat(${polyB}, minmax(40px, 1fr))`, marginTop: '6px' }}>
              {Array.from({ length: polyB }, (_, i) => (
                <div key={i} className={`poly-cell${hitB === i ? ' active-b' : ''}`}>
                  B{i + 1}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9.3 12-Tone Matrix */}
      <section className="sec-block" id="m9-3">
        <div className="sec-head">
          <p className="eyebrow">09.3 · MATRICE DODECAFONICA 12×12</p>
          <h3 className="sec-title">Serie Originale (P), Retrogrado (R), Inverso (I) e Retrogrado-Inverso (RI)</h3>
          <p className="sec-spec">Seleziona forma e indice per proiettare la serie sul manico e ascoltarla</p>
        </div>
        <Lesson id="m09-3" />

        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              {(['P', 'R', 'I', 'RI'] as const).map((f) => (
                <button key={f} type="button" className={`btn-sec${selForm === f ? ' on' : ''}`} onClick={() => setSelForm(f)}>
                  {f}
                </button>
              ))}
              <label className="ctrl-lbl">
                <span>Indice</span>
                <select className="gt-select" value={selIndex} onChange={(e) => setSelIndex(Number(e.target.value))}>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i} value={i}>
                      {selForm}
                      {i}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="row" style={{ margin: 0 }}>
              <button type="button" className="btn-sec" onClick={shuffleRow}>
                <PixelIcon name="repeat" />
                <span>Genera Nuova Serie</span>
              </button>
              <button type="button" className="btn-primary" onClick={playTwelveRow}>
                <PixelIcon name="play" />
                <span>Suona Serie {selForm}{selIndex}</span>
              </button>
            </div>
          </div>

          <div className="matrix-12" style={{ marginTop: '12px' }}>
            <div className="matrix-cell hdr">12T</div>
            {Array.from({ length: 12 }, (_, c) => (
              <button
                key={`c-${c}`}
                type="button"
                className={`matrix-cell hdr${(selForm === 'I' || selForm === 'RI') && selIndex === c ? ' sel' : ''}`}
                onClick={() => {
                  setSelForm('I');
                  setSelIndex(c);
                }}
              >
                I{c}
              </button>
            ))}

            {matrix.map((row, r) => (
              <React.Fragment key={`r-${r}`}>
                <button
                  type="button"
                  className={`matrix-cell hdr${(selForm === 'P' || selForm === 'R') && selIndex === r ? ' sel' : ''}`}
                  onClick={() => {
                    setSelForm('P');
                    setSelIndex(r);
                  }}
                >
                  P{r}
                </button>
                {row.map((pc, c) => {
                  const isHighlighted =
                    ((selForm === 'P' || selForm === 'R') && selIndex === r) ||
                    ((selForm === 'I' || selForm === 'RI') && selIndex === c);
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      className={`matrix-cell${isHighlighted ? ' hi' : ''}`}
                      onClick={() => audioEngine.playTone(48 + pc, 0, 0.5)}
                    >
                      {EN[pc]}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>

          <div className="callout">
            <strong>Serie attiva {selForm}{selIndex}:</strong>{' '}
            <span className="mono-inline">{activeSequence.map((pc) => EN[pc]).join(' · ')}</span>
          </div>

          <Fretboard strings={stdStrings} maxFret={12} highlights={twelveHighlights} label="Mappa serie dodecafonica tra 3° e 10° tasto" />
        </div>
      </section>

      {/* UX Hints & Brani Reali */}
      <section className="sec-block" id="m9-hints">
        <div className="sec-head">
          <p className="eyebrow">09.4 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Nested Tuplets, Combinatoria 12! & Brani di Riferimento</h3>
        </div>
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m9h1')}>
            <p className="dev-eye">UX HINT 01 · RITMICA</p>
            <h4 className="dev-title">Nested Tuplets e Raggruppamenti Dispari</h4>
            <p className="dev-meta">Sentire il 7/8 in cellule 2+2+3 e terzine annidate</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m9h2')}>
            <p className="dev-eye">UX HINT 02 · COMBINATORIA</p>
            <h4 className="dev-title">479 Milioni di Serie Dodecafoniche (12!)</h4>
            <p className="dev-meta">Le permutazioni possibili con tutte e 12 le altezze cromatiche</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m9h3')}>
            <p className="dev-eye">UX HINT 03 · STORIA</p>
            <h4 className="dev-title">Il "Valzer Zoppicante" in 5/4 di Čajkovskij</h4>
            <p className="dev-meta">Suddivisione asimmetrica 2+3 nella Sesta Sinfonia</p>
          </button>
        </div>
        <SongHintsGrid modIndex={9} />
      </section>

      {/* Quiz */}
      <section className="sec-block" id="m9-quiz">
        <div className="sec-head">
          <p className="eyebrow">09.5 · VERIFICA FINALE</p>
          <h3 className="sec-title">Quiz su Poliritmi, Metri Dispari & Dodecafonia</h3>
        </div>
        <QuizRunner quizId="m9-poly" modIndex={9} title="Ritmo Avanzato & 12-Tone" totalQuestions={3} generateQuestion={genPolyQuiz} />
      </section>
    </div>
  );
};
