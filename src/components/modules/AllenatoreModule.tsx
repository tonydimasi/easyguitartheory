import React, { useCallback, useMemo, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { useProgress } from '../../context/ProgressContext';
import { CHORDS, EN, EN_ENH, IT, SCALES, TRN_TUNINGS } from '../../data/theory';
import { FretHighlightMap } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { PixelIcon } from '../ui/PixelIcon';

type InstrumentKey = 'guitar' | 'bass' | 'uke';
type TrainerTab = 'quiz' | 'notes' | 'scale' | 'chord';

export const AllenatoreModule: React.FC = () => {
  const { addXp } = useProgress();
  const [instrument, setInstrument] = useState<InstrumentKey>('guitar');
  const [tuningName, setTuningName] = useState<string>('Standard · E A D G B E');
  const [leftHanded, setLeftHanded] = useState<boolean>(false);
  const [tab, setTab] = useState<TrainerTab>('quiz');

  // Quiz state
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizTotal, setQuizTotal] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizLock, setQuizLock] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<string>('');
  const [lastClickedResult, setLastClickedResult] = useState<{ pc: number; ok: boolean } | null>(null);

  const tuningsForInstrument = TRN_TUNINGS[instrument];
  const strings = tuningsForInstrument[tuningName] ?? Object.values(tuningsForInstrument)[0];

  const makeQuizTarget = useCallback((strs: number[]) => {
    const s = Math.floor(Math.random() * strs.length);
    const f = Math.floor(Math.random() * 13);
    const m = strs[s] + f;
    return { s, f, m, pc: m % 12 };
  }, []);

  const [target, setTarget] = useState(() => makeQuizTarget(strings));

  // Notes / Scale / Chord state
  const [selectedNotePc, setSelectedNotePc] = useState<number>(0);
  const [scaleRoot, setScaleRoot] = useState<number>(0);
  const [scaleType, setScaleType] = useState<string>('Pentatonica minore');
  const [chordRoot, setChordRoot] = useState<number>(0);
  const [chordType, setChordType] = useState<string>('Maggiore');
  const [boardInfo, setBoardInfo] = useState<string>('Tocca una qualsiasi casella sul manico per ascoltare il suono reale.');

  const handleInstrumentChange = (nextInst: InstrumentKey) => {
    const firstTune = Object.keys(TRN_TUNINGS[nextInst])[0];
    setInstrument(nextInst);
    setTuningName(firstTune);
    const nextStrings = TRN_TUNINGS[nextInst][firstTune];
    setTarget(makeQuizTarget(nextStrings));
    setQuizLock(false);
    setQuizFeedback('');
    setLastClickedResult(null);
  };

  const handleTuningChange = (nextTune: string) => {
    setTuningName(nextTune);
    const nextStrings = tuningsForInstrument[nextTune] ?? Object.values(tuningsForInstrument)[0];
    setTarget(makeQuizTarget(nextStrings));
    setQuizLock(false);
    setQuizFeedback('');
    setLastClickedResult(null);
  };

  const nextQuizQuestion = useCallback(
    (strs = strings) => {
      const next = makeQuizTarget(strs);
      setTarget(next);
      setQuizLock(false);
      setQuizFeedback('');
      setLastClickedResult(null);
      audioEngine.playTone(next.m, 0, 0.9);
    },
    [makeQuizTarget, strings]
  );

  const handleAnswerNote = (pc: number) => {
    if (quizLock) return;
    setQuizLock(true);
    const ok = pc === target.pc;
    setQuizTotal((t) => t + 1);
    setLastClickedResult({ pc, ok });
    if (ok) {
      setQuizCorrect((c) => c + 1);
      setQuizStreak((s) => s + 1);
      addXp(10);
      setQuizFeedback(`✓ Esatto: ${EN_ENH[target.pc]} (${IT[target.pc]}) · Corda ${target.s + 1}, tasto ${target.f} (+10 XP)`);
    } else {
      setQuizStreak(0);
      setQuizFeedback(`✕ Era ${EN_ENH[target.pc]} (${IT[target.pc]}) alla corda ${target.s + 1}, tasto ${target.f}.`);
    }
    audioEngine.playTone(target.m, 0, 0.9);
  };

  const highlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    if (tab === 'quiz') {
      hl[`${target.s}-${target.f}`] = lastClickedResult
        ? { cls: lastClickedResult.ok ? 'hit' : 'miss', txt: EN[target.pc] }
        : { cls: 'ask', txt: '?' };
      return hl;
    }

    if (tab === 'notes') {
      strings.forEach((openM, s) => {
        for (let f = 0; f <= 15; f++) {
          if ((openM + f) % 12 === selectedNotePc) {
            hl[`${s}-${f}`] = { cls: 'root', txt: EN[selectedNotePc] };
          }
        }
      });
      return hl;
    }

    if (tab === 'scale') {
      const ivs = SCALES[scaleType] ?? SCALES.Maggiore;
      const set = new Set(ivs.map((i) => (scaleRoot + i) % 12));
      strings.forEach((openM, s) => {
        for (let f = 0; f <= 15; f++) {
          const pc = (openM + f) % 12;
          if (set.has(pc)) {
            hl[`${s}-${f}`] = { cls: pc === scaleRoot ? 'root' : 'in', txt: EN[pc] };
          }
        }
      });
      return hl;
    }

    // chord tab
    const ivs = CHORDS[chordType] ?? CHORDS.Maggiore;
    const set = new Set(ivs.map((i) => (chordRoot + i) % 12));
    strings.forEach((openM, s) => {
      for (let f = 0; f <= 15; f++) {
        const pc = (openM + f) % 12;
        if (set.has(pc)) {
          hl[`${s}-${f}`] = { cls: pc === chordRoot ? 'root' : 'amber', txt: EN[pc] };
        }
      }
    });
    return hl;
  }, [tab, target, lastClickedResult, strings, selectedNotePc, scaleRoot, scaleType, chordRoot, chordType]);

  const playPreviewScale = () => {
    const ivs = SCALES[scaleType] ?? SCALES.Maggiore;
    const baseMidi = 48 + scaleRoot;
    [...ivs, 12].forEach((offset, idx) => {
      audioEngine.playTone(baseMidi + offset, idx * 0.2, 0.45);
    });
  };

  const playPreviewChord = () => {
    const ivs = CHORDS[chordType] ?? CHORDS.Maggiore;
    const baseMidi = 48 + chordRoot;
    audioEngine.playChordStrum(
      ivs.map((o) => baseMidi + o),
      0.045,
      1.3
    );
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">00 · SIMULATORE PRINCIPALE</p>
          <h2 className="mod-title">Allenatore del manico</h2>
          <p className="mod-desc">
            Tastiera interattiva multi-strumento con riconoscimento note, visualizzatore scale e accordi ed ear training immediato.
          </p>
        </div>
      </div>

      <section className="sec-block">
        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              <label className="ctrl-lbl">
                <span>Strumento</span>
                <select
                  className="gt-select"
                  value={instrument}
                  onChange={(e) => handleInstrumentChange(e.target.value as InstrumentKey)}
                >
                  <option value="guitar">Chitarra (6 corde)</option>
                  <option value="bass">Basso (4 corde)</option>
                  <option value="uke">Ukulele (4 corde)</option>
                </select>
              </label>

              <label className="ctrl-lbl">
                <span>Accordatura</span>
                <select
                  className="gt-select"
                  value={tuningName}
                  onChange={(e) => handleTuningChange(e.target.value)}
                >
                  {Object.keys(tuningsForInstrument).map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </label>
            </div>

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
            <button type="button" role="tab" aria-selected={tab === 'quiz'} className={tab === 'quiz' ? 'on' : ''} onClick={() => setTab('quiz')}>
              Quiz Note
            </button>
            <button type="button" role="tab" aria-selected={tab === 'notes'} className={tab === 'notes' ? 'on' : ''} onClick={() => setTab('notes')}>
              Esplora Note
            </button>
            <button type="button" role="tab" aria-selected={tab === 'scale'} className={tab === 'scale' ? 'on' : ''} onClick={() => setTab('scale')}>
              Scale
            </button>
            <button type="button" role="tab" aria-selected={tab === 'chord'} className={tab === 'chord' ? 'on' : ''} onClick={() => setTab('chord')}>
              Accordi
            </button>
          </div>

          {tab === 'quiz' && (
            <div className="card">
              <div className="quiz-hud">
                <span>Identifica il tasto illuminato in arancione</span>
                <span>
                  Punteggio: {quizCorrect}/{quizTotal} · Serie: {quizStreak}
                </span>
              </div>
              <div className="row">
                <button type="button" className="btn-sec" onClick={() => audioEngine.playTone(target.m, 0, 0.9)}>
                  <PixelIcon name="headphones" />
                  <span>Ascolta nota target</span>
                </button>
                <button type="button" className="btn-primary" onClick={() => nextQuizQuestion()}>
                  <PixelIcon name="forward" />
                  <span>Prossima nota</span>
                </button>
              </div>
              <div className="trn-answers">
                {EN_ENH.map((label, pc) => {
                  let cls = '';
                  if (lastClickedResult) {
                    if (pc === target.pc) cls = 'ok';
                    else if (pc === lastClickedResult.pc && !lastClickedResult.ok) cls = 'no';
                  }
                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={quizLock}
                      className={cls}
                      style={
                        cls === 'ok'
                          ? { background: 'var(--ok-soft)', borderColor: 'var(--ok)', color: 'var(--ok)' }
                          : cls === 'no'
                          ? { background: 'var(--bad-soft)', borderColor: 'var(--bad)', color: 'var(--bad)' }
                          : undefined
                      }
                      onClick={() => handleAnswerNote(pc)}
                    >
                      {label}
                      <br />
                      <small>{IT[pc]}</small>
                    </button>
                  );
                })}
              </div>
              {quizFeedback && (
                <div className="quiz-fb" style={{ marginTop: '12px' }}>
                  {quizFeedback}
                </div>
              )}
            </div>
          )}

          {tab === 'notes' && (
            <div className="card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <label className="ctrl-lbl">
                  <span>Evidenzia tutte le occorrenze di:</span>
                  <select
                    className="gt-select"
                    value={selectedNotePc}
                    onChange={(e) => setSelectedNotePc(Number(e.target.value))}
                  >
                    {EN_ENH.map((n, pc) => (
                      <option key={n} value={pc}>
                        {n} ({IT[pc]})
                      </option>
                    ))}
                  </select>
                </label>
                <span className="mono-inline">{boardInfo}</span>
              </div>
            </div>
          )}

          {tab === 'scale' && (
            <div className="card">
              <div className="row">
                <label className="ctrl-lbl">
                  <span>Tonica</span>
                  <select className="gt-select" value={scaleRoot} onChange={(e) => setScaleRoot(Number(e.target.value))}>
                    {EN.map((n, pc) => (
                      <option key={n} value={pc}>
                        {n} ({IT[pc]})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ctrl-lbl">
                  <span>Scala</span>
                  <select className="gt-select" value={scaleType} onChange={(e) => setScaleType(e.target.value)}>
                    {Object.keys(SCALES).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn-primary" onClick={playPreviewScale}>
                  <PixelIcon name="play" />
                  <span>Ascolta scala</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'chord' && (
            <div className="card">
              <div className="row">
                <label className="ctrl-lbl">
                  <span>Fondamentale</span>
                  <select className="gt-select" value={chordRoot} onChange={(e) => setChordRoot(Number(e.target.value))}>
                    {EN.map((n, pc) => (
                      <option key={n} value={pc}>
                        {n} ({IT[pc]})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ctrl-lbl">
                  <span>Qualità</span>
                  <select className="gt-select" value={chordType} onChange={(e) => setChordType(e.target.value)}>
                    {Object.keys(CHORDS).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn-primary" onClick={playPreviewChord}>
                  <PixelIcon name="play" />
                  <span>Suona arpeggio</span>
                </button>
              </div>
            </div>
          )}

          <div style={{ marginTop: '12px' }}>
            <Fretboard
              strings={strings}
              maxFret={15}
              highlights={highlights}
              leftHanded={leftHanded}
              label="Manico Allenatore"
              onCellClick={(s, f, midi) => {
                setBoardInfo(`Corda ${s + 1}, Tasto ${f} → ${EN[midi % 12]}${Math.floor(midi / 12) - 1} (${IT[midi % 12]})`);
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
