import React from 'react';
import { CIRCLE_KEYS } from '../../data/theory';

interface CircleOfFifthsProps {
  selectedIdx: number;
  onSelect: (idx: number) => void;
}

export const CircleOfFifths: React.FC<CircleOfFifthsProps> = ({ selectedIdx, onSelect }) => {
  const cx = 180;
  const cy = 180;
  const rOut = 152;
  const rMid = 104;
  const rIn = 62;

  const arcPath = (r1: number, r2: number, a1: number, a2: number) => {
    const p = (r: number, a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const [x1, y1] = p(r2, a1);
    const [x2, y2] = p(r2, a2);
    const [x3, y3] = p(r1, a2);
    const [x4, y4] = p(r1, a1);
    return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r2},${r2} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} A${r1},${r1} 0 0,0 ${x4.toFixed(1)},${y4.toFixed(1)} Z`;
  };

  const active = CIRCLE_KEYS[selectedIdx];

  return (
    <svg viewBox="0 0 360 360" width="100%" style={{ maxWidth: '360px', display: 'block' }} role="img" aria-label="Circolo delle Quinte interattivo">
      {CIRCLE_KEYS.map((k, i) => {
        const a1 = (i * 30 - 105) * (Math.PI / 180);
        const a2 = ((i + 1) * 30 - 105) * (Math.PI / 180);
        const am = (a1 + a2) / 2;
        const isSel = i === selectedIdx;
        const tx1 = cx + 128 * Math.cos(am);
        const ty1 = cy + 128 * Math.sin(am);
        const tx2 = cx + 83 * Math.cos(am);
        const ty2 = cy + 83 * Math.sin(am);

        return (
          <g key={k.majEn} style={{ cursor: 'pointer' }} onClick={() => onSelect(i)}>
            <path d={arcPath(rMid, rOut, a1, a2)} fill={isSel ? '#F04B23' : '#F7F5F0'} stroke="#1D1C1A" strokeWidth="1.5" />
            <path d={arcPath(rIn, rMid, a1, a2)} fill={isSel ? '#27548A' : '#E9E6E0'} stroke="#1D1C1A" strokeWidth="1.2" />
            <text
              x={tx1}
              y={ty1 + 4}
              textAnchor="middle"
              fontSize="12"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              fill="#1D1C1A"
              pointerEvents="none"
            >
              {k.majEn}
            </text>
            <text
              x={tx2}
              y={ty2 + 4}
              textAnchor="middle"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
              fill={isSel ? '#F7F5F0' : '#5A5853'}
              pointerEvents="none"
            >
              {k.minEn}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={rIn - 3} fill="#1D1C1A" />
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="13" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fill="#F04B23">
        {active.maj}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#F7F5F0">
        rel. {active.min}
      </text>
    </svg>
  );
};
