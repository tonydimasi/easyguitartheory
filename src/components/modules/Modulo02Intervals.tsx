import React, { useMemo, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { EN, GUITAR_TUNINGS, INTERVALS_COMPOUND, INTERVALS_SIMPLE, IT } from '../../data/theory';
import { BoardBeam, FretHighlightMap, QuizQuestion } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { Lesson } from '../ui/Lesson';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo02Props {
  onOpenHint: (id: string) => void;
}

export const Modulo02Intervals: React.FC<Modulo02Props> = ({ onOpenHint }) => {
  const [noteA, setNoteA] = useState<number>(0);
  const [noteB, setNoteB] = useState<number>(4);
  const [selectedSemi, setSelectedSemi] = useState<number>(4);
  const [geoSemi, setGeoSemi] = useState<number>(7);
  const [showDegrees, setShowDegrees] = useState<boolean>(true);
  const [rootPos, setRootPos] = useState<{ s: number; f: number }>({ s: 4, f: 3 });

  const allIntervals = useMemo(() => [...INTERVALS_SIMPLE, ...INTERVALS_COMPOUND], []);
  const pairSemi = (noteB - noteA + 12) % 12;
  const pairInfo = INTERVALS_SIMPLE[pairSemi];

  const stdStrings = GUITAR_TUNINGS['Standard · E A D G B E'];

  const { geoHighlights, geoBeam, bShiftWarning } = useMemo(() => {
    const rootMidi = stdStrings[rootPos.s] + rootPos.f;
    const targetPc = (rootMidi % 12 + geoSemi) % 12;
    const ivInfo = INTERVALS_SIMPLE[geoSemi];
    const hl: FretHighlightMap = {};
    let beam: BoardBeam | null = null;
    let crossesB = false;

    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 15; f++) {
        const m = stdStrings[s] + f;
        if (s === rootPos.s && f === rootPos.f) {
          hl[`${s}-${f}`] = { cls: 'root', txt: showDegrees ? 'R' : EN[m % 12] };
        } else if (m % 12 === targetPc) {
          const isExactUp = m - rootMidi === geoSemi;
          if (isExactUp && ((rootPos.s >= 2 && s <= 1) || (rootPos.s <= 1 && s >= 2))) {
            crossesB = true;
          }
          if (isExactUp && !beam && s < rootPos.s) {
            beam = { s1: rootPos.s, f1: rootPos.f, s2: s, f2: f };
          }
          hl[`${s}-${f}`] = {
            cls: isExactUp ? 'in' : 'lite',
            txt: showDegrees ? ivInfo.abbr : EN[m % 12],
          };
        }
      }
    }
    return { geoHighlights: hl, geoBeam: beam, bShiftWarning: crossesB };
  }, [stdStrings, rootPos, geoSemi, showDegrees]);

  const genIntervalFinderQuiz = (): QuizQuestion => {
    const s = 2 + Math.floor(Math.random() * 4);
    const f = 1 + Math.floor(Math.random() * 8);
    const pool = [3, 4, 5, 6, 7, 10, 11];
    const semi = pool[Math.floor(Math.random() * pool.length)];
    const iv = INTERVALS_SIMPLE[semi];
    const rootM = stdStrings[s] + f;
    const targetPc = (rootM % 12 + semi) % 12;
    const board: FretHighlightMap = { [`${s}-${f}`]: { cls: 'root', txt: 'R' } };
    return {
      prompt: `Partendo dalla tonica R (${EN[rootM % 12]}, corda ${s + 1} tasto ${f}), tocca sul manico la sua ${iv.name} (${iv.abbr} · ${semi} semitoni).`,
      board,
      boardSelect: (cs, cf) => {
        const hitM = stdStrings[cs] + cf;
        const ok = hitM % 12 === targetPc && !(cs === s && cf === f);
        return {
          ok,
          hl: {
            [`${s}-${f}`]: { cls: 'root', txt: 'R' },
            [`${cs}-${cf}`]: { cls: ok ? 'hit' : 'miss', txt: EN[hitM % 12] },
          },
          explain: ok
            ? `Esatto: ${EN[hitM % 12]} è ${iv.name} (+${semi} semitoni) di ${EN[rootM % 12]}.`
            : `Hai toccato ${EN[hitM % 12]}. Da ${EN[rootM % 12]} la ${iv.abbr} è ${EN[targetPc]}.`,
        };
      },
      explain: `La ${iv.name} dista ${semi} semitoni dalla tonica.`,
    };
  };

  const genEarTrainingQuiz = (): QuizQuestion => {
    const candidates = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12];
    const semi = candidates[Math.floor(Math.random() * candidates.length)];
    const base = 50 + Math.floor(Math.random() * 10);
    const correct = INTERVALS_SIMPLE[semi];
    const others = INTERVALS_SIMPLE.filter((x) => candidates.includes(x.semi) && x.semi !== semi)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const opts = [correct, ...others]
      .sort(() => Math.random() - 0.5)
      .map((x) => ({ v: x.semi, l: `${x.abbr} · ${x.name}` }));

    return {
      prompt: 'Ascolta i due suoni (prima melodico, poi armonico) e riconosci l’intervallo:',
      audioLabel: 'Riascolta intervallo',
      audio: () => {
        audioEngine.playTone(base, 0, 0.55, { forceSound: true });
        audioEngine.playTone(base + semi, 0.42, 0.7, { forceSound: true });
        audioEngine.playTone(base, 1.25, 0.9, { forceSound: true });
        audioEngine.playTone(base + semi, 1.25, 0.9, { forceSound: true });
      },
      opts,
      ans: semi,
      explain: `Era ${correct.name} (${correct.abbr}, ${semi} semitoni): ${correct.feel}`,
    };
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 02 · GEOMETRIA & EAR TRAINING</p>
          <h2 className="mod-title">La Geometria degli Intervalli & Ear Training</h2>
          <p className="mod-desc">
            Misurare le distanze musicali in semitoni e gradi, riconoscere le forme visive (shapes) sul manico e memorizzare il carattere emotivo di ogni intervallo.
          </p>
        </div>
      </div>

      {/* 2.1 */}
      <section className="sec-block" id="m2-1">
        <div className="sec-head">
          <p className="eyebrow">02.1 · DEFINIZIONE E NOMENCLATURA</p>
          <h3 className="sec-title">Intervalli Melodici vs Armonici: Grado e Qualità</h3>
          <p className="sec-spec">Radice (Root) · Distanza Quantitativa + Qualità (P, M, m, A, d)</p>
        </div>
        <Lesson id="m02-1" />
        <div className="panel">
          <div className="row">
            <span>Da</span>
            <select className="gt-select" value={noteA} onChange={(e) => setNoteA(Number(e.target.value))} aria-label="Nota di partenza">
              {EN.map((n, i) => (
                <option key={n} value={i}>
                  {n} ({IT[i]})
                </option>
              ))}
            </select>
            <span>a</span>
            <select className="gt-select" value={noteB} onChange={(e) => setNoteB(Number(e.target.value))} aria-label="Nota di arrivo">
              {EN.map((n, i) => (
                <option key={n} value={i}>
                  {n} ({IT[i]})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-sec"
              onClick={() => {
                audioEngine.playTone(48 + noteA, 0, 0.55);
                audioEngine.playTone(48 + noteA + pairSemi, 0.45, 0.7);
              }}
            >
              <PixelIcon name="play" />
              <span>Melodico</span>
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                audioEngine.playTone(48 + noteA, 0, 1.0);
                audioEngine.playTone(48 + noteA + pairSemi, 0, 1.0);
              }}
            >
              <PixelIcon name="play" />
              <span>Armonico</span>
            </button>
          </div>
          <div className="callout">
            <strong>{pairInfo.name} ({pairInfo.abbr})</strong> · {pairSemi} semitoni — {pairInfo.feel}
          </div>
        </div>
      </section>

      {/* 2.2 */}
      <section className="sec-block" id="m2-2">
        <div className="sec-head">
          <p className="eyebrow">02.2 · INTERVALLI SEMPLICI & COMPOSTI</p>
          <h3 className="sec-title">Tabella Completa e Intervalli oltre l’Ottava (0–21 Semitoni)</h3>
          <p className="sec-spec">Clicca qualsiasi riga della tabella per ascoltare l’intervallo dal vivo</p>
        </div>
        <Lesson id="m02-2" />
        <div className="table-wrap">
          <table className="gt-table">
            <thead>
              <tr>
                <th>Sigla</th>
                <th>Semitoni</th>
                <th>Nome</th>
                <th>Esempio</th>
                <th>Carattere sonoro</th>
              </tr>
            </thead>
            <tbody>
              {allIntervals.map((iv) => (
                <tr
                  key={iv.semi}
                  className="clickable"
                  style={selectedSemi === iv.semi ? { background: 'var(--amber-soft)' } : undefined}
                  onClick={() => {
                    setSelectedSemi(iv.semi);
                    audioEngine.playTone(48, 0, 0.5, { forceSound: true });
                    audioEngine.playTone(48 + iv.semi, 0.35, 0.75, { forceSound: true });
                  }}
                >
                  <td className="mono-inline tabular-nums">{iv.abbr}</td>
                  <td className="tabular-nums">{iv.semi} st</td>
                  <td>
                    <strong>{iv.name}</strong>
                  </td>
                  <td className="tabular-nums">{iv.ex}</td>
                  <td>{iv.feel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2.3 */}
      <section className="sec-block" id="m2-3">
        <div className="sec-head">
          <p className="eyebrow">02.3 · GEOMETRIA SUL MANICO</p>
          <h3 className="sec-title">Forme Fisse (Shapes) e lo Slittamento sulla Corda di Si (B)</h3>
          <p className="sec-spec">Accordatura per quarte (E-A-D-G) tranne la terza maggiore G→B (+1 tasto verso il ponte)</p>
        </div>
        <Lesson id="m02-3" />
        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              <label className="ctrl-lbl">
                <span>Intervallo da proiettare</span>
                <select className="gt-select" value={geoSemi} onChange={(e) => setGeoSemi(Number(e.target.value))}>
                  {INTERVALS_SIMPLE.filter((x) => x.semi > 0).map((x) => (
                    <option key={x.semi} value={x.semi}>
                      {x.abbr} · {x.name} ({x.semi} st)
                    </option>
                  ))}
                </select>
              </label>
              <label className="ctrl-lbl">
                <input type="checkbox" checked={showDegrees} onChange={(e) => setShowDegrees(e.target.checked)} />
                <span>Mostra Gradi anziché Note</span>
              </label>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                const rm = stdStrings[rootPos.s] + rootPos.f;
                audioEngine.playTone(rm, 0, 0.55);
                audioEngine.playTone(rm + geoSemi, 0.4, 0.85);
              }}
            >
              <PixelIcon name="play" />
              <span>Suona Shape</span>
            </button>
          </div>
          <Fretboard
            strings={stdStrings}
            maxFret={15}
            highlights={geoHighlights}
            beam={geoBeam}
            silentOnClick
            onCellClick={(s, f) => {
              setRootPos({ s, f });
              const rm = stdStrings[s] + f;
              audioEngine.playTone(rm, 0, 0.55);
              audioEngine.playTone(rm + geoSemi, 0.38, 0.75);
            }}
          />
          <div className={`callout${bShiftWarning ? ' amber' : ''}`}>
            {bShiftWarning
              ? 'Attenzione allo slittamento sulla 2ª corda (Si): attraversando il salto G→B la forma visiva si sposta di +1 tasto verso il ponte.'
              : `Tonica sulla ${rootPos.s + 1}ª corda, tasto ${rootPos.f} (${EN[(stdStrings[rootPos.s] + rootPos.f) % 12]}). Clicca qualsiasi altro tasto per spostare la tonica.`}
          </div>
        </div>
      </section>

      {/* 2.4 UX Hints */}
      <section className="sec-block" id="m2-4">
        <div className="sec-head">
          <p className="eyebrow">02.4 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Carattere dell’Intervallo, Rapporti Pitagorici e Brani di Riferimento</h3>
        </div>
        <Lesson id="m02-4" />
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m2h1')}>
            <p className="dev-eye">UX HINT 01 · PITAGORA</p>
            <h4 className="dev-title">I Rapporti Armonici 2:1, 3:2 e 4:3</h4>
            <p className="dev-meta">Perché Ottava, Quinta e Quarta suonano "giuste"</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m2h2')}>
            <p className="dev-eye">UX HINT 02 · TRITONO</p>
            <h4 className="dev-title">Il Diabolus in Musica (6 Semitoni)</h4>
            <p className="dev-meta">La simmetria instabile che guida il Blues e il Metal</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m2h3')}>
            <p className="dev-eye">UX HINT 03 · INVERSIONI</p>
            <h4 className="dev-title">La "Regola del 9" per Invertire</h4>
            <p className="dev-meta">3ªM ribaltata diventa 6ªm (3 + 6 = 9)</p>
          </button>
        </div>
        <SongHintsGrid modIndex={2} />
      </section>

      {/* Quizzes */}
      <section className="sec-block" id="m2-quiz">
        <div className="sec-head">
          <p className="eyebrow">02.5 · VERIFICA & EAR TRAINING</p>
          <h3 className="sec-title">Interval Finder Geometrico & Ear Training</h3>
        </div>
        <QuizRunner quizId="m2-finder" modIndex={2} title="Interval Finder" totalQuestions={4} generateQuestion={genIntervalFinderQuiz} />
        <QuizRunner quizId="m2-ear" modIndex={2} title="Ear Training Intervalli" totalQuestions={5} generateQuestion={genEarTrainingQuiz} />
      </section>
    </div>
  );
};
