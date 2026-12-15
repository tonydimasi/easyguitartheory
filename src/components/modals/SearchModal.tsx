import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SEARCH_INDEX } from '../../data/theory';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (modIndex: number, sectionId?: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, onSelect }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.clearTimeout(id);
        window.removeEventListener('keydown', onKey);
      };
    }
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX;
    return SEARCH_INDEX.filter(
      (item) => item.title.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <div className="modal-head">
          <div>
            <p className="eyebrow">RICERCA RAPIDA</p>
            <h3 className="sec-title" id="search-modal-title">
              Salta a un argomento o modulo (00–09)
            </h3>
          </div>
          <button type="button" className="btn-sec" onClick={onClose}>
            CHIUDI (ESC)
          </button>
        </div>

        <input
          ref={inputRef}
          type="search"
          className="gt-input"
          style={{ width: '100%' }}
          placeholder="Cerca: CAGED, Dorico, Poliritmi, Shell Voicing, Tritono, Enarmonia..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="search-results">
          {results.length === 0 ? (
            <p className="sec-spec" style={{ padding: '12px 4px' }}>
              Nessun risultato trovato per "{query}".
            </p>
          ) : (
            results.map((item, idx) => (
              <button
                key={`${item.mod}-${idx}`}
                type="button"
                className="search-item"
                onClick={() => {
                  onSelect(item.mod, item.sec);
                  onClose();
                }}
              >
                <span style={{ fontWeight: 500 }}>{item.title}</span>
                <span className="kbd-tag">{item.tag}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
