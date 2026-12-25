import React, { useEffect, useMemo, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { EN, GUITAR_TUNINGS, IT, MODES_DIATONIC } from '../../data/theory';
import { FretHighlightMap, QuizQuestion } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { Lesson } from '../ui/Lesson';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo07Props {
  onOpenHint: (id: string) => void;
}

export const Modulo07Modes: React.FC<Modulo07Props> = ({ onOpenHint }) => {
  const [tonicPc, setTonicPc] = useState<number>(2); // D (great for Dorian vs Ionian!)
  const [modeIdx, setModeIdx] = useState<number>(3); // Lydian default
  const [compareMode, setCompareMode] = useState<'parallel' | 'parent'>('parallel');
  const [droneOn, setDroneOn] = useState<boolean>(false);

  const stdStrings = GUITAR_TUNINGS['Standard · E A D G B E'];
  const activeMode = MODES_DIATONIC[modeIdx];

  // In Parallel mode, tonic stays `tonicPc`; in Parent mode, tonic shifts by mode intervals from parent major scale `tonicPc`
  const effectiveRootPc =
    compareMode === 'parallel' ? tonicPc : (tonicPc + MODES_DIATONIC[0].intervals[modeIdx]) % 12;

  useEffect(() => {
    if (droneOn) {
      audioEngine.startDrone(36 + effectiveRootPc);
    } else {
      audioEngine.stopDrone();
    }
    return () => {
      audioEngine.stopDrone();
    };
  }, [droneOn, effectiveRootPc]);

  const highlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    const pcToDeg = new Map<number, { deg: string; isChar: boolean }>();
    activeMode.intervals.forEach((semi, idx) => {
      const pc = (effectiveRootPc + semi) % 12;
      pcToDeg.set(pc, {
        deg: activeMode.degLabels[idx],
        isChar: semi === activeMode.charIntervalSemi,
      });
    });

    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 15; f++) {
        const pc = (stdStrings[s] + f) % 12;
        const match = pcToDeg.get(pc);
        if (match) {
          hl[`${s}-${f}`] = {
            cls: pc === effectiveRootPc ? 'root' : match.isChar ? 'amber' : 'in',
            txt: `${EN[pc]} (${match.deg})`,
          };
        }
      }
    }
    return hl;
  }, [activeMode, effectiveRootPc, stdStrings]);

  const playModeScale = () => {
    const baseMidi = 48 + effectiveRootPc;
    [...activeMode.intervals, 12].forEach((semi, i) => {
      audioEngine.playTone(baseMidi + semi, i * 0.2, 0.45, { forceSound: true });
    });
  };

  const genModalQuiz = (): QuizQuestion => {
    const pool = MODES_DIATONIC.slice(0, 6);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const r = 48 + Math.floor(Math.random() * 7);
    const wrong = pool
      .filter((m) => m.id !== chosen.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const opts = [chosen, ...wrong]
      .sort(() => Math.random() - 0.5)
      .map((m) => ({ v: m.id, l: `${m.name} (${m.charNoteName})` }));

    return {
      prompt: `Ascolta il colore modale su bordone di ${EN[r % 12]} e identifica il modo:`,
      audioLabel: 'Riascolta frase modale',
      audio: () => {
        audioEngine.playTone(r - 12, 0, 2.0, { forceSound: true });
        [...chosen.intervals, 12].forEach((s, i) => {
          audioEngine.playTone(r + s, i * 0.21, 0.42, { forceSound: true });
        });
      },
      opts,
      ans: chosen.id,
      explain: `Era ${chosen.name}: nota caratteristica ${chosen.charNoteName} · Atmosfera: ${chosen.mood}`,
    };
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 07 · SISTEMA MODALE DIATONICO</p>
          <h2 className="mod-title">I 7 Modi della Scala Maggiore</h2>
          <p className="mod-desc">
            Dal luminoso Lidio al cupo Locrio: confronta i modi su tonica parallela con un Drone continuo dal vivo per isolare la nota caratteristica.
          </p>
        </div>
      </div>

      {/* 7.1 Modal Matrix */}
      <section className="sec-block" id="m7-1">
        <div className="sec-head">
          <p className="eyebrow">07.1 · MATRICE DEI 7 MODI</p>
          <h3 className="sec-title">Confronto Modale: Parent Scale vs Parallel Tonic</h3>
          <p className="sec-spec">Tonica in arancio · Nota caratteristica del modo grigia con l’anello arancio · Accordo di riferimento per improvvisazione</p>
        </div>
        <Lesson id="m07-1" />

        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              <label className="ctrl-lbl">
                <span>{compareMode === 'parallel' ? 'Tonica comune' : 'Scala Madre Maggiore'}</span>
                <select className="gt-select" value={tonicPc} onChange={(e) => setTonicPc(Number(e.target.value))}>
                  {EN.map((n, pc) => (
                    <option key={n} value={pc}>
                      {n} ({IT[pc]})
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                className={`btn-sec${compareMode === 'parallel' ? ' on' : ''}`}
                onClick={() => setCompareMode('parallel')}
              >
                Modi Paralleli (stessa tonica)
              </button>
              <button
                type="button"
                className={`btn-sec${compareMode === 'parent' ? ' on' : ''}`}
                onClick={() => setCompareMode('parent')}
              >
                Modi Relativi (stessa scala madre)
              </button>
            </div>

            <div className="row" style={{ margin: 0 }}>
              <button
                type="button"
                className={`btn-sec${droneOn ? ' on' : ''}`}
                onClick={() => setDroneOn((d) => !d)}
                aria-pressed={droneOn}
              >
                <PixelIcon name="headphones" inverted={droneOn} />
                <span>Drone {EN[effectiveRootPc]}: {droneOn ? 'ON' : 'OFF'}</span>
              </button>
              <button type="button" className="btn-primary" onClick={playModeScale}>
                <PixelIcon name="play" />
                <span>Suona Modo</span>
              </button>
            </div>
          </div>

          <div className="row">
            {MODES_DIATONIC.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                className={`btn-sec${modeIdx === idx ? ' on' : ''}`}
                onClick={() => setModeIdx(idx)}
              >
                {m.roman} · {m.name.split(' ')[0]}
              </button>
            ))}
          </div>

          <Fretboard strings={stdStrings} maxFret={15} highlights={highlights} label="Mappa modale sul manico" />

          <div className="callout">
            <strong>
              {EN[effectiveRootPc]} {activeMode.name}
            </strong>{' '}
            · Accordo ideale: <span className="mono-inline">{EN[effectiveRootPc]}{activeMode.chordPair}</span> · Nota caratteristica:{' '}
            <strong>{activeMode.charNoteName}</strong>. {activeMode.mood} <em>(Riferimento: {activeMode.songRef})</em>
          </div>
        </div>
      </section>

      {/* 7.2 Summary Table */}
      <section className="sec-block" id="m7-2">
        <div className="sec-head">
          <p className="eyebrow">07.2 · RIEPILOGO CARATTERE & TENSIONI</p>
          <h3 className="sec-title">Tabella Comparativa dei 7 Modi</h3>
        </div>
        <Lesson id="m07-2" />
        <div className="table-wrap">
          <table className="gt-table">
            <thead>
              <tr>
                <th>Grado</th>
                <th>Modo</th>
                <th>Gradi</th>
                <th>Nota Caratteristica</th>
                <th>Accordo</th>
                <th>Atmosfera</th>
              </tr>
            </thead>
            <tbody>
              {MODES_DIATONIC.map((m, idx) => (
                <tr
                  key={m.id}
                  className="clickable"
                  style={modeIdx === idx ? { background: 'var(--amber-soft)' } : undefined}
                  onClick={() => {
                    setModeIdx(idx);
                    const base = 48 + (compareMode === 'parallel' ? tonicPc : (tonicPc + MODES_DIATONIC[0].intervals[idx]) % 12);
                    [...m.intervals, 12].forEach((s, i) => audioEngine.playTone(base + s, i * 0.16, 0.38));
                  }}
                >
                  <td className="mono-inline">{m.roman}</td>
                  <td>
                    <strong>{m.name}</strong>
                  </td>
                  <td className="mono-inline">{m.degLabels.join(' ')}</td>
                  <td>{m.charNoteName}</td>
                  <td className="mono-inline">{m.chordPair}</td>
                  <td>{m.mood}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* UX Hints & Brani Reali */}
      <section className="sec-block" id="m7-hints">
        <div className="sec-head">
          <p className="eyebrow">07.3 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Ethos Greco, Locrio, Orecchio Modale & Brani di Riferimento</h3>
        </div>
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m7h1')}>
            <p className="dev-eye">UX HINT 01 · STORIA</p>
            <h4 className="dev-title">I Modi e l’Ethos delle Antiche Tribù Greche</h4>
            <p className="dev-meta">Origine dei nomi e carattere psicologico dei 7 modi</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m7h2')}>
            <p className="dev-eye">UX HINT 02 · ACUSTICA</p>
            <h4 className="dev-title">Perché il Locrio è Stato Evitato per Secoli?</h4>
            <p className="dev-meta">Assenza della quinta giusta (♭5) e mancanza di riposo tonale</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m7h3')}>
            <p className="dev-eye">UX HINT 03 · ORECCHIO MODALE</p>
            <h4 className="dev-title">Il Trucco Parallelo e il Drone sulla Tonica</h4>
            <p className="dev-meta">Ancorare l’orecchio su un bordone per sentire le note caratteristiche</p>
          </button>
        </div>
        <SongHintsGrid modIndex={7} />
      </section>

      {/* Quiz */}
      <section className="sec-block" id="m7-quiz">
        <div className="sec-head">
          <p className="eyebrow">07.4 · EAR TRAINING MODALE</p>
          <h3 className="sec-title">Riconosci il Modo dal Suono</h3>
        </div>
        <QuizRunner quizId="m7-modes" modIndex={7} title="Ear Training Modale" totalQuestions={5} generateQuestion={genModalQuiz} />
      </section>
    </div>
  );
};
