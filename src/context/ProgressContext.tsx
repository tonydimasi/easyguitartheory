import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { audioEngine } from '../audio/audioEngine';
import { AudioSettings, NotationMode, TonePreset, UserProgressState } from '../types/music';

const STORAGE_KEY = 'egt_state_v1';

const DEFAULT_STATE: UserProgressState = {
  xp: 0,
  lastModule: 0,
  bookmarks: [],
  completedModules: [],
  quizStats: {},
  audio: {
    soundEnabled: true,
    volume: 0.85,
    tonePreset: 'acoustic',
    notation: 'EN',
  },
};

function loadInitialState(): UserProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      lastModule: typeof parsed.lastModule === 'number' ? parsed.lastModule : 0,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      quizStats: parsed.quizStats ?? {},
      audio: {
        soundEnabled: parsed.audio?.soundEnabled ?? true,
        volume: typeof parsed.audio?.volume === 'number' ? parsed.audio.volume : 0.85,
        tonePreset: parsed.audio?.tonePreset ?? 'acoustic',
        notation: parsed.audio?.notation ?? 'EN',
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface ProgressContextValue {
  state: UserProgressState;
  addXp: (delta: number) => void;
  setLastModule: (idx: number) => void;
  toggleBookmark: (modIndex: number) => void;
  markModuleCompleted: (modIndex: number) => void;
  recordQuizResult: (quizId: string, score: number, total: number, modIndex?: number) => void;
  updateAudioSettings: (patch: Partial<AudioSettings>) => void;
  toggleSound: () => void;
  setTonePreset: (preset: TonePreset) => void;
  setNotation: (notation: NotationMode) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<UserProgressState>(loadInitialState);

  useEffect(() => {
    audioEngine.configure({
      soundEnabled: state.audio.soundEnabled,
      volume: state.audio.volume,
      preset: state.audio.tonePreset,
    });
  }, [state.audio.soundEnabled, state.audio.volume, state.audio.tonePreset]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const addXp = useCallback((delta: number) => {
    setState((prev) => ({ ...prev, xp: Math.max(0, prev.xp + delta) }));
  }, []);

  const setLastModule = useCallback((idx: number) => {
    setState((prev) => ({ ...prev, lastModule: idx }));
  }, []);

  const toggleBookmark = useCallback((modIndex: number) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(modIndex);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((x) => x !== modIndex)
          : [...prev.bookmarks, modIndex].sort((a, b) => a - b),
      };
    });
  }, []);

  const markModuleCompleted = useCallback((modIndex: number) => {
    setState((prev) =>
      prev.completedModules.includes(modIndex)
        ? prev
        : { ...prev, completedModules: [...prev.completedModules, modIndex].sort((a, b) => a - b) }
    );
  }, []);

  const recordQuizResult = useCallback((quizId: string, score: number, total: number, modIndex?: number) => {
    setState((prev) => {
      const existing = prev.quizStats[quizId];
      const bestScore = Math.max(existing?.bestScore ?? 0, score);
      const completed =
        modIndex !== undefined && score >= Math.ceil(total * 0.6) && !prev.completedModules.includes(modIndex)
          ? [...prev.completedModules, modIndex].sort((a, b) => a - b)
          : prev.completedModules;
      return {
        ...prev,
        completedModules: completed,
        quizStats: {
          ...prev.quizStats,
          [quizId]: {
            attempts: (existing?.attempts ?? 0) + 1,
            bestScore,
            lastScore: score,
            total,
          },
        },
      };
    });
  }, []);

  const updateAudioSettings = useCallback((patch: Partial<AudioSettings>) => {
    setState((prev) => ({
      ...prev,
      audio: { ...prev.audio, ...patch },
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      audio: { ...prev.audio, soundEnabled: !prev.audio.soundEnabled },
    }));
  }, []);

  const setTonePreset = useCallback((tonePreset: TonePreset) => {
    setState((prev) => ({
      ...prev,
      audio: { ...prev.audio, tonePreset },
    }));
  }, []);

  const setNotation = useCallback((notation: NotationMode) => {
    setState((prev) => ({
      ...prev,
      audio: { ...prev.audio, notation },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        state,
        addXp,
        setLastModule,
        toggleBookmark,
        markModuleCompleted,
        recordQuizResult,
        updateAudioSettings,
        toggleSound,
        setTonePreset,
        setNotation,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
