import React, { useMemo, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { CIRCLE_KEYS, CLEF_NOTES, EN, GUITAR_TUNINGS, IT, STAFF_FRET_TARGETS } from '../../data/theory';
import { FretHighlightMap, QuizQuestion } from '../../types/music';
import { CircleOfFifths } from '../music/CircleOfFifths';
import { Fretboard } from '../music/Fretboard';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { StaffNotation } from '../music/StaffNotation';
import { Lesson } from '../ui/Lesson';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo03Props {
  onOpenHint: (id: string) => void;
}

const SHARP_NAMES = ['Fa♯', 'Do♯', 'Sol♯', 'Re♯', 'La♯', 'Mi♯', 'Si♯'];
const FLAT_NAMES = ['Si♭', 'Mi♭', 'La♭', 'Re♭', 'Sol♭', 'Do♭', 'Fa♭'];
const SHARP_MAJ = ['Do', 'Sol', 'Re', 'La', 'Mi', 'Si', 'Fa♯', 'Do♯'];
const SHARP_MIN = ['La', 'Mi', 'Si', 'Fa♯', 'Do♯', 'Sol♯', 'Re♯', 'La♯'];
const FLAT_MAJ = ['Do', 'Fa', 'Si♭', 'Mi♭', 'La♭', 'Re♭', 'Sol♭', 'Do♭'];
const FLAT_MIN = ['La', 'Re', 'Sol', 'Do', 'Fa', 'Si♭', 'Mi♭', 'La♭'];

export const Modulo03Notation: React.FC<Modulo03Props> = ({ onOpenHint }) => {
  const [curClef, setCurClef] = useState<'treble' | 'bass'>('treble');
  const [selNoteIdx, setSelNoteIdx] = useState<number>(2);
  const [armOffset, setArmOffset] = useState<number>(2);
  const [circleIdx, setCircleIdx] = useState<number>(0);

  const clefNotes = CLEF_NOTES[curClef];
  const activeClefNote = clefNotes[selNoteIdx] ?? clefNotes[0];

  const armType = armOffset > 0 ? 'sharp' : armOffset < 0 ? 'flat' : 'none';
  const armCnt = Math.abs(armOffset);
  const armMaj = armOffset >= 0 ? SHARP_MAJ[armCnt] : FLAT_MAJ[armCnt];
  const armMin = armOffset >= 0 ? SHARP_MIN[armCnt] : FLAT_MIN[armCnt];
  const armList = armOffset > 0 ? SHARP_NAMES.slice(0, armCnt).join(', ') : armOffset < 0 ? FLAT_NAMES.slice(0, armCnt).join(', ') : 'Nessuna alterazione';

  const activeCircleKey = CIRCLE_KEYS[circleIdx];
  const stdStrings = GUITAR_TUNINGS['Standard · E A D G B E'];

  const circleBoardHighlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    const rootPc = activeCircleKey.notes[0];
    const relMinPc = activeCircleKey.notes[5];
    const scaleSet = new Set(activeCircleKey.notes);
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 12; f++) {
        const pc = (stdStrings[s] + f) % 12;
        if (scaleSet.has(pc)) {
          hl[`${s}-${f}`] = {
            cls: pc === rootPc ? 'root' : pc === relMinPc ? 'amber' : 'in',
            txt: EN[pc],
          };
        }
      }
    }
    return hl;
  }, [activeCircleKey, stdStrings]);

  const genKeySigQuiz = (): QuizQuestion => {
    const idx = Math.floor(Math.random() * CIRCLE_KEYS.length);
    const k = CIRCLE_KEYS[idx];
    const askMinor = Math.random() < 0.5;
    const wrong = CIRCLE_KEYS.filter((_, j) => j !== idx)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    if (!askMinor) {
      const opts = [k, ...wrong]
        .sort(() => Math.random() - 0.5)
        .map((x) => ({ v: x.majEn, l: `${x.maj} Maggiore (${x.majEn})` }));
      return {
        prompt: `Armatura: ${k.arm}. Qual è la tonalità Maggiore corrispondente?`,
        opts,
        ans: k.majEn,
        explain: `${k.arm} corrisponde a ${k.maj} Maggiore (relativa minore ${k.min}).`,
      };
    }
    const opts = [k, ...wrong]
      .sort(() => Math.random() - 0.5)
      .map((x) => ({ v: x.minEn, l: `${x.min} minore (${x.minEn})` }));
    return {
      prompt: `Armatura: ${k.arm}. Qual è la tonalità Relativa Minore corrispondente?`,
      opts,
      ans: k.minEn,
      explain: `${k.arm} identifica la maggiore ${k.maj}, la cui relativa minore (6° grado) è ${k.minEn}.`,
    };
  };

  const genStaffFretQuiz = (): QuizQuestion => {
    const t = STAFF_FRET_TARGETS[Math.floor(Math.random() * STAFF_FRET_TARGETS.length)];
    return {
      prompt: `Trova sul manico la posizione reale corrispondente a: ${t.label}.`,
      sub: 'Ricorda che la chitarra suona un’ottava sotto la Chiave di Sol.',
      board: {},
      boardSelect: (s, f) => {
        const m = stdStrings[s] + f;
        const ok = m === t.soundMidi;
        return {
          ok,
          hl: {
            [`${s}-${f}`]: { cls: ok ? 'hit' : 'miss', txt: `${EN[m % 12]}${Math.floor(m / 12) - 1}` },
          },
          explain: ok ? `Esatto: ${t.hint}` : `Hai suonato ${EN[m % 12]}${Math.floor(m / 12) - 1}. ${t.hint}`,
        };
      },
      explain: t.hint,
    };
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 03 · NOTAZIONE & TONALITÀ</p>
          <h2 className="mod-title">Notazione Musicale, Chiavi e Circolo delle Quinte</h2>
          <p className="mod-desc">
            Pentagramma, chiavi (Sol, Fa, Percussioni), lettura trasposta sulla tastiera, armature di chiave e Circolo delle Quinte sincronizzato.
          </p>
        </div>
      </div>

      {/* 3.1 Clefs */}
      <section className="sec-block" id="m3-1">
        <div className="sec-head">
          <p className="eyebrow">03.1 · PENTAGRAMMA E CHIAVI</p>
          <h3 className="sec-title">Le 5 Linee, i 4 Spazi, Tagli Addizionali e Chiavi</h3>
          <p className="sec-spec">Chiave di Sol (8vb chitarra) · Chiave di Fa (basso) · Chiave neutra per percussioni</p>
        </div>
        <Lesson id="m03-1" />
        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              <button
                type="button"
                className={`btn-sec${curClef === 'treble' ? ' on' : ''}`}
                onClick={() => {
                  setCurClef('treble');
                  setSelNoteIdx(2);
                }}
              >
                Chiave di Sol (8vb)
              </button>
              <button
                type="button"
                className={`btn-sec${curClef === 'bass' ? ' on' : ''}`}
                onClick={() => {
                  setCurClef('bass');
                  setSelNoteIdx(2);
                }}
              >
                Chiave di Fa (Basso)
              </button>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => audioEngine.playTone(activeClefNote.midi, 0, 0.9)}
            >
              <PixelIcon name="play" />
              <span>Suona nota</span>
            </button>
          </div>
          <div className="row">
            {clefNotes.map((cn, idx) => (
              <button
                key={cn.lbl}
                type="button"
                className={`btn-sec${selNoteIdx === idx ? ' on' : ''}`}
                onClick={() => {
                  setSelNoteIdx(idx);
                  audioEngine.playTone(cn.midi, 0, 0.85);
                }}
              >
                {cn.lbl}
              </button>
            ))}
          </div>
          <StaffNotation
            clef={curClef === 'treble' ? 'treble8' : 'bass'}
            notes={[{ step: activeClefNote.step, label: activeClefNote.lbl, midi: activeClefNote.midi }]}
          />
        </div>
      </section>

      {/* 3.2 Key Signatures */}
      <section className="sec-block" id="m3-2">
        <div className="sec-head">
          <p className="eyebrow">03.2 · ARMATURE DI CHIAVE</p>
          <h3 className="sec-title">Ordine di Diesis e Bemolli sul Pentagramma</h3>
          <p className="sec-spec">Diesis: Fa–Do–Sol–Re–La–Mi–Si · Bemolli: Si–Mi–La–Re–Sol–Do–Fa</p>
        </div>
        <Lesson id="m03-2" />
        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <label className="ctrl-lbl tabular-nums">
              <span>Alterazioni: {armOffset > 0 ? `+${armOffset}♯` : armOffset < 0 ? `${Math.abs(armOffset)}♭` : '0 (Naturale)'}</span>
              <input
                type="range"
                className="gt-range"
                min={-7}
                max={7}
                value={armOffset}
                onChange={(e) => setArmOffset(Number(e.target.value))}
              />
            </label>
            <span className="mono-inline">
              {armMaj} Maggiore / {armMin} minore
            </span>
          </div>
          <StaffNotation clef="treble8" keyType={armType} keyCount={armCnt} />
          <div className="callout">
            <strong>Armatura ({armCnt} {armType === 'sharp' ? 'diesis' : armType === 'flat' ? 'bemolli' : 'alterazioni'}):</strong> {armList}
          </div>
        </div>
      </section>

      {/* 3.3 Circle of Fifths */}
      <section className="sec-block" id="m3-3">
        <div className="sec-head">
          <p className="eyebrow">03.3 · CIRCOLO DELLE QUINTE SINCRONIZZATO</p>
          <h3 className="sec-title">Mappa Circolare delle 12 Tonalità e Proiezione sul Manico</h3>
          <p className="sec-spec">Senso orario (+1 quinta = +1♯) · Senso antiorario (+1 quarta = +1♭) · Tonica in arancio · tonica della relativa minore grigia con l’anello arancio</p>
        </div>
        <Lesson id="m03-3" />
        <div className="panel">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <CircleOfFifths selectedIdx={circleIdx} onSelect={setCircleIdx} />
            </div>
            <div>
              <p className="eyebrow">TONALITÀ ATTIVA</p>
              <h4 className="sec-title">
                {activeCircleKey.maj} Maggiore ({activeCircleKey.majEn}) · Relativa {activeCircleKey.min} minore ({activeCircleKey.minEn})
              </h4>
              <p className="sec-spec" style={{ marginBottom: '12px' }}>
                Armatura: {activeCircleKey.arm}
              </p>
              <p className="mono-inline" style={{ display: 'inline-block', marginBottom: '12px' }}>
                Scala: {activeCircleKey.notes.map((n) => `${IT[n]}/${EN[n]}`).join(' · ')}
              </p>
              <div className="row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    const r = activeCircleKey.notes[0];
                    [...activeCircleKey.notes, r + 12].forEach((n, idx) => {
                      const semi = (n - r + 12) % 12 || (idx === 7 ? 12 : 0);
                      audioEngine.playTone(48 + r + semi, idx * 0.18, 0.45);
                    });
                  }}
                >
                  <PixelIcon name="play" />
                  <span>Ascolta Scala Maggiore</span>
                </button>
              </div>
            </div>
          </div>
          <div style={{ marginTop: '14px' }}>
            <Fretboard strings={stdStrings} maxFret={12} highlights={circleBoardHighlights} label="Tonalità attiva sul manico" />
          </div>
        </div>
      </section>

      {/* UX Hints */}
      <section className="sec-block" id="m3-hints">
        <div className="sec-head">
          <p className="eyebrow">03.4 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Comma Pitagorica, Chiave d’Ottava & Brani di Riferimento</h3>
        </div>
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m3h1')}>
            <p className="dev-eye">UX HINT 01 · ACUSTICA</p>
            <h4 className="dev-title">La Comma Pitagorica</h4>
            <p className="dev-meta">Perché 12 quinte pure non coincidono con 7 ottave</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m3h2')}>
            <p className="dev-eye">UX HINT 02 · CHIAVE 8VB</p>
            <h4 className="dev-title">Perché la Chitarra usa la Chiave d’Ottava</h4>
            <p className="dev-meta">Leggere 6 corde su un unico pentagramma</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m3h3')}>
            <p className="dev-eye">UX HINT 03 · TRUCCHI</p>
            <h4 className="dev-title">Riconoscere subito Diesis e Bemolli</h4>
            <p className="dev-meta">Regola dell’ultimo diesis e del penultimo bemolle</p>
          </button>
        </div>
        <SongHintsGrid modIndex={3} />
      </section>

      {/* Quizzes */}
      <section className="sec-block" id="m3-quiz">
        <div className="sec-head">
          <p className="eyebrow">03.5 · VERIFICA & PRATICA</p>
          <h3 className="sec-title">Key Signature Quiz & Staff-to-Fretboard Mapping</h3>
        </div>
        <QuizRunner quizId="m3-keysig" modIndex={3} title="Armature & Quinte" totalQuestions={4} generateQuestion={genKeySigQuiz} />
        <QuizRunner quizId="m3-staff-fret" modIndex={3} title="Pentagramma → Manico" totalQuestions={4} generateQuestion={genStaffFretQuiz} />
      </section>
    </div>
  );
};
