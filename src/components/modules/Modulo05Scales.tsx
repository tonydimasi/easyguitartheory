import React, { useMemo, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { CAGED_BOXES, EN, GUITAR_TUNINGS, IT, SCALES } from '../../data/theory';
import { FretHighlightMap, QuizQuestion } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo05Props {
  onOpenHint: (id: string) => void;
}

export const Modulo05Scales: React.FC<Modulo05Props> = ({ onOpenHint }) => {
  const [rootPc, setRootPc] = useState<number>(9); // A
  const [scaleName, setScaleName] = useState<string>('Pentatonica minore');
  const [viewMode, setViewMode] = useState<'full' | 'caged' | '3nps'>('caged');
  const [cagedIdx, setCagedIdx] = useState<number>(0);
  const [showIntervals, setShowIntervals] = useState<boolean>(true);

  const stdStrings = GUITAR_TUNINGS['Standard · E A D G B E'];
  const intervals = SCALES[scaleName] ?? SCALES.Maggiore;

  // Base anchor fret on 6th string for chosen root
  const baseFret6 = (rootPc - (stdStrings[5] % 12) + 12) % 12;
  const activeBox = CAGED_BOXES[cagedIdx];

  const highlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    const pcSet = new Set(intervals.map((iv) => (rootPc + iv) % 12));
    const blueNotePc = scaleName === 'Blues' ? (rootPc + 6) % 12 : -1;

    const minBoxF = Math.max(0, baseFret6 + activeBox.minOff);
    const maxBoxF = Math.min(15, baseFret6 + activeBox.maxOff);

    for (let s = 0; s < 6; s++) {
      let npsCount = 0;
      for (let f = 0; f <= 15; f++) {
        const pc = (stdStrings[s] + f) % 12;
        if (!pcSet.has(pc)) continue;

        if (viewMode === 'caged' && (f < minBoxF || f > maxBoxF)) continue;
        if (viewMode === '3nps') {
          if (f < minBoxF) continue;
          if (npsCount >= 3) continue;
          npsCount++;
        }

        const isRoot = pc === rootPc;
        const isBlue = pc === blueNotePc;
        const semiDiff = (pc - rootPc + 12) % 12;
        const degMap: Record<number, string> = {
          0: '1', 2: '2', 3: '♭3', 4: '3', 5: '4', 6: '♭5', 7: '5', 8: '♭6', 9: '6', 10: '♭7', 11: '7',
        };
        hl[`${s}-${f}`] = {
          cls: isRoot ? 'root' : isBlue ? 'amber' : 'in',
          txt: showIntervals ? degMap[semiDiff] ?? EN[pc] : EN[pc],
        };
      }
    }
    return hl;
  }, [intervals, rootPc, scaleName, stdStrings, viewMode, baseFret6, activeBox, showIntervals]);

  const playScalePattern = () => {
    const baseMidi = 45 + ((rootPc - 9 + 12) % 12);
    [...intervals, 12].forEach((semi, idx) => {
      audioEngine.playTone(baseMidi + semi, idx * 0.18, 0.42);
    });
  };

  const genScaleQuiz = (): QuizQuestion => {
    const scaleNames = Object.keys(SCALES);
    const chosen = scaleNames[Math.floor(Math.random() * scaleNames.length)];
    const r = Math.floor(Math.random() * 12);
    const ivs = SCALES[chosen];
    const baseMidi = 48 + r;

    return {
      prompt: `Ascolta la scala suonata a partire da ${EN[r]} (${IT[r]}) e identifica di quale scala si tratta:`,
      audioLabel: 'Riascolta scala',
      audio: () => {
        [...ivs, 12].forEach((s, i) => audioEngine.playTone(baseMidi + s, i * 0.18, 0.4, { forceSound: true }));
      },
      opts: scaleNames.map((n) => ({ v: n, l: n })),
      ans: chosen,
      explain: `Era ${EN[r]} ${chosen}: formula semitoni [${ivs.join(', ')}].`,
    };
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 05 · SCALE, CAGED & 3NPS</p>
          <h2 className="mod-title">Scale Diatoniche, Pentatoniche & Blues</h2>
          <p className="mod-desc">
            Costruzione T-T-S-T-T-T-S, mappa dei 5 box CAGED, diteggiature 3-Notes-Per-String (3NPS), Pentatonica Maggiore/Minore e Blue Note (♭5).
          </p>
        </div>
      </div>

      {/* 5.1 Diatonic Formula */}
      <section className="sec-block" id="m5-1">
        <div className="sec-head">
          <p className="eyebrow">05.1 · FORMULA DIATONICA & PENTATONICA</p>
          <h3 className="sec-title">Costruzione T-T-S-T-T-T-S e Confronto con Pentatonica / Blues</h3>
          <p className="sec-spec">Scala Maggiore (7 note) → Pentatonica Maggiore (senza 4ª e 7ª) · Minore Naturale → Pentatonica Minore + ♭5 = Blues</p>
        </div>
        <div className="prose">
          <p>
            Tutte le scale maggiori condividono la stessa sequenza fissa di <strong>Toni (T)</strong> e <strong>Semitoni (S)</strong>: <span className="mono-inline">T – T – S – T – T – T – S</span>. Rimuovendo il 4° e il 7° grado (le due note che creano il tritono) si ottiene la <strong>Pentatonica Maggiore</strong> (5 note prive di dissonanze).
          </p>
          <p>
            Sul versante minore, la <strong>Pentatonica Minore</strong> (<span className="mono-inline">1 – ♭3 – 4 – 5 – ♭7</span>) è la colonna portante del rock/blues; aggiungendo la <strong>Blue Note (♭5)</strong> si crea la scala Blues a 6 note.
          </p>
        </div>
      </section>

      {/* 5.2 Interactive CAGED & 3NPS Explorer */}
      <section className="sec-block" id="m5-2">
        <div className="sec-head">
          <p className="eyebrow">05.2 · SISTEMA CAGED & 3-NOTES-PER-STRING</p>
          <h3 className="sec-title">Esploratore Posizioni sul Manico (Box CAGED vs 3NPS)</h3>
          <p className="sec-spec">Tonica in arancio · Note della scala in blu · Blue Note (♭5) in ambra</p>
        </div>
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

              <label className="ctrl-lbl">
                <span>Scala</span>
                <select className="gt-select" value={scaleName} onChange={(e) => setScaleName(e.target.value)}>
                  {Object.keys(SCALES).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ctrl-lbl">
                <input type="checkbox" checked={showIntervals} onChange={(e) => setShowIntervals(e.target.checked)} />
                <span>Mostra Gradi</span>
              </label>
            </div>

            <button type="button" className="btn-primary" onClick={playScalePattern}>
              <PixelIcon name="play" />
              <span>Suona Scala</span>
            </button>
          </div>

          <div className="row">
            {(
              [
                ['caged', 'Box CAGED'],
                ['3nps', '3 Note per Corda (3NPS)'],
                ['full', 'Tutto il Manico'],
              ] as const
            ).map(([m, lbl]) => (
              <button key={m} type="button" className={`btn-sec${viewMode === m ? ' on' : ''}`} onClick={() => setViewMode(m)}>
                {lbl}
              </button>
            ))}
          </div>

          {viewMode !== 'full' && (
            <div className="row">
              {CAGED_BOXES.map((box, idx) => (
                <button
                  key={box.id}
                  type="button"
                  className={`btn-sec${cagedIdx === idx ? ' on' : ''}`}
                  onClick={() => setCagedIdx(idx)}
                >
                  {box.label}
                </button>
              ))}
            </div>
          )}

          <Fretboard strings={stdStrings} maxFret={15} highlights={highlights} label="Esploratore Scale CAGED e 3NPS" />

          <div className="callout">
            <strong>{EN[rootPc]} {scaleName}:</strong> note [{intervals.map((i) => EN[(rootPc + i) % 12]).join(' · ')}].{' '}
            {viewMode !== 'full' && `${activeBox.label}: ${activeBox.anchorString}. ${activeBox.tip}`}
          </div>
        </div>
      </section>

      {/* UX Hints & Brani Reali */}
      <section className="sec-block" id="m5-hints">
        <div className="sec-head">
          <p className="eyebrow">05.3 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Storia della Pentatonica, Blue Notes & Brani di Riferimento</h3>
        </div>
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m5h1')}>
            <p className="dev-eye">UX HINT 01 · STORIA</p>
            <h4 className="dev-title">Pentatonica e i 5 Tasti Neri</h4>
            <p className="dev-meta">La scala più antica e diffusa dell’umanità (F♯ Maj / E♭ min)</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m5h2')}>
            <p className="dev-eye">UX HINT 02 · ARMONIA</p>
            <h4 className="dev-title">Perché la Pentatonica "Non Sbaglia Mai"?</h4>
            <p className="dev-meta">L’eliminazione del 4° e 7° grado rimuove il tritono</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m5h3')}>
            <p className="dev-eye">UX HINT 03 · BLUES</p>
            <h4 className="dev-title">La Magia della ♭5 e le "Blue Notes"</h4>
            <p className="dev-meta">Origine vocale delle micro-intonazioni rock-blues</p>
          </button>
        </div>
        <SongHintsGrid modIndex={5} />
      </section>

      {/* Quiz */}
      <section className="sec-block" id="m5-quiz">
        <div className="sec-head">
          <p className="eyebrow">05.4 · VERIFICA AUDITIVA</p>
          <h3 className="sec-title">Ear Training sulle Scale</h3>
        </div>
        <QuizRunner quizId="m5-scales" modIndex={5} title="Riconoscimento Scale" totalQuestions={5} generateQuestion={genScaleQuiz} />
      </section>
    </div>
  );
};
