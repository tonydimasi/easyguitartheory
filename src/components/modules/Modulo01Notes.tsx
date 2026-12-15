import React, { useMemo, useState } from 'react';
import { audioEngine, midiFreq } from '../../audio/audioEngine';
import { EN, EN_ENH, GUITAR_TUNINGS, IT, IT_FLAT, MNEM, NATS } from '../../data/theory';
import { FretHighlightMap, QuizQuestion } from '../../types/music';
import { Fretboard } from '../music/Fretboard';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo01Props {
  onOpenHint: (id: string) => void;
}

export const Modulo01Notes: React.FC<Modulo01Props> = ({ onOpenHint }) => {
  const [tuneName, setTuneName] = useState<string>('Standard · E A D G B E');
  const [mode, setMode] = useState<'exp' | 'dist'>('exp');
  const [distA, setDistA] = useState<{ s: number; f: number; m: number } | null>(null);
  const [distB, setDistB] = useState<{ s: number; f: number; m: number } | null>(null);
  const [lastSingle, setLastSingle] = useState<{ s: number; f: number; m: number } | null>(null);
  const [enhPc, setEnhPc] = useState<number>(1);
  const [listenReadout, setListenReadout] = useState<string>('Premi il pulsante per iniziare un esercizio di ascolto profondo.');

  const strings = GUITAR_TUNINGS[tuneName];

  const boardHighlights: FretHighlightMap = useMemo(() => {
    const hl: FretHighlightMap = {};
    if (mode === 'exp' && lastSingle) {
      hl[`${lastSingle.s}-${lastSingle.f}`] = { cls: 'root', txt: EN[lastSingle.m % 12] };
    }
    if (mode === 'dist') {
      if (distA) hl[`${distA.s}-${distA.f}`] = { cls: 'root', txt: 'A' };
      if (distB) hl[`${distB.s}-${distB.f}`] = { cls: 'in', txt: 'B' };
    }
    return hl;
  }, [mode, lastSingle, distA, distB]);

  const readoutText = useMemo(() => {
    if (mode === 'exp') {
      if (!lastSingle) return 'Tocca una casella qualsiasi del manico per sentire il suono reale e leggerne nome, ottava e frequenza in Hz.';
      const { s, f, m } = lastSingle;
      const oct = Math.floor(m / 12) - 1;
      return `Corda ${s + 1}, tasto ${f} → ${IT[m % 12]} / ${EN_ENH[m % 12]} (Ottava ${oct}) · ${midiFreq(m).toFixed(1)} Hz`;
    }
    if (!distA) return 'Modalità Misura: tocca il primo tasto (punto A).';
    if (!distB) return `Punto A selezionato: ${EN[distA.m % 12]} (${distA.s + 1}ª corda, tasto ${distA.f}). Ora tocca il punto B.`;
    const diff = Math.abs(distB.m - distA.m);
    const sameString = distA.s === distB.s ? ` (${Math.abs(distB.f - distA.f)} tasti fisici sulla stessa corda)` : '';
    return `Distanza da ${EN[distA.m % 12]} a ${EN[distB.m % 12]}: ${diff} semitoni (${(diff / 2).toFixed(1)} toni)${sameString}.`;
  }, [mode, lastSingle, distA, distB]);

  const handleBoardClick = (s: number, f: number, midi: number) => {
    if (mode === 'exp') {
      setLastSingle({ s, f, m: midi });
      return;
    }
    if (!distA || (distA && distB)) {
      setDistA({ s, f, m: midi });
      setDistB(null);
    } else {
      setDistB({ s, f, m: midi });
    }
  };

  const genTheoryQuiz = (): QuizQuestion => {
    const pool: QuizQuestion[] = [
      {
        prompt: 'Tra quali coppie di note naturali NON c’è alcun tasto alterato intermedio?',
        opts: [
          { v: 'a', l: 'Mi–Fa e Si–Do' },
          { v: 'b', l: 'Do–Re e Sol–La' },
          { v: 'c', l: 'Fa–Sol e La–Si' },
          { v: 'd', l: 'Re–Mi e Si–Do' },
        ],
        ans: 'a',
        explain: 'Mi–Fa e Si–Do distano già naturalmente un solo semitono (1 tasto).',
      },
      {
        prompt: 'Qual è l’effetto della chitarra come strumento traspositore d’ottava?',
        opts: [
          { v: 'a', l: 'Suona un’ottava sotto rispetto a quanto scritto in Chiave di Sol' },
          { v: 'b', l: 'Suona una quinta sopra lo spartito' },
          { v: 'c', l: 'Si legge solo in Chiave di Basso' },
          { v: 'd', l: 'Alza ogni nota di due semitoni' },
        ],
        ans: 'a',
        explain: 'Leggendo Do4 in Chiave di Sol, la chitarra produce Do3 (un’ottava più grave).',
      },
      {
        prompt: 'Quale nota è enarmonica di Re♭ (D♭)?',
        opts: [
          { v: 'a', l: 'Do♯ (C♯)' },
          { v: 'b', l: 'Re♯ (D♯)' },
          { v: 'c', l: 'Mi♭ (E♭)' },
          { v: 'd', l: 'Do (C)' },
        ],
        ans: 'a',
        explain: 'Alzare Do di 1 semitono (Do♯) porta sullo stesso tasto ottenuto abbassando Re di 1 semitono (Re♭).',
      },
      {
        prompt: 'Nell’accordatura Drop D (D A D G B E), quale corda viene abbassata di un tono?',
        opts: [
          { v: 'a', l: 'La 6ª corda (da Mi a Re)' },
          { v: 'b', l: 'La 1ª corda' },
          { v: 'c', l: 'Tutte e sei le corde' },
          { v: 'd', l: 'La 5ª corda' },
        ],
        ans: 'a',
        explain: 'In Drop D solo la sesta corda scende da E2 a D2.',
      },
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const genFretQuiz = (): QuizQuestion => {
    const p = Math.floor(Math.random() * 12);
    const st = GUITAR_TUNINGS['Standard · E A D G B E'];
    return {
      prompt: `Tocca sul manico qualsiasi tasto corrispondente a ${IT[p]} · ${EN[p]}.`,
      board: {},
      boardSelect: (s, f) => {
        const hitMidi = st[s] + f;
        const ok = hitMidi % 12 === p;
        return {
          ok,
          hl: {
            [`${s}-${f}`]: { cls: ok ? 'hit' : 'miss', txt: EN[hitMidi % 12] },
          },
          explain: ok
            ? `Perfetto: ${IT[p]} (${EN[p]}) sulla ${s + 1}ª corda, tasto ${f}.`
            : `Hai toccato ${EN[hitMidi % 12]} (${IT[hitMidi % 12]}). Sulla 6ª corda ${EN[p]} si trova al tasto ${(p - 4 + 12) % 12}.`,
        };
      },
      explain: `${IT[p]} (${EN[p]}) si ripete su tutte le corde ogni 12 tasti.`,
    };
  };

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 01 · FRETBOARD MAPPING</p>
          <h2 className="mod-title">Il Manico e la Mappa delle Note</h2>
          <p className="mod-desc">
            Come si distribuiscono i 12 semitoni sulle 6 corde, perché la chitarra è una griglia matematica e come ascoltare ogni nota in profondità.
          </p>
        </div>
      </div>

      {/* 1.1 */}
      <section className="sec-block" id="m1-1">
        <div className="sec-head">
          <p className="eyebrow">01.1 · SISTEMA CROMATICO</p>
          <h3 className="sec-title">Il Temperamento Equabile, i 12 Semitoni e la Griglia</h3>
          <p className="sec-spec">1 tasto = 1 semitono · 2 tasti = 1 tono · rapporto costante 2^(1/12) ≈ 1,05946 · 12° tasto = ottava</p>
        </div>
        <div className="prose">
          <p>
            Nella musica occidentale convenzionale l’ottava è divisa in <strong>12 note equamente distanziate</strong> che formano la <strong>scala cromatica</strong>. Sulla chitarra, la distanza fisica di un tasto corrisponde esattamente a <strong>1 semitono</strong>, mentre due tasti equivalgono a un <strong>tono intero</strong>.
          </p>
          <p>
            Il sistema moderno si chiama <strong>temperamento equabile</strong>: il rapporto di frequenza tra qualsiasi tasto e il successivo è costante (<span className="mono-inline">¹²√2 ≈ 1,05946</span>). Al 12° tasto la corda vibra esattamente a frequenza doppia rispetto alla corda a vuoto, chiudendo l’ottava.
          </p>
        </div>

        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div>
              <p className="eyebrow">WIDGET 1.1 · FRETBOARD & DISTANZA IN SEMITONI</p>
              <p className="sec-spec">Esplora (1 tocco = nota e Hz) oppure Misura Semitoni (2 tocchi = distanza in tasti)</p>
            </div>
            <div className="row" style={{ margin: 0 }}>
              <select className="gt-select" value={tuneName} onChange={(e) => setTuneName(e.target.value)} aria-label="Accordatura Modulo 1">
                {Object.keys(GUITAR_TUNINGS).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <button type="button" className={`btn-sec${mode === 'exp' ? ' on' : ''}`} onClick={() => { setMode('exp'); setDistA(null); setDistB(null); }}>
                Esplora nota
              </button>
              <button type="button" className={`btn-sec${mode === 'dist' ? ' on' : ''}`} onClick={() => { setMode('dist'); setDistA(null); setDistB(null); }}>
                Misura semitoni
              </button>
            </div>
          </div>
          <Fretboard strings={strings} maxFret={15} highlights={boardHighlights} onCellClick={handleBoardClick} />
          <div className="callout tabular-nums">{readoutText}</div>
        </div>
      </section>

      {/* 1.2 */}
      <section className="sec-block" id="m1-2">
        <div className="sec-head">
          <p className="eyebrow">01.2 · NOTE NATURALI E ALTERAZIONI</p>
          <h3 className="sec-title">Le 7 Naturali, i 5 Simboli di Alterazione e il Salto Mi–Fa / Si–Do</h3>
          <p className="sec-spec">A-B-C-D-E-F-G · ♯ (+1 st) · ♭ (−1 st) · ♮ (annulla) · × (+2 st) · ♭♭ (−2 st)</p>
        </div>
        <div className="prose">
          <p>
            Le sette note fondamentali senza alterazioni si chiamano <strong>note naturali</strong>: <span className="mono-inline">Do Re Mi Fa Sol La Si</span> (notazione anglosassone: <span className="mono-inline">C D E F G A B</span>).
          </p>
          <p>
            Quasi tutte le note naturali adiacenti distano 2 semitoni (1 tono), tranne due coppie naturali separate da un solo semitono: <strong>Mi–Fa (E–F)</strong> e <strong>Si–Do (B–C)</strong>.
          </p>
        </div>
        <div className="panel">
          <div className="row">
            {NATS.map(([it, en, pc]) => (
              <button
                key={en}
                type="button"
                className="btn-sec"
                onClick={() => audioEngine.playTone(48 + pc, 0, 0.8)}
                title={`Mnemonico: ${MNEM[en]}`}
              >
                <PixelIcon name="music-note" />
                <span>
                  {it} / {en} ({MNEM[en]})
                </span>
              </button>
            ))}
          </div>
          <div className="callout amber">
            <strong>Regola visiva sul manico:</strong> tra Mi e Fa e tra Si e Do non esiste tasto intermedio. Su ogni corda si passa al tasto immediatamente adiacente (1 semitono).
          </div>
        </div>
      </section>

      {/* 1.3 */}
      <section className="sec-block" id="m1-3">
        <div className="sec-head">
          <p className="eyebrow">01.3 · ENARMONIA</p>
          <h3 className="sec-title">Due Nomi, Stesso Tasto</h3>
          <p className="sec-spec">Do♯ ≡ Re♭ · Fa♯ ≡ Sol♭ · La♯ ≡ Si♭</p>
        </div>
        <div className="panel">
          <div className="row">
            {[1, 3, 6, 8, 10].map((pc) => (
              <button
                key={pc}
                type="button"
                className={`btn-sec${enhPc === pc ? ' on' : ''}`}
                onClick={() => {
                  setEnhPc(pc);
                  audioEngine.playTone(48 + pc, 0, 0.9);
                }}
              >
                {EN_ENH[pc]} ({IT[pc]} / {IT_FLAT[pc]})
              </button>
            ))}
          </div>
          <div className="callout">
            <strong>{EN_ENH[enhPc]}</strong> corrisponde allo stesso identico tasto fisico ({IT[enhPc]} ascendente, {IT_FLAT[enhPc]} discendente · {(midiFreq(48 + enhPc)).toFixed(1)} Hz all’ottava 3).
          </div>
        </div>
      </section>

      {/* 1.4 & 1.5 & 1.6 */}
      <section className="sec-block" id="m1-4">
        <div className="sec-head">
          <p className="eyebrow">01.4 · TRASPOSIZIONE & LISTEN INTENSELY</p>
          <h3 className="sec-title">Chitarra Traspositrice & Ascolto Profondo</h3>
          <p className="sec-spec">C4 scritto = C3 reale (130,8 Hz) · Listen Intensely · Ascolto Profondo</p>
        </div>
        <div className="panel">
          <div className="row">
            <button type="button" className="btn-sec" onClick={() => audioEngine.playTone(60, 0, 0.8)}>
              <PixelIcon name="headphones" />
              <span>Do4 Reale (Pianoforte · 261,6 Hz)</span>
            </button>
            <button type="button" className="btn-primary" onClick={() => audioEngine.playTone(48, 0, 0.9)}>
              <PixelIcon name="play" />
              <span>Do3 Suonato su Chitarra (130,8 Hz)</span>
            </button>
          </div>
          <div className="row" style={{ marginTop: '12px' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                const s = Math.floor(Math.random() * 6);
                const f = Math.floor(Math.random() * 13);
                const m = GUITAR_TUNINGS['Standard · E A D G B E'][s] + f;
                audioEngine.playTone(m, 0, 2.8);
                setListenReadout(`Ascolta in silenzio: ${IT[m % 12]} (${EN[m % 12]}) — ${s + 1}ª corda, tasto ${f} (${midiFreq(m).toFixed(1)} Hz). Che atmosfera evoca?`);
              }}
            >
              <PixelIcon name="headphones" />
              <span>Listen Intensely: Nota Casuale</span>
            </button>
            <span className="mono-inline">{listenReadout}</span>
          </div>
        </div>
      </section>

      {/* UX Hints */}
      <section className="sec-block" id="m1-hints">
        <div className="sec-head">
          <p className="eyebrow">01.5 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Pop-up di Approfondimento & Brani di Riferimento</h3>
        </div>
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m1h1')}>
            <p className="dev-eye">UX HINT 01 · FISICA</p>
            <h4 className="dev-title">Il Monocordo di Pitagora e il 12° Tasto</h4>
            <p className="dev-meta">Rapporto 2:1 e dimezzamento della corda vibrante</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m1h2')}>
            <p className="dev-eye">UX HINT 02 · MATEMATICA</p>
            <h4 className="dev-title">La Radice 12ª di 2 (¹²√2)</h4>
            <p className="dev-meta">Perché il temperamento equabile divide l’ottava in 12 passi</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m1h3')}>
            <p className="dev-eye">UX HINT 03 · LETTURA</p>
            <h4 className="dev-title">La Chitarra che "Inganna" il Pentagramma</h4>
            <p className="dev-meta">Differenza fisica tra C4 scritto e C3 suonato</p>
          </button>
        </div>
        <SongHintsGrid modIndex={1} />
      </section>

      {/* Quizzes */}
      <section className="sec-block" id="m1-quiz">
        <div className="sec-head">
          <p className="eyebrow">01.6 · VERIFICA & PRATICA</p>
          <h3 className="sec-title">Quiz Teorico & Localizzazione sul Manico</h3>
        </div>
        <QuizRunner quizId="m1-theory" modIndex={1} title="Teoria Modulo 01" totalQuestions={4} generateQuestion={genTheoryQuiz} />
        <QuizRunner quizId="m1-fret" modIndex={1} title="Mappa Manico" totalQuestions={5} generateQuestion={genFretQuiz} />
      </section>
    </div>
  );
};
