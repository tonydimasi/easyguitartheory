import React, { useMemo, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { EN, EXOTIC_SCALES, GUITAR_TUNINGS, IT } from '../../data/theory';
import { FretHighlightMap, QuizQuestion } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { Lesson } from '../ui/Lesson';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo08Props {
  onOpenHint: (id: string) => void;
}

const FAMILIES = ['Tutte', 'Minore Armonica', 'Minore Melodica', 'Simmetrica', 'Esotica'] as const;

export const Modulo08Exotic: React.FC<Modulo08Props> = ({ onOpenHint }) => {
  const [family, setFamily] = useState<(typeof FAMILIES)[number]>('Tutte');
  const [rootPc, setRootPc] = useState<number>(4); // E
  const [selectedId, setSelectedId] = useState<string>('phryg-dom');

  const stdStrings = GUITAR_TUNINGS['Standard · E A D G B E'];

  const filteredScales = useMemo(
    () => (family === 'Tutte' ? EXOTIC_SCALES : EXOTIC_SCALES.filter((s) => s.family === family)),
    [family]
  );

  const activeScale = EXOTIC_SCALES.find((s) => s.id === selectedId) ?? filteredScales[0] ?? EXOTIC_SCALES[0];

  const highlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    const pcToDeg = new Map<number, string>();
    activeScale.intervals.forEach((semi, idx) => {
      pcToDeg.set((rootPc + semi) % 12, activeScale.degLabels[idx] ?? EN[(rootPc + semi) % 12]);
    });

    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 15; f++) {
        const pc = (stdStrings[s] + f) % 12;
        const deg = pcToDeg.get(pc);
        if (deg) {
          const isAltered = deg.includes('♭') || deg.includes('♯');
          hl[`${s}-${f}`] = {
            cls: pc === rootPc ? 'root' : isAltered ? 'amber' : 'in',
            txt: `${EN[pc]} (${deg})`,
          };
        }
      }
    }
    return hl;
  }, [activeScale, rootPc, stdStrings]);

  const playActiveScale = () => {
    const baseMidi = 48 + rootPc;
    [...activeScale.intervals, 12].forEach((semi, i) => {
      audioEngine.playTone(baseMidi + semi, i * 0.19, 0.42);
    });
  };

  const genExoticQuiz = (): QuizQuestion => {
    const pool = EXOTIC_SCALES.slice(0, 8);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const r = Math.floor(Math.random() * 12);
    const wrong = pool
      .filter((x) => x.id !== chosen.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const opts = [chosen, ...wrong]
      .sort(() => Math.random() - 0.5)
      .map((x) => ({ v: x.id, l: `${x.name} (${x.chordTarget})` }));

    return {
      prompt: `Ascolta questa sonorità avanzata su ${EN[r]} (${IT[r]}) e riconoscine la scala:`,
      audioLabel: 'Riascolta scala',
      audio: () => {
        [...chosen.intervals, 12].forEach((s, i) => audioEngine.playTone(48 + r + s, i * 0.18, 0.4, { forceSound: true }));
      },
      opts,
      ans: chosen.id,
      explain: `Era ${chosen.name} (${chosen.family}), ideale su ${chosen.chordTarget}: ${chosen.soundDesc}`,
    };
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 08 · ARMONICA, MELODICA & ESOTICHE</p>
          <h2 className="mod-title">Modi Minori Alterati, Scale Esotiche & Simmetriche</h2>
          <p className="mod-desc">
            Dalla Minore Armonica alla Frigia Dominante, dalla Superlocria (Altered) alle scale simmetriche Diminuite, Esatonale e Giapponese Hirajoshi.
          </p>
        </div>
      </div>

      {/* 8.1 Explorer */}
      <section className="sec-block" id="m8-1">
        <div className="sec-head">
          <p className="eyebrow">08.1 · ESPLORATORE SCALE AVANZATE</p>
          <h3 className="sec-title">Minore Armonica, Minore Melodica, Simmetriche ed Esotiche</h3>
          <p className="sec-spec">Tonica in arancio · Gradi alterati (♭/♯) con l’anello arancio · Accordo target suggerito per il fraseggio</p>
        </div>
        <Lesson id="m08-1" />

        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              <label className="ctrl-lbl">
                <span>Tonica</span>
                <select className="gt-select" value={rootPc} onChange={(e) => setRootPc(Number(e.target.value))}>
                  {EN.map((n, pc) => (
                    <option key={n} value={pc}>
                      {n} ({IT[pc]})
                    </option>
                  ))}
                </select>
              </label>

              {FAMILIES.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`btn-sec${family === f ? ' on' : ''}`}
                  onClick={() => setFamily(f)}
                >
                  {f}
                </button>
              ))}
            </div>

            <button type="button" className="btn-primary" onClick={playActiveScale}>
              <PixelIcon name="play" />
              <span>Suona Scala</span>
            </button>
          </div>

          <div className="row">
            {filteredScales.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`btn-sec${activeScale.id === sc.id ? ' on' : ''}`}
                onClick={() => setSelectedId(sc.id)}
              >
                {sc.name}
              </button>
            ))}
          </div>

          <Fretboard strings={stdStrings} maxFret={15} highlights={highlights} label="Mappa scala avanzata sul manico" />

          <div className="callout">
            <strong>
              {EN[rootPc]} {activeScale.name}
            </strong>{' '}
            · Famiglia: {activeScale.family} · Accordo target: <span className="mono-inline">{EN[rootPc]}{activeScale.chordTarget}</span> · Gradi:{' '}
            <span className="mono-inline">{activeScale.degLabels.join(' · ')}</span>. {activeScale.soundDesc}
          </div>
        </div>
      </section>

      {/* 8.2 Reference Table */}
      <section className="sec-block" id="m8-2">
        <div className="sec-head">
          <p className="eyebrow">08.2 · MAPPA RAPIDA ACCORDO → SCALA</p>
          <h3 className="sec-title">Quale Scala Usare su Accordi Alterati ed Estesi</h3>
        </div>
        <Lesson id="m08-2" />
        <div className="table-wrap">
          <table className="gt-table">
            <thead>
              <tr>
                <th>Famiglia</th>
                <th>Scala</th>
                <th>Accordo Target</th>
                <th>Formula Gradi</th>
              </tr>
            </thead>
            <tbody>
              {EXOTIC_SCALES.map((sc) => (
                <tr
                  key={sc.id}
                  className="clickable"
                  style={sc.id === activeScale.id ? { background: 'var(--amber-soft)' } : undefined}
                  onClick={() => {
                    setSelectedId(sc.id);
                    [...sc.intervals, 12].forEach((s, i) => audioEngine.playTone(48 + rootPc + s, i * 0.16, 0.36));
                  }}
                >
                  <td>{sc.family}</td>
                  <td>
                    <strong>{sc.name}</strong>
                  </td>
                  <td className="mono-inline">{sc.chordTarget}</td>
                  <td className="mono-inline">{sc.degLabels.join(' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* UX Hints & Brani Reali */}
      <section className="sec-block" id="m8-hints">
        <div className="sec-head">
          <p className="eyebrow">08.3 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Scala Alterata, Esatonale, Diminuite & Brani di Riferimento</h3>
        </div>
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m8h1')}>
            <p className="dev-eye">UX HINT 01 · IMPROVVISAZIONE</p>
            <h4 className="dev-title">Il Trucco "Sulla Coda" per la Scala Alterata</h4>
            <p className="dev-meta">Minore Melodica 1 semitono sopra la tonica (A♭ mel. min su G7alt)</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m8h2')}>
            <p className="dev-eye">UX HINT 02 · IMPRESSIONISMO</p>
            <h4 className="dev-title">La Scala Esatonale e Debussy</h4>
            <p className="dev-meta">Atmosfera sospesa e sognante tutta per toni interi</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m8h3')}>
            <p className="dev-eye">UX HINT 03 · SIMMETRIA</p>
            <h4 className="dev-title">Salto di 2ª Aumentata & le 3 Scale Diminuite</h4>
            <p className="dev-meta">Tono e mezzo nella Minore Armonica e simmetria ogni 3 semitoni</p>
          </button>
        </div>
        <SongHintsGrid modIndex={8} />
      </section>

      {/* Quiz */}
      <section className="sec-block" id="m8-quiz">
        <div className="sec-head">
          <p className="eyebrow">08.4 · VERIFICA AUDITIVA</p>
          <h3 className="sec-title">Riconoscimento Scale Alterate, Simmetriche ed Esotiche</h3>
        </div>
        <QuizRunner quizId="m8-exotic" modIndex={8} title="Scale Avanzate" totalQuestions={5} generateQuestion={genExoticQuiz} />
      </section>
    </div>
  );
};
