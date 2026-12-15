import React, { useEffect } from 'react';
import { useProgress } from '../../context/ProgressContext';
import { MODULES_META } from '../../data/theory';
import { PixelIcon } from '../ui/PixelIcon';

interface BookmarksModalProps {
  open: boolean;
  onClose: () => void;
  onSelectModule: (idx: number) => void;
}

export const BookmarksModal: React.FC<BookmarksModalProps> = ({ open, onClose, onSelectModule }) => {
  const { state, toggleBookmark } = useProgress();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookmarks-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <div className="modal-head">
          <div>
            <p className="eyebrow">SEGNALIBRI SALVATI</p>
            <h3 className="sec-title" id="bookmarks-modal-title">
              Moduli & Lezioni Preferite
            </h3>
          </div>
          <button type="button" className="btn-sec" onClick={onClose}>
            CHIUDI (ESC)
          </button>
        </div>

        {state.bookmarks.length === 0 ? (
          <div className="callout">
            Nessun segnalibro salvato. Usa il pulsante <strong>Salva nei segnalibri</strong> in alto dentro qualsiasi modulo per ritrovarlo subito qui.
          </div>
        ) : (
          <div className="search-results">
            {state.bookmarks.map((modIdx) => {
              const meta = MODULES_META[modIdx];
              if (!meta) return null;
              return (
                <div key={modIdx} className="search-item" style={{ cursor: 'default' }}>
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: 0,
                      textAlign: 'left',
                      cursor: 'pointer',
                      flex: 1,
                      padding: 0,
                    }}
                    onClick={() => {
                      onSelectModule(modIdx);
                      onClose();
                    }}
                  >
                    <span className="kbd-tag" style={{ marginRight: '8px' }}>
                      {meta.code}
                    </span>
                    <strong>{meta.title}</strong>
                  </button>
                  <button
                    type="button"
                    className="btn-sec"
                    style={{ minHeight: '36px', padding: '4px 10px' }}
                    onClick={() => toggleBookmark(modIdx)}
                  >
                    <PixelIcon name="bookmark" />
                    <span>Rimuovi</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
