import React, { useMemo, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { CHORD_SPECS, EN, GUITAR_TUNINGS, IT, VOICING_PRESETS } from '../../data/theory';
import { FretHighlightMap, QuizQuestion } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { Lesson } from '../ui/Lesson';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo06Props {
  onOpenHint: (id: string) => void;
}

export const Modulo06Chords: React.FC<Modulo06Props> = ({ onOpenHint }) => {
  const [rootPc, setRootPc] = useState<number>(9); // A
  const [specIdx, setSpecIdx] = useState<number>(7); // dom7
  const [voicingIdx, setVoicingIdx] = useState<number>(2); // Shell 7
  const [voicingRootPc, setVoicingRootPc] = useState<number>(9); // A

  const stdStrings = GUITAR_TUNINGS['Standard · E A D G B E'];
  const activeSpec = CHORD_SPECS[specIdx] ?? CHORD_SPECS[0];
  const activeVoicing = VOICING_PRESETS[voicingIdx] ?? VOICING_PRESETS[0];

  const spellingNotes = activeSpec.intervals.map((iv) => EN[(rootPc + iv) % 12]);

  const spellingHighlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    const set = new Set(activeSpec.intervals.map((iv) => (rootPc + iv) % 12));
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 12; f++) {
        const pc = (stdStrings[s] + f) % 12;
        if (set.has(pc)) {
          hl[`${s}-${f}`] = { cls: pc === rootPc ? 'root' : 'amber', txt: EN[pc] };
        }
      }
    }
    return hl;
  }, [activeSpec, rootPc, stdStrings]);

  // Transpose selected voicing to voicingRootPc
  const { voicingHighlights, voicingMidis } = useMemo(() => {
    const baseOpenPc = stdStrings[activeVoicing.baseString] % 12;
    let anchorFret = (voicingRootPc - baseOpenPc + 12) % 12;
    if (anchorFret === 0 && activeVoicing.fretsRel.some((f) => f < 0)) {
      anchorFret = 12;
    }
    const hl: FretHighlightMap = {};
    const midis: number[] = [];

    // Iterate from 6th string up to 1st string so strum sounds bottom-to-top
    for (let s = 5; s >= 0; s--) {
      const rel = activeVoicing.fretsRel[s];
      if (rel === -1 && s !== activeVoicing.baseString) continue;
      // Check explicit muted vs played: -1 in fretsRel means muted string!
      if (rel === -1) continue;
      const fret = anchorFret + rel;
      if (fret < 0 || fret > 15) continue;
      const midi = stdStrings[s] + fret;
      const pc = midi % 12;
      midis.push(midi);
      hl[`${s}-${fret}`] = {
        cls: pc === voicingRootPc ? 'root' : 'in',
        txt: `${fret}`,
      };
    }
    return { voicingHighlights: hl, voicingMidis: midis };
  }, [activeVoicing, voicingRootPc, stdStrings]);

  const genChordQuiz = (): QuizQuestion => {
    const pool = CHORD_SPECS.slice(0, 10);
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const r = Math.floor(Math.random() * 12);
    const wrong = pool
      .filter((x) => x.id !== picked.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const opts = [picked, ...wrong]
      .sort(() => Math.random() - 0.5)
      .map((x) => ({ v: x.id, l: `${EN[r]}${x.symbol} (${x.name})` }));

    return {
      prompt: `Ascolta l’accordo arpeggiato su tonica ${EN[r]} (${IT[r]}) e identifica la qualità esatta:`,
      audioLabel: 'Riascolta accordo',
      audio: () => {
        audioEngine.playChordStrum(
          picked.intervals.map((iv) => 48 + r + iv),
          0.07,
          1.3,
          true
        );
      },
      opts,
      ans: picked.id,
      explain: `Era ${EN[r]}${picked.symbol} (${picked.name}): formula ${picked.formula} → note [${picked.intervals.map((iv) => EN[(r + iv) % 12]).join(', ')}].`,
    };
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 06 · ARMONIA & VOICINGS</p>
          <h2 className="mod-title">Costruzione Accordi, Chord Spelling & Voicings</h2>
          <p className="mod-desc">
            Sovrapposizione di terze per triadi, quadriadi ed estensioni (9, 11, 13), più forme CAGED, Drop 2 e Shell Voicings sul manico.
          </p>
        </div>
      </div>

      {/* 6.1 Chord Spelling */}
      <section className="sec-block" id="m6-1">
        <div className="sec-head">
          <p className="eyebrow">06.1 · CHORD SPELLING & ESTENSIONI</p>
          <h3 className="sec-title">Costruttore di Triadi, Quadriadi e Tensioni</h3>
          <p className="sec-spec">Seleziona fondamentale e qualità per vedere formule intervallari e note su tutta la tastiera</p>
        </div>
        <Lesson id="m06-1" />
        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              <label className="ctrl-lbl">
                <span>Fondamentale</span>
                <select className="gt-select" value={rootPc} onChange={(e) => setRootPc(Number(e.target.value))}>
                  {EN.map((n, pc) => (
                    <option key={n} value={pc}>
                      {n} ({IT[pc]})
                    </option>
                  ))}
                </select>
              </label>

              <label className="ctrl-lbl">
                <span>Tipo Accordo</span>
                <select className="gt-select" value={specIdx} onChange={(e) => setSpecIdx(Number(e.target.value))}>
                  {CHORD_SPECS.map((c, idx) => (
                    <option key={c.id} value={idx}>
                      {EN[rootPc]}
                      {c.symbol} · {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="row" style={{ margin: 0 }}>
              <button
                type="button"
                className="btn-sec"
                onClick={() => {
                  activeSpec.intervals.forEach((iv, i) => audioEngine.playTone(48 + rootPc + iv, i * 0.2, 0.7));
                }}
              >
                <PixelIcon name="music-note" />
                <span>Arpeggio</span>
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => audioEngine.playChordStrum(activeSpec.intervals.map((iv) => 48 + rootPc + iv), 0.035, 1.4)}
              >
                <PixelIcon name="play" />
                <span>Strum Accordo</span>
              </button>
            </div>
          </div>

          <Fretboard strings={stdStrings} maxFret={12} highlights={spellingHighlights} label="Mappa note dell'accordo" />

          <div className="callout">
            <strong>
              {EN[rootPc]}
              {activeSpec.symbol} ({activeSpec.name})
            </strong>{' '}
            · Formula <span className="mono-inline">{activeSpec.formula}</span> · Note: <strong>{spellingNotes.join(' – ')}</strong>. {activeSpec.useCase}
          </div>
        </div>
      </section>

      {/* 6.2 Voicing Explorer */}
      <section className="sec-block" id="m6-2">
        <div className="sec-head">
          <p className="eyebrow">06.2 · VOICING SUL MANICO (CAGED, DROP 2, SHELL)</p>
          <h3 className="sec-title">Diteggiature Reali Trasponibili lungo il Manico</h3>
          <p className="sec-spec">Confronta forme barre complete vs Shell Voicings essenziali e Drop 2 sulle corde acute</p>
        </div>
        <Lesson id="m06-2" />
        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              <label className="ctrl-lbl">
                <span>Tonica Voicing</span>
                <select className="gt-select" value={voicingRootPc} onChange={(e) => setVoicingRootPc(Number(e.target.value))}>
                  {EN.map((n, pc) => (
                    <option key={n} value={pc}>
                      {n} ({IT[pc]})
                    </option>
                  ))}
                </select>
              </label>
              <label className="ctrl-lbl">
                <span>Famiglia & Shape</span>
                <select className="gt-select" value={voicingIdx} onChange={(e) => setVoicingIdx(Number(e.target.value))}>
                  {VOICING_PRESETS.map((v, idx) => (
                    <option key={v.id} value={idx}>
                      [{v.family}] {v.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={() => audioEngine.playChordStrum(voicingMidis, 0.04, 1.5)}
            >
              <PixelIcon name="play" />
              <span>Suona Voicing Reale</span>
            </button>
          </div>

          <Fretboard strings={stdStrings} maxFret={15} highlights={voicingHighlights} label="Voicing reale sul manico" />

          <div className="callout cobalt">
            <strong>{activeVoicing.family}:</strong> {activeVoicing.label} — {activeVoicing.desc}
          </div>
        </div>
      </section>

      {/* UX Hints & Brani Reali */}
      <section className="sec-block" id="m6-hints">
        <div className="sec-head">
          <p className="eyebrow">06.3 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Armonia per Terze, Drop/Shell Voicings & Brani di Riferimento</h3>
        </div>
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m6h1')}>
            <p className="dev-eye">UX HINT 01 · ARMONIA</p>
            <h4 className="dev-title">Perché gli Accordi si Costruiscono per Terze?</h4>
            <p className="dev-meta">Rapporti 5:4 e 6:5 e assenza di battimenti sgradevoli</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m6h2')}>
            <p className="dev-eye">UX HINT 02 · VOICINGS</p>
            <h4 className="dev-title">Drop Voicings e Shell Voicings</h4>
            <p className="dev-meta">Guide tones (3ª e 7ª) e pulizia del registro grave in band</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m6h3')}>
            <p className="dev-eye">UX HINT 03 · ESTENSIONI</p>
            <h4 className="dev-title">Il Segreto della 5ª Omessa negli Accordi di 13ª</h4>
            <p className="dev-meta">Come suonare sigle complesse con 4 dita e grande respiro</p>
          </button>
        </div>
        <SongHintsGrid modIndex={6} />
      </section>

      {/* Quiz */}
      <section className="sec-block" id="m6-quiz">
        <div className="sec-head">
          <p className="eyebrow">06.4 · EAR TRAINING ARMONICO</p>
          <h3 className="sec-title">Riconoscimento Accordi & Chord Spelling</h3>
        </div>
        <QuizRunner quizId="m6-chords" modIndex={6} title="Accordi & Qualità" totalQuestions={5} generateQuestion={genChordQuiz} />
      </section>
    </div>
  );
};
