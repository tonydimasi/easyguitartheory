import React from 'react';
import { audioEngine } from '../../audio/audioEngine';

const SHARP_STEPS = [10, 7, 11, 8, 5, 9, 6];
const FLAT_STEPS = [6, 9, 5, 8, 4, 7, 3];

export interface StaffNoteMarker {
  step: number;
  label?: string;
  midi?: number;
}

interface StaffNotationProps {
  clef?: 'treble' | 'treble8' | 'bass' | 'perc';
  keyType?: 'none' | 'sharp' | 'flat';
  keyCount?: number;
  notes?: StaffNoteMarker[];
  width?: number;
}

export const StaffNotation: React.FC<StaffNotationProps> = ({
  clef = 'treble',
  keyType = 'none',
  keyCount = 0,
  notes = [],
  width = 520,
}) => {
  const height = 148;
  const lineY = (step: number) => 104 - step * 6;
  const accX0 = 86;

  return (
    <div className="staff-box">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        style={{ maxWidth: `${width}px`, display: 'block' }}
        role="img"
        aria-label="Pentagramma musicale interattivo"
      >
        {[2, 4, 6, 8, 10].map((st) => (
          <line key={st} x1={20} y1={lineY(st)} x2={width - 20} y2={lineY(st)} stroke="#1D1C1A" strokeWidth="1.5" />
        ))}

        {clef === 'treble' || clef === 'treble8' ? (
          <g>
            <text x="26" y="96" fontSize="62" fontFamily="serif" fill="#1D1C1A">
              𝄞
            </text>
            {clef === 'treble8' && (
              <text x="41" y="122" fontSize="13" fontFamily="IBM Plex Mono, monospace" fontWeight="700" fill="#F04B23">
                8vb
              </text>
            )}
          </g>
        ) : clef === 'bass' ? (
          <text x="26" y="88" fontSize="54" fontFamily="serif" fill="#1D1C1A">
            𝄢
          </text>
        ) : (
          <g>
            <rect x="34" y="60" width="6" height="36" fill="#1D1C1A" />
            <rect x="44" y="60" width="6" height="36" fill="#1D1C1A" />
          </g>
        )}

        {keyType === 'sharp' &&
          Array.from({ length: keyCount }, (_, i) => (
            <text
              key={`s-${i}`}
              x={accX0 + i * 16}
              y={lineY(SHARP_STEPS[i]) + 6}
              fontSize="20"
              fontWeight="700"
              fill="#F04B23"
            >
              ♯
            </text>
          ))}

        {keyType === 'flat' &&
          Array.from({ length: keyCount }, (_, i) => (
            <text
              key={`f-${i}`}
              x={accX0 + i * 16}
              y={lineY(FLAT_STEPS[i]) + 5}
              fontSize="20"
              fontWeight="700"
              fill="#27548A"
            >
              ♭
            </text>
          ))}

        {notes.map((n, idx) => {
          const nx = accX0 + keyCount * 16 + 38 + idx * 54;
          const ny = lineY(n.step);
          const needLowLedger = n.step <= 0;
          const needHighLedger = n.step >= 12;
          return (
            <g
              key={idx}
              style={{ cursor: n.midi ? 'pointer' : 'default' }}
              onClick={() => {
                if (n.midi !== undefined) {
                  audioEngine.playTone(n.midi, 0, 0.9);
                }
              }}
            >
              {needLowLedger && <line x1={nx - 14} y1={lineY(0)} x2={nx + 14} y2={lineY(0)} stroke="#1D1C1A" strokeWidth="1.8" />}
              {needHighLedger && <line x1={nx - 14} y1={lineY(12)} x2={nx + 14} y2={lineY(12)} stroke="#1D1C1A" strokeWidth="1.8" />}
              <ellipse cx={nx} cy={ny} rx={9.5} ry={6.8} transform={`rotate(-18 ${nx} ${ny})`} fill="#F04B23" stroke="#1D1C1A" strokeWidth="1.5" />
              <line x1={nx + 8} y1={ny} x2={nx + 8} y2={ny - 34} stroke="#1D1C1A" strokeWidth="1.8" />
              {n.label && (
                <text x={nx} y={136} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="700" fill="#1D1C1A">
                  {n.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
