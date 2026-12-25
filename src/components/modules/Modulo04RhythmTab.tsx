import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { EN, GUITAR_TUNINGS } from '../../data/theory';
import { QuizQuestion } from '../../types/music';
import { QuizRunner } from '../music/QuizRunner';
import { SongHintsGrid } from '../music/SongHintsGrid';
import { TabPlayer } from '../music/TabPlayer';
import { Lesson } from '../ui/Lesson';
import { PixelIcon } from '../ui/PixelIcon';

interface Modulo04Props {
  onOpenHint: (id: string) => void;
}

const METER_BEATS: Record<'4/4' | '3/4' | '6/8', boolean[]> = {
  '4/4': [true, false, false, false],
  '3/4': [true, false, false],
  '6/8': [true, false, false, true, false, false],
};

interface BarPart {
  sym: string;
  val: number;
  label: string;
}

const HARM_INFO: Record<'12' | '7' | '5' | 'pinch', { title: string; ratio: string; nodes: number[]; desc: string; freqMul: number }> = {
  '12': {
    title: 'Armonico Naturale al 12° Tasto (2ª Armonica)',
    ratio: '1/2 della corda · +12 semitoni (1 Ottava)',
    nodes: [50],
    freqMul: 2,
    desc: 'Sfiorando esattamente sopra la barretta metallica del 12° tasto azzeri l’onda fondamentale lasciando vibrare le due metà simmetriche.',
  },
  '7': {
    title: 'Armonico Naturale al 7° Tasto (3ª Armonica)',
    ratio: '1/3 della corda · +19 semitoni (Ottava + Quinta)',
    nodes: [33.3, 66.7],
    freqMul: 3,
    desc: 'Dividendo la corda in 3 parti uguali (7° e 19° tasto), ottieni un suono cristallino una quinta sopra l’ottava.',
  },
  '5': {
    title: 'Armonico Naturale al 5° Tasto (4ª Armonica)',
    ratio: '1/4 della corda · +24 semitoni (2 Ottave)',
    nodes: [25, 50, 75],
    freqMul: 4,
    desc: 'Il nodo a un quarto della corda produce una doppia ottava acuta, molto usata per accordature a orecchio e campanelli.',
  },
  pinch: {
    title: 'Pinch Harmonic (Armonico Artificiale con il Plettro)',
    ratio: 'Nodo mobile sulla mano destra · Overdrive / Metal',
    nodes: [82],
    freqMul: 2.5,
    desc: 'Il pollice della mano destra sfiora la corda un istante dopo l’attacco del plettro creando un nodo artificiale vicino ai pickup.',
  },
};

export const Modulo04RhythmTab: React.FC<Modulo04Props> = ({ onOpenHint }) => {
  const [bpm, setBpm] = useState<number>(100);
  const [meter, setMeter] = useState<'4/4' | '3/4' | '6/8'>('4/4');
  const [accents, setAccents] = useState<boolean[]>(METER_BEATS['4/4']);
  const [metroOn, setMetroOn] = useState<boolean>(false);
  const [activeBeat, setActiveBeat] = useState<number>(-1);
  const [barParts, setBarParts] = useState<BarPart[]>([
    { sym: '♩', val: 1, label: 'Semiminima' },
    { sym: '♪', val: 0.5, label: 'Croma' },
    { sym: '♪', val: 0.5, label: 'Croma' },
    { sym: '♩.', val: 1.5, label: 'Semiminima puntata' },
    { sym: '♪', val: 0.5, label: 'Croma' },
  ]);
  const [harmMode, setHarmMode] = useState<'12' | '7' | '5' | 'pinch'>('12');

  const metroTimerRef = useRef<number | null>(null);
  const uiTimersRef = useRef<number[]>([]);
  const nextTickRef = useRef<number>(0);
  const stepCursorRef = useRef<number>(0);

  useEffect(() => {
    setAccents(METER_BEATS[meter]);
    setActiveBeat(-1);
    stepCursorRef.current = 0;
  }, [meter]);

  useEffect(() => {
    if (!metroOn) {
      if (metroTimerRef.current !== null) {
        window.clearTimeout(metroTimerRef.current);
        metroTimerRef.current = null;
      }
      setActiveBeat(-1);
      return;
    }

    const ac = audioEngine.ensureContext();
    nextTickRef.current = ac.currentTime + 0.04;
    stepCursorRef.current = 0;

    const beatSec = meter === '6/8' ? (60 / bpm) / 2 : 60 / bpm;

    const scheduler = () => {
      const now = ac.currentTime;
      while (nextTickRef.current < now + 0.1) {
        const idx = stepCursorRef.current % accents.length;
        const when = Math.max(0, nextTickRef.current - now);
        audioEngine.playClick(accents[idx], when);
        const uiMs = when * 1000;
        const uiId = window.setTimeout(() => setActiveBeat(idx), uiMs);
        uiTimersRef.current.push(uiId);
        nextTickRef.current += beatSec;
        stepCursorRef.current += 1;
      }
      metroTimerRef.current = window.setTimeout(scheduler, 25);
    };

    scheduler();
    return () => {
      if (metroTimerRef.current !== null) {
        window.clearTimeout(metroTimerRef.current);
        metroTimerRef.current = null;
      }
      uiTimersRef.current.forEach((id) => window.clearTimeout(id));
      uiTimersRef.current = [];
    };
  }, [metroOn, bpm, meter, accents]);

  const barSum = barParts.reduce((a, b) => a + b.val, 0);

  const playBarSequence = () => {
    const beatSec = 60 / bpm;
    let offset = 0;
    barParts.forEach((p, idx) => {
      audioEngine.playTone(idx === 0 ? 52 : 48, offset, Math.max(0.18, p.val * beatSec * 0.85), { forceSound: true });
      offset += p.val * beatSec;
    });
  };

  const genTabRhythmQuiz = (): QuizQuestion => {
    const pool: QuizQuestion[] = [
      {
        prompt: 'Quanto vale una Semiminima puntata (♩.) in un tempo di 4/4?',
        opts: [
          { v: 'a', l: '1,5 battiti (1 battito + metà = 3 crome)' },
          { v: 'b', l: '2 battiti esatti' },
          { v: 'c', l: '0,75 battiti' },
          { v: 'd', l: '3 battiti' },
        ],
        ans: 'a',
        explain: 'Il punto di valore aggiunge sempre metà della durata della nota originale: 1 + 0,5 = 1,5 battiti.',
      },
      {
        prompt: 'Nella tablatura per chitarra (TAB), quale corda corrisponde alla riga PIÙ IN ALTO?',
        opts: [
          { v: 'a', l: 'La 1ª corda (Mi cantino · corda più acuta)' },
          { v: 'b', l: 'La 6ª corda (Mi basso · corda più grave)' },
          { v: 'c', l: 'La 3ª corda (Sol)' },
          { v: 'd', l: 'Dipende dalla chiave di lettura' },
        ],
        ans: 'a',
        explain: 'Guardando il manico dall’alto verso il basso mentre suoni, la riga superiore della TAB rappresenta il Mi cantino.',
      },
      {
        prompt: 'Su quale tasto della corda a vuoto risuona la 3ª armonica (Ottava + Quinta)?',
        opts: [
          { v: 'a', l: '7° tasto (e 19° tasto)' },
          { v: 'b', l: '12° tasto' },
          { v: 'c', l: '3° tasto' },
          { v: 'd', l: '9° tasto' },
        ],
        ans: 'a',
        explain: 'Il 7° tasto divide la corda in 1/3, generando la 3ª armonica (+19 semitoni rispetto alla corda a vuoto).',
      },
      {
        prompt: 'Cosa indica la notazione "7p5" in una tablatura?',
        opts: [
          { v: 'a', l: 'Pull-Off dal 7° al 5° tasto' },
          { v: 'b', l: 'Palm Mute sul 7° e 5° tasto' },
          { v: 'c', l: 'Pre-bend dal 7° al 5° tasto' },
          { v: 'd', l: 'Pinch harmonic ripetuto 5 volte' },
        ],
        ans: 'a',
        explain: '"p" indica il Pull-Off: si pizzica il 7° tasto e si tira la corda verso il basso per far risuonare il 5° già premuto.',
      },
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const genArticulationEarQuiz = (): QuizQuestion => {
    const std = GUITAR_TUNINGS['Standard · E A D G B E'];
    const scenarios = [
      {
        id: 'b',
        label: 'Bend (salita progressiva di tensione)',
        play: () => audioEngine.playTone(std[2] + 7, 0, 1.0, { art: 'b', toMidi: std[2] + 9, forceSound: true }),
        exp: 'Il pitch sale in modo continuo partendo dalla nota di partenza fino al +1 tono.',
      },
      {
        id: 'pb',
        label: 'Pre-Bend & Release (parte già tirato e scende)',
        play: () => audioEngine.playTone(std[2] + 9, 0, 1.0, { art: 'pb', toMidi: std[2] + 7, forceSound: true }),
        exp: 'La nota nasce già all’altezza superiore e rilascia verso il basso.',
      },
      {
        id: 'pm',
        label: 'Palm Mute (smorzato al ponte)',
        play: () => {
          audioEngine.playTone(std[5], 0, 0.25, { art: 'pm', forceSound: true });
          audioEngine.playTone(std[5], 0.26, 0.25, { art: 'pm', forceSound: true });
          audioEngine.playTone(std[5] + 3, 0.52, 0.28, { art: 'pm', forceSound: true });
        },
        exp: 'Attacco percussivo sulle frequenze medie con decadimento rapido e tagliato sulle acute.',
      },
      {
        id: 'nh',
        label: 'Armonico Naturale ⟨12⟩',
        play: () => audioEngine.playTone(std[2] + 12, 0, 1.3, { art: 'nh', forceSound: true }),
        exp: 'Timbro puro simile a una campana privo della fondamentale grave.',
      },
    ];
    const sc = scenarios[Math.floor(Math.random() * scenarios.length)];
    return {
      prompt: 'Ascolta l’esempio audio e riconosci quale articolazione chitarristica viene eseguita:',
      audioLabel: 'Riascolta articolazione',
      audio: sc.play,
      opts: scenarios.map((x) => ({ v: x.id, l: x.label })),
      ans: sc.id,
      explain: sc.exp,
    };
  };

  const harm = HARM_INFO[harmMode];

  return (
    <div>
      <div className="mod-header">
        <div>
          <p className="eyebrow">MODULO 04 · RITMO, TAB & ARTICOLAZIONI</p>
          <h2 className="mod-title">Ritmo Base, Tablatura e Articolazioni Espressive</h2>
          <p className="mod-desc">
            Valori ritmici e note puntate, costruttore misure, TAB Player a 6/7/8 corde con articolazioni sintetizzate e fisica degli armonici.
          </p>
        </div>
      </div>

      {/* 4.1 Metronome & Measure Builder */}
      <section className="sec-block" id="m4-1">
        <div className="sec-head">
          <p className="eyebrow">04.1 · RITMO E METRONOMO</p>
          <h3 className="sec-title">Suddivisione Binaria, Punto di Valore, Legature e Metri (4/4, 3/4, 6/8)</h3>
          <p className="sec-spec">Clock preciso basato su Web Audio · Accenti personalizzabili cliccando ogni battito</p>
        </div>
        <Lesson id="m04-1" />
        <div className="panel">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ margin: 0 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setMetroOn((v) => !v)}
              >
                <PixelIcon name={metroOn ? 'stop' : 'metronome'} />
                <span>{metroOn ? 'Ferma Metronomo' : 'Avvia Metronomo'}</span>
              </button>

              <label className="ctrl-lbl">
                <span>Metro</span>
                <select className="gt-select" value={meter} onChange={(e) => setMeter(e.target.value as '4/4' | '3/4' | '6/8')}>
                  <option value="4/4">4/4 (Quaternario)</option>
                  <option value="3/4">3/4 (Valzer)</option>
                  <option value="6/8">6/8 (Composto binario)</option>
                </select>
              </label>

              <label className="ctrl-lbl tabular-nums">
                <span>BPM: {bpm}</span>
                <input
                  type="range"
                  className="gt-range"
                  min={50}
                  max={180}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                />
              </label>
            </div>

            <div className="row" style={{ margin: 0 }}>
              {accents.map((acc, i) => (
                <button
                  key={i}
                  type="button"
                  className={`beat-btn${acc ? ' acc' : ''}${activeBeat === i ? ' pulse' : ''}`}
                  onClick={() => setAccents((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
                  aria-label={`Battito ${i + 1} ${acc ? 'accentato' : 'normale'}`}
                >
                  <span>{i + 1}</span>
                  <small style={{ fontSize: '9px' }}>{acc ? 'ACC' : '·'}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginTop: '14px' }}>
            <p className="eyebrow">COSTRUTTORE MISURA 4/4 (TOTALE TARGET = 4.0 BATTITI)</p>
            <div className="row">
              {[
                { sym: '𝅗𝅥', val: 2, label: 'Minima (2)' },
                { sym: '♩.', val: 1.5, label: 'Semiminima punt. (1.5)' },
                { sym: '♩', val: 1, label: 'Semiminima (1)' },
                { sym: '♪', val: 0.5, label: 'Croma (0.5)' },
                { sym: '♬', val: 0.25, label: 'Semicroma (0.25)' },
              ].map((fig) => (
                <button
                  key={fig.label}
                  type="button"
                  className="btn-sec"
                  onClick={() => setBarParts((prev) => [...prev, fig])}
                >
                  <PixelIcon name="add" />
                  <span>{fig.label}</span>
                </button>
              ))}
              <button type="button" className="btn-sec" onClick={() => setBarParts([])}>
                Svuota
              </button>
              <button type="button" className="btn-primary" disabled={barParts.length === 0} onClick={playBarSequence}>
                <PixelIcon name="play" />
                <span>Ascolta misura</span>
              </button>
            </div>

            <div className="row">
              {barParts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn-sec"
                  onClick={() => setBarParts((prev) => prev.filter((_, i) => i !== idx))}
                  title="Clicca per rimuovere"
                >
                  <span>
                    {p.sym} ({p.val}) ×
                  </span>
                </button>
              ))}
            </div>

            <div className={`callout${barSum > 4 ? ' amber' : ''}`}>
              <strong style={{ color: barSum === 4 ? 'var(--ok)' : barSum > 4 ? 'var(--bad)' : 'var(--cobalt)' }}>
                {barSum === 4 ? '✓ Misura 4/4 completa (4.0 / 4.0 battiti)' : barSum > 4 ? `▲ Misura in eccesso (${barSum.toFixed(2)} / 4.0)` : `In costruzione: ${barSum.toFixed(2)} / 4.0 battiti`}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* 4.2 Interactive TAB Player */}
      <section className="sec-block" id="m4-2">
        <div className="sec-head">
          <p className="eyebrow">04.2 · TAB PLAYER & ARTICOLAZIONI ESPRESSIVE</p>
          <h3 className="sec-title">Lettura TAB (6/7/8 Corde) & Interactive Articulation Studio</h3>
          <p className="sec-spec">Playhead sincronizzato · Loop, Step Back/Forward, Editing tasto e articolazione in tempo reale</p>
        </div>
        <Lesson id="m04-2" />
        <TabPlayer initialPresetId="legato-slide" />
      </section>

      {/* 4.3 Harmonics */}
      <section className="sec-block" id="m4-3">
        <div className="sec-head">
          <p className="eyebrow">04.3 · FISICA DEGLI ARMONICI</p>
          <h3 className="sec-title">Nodi Fisici sulla Corda (12°, 7°, 5° Tasto) e Pinch Harmonics</h3>
          <p className="sec-spec">Onde stazionarie e divisione armonica della lunghezza vibrante</p>
        </div>
        <Lesson id="m04-3" />
        <div className="panel">
          <div className="row">
            {(
              [
                ['12', '12° Tasto (1/2 · 2ª Arm.)'],
                ['7', '7° Tasto (1/3 · 3ª Arm.)'],
                ['5', '5° Tasto (1/4 · 4ª Arm.)'],
                ['pinch', 'Pinch Harmonic'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`btn-sec${harmMode === k ? ' on' : ''}`}
                onClick={() => {
                  setHarmMode(k);
                  const openG = 55;
                  if (k === '12') audioEngine.playTone(openG + 12, 0, 1.3, { art: 'nh' });
                  else if (k === '7') audioEngine.playTone(openG + 19, 0, 1.3, { art: 'nh' });
                  else if (k === '5') audioEngine.playTone(openG + 24, 0, 1.3, { art: 'nh' });
                  else audioEngine.playTone(openG + 17, 0, 1.1, { art: 'ah' });
                }}
              >
                <PixelIcon name="music-note" inverted={harmMode === k} />
                <span>{lbl}</span>
              </button>
            ))}
          </div>

          <div className="harm-string" role="img" aria-label={harm.title}>
            <div className="harm-wire" />
            <svg className="harm-wave" viewBox="0 0 600 52" preserveAspectRatio="none">
              <path
                d={
                  harmMode === '12'
                    ? 'M0,26 Q150,2 300,26 Q450,50 600,26'
                    : harmMode === '7'
                    ? 'M0,26 Q100,2 200,26 Q300,50 400,26 Q500,2 600,26'
                    : harmMode === '5'
                    ? 'M0,26 Q75,2 150,26 Q225,50 300,26 Q375,2 450,26 Q525,50 600,26'
                    : 'M0,26 Q240,6 490,26 Q545,46 600,26'
                }
                fill="none"
                stroke="#F04B23"
                strokeWidth="2.5"
              />
            </svg>
            {harm.nodes.map((pct, i) => (
              <div key={i} className="harm-node" style={{ left: `${pct}%` }} title={`Nodo ${pct}%`} />
            ))}
          </div>

          <div className="callout">
            <strong>{harm.title}</strong> ({harm.ratio}) — {harm.desc}
          </div>
        </div>
      </section>

      {/* UX Hints */}
      <section className="sec-block" id="m4-hints">
        <div className="sec-head">
          <p className="eyebrow">04.4 · UX HINTS & BRANI REALI</p>
          <h3 className="sec-title">Punti Fantasma, Storia della TAB & Brani di Riferimento</h3>
        </div>
        <div className="dev-grid">
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m4h1')}>
            <p className="dev-eye">UX HINT 01 · ONDE STAZIONARIE</p>
            <h4 className="dev-title">I "Punti Fantasma" di Joseph Sauveur</h4>
            <p className="dev-meta">Perché sul nodo la corda resta fisicamente ferma</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m4h2')}>
            <p className="dev-eye">UX HINT 02 · STORIA</p>
            <h4 className="dev-title">La Tablatura è più antica del Pentagramma</h4>
            <p className="dev-meta">Dal liuto rinascimentale al rock moderno</p>
          </button>
          <button type="button" className="dev-card interactive" onClick={() => onOpenHint('m4h3')}>
            <p className="dev-eye">UX HINT 03 · FISICA DEL BEND</p>
            <h4 className="dev-title">Frequenza e Tensione (f ∝ √T)</h4>
            <p className="dev-meta">Come il bending cambia la tensione della corda</p>
          </button>
        </div>
        <SongHintsGrid modIndex={4} />
      </section>

      {/* Quizzes */}
      <section className="sec-block" id="m4-quiz">
        <div className="sec-head">
          <p className="eyebrow">04.5 · VERIFICA & PRATICA</p>
          <h3 className="sec-title">TAB & Rhythm Quiz + Articulation Ear Training</h3>
        </div>
        <QuizRunner quizId="m4-tab" modIndex={4} title="Ritmo & TAB" totalQuestions={4} generateQuestion={genTabRhythmQuiz} />
        <QuizRunner quizId="m4-art" modIndex={4} title="Articolazioni" totalQuestions={4} generateQuestion={genArticulationEarQuiz} />
      </section>
    </div>
  );
};
