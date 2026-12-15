import React from 'react';
import { REAL_SONGS_BY_MODULE } from '../../data/theory';
import { PixelIcon } from '../ui/PixelIcon';

interface SongHintsGridProps {
  modIndex: number;
}

export const SongHintsGrid: React.FC<SongHintsGridProps> = ({ modIndex }) => {
  const songs = REAL_SONGS_BY_MODULE[modIndex];
  if (!songs || songs.length === 0) return null;

  return (
    <div style={{ marginTop: '18px' }}>
      <p className="eyebrow" style={{ marginBottom: '8px' }}>
        ESEMPI REALI IN BRANI FAMOSI · MODULO {String(modIndex).padStart(2, '0')}
      </p>
      <div className="dev-grid">
        {songs.map((song, idx) => (
          <div key={idx} className="dev-card">
            <div className="row" style={{ margin: 0, gap: '10px' }}>
              <span className="ico-slot">
                <PixelIcon name="headphones" />
              </span>
              <span className="dev-eye">{song.tag}</span>
            </div>
            <p className="dev-title">{song.title}</p>
            <p className="dev-meta">{song.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
