import React, { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { EN, GUITAR_TUNINGS, TAB_PRESETS } from '../../data/theory';
import { Articulation, FretHighlightMap, TabStep } from '../../types/music';
import { PixelIcon } from '../ui/PixelIcon';
import { Fretboard } from './Fretboard';

const STRING_NAMES = ['e (1ª)', 'B (2ª)', 'G (3ª)', 'D (4ª)', 'A (5ª)', 'E (6ª)', 'B (7ª)', 'F♯(8ª)'];
const ART_OPTIONS: Array<{ v: Articulation; l: string }> = [
  { v: '', l: 'Normale' },
  { v: 'h', l: 'Hammer-On (h)' },
  { v: 'p', l: 'Pull-Off (p)' },
  { v: 's', l: 'Slide (s)' },
  { v: 'b', l: 'Bend +1T (b)' },
  { v: 'pb', l: 'Pre-Bend (pb)' },
  { v: 'vib', l: 'Vibrato (vib)' },
  { v: 'pm', l: 'Palm Mute (pm)' },
  { v: 'nh', l: 'Arm. Naturale (nh)' },
  { v: 'ah', l: 'Arm. Artificiale (ah)' },
];

interface TabPlayerProps {
  initialPresetId?: string;
}

export const TabPlayer: React.FC<TabPlayerProps> = ({ initialPresetId }) => {
  const defaultIdx = Math.max(
    0,
    TAB_PRESETS.findIndex((p) => p.id === initialPresetId)
  );
  const [presetIdx, setPresetIdx] = useState(defaultIdx);
  const [steps, setSteps] = useState<TabStep[]>(() => TAB_PRESETS[defaultIdx].steps.map((s) => ({ ...s })));
  const [bpm, setBpm] = useState<number>(TAB_PRESETS[defaultIdx].bpm);
  const [numStrings, setNumStrings] = useState<number>(6);
  const [loopEnabled, setLoopEnabled] = useState<boolean>(true);
  const [metroSync, setMetroSync] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(-1);
  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(0);

  const rafRef = useRef<number | null>(null);
  const uiTimersRef = useRef<number[]>([]);
  const nextNoteTimeRef = useRef<number>(0);
  const stepCursorRef = useRef<number>(0);

  const baseTunings = GUITAR_TUNINGS['Standard · E A D G B E'];

  const playStepAudio = useCallback(
    (step: TabStep, whenOffset = 0) => {
      const openMidi = step.s < baseTunings.length ? baseTunings[step.s] : step.s === 6 ? 35 : 30;
      const baseMidi = openMidi + step.f;
      const beatSec = 60 / bpm;
      const dur = Math.max(0.2, step.dur * beatSec);

      if (step.art === 's') {
        const fromM = openMidi + (step.fromF ?? Math.max(0, step.f - 2));
        audioEngine.playTone(fromM, whenOffset, dur, { art: 's', toMidi: baseMidi, forceSound: true });
      } else if (step.art === 'b' || step.art === 'pb') {
        const toM = openMidi + (step.toF ?? step.f + 2);
        audioEngine.playTone(baseMidi, whenOffset, dur, { art: step.art, toMidi: toM, forceSound: true });
      } else if (step.art === 'nh') {
        const harmOff = step.f === 12 ? 12 : step.f === 7 ? 19 : 24;
        audioEngine.playTone(openMidi + harmOff, whenOffset, Math.max(dur, 1.0), { art: 'nh', forceSound: true });
      } else if (step.art === 'ah') {
        audioEngine.playTone(baseMidi + 12, whenOffset, Math.max(dur, 0.9), { art: 'ah', forceSound: true });
      } else {
        audioEngine.playTone(baseMidi, whenOffset, dur, { art: step.art, forceSound: true });
      }
      if (metroSync) {
        audioEngine.playClick(stepCursorRef.current === 0, whenOffset);
      }
    },
    [bpm, metroSync, baseTunings]
  );

  const clearUiTimers = useCallback(() => {
    uiTimersRef.current.forEach((id) => window.clearTimeout(id));
    uiTimersRef.current = [];
  }, []);

  const stopPlayback = useCallback(() => {
    if (rafRef.current !== null) {
      window.clearTimeout(rafRef.current);
      rafRef.current = null;
    }
    clearUiTimers();
    audioEngine.stopAll();
    setIsPlaying(false);
    setActiveStepIdx(-1);
    stepCursorRef.current = 0;
  }, [clearUiTimers]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.clearTimeout(rafRef.current);
      clearUiTimers();
    };
  }, [clearUiTimers]);

  // Lookahead scheduler driven by AudioContext.currentTime
  useEffect(() => {
    if (!isPlaying) return;
    const ac = audioEngine.ensureContext();
    if (nextNoteTimeRef.current < ac.currentTime) {
      nextNoteTimeRef.current = ac.currentTime + 0.04;
    }

    const tick = () => {
      const now = ac.currentTime;
      const lookahead = 0.12;
      while (nextNoteTimeRef.current < now + lookahead) {
        const idx = stepCursorRef.current;
        if (idx >= steps.length) {
          if (loopEnabled) {
            stepCursorRef.current = 0;
            continue;
          } else {
            stopPlayback();
            return;
          }
        }
        const curStep = steps[idx];
        const whenOffset = Math.max(0, nextNoteTimeRef.current - now);
        playStepAudio(curStep, whenOffset);
        const uiDelay = Math.max(0, (nextNoteTimeRef.current - now) * 1000);
        const uiId = window.setTimeout(() => {
          setActiveStepIdx(idx);
          setSelectedStepIdx(idx);
        }, uiDelay);
        uiTimersRef.current.push(uiId);

        const stepSec = curStep.dur * (60 / bpm);
        nextNoteTimeRef.current += stepSec;
        stepCursorRef.current = idx + 1;
      }
      rafRef.current = window.setTimeout(tick, 25);
    };

    tick();
    return () => {
      if (rafRef.current !== null) {
        window.clearTimeout(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, steps, bpm, loopEnabled, playStepAudio, stopPlayback]);

  const handleSelectPreset = (idx: number) => {
    stopPlayback();
    setPresetIdx(idx);
    setSteps(TAB_PRESETS[idx].steps.map((s) => ({ ...s })));
    setBpm(TAB_PRESETS[idx].bpm);
    setSelectedStepIdx(0);
  };

  const handleStepNav = (delta: number) => {
    stopPlayback();
    const next = Math.max(0, Math.min(steps.length - 1, selectedStepIdx + delta));
    setSelectedStepIdx(next);
    setActiveStepIdx(next);
    playStepAudio(steps[next], 0);
  };

  const handleUpdateSelected = (patch: Partial<TabStep>) => {
    setSteps((prev) =>
      prev.map((st, idx) => {
        if (idx !== selectedStepIdx) return st;
        const updated = { ...st, ...patch };
        const openMidi = updated.s < baseTunings.length ? baseTunings[updated.s] : 35;
        const m = openMidi + updated.f;
        updated.note = `${EN[m % 12]}${Math.floor(m / 12) - 1} (${updated.art ? updated.art.toUpperCase() : 'Nota'})`;
        return updated;
      })
    );
  };

  const handleAddStep = () => {
    const template = steps[selectedStepIdx] ?? { s: 2, f: 5, dur: 0.5, sym: '♪', art: '' as Articulation, note: 'C4' };
    const nextSteps = [...steps, { ...template }];
    setSteps(nextSteps);
    setSelectedStepIdx(nextSteps.length - 1);
  };

  const currentIdx = activeStepIdx >= 0 ? activeStepIdx : selectedStepIdx;
  const inspectedStep = steps[currentIdx] ?? steps[0];

  const boardHighlights: FretHighlightMap = {};
  if (inspectedStep && inspectedStep.s < 6) {
    const openM = baseTunings[inspectedStep.s];
    const m = openM + inspectedStep.f;
    boardHighlights[`${inspectedStep.s}-${inspectedStep.f}`] = {
      cls: activeStepIdx >= 0 ? 'root' : 'in',
      txt: `${EN[m % 12]}`,
    };
  }

  return (
    <div className="panel">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <label className="ctrl-lbl">
          <PixelIcon name="playlist" />
          <span>Frase</span>
          <select
            className="gt-select"
            value={presetIdx}
            onChange={(e) => handleSelectPreset(Number(e.target.value))}
          >
            {TAB_PRESETS.map((p, i) => (
              <option key={p.id} value={i}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="ctrl-lbl">
          <span>Corde</span>
          <select
            className="gt-select"
            value={numStrings}
            onChange={(e) => setNumStrings(Number(e.target.value))}
          >
            <option value={6}>6 corde (Standard)</option>
            <option value={7}>7 corde (+B grave)</option>
            <option value={8}>8 corde (+F♯ grave)</option>
          </select>
        </label>

        <label className="ctrl-lbl tabular-nums">
          <span>Tempo: {bpm} BPM</span>
          <input
            type="range"
            className="gt-range"
            min={50}
            max={160}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="row">
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            if (isPlaying) {
              setIsPlaying(false);
            } else {
              stepCursorRef.current = activeStepIdx >= 0 ? activeStepIdx : 0;
              nextNoteTimeRef.current = 0;
              setIsPlaying(true);
            }
          }}
        >
          <PixelIcon name={isPlaying ? 'pause' : 'play'} />
          <span>{isPlaying ? 'Pausa' : 'Riproduci TAB'}</span>
        </button>

        <button type="button" className="btn-sec" onClick={stopPlayback}>
          <PixelIcon name="stop" />
          <span>Stop</span>
        </button>

        <button type="button" className="btn-sec" onClick={() => handleStepNav(-1)} aria-label="Step precedente">
          <PixelIcon name="rewind" />
          <span>Indietro</span>
        </button>

        <button type="button" className="btn-sec" onClick={() => handleStepNav(1)} aria-label="Step successivo">
          <span>Avanti</span>
          <PixelIcon name="forward" />
        </button>

        <button
          type="button"
          className={`btn-sec${loopEnabled ? ' on' : ''}`}
          onClick={() => setLoopEnabled((v) => !v)}
          aria-pressed={loopEnabled}
        >
          <PixelIcon name="repeat" inverted={loopEnabled} />
          <span>Loop {loopEnabled ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          className={`btn-sec${metroSync ? ' on' : ''}`}
          onClick={() => setMetroSync((v) => !v)}
          aria-pressed={metroSync}
        >
          <PixelIcon name="metronome" inverted={metroSync} />
          <span>Click {metroSync ? 'ON' : 'OFF'}</span>
        </button>

        <button type="button" className="btn-sec" onClick={handleAddStep}>
          <PixelIcon name="add" />
          <span>Aggiungi step</span>
        </button>
      </div>

      <div className="tab-grid" style={{ marginTop: '10px' }}>
        <div className="tab-table">
          <div className="tab-labels">
            {Array.from({ length: numStrings }, (_, s) => (
              <div key={s}>{STRING_NAMES[s]}</div>
            ))}
          </div>
          <div className="tab-cols">
            {steps.map((st, idx) => {
              const isPlayingCol = idx === activeStepIdx;
              const isSelectedCol = idx === selectedStepIdx && !isPlayingCol;
              const artTxt = st.art ? st.art.toUpperCase() : '·';
              return (
                <div
                  key={idx}
                  className={`tab-col${isPlayingCol ? ' playing' : ''}${isSelectedCol ? ' selected' : ''}`}
                  onClick={() => {
                    setSelectedStepIdx(idx);
                    playStepAudio(st, 0);
                  }}
                >
                  <div className="tab-art">{artTxt}</div>
                  {Array.from({ length: numStrings }, (_, s) => (
                    <div key={s} className="tab-cell">
                      {s === st.s && (
                        <span className="tab-fret">{st.art === 'nh' ? `⟨${st.f}⟩` : st.f}</span>
                      )}
                    </div>
                  ))}
                  <div className="tab-rhythm">{st.sym}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {inspectedStep && (
        <div className="card" style={{ marginTop: '12px' }}>
          <div className="row" style={{ justifyContent: 'space-between', margin: 0 }}>
            <span className="mono-inline tabular-nums">
              Step {currentIdx + 1}/{steps.length} · {inspectedStep.note}
            </span>
            <div className="row" style={{ margin: 0 }}>
              <label className="ctrl-lbl">
                <span>Corda</span>
                <select
                  className="gt-select"
                  value={inspectedStep.s}
                  onChange={(e) => handleUpdateSelected({ s: Number(e.target.value) })}
                >
                  {Array.from({ length: numStrings }, (_, s) => (
                    <option key={s} value={s}>
                      {STRING_NAMES[s]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ctrl-lbl">
                <span>Tasto</span>
                <select
                  className="gt-select"
                  value={inspectedStep.f}
                  onChange={(e) => handleUpdateSelected({ f: Number(e.target.value) })}
                >
                  {Array.from({ length: 23 }, (_, f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ctrl-lbl">
                <span>Articolazione</span>
                <select
                  className="gt-select"
                  value={inspectedStep.art}
                  onChange={(e) => handleUpdateSelected({ art: e.target.value as Articulation })}
                >
                  {ART_OPTIONS.map((a) => (
                    <option key={a.v} value={a.v}>
                      {a.l}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>
      )}

      <div style={{ marginTop: '12px' }}>
        <Fretboard
          strings={baseTunings}
          maxFret={15}
          highlights={boardHighlights}
          label="Posizione TAB corrente sul manico"
        />
      </div>
    </div>
  );
};
