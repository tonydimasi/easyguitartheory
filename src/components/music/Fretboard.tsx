import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { EN, GUITAR_TUNINGS, IT } from '../../data/theory';
import { BoardBeam, FretHighlightMap } from '../../types/music';

interface FretboardProps {
  strings?: number[];
  maxFret?: number;
  highlights?: FretHighlightMap;
  leftHanded?: boolean;
  beam?: BoardBeam | null;
  label?: string;
  silentOnClick?: boolean;
  /** Tasti (da, a) da evidenziare come zona della posizione */
  zone?: [number, number] | null;
  /** Barré: tasto e corde coperte (indici, 0 = 1ª corda) */
  barre?: { fret: number; from: number; to: number } | null;
  onCellClick?: (stringIdx: number, fret: number, midi: number) => void;
}

export const Fretboard: React.FC<FretboardProps> = ({
  strings = GUITAR_TUNINGS['Standard · E A D G B E'],
  maxFret = 15,
  highlights = {},
  leftHanded = false,
  beam = null,
  label = 'Manico interattivo',
  silentOnClick = false,
  zone = null,
  barre = null,
  onCellClick,
}) => {
  const nStr = strings.length;
  const wrapRef = useRef<HTMLDivElement>(null);
  const zFrom = zone ? zone[0] : -1;
  const zTo = zone ? zone[1] : -1;

  // Da telefono il manico non entra nello schermo: lo facciamo scorrere fino alla posizione scelta.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || zFrom < 0) return;
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    if (wrap.scrollWidth <= wrap.clientWidth) return;
    const cells = wrap.querySelectorAll<HTMLElement>('.str:first-child .cell.zone');
    if (!cells.length) return;
    const lefts = Array.from(cells).map((c) => c.offsetLeft);
    const rights = Array.from(cells).map((c) => c.offsetLeft + c.offsetWidth);
    const mid = (Math.min(...lefts) + Math.max(...rights)) / 2;
    // 64 px a sinistra sono occupati dai nomi delle corde, che restano fissi
    wrap.scrollTo({ left: Math.max(0, mid - 64 - (wrap.clientWidth - 64) / 2), behavior: 'smooth' });
  }, [zFrom, zTo, leftHanded]);

  const height = nStr * 42;

  const getBeamX = (f: number) => {
    if (f === 0) return 64 + 28;
    const fretW = (1000 - 64 - 56) / maxFret;
    return 64 + 56 + (f - 0.5) * fretW;
  };

  return (
    <>
      <div className="board-wrap" role="region" aria-label={label} ref={wrapRef}>
        <div className="board">
          {strings.map((openMidi, s) => {
            const wireThick = Math.min(3.4, 1.2 + (s / Math.max(1, nStr - 1)) * 1.8);
            return (
              <div key={s} className={`str${leftHanded ? ' mirror' : ''}`}>
                <div className="lbl">
                  {EN[openMidi % 12]}
                  <small>{IT[openMidi % 12]}</small>
                </div>
                {Array.from({ length: maxFret + 1 }, (_, f) => {
                  const key = `${s}-${f}`;
                  const hl = highlights[key];
                  const midi = openMidi + f;
                  return (
                    <button
                      key={f}
                      type="button"
                      className={`cell${f === 0 ? ' open' : ''}${zone && f >= zone[0] && f <= zone[1] ? ' zone' : ''}${
                        barre && f === barre.fret && s >= barre.from && s <= barre.to
                          ? ` barre${s === barre.from ? ' barre-top' : ''}${s === barre.to ? ' barre-bottom' : ''}`
                          : ''
                      }`}
                      aria-label={`Corda ${s + 1} (${EN[openMidi % 12]}), tasto ${f}`}
                      onClick={() => {
                        if (!silentOnClick) {
                          audioEngine.playTone(midi, 0, 0.9);
                        }
                        onCellClick?.(s, f, midi);
                      }}
                    >
                      <span className="wire" style={{ height: `${wireThick.toFixed(1)}px` }} />
                      {hl && hl.txt !== undefined && (
                        <span className={`dot ${hl.cls}${hl.ring ? ` ring-${hl.ring}` : ''}${hl.pulse ? ' pulse' : ''}`}>{hl.txt}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}

          {beam && (
            <svg
              className="board-svg-overlay"
              viewBox={`0 0 1000 ${height}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                x1={getBeamX(beam.f1)}
                y1={beam.s1 * 42 + 21}
                x2={getBeamX(beam.f2)}
                y2={beam.s2 * 42 + 21}
                stroke="#F04B23"
                strokeWidth="4"
                strokeDasharray="7 5"
              />
              <circle cx={getBeamX(beam.f1)} cy={beam.s1 * 42 + 21} r="6" fill="#F04B23" />
              <circle cx={getBeamX(beam.f2)} cy={beam.s2 * 42 + 21} r="6" fill="#27548A" />
            </svg>
          )}

          <div className={`marks${leftHanded ? ' mirror' : ''}`}>
            <div />
            {Array.from({ length: maxFret + 1 }, (_, f) => (
              <div key={`dot-${f}`} className="fn">
                {[3, 5, 7, 9, 15, 17, 19, 21].includes(f) ? <i /> : f === 12 || f === 24 ? <><i /><i /></> : null}
              </div>
            ))}
          </div>

          <div className={`marks${leftHanded ? ' mirror' : ''}`}>
            <div />
            {Array.from({ length: maxFret + 1 }, (_, f) => (
              <div key={`num-${f}`} className="fn tabular-nums">
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="board-hint" aria-hidden="true">Scorri il manico di lato per vedere tutti i tasti</p>
    </>
  );
};
