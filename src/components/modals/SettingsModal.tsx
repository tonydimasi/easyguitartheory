import React, { useEffect } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { useProgress } from '../../context/ProgressContext';
import { TonePreset } from '../../types/music';
import { PixelIcon } from '../ui/PixelIcon';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESETS: Array<{ id: TonePreset; label: string; desc: string }> = [
  { id: 'acoustic', label: 'Acoustic Clean', desc: 'Corda pizzicata Karplus-Strong brillante e naturale.' },
  { id: 'clean', label: 'Electric Neck', desc: 'Pickup al manico caldo e morbido per jazz e accordi.' },
  { id: 'crunch', label: 'Crunch Overdrive', desc: 'Saturazione valvolare leggera ideale per riff, bend e rock.' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const { state, updateAudioSettings, setTonePreset, resetProgress } = useProgress();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const totalAttempts = Object.values(state.quizStats).reduce((a, b) => a + b.attempts, 0);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <div className="modal-head">
          <div>
            <p className="eyebrow">IMPOSTAZIONI STUDIO & PROGRESSI</p>
            <h3 className="sec-title" id="settings-modal-title">
              Motore Audio Chitarra & Dati Locali
            </h3>
          </div>
          <button type="button" className="btn-sec" onClick={onClose}>
            CHIUDI (ESC)
          </button>
        </div>

        <div className="card">
          <p className="eyebrow">TIMBRO CHITARRA (KARPLUS-STRONG + AMP)</p>
          <div className="row">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`btn-sec${state.audio.tonePreset === p.id ? ' on' : ''}`}
                onClick={() => {
                  setTonePreset(p.id);
                  audioEngine.configure({ preset: p.id });
                  audioEngine.playChordStrum([40, 47, 52, 56, 59, 64], 0.03, 1.1, true);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="sec-spec">
            {PRESETS.find((p) => p.id === state.audio.tonePreset)?.desc}
          </p>

          <div className="row" style={{ marginTop: '14px', justifyContent: 'space-between' }}>
            <label className="ctrl-lbl tabular-nums">
              <span>Volume Master: {Math.round(state.audio.volume * 100)}%</span>
              <input
                type="range"
                className="gt-range"
                min={0}
                max={100}
                value={Math.round(state.audio.volume * 100)}
                onChange={(e) => updateAudioSettings({ volume: Number(e.target.value) / 100 })}
              />
            </label>

            <button
              type="button"
              className="btn-primary"
              onClick={() => audioEngine.playChordStrum([45, 52, 57, 61, 64], 0.04, 1.1, true)}
            >
              <PixelIcon name="play" />
              <span>Test Suono</span>
            </button>
          </div>
        </div>

        <div className="card">
          <p className="eyebrow">STATISTICHE SALVATE NEL BROWSER</p>
          <p className="prose" style={{ margin: '6px 0' }}>
            XP totali: <strong className="tabular-nums">{state.xp}</strong> · Moduli completati:{' '}
            <strong className="tabular-nums">{state.completedModules.length}/9</strong> · Quiz svolti:{' '}
            <strong className="tabular-nums">{totalAttempts}</strong> · Segnalibri:{' '}
            <strong className="tabular-nums">{state.bookmarks.length}</strong>
          </p>
          <div className="row">
            <button
              type="button"
              className="btn-sec"
              onClick={() => {
                resetProgress();
              }}
            >
              Azzera progressi locali
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
