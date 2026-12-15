import React, { useEffect } from 'react';
import { HINTS_MAP } from '../../data/theory';
import { PixelIcon } from '../ui/PixelIcon';

interface HintModalProps {
  hintId: string | null;
  onClose: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({ hintId, onClose }) => {
  useEffect(() => {
    if (!hintId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hintId, onClose]);

  if (!hintId) return null;
  const hint = HINTS_MAP[hintId];
  if (!hint) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hint-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box dark">
        <div className="modal-head">
          <div>
            <p className="eyebrow">{hint.eyebrow}</p>
            <h3 className="sec-title" id="hint-modal-title" style={{ color: 'var(--white)', marginTop: '4px' }}>
              {hint.title}
            </h3>
          </div>
          <button type="button" className="btn-sec dark-surface" onClick={onClose}>
            CHIUDI (ESC)
          </button>
        </div>

        <div className="prose" style={{ color: 'var(--white)' }}>
          {hint.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {hint.action && (
          <div className="row" style={{ marginTop: '16px' }}>
            <button type="button" className="btn-primary" onClick={hint.action}>
              <PixelIcon name="play" />
              <span>{hint.actionLabel ?? 'Ascolta esempio'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
