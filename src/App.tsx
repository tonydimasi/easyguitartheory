import React, { useCallback, useEffect, useState } from 'react';
import { audioEngine } from './audio/audioEngine';
import { BookmarksModal } from './components/modals/BookmarksModal';
import { HintModal } from './components/modals/HintModal';
import { SearchModal } from './components/modals/SearchModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { AllenatoreModule } from './components/modules/AllenatoreModule';
import { Modulo01Notes } from './components/modules/Modulo01Notes';
import { Modulo02Intervals } from './components/modules/Modulo02Intervals';
import { Modulo03Notation } from './components/modules/Modulo03Notation';
import { Modulo04RhythmTab } from './components/modules/Modulo04RhythmTab';
import { Modulo05Scales } from './components/modules/Modulo05Scales';
import { Modulo06Chords } from './components/modules/Modulo06Chords';
import { Modulo07Modes } from './components/modules/Modulo07Modes';
import { Modulo08Exotic } from './components/modules/Modulo08Exotic';
import { Modulo09PolyTwelve } from './components/modules/Modulo09PolyTwelve';
import { PixelIcon } from './components/ui/PixelIcon';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { MODULES_META } from './data/theory';

const AppContent: React.FC = () => {
  const { state, setLastModule, toggleBookmark, toggleSound } = useProgress();
  const [curModule, setCurModule] = useState<number>(() =>
    state.lastModule >= 0 && state.lastModule < MODULES_META.length ? state.lastModule : 0
  );
  const [hintId, setHintId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  // Solo da telefono: il foglio con l'elenco dei moduli, aperto dalla barra in basso.
  const [modulesOpen, setModulesOpen] = useState(false);

  const goModule = useCallback(
    (idx: number, sectionId?: string) => {
      const clamped = Math.max(0, Math.min(MODULES_META.length - 1, idx));
      if (clamped !== curModule) {
        audioEngine.stopAll();
      }
      setCurModule(clamped);
      setModulesOpen(false);
      setLastModule(clamped);
      window.setTimeout(() => {
        if (sectionId) {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 40);
    },
    [curModule, setLastModule]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isBookmarked = state.bookmarks.includes(curModule);
  const prevMeta = curModule > 0 ? MODULES_META[curModule - 1] : null;
  const nextMeta = curModule < MODULES_META.length - 1 ? MODULES_META[curModule + 1] : null;

  const moduleList = (
    <nav className="nav-list">
      {MODULES_META.map((mod) => {
        const isActive = mod.index === curModule;
        const isDone = state.completedModules.includes(mod.index);
        return (
          <button
            key={mod.code}
            type="button"
            className={`nav-btn${isActive ? ' on' : ''}`}
            onClick={() => goModule(mod.index)}
          >
            <span className="nav-code">{mod.code}</span>
            <span className="nav-txt">{mod.shortTitle}</span>
            {isDone && (
              <span className="nav-done-mark" title="Modulo completato">
                ✓
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  const renderActiveModule = () => {
    switch (curModule) {
      case 0:
        return <AllenatoreModule />;
      case 1:
        return <Modulo01Notes onOpenHint={setHintId} />;
      case 2:
        return <Modulo02Intervals onOpenHint={setHintId} />;
      case 3:
        return <Modulo03Notation onOpenHint={setHintId} />;
      case 4:
        return <Modulo04RhythmTab onOpenHint={setHintId} />;
      case 5:
        return <Modulo05Scales onOpenHint={setHintId} />;
      case 6:
        return <Modulo06Chords onOpenHint={setHintId} />;
      case 7:
        return <Modulo07Modes onOpenHint={setHintId} />;
      case 8:
        return <Modulo08Exotic onOpenHint={setHintId} />;
      case 9:
        return <Modulo09PolyTwelve onOpenHint={setHintId} />;
      default:
        return <AllenatoreModule />;
    }
  };

  return (
    <div>
      <header className="masthead">
        <div className="mh-brand">
          <h1 className="mh-title">
            EasyGuitarTheory<span className="mh-title-rest"> · Teoria per Chitarra</span>
          </h1>
        </div>

        <div className="mh-meta">
          <div className="hud-stat" aria-live="polite" title="Punti Esperienza accumulati nei quiz">
            <PixelIcon name="check" inverted />
            <span>
              XP <span className="val">{state.xp}</span>
            </span>
          </div>

          <button
            type="button"
            className="btn-sec dark-surface mh-desk"
            onClick={() => setBookmarksOpen(true)}
            aria-label="Apri segnalibri"
          >
            <PixelIcon name="bookmark" inverted />
            <span className="tabular-nums">Segnalibri ({state.bookmarks.length})</span>
          </button>

          <button
            type="button"
            className="btn-sec dark-surface mh-desk"
            onClick={() => setSettingsOpen(true)}
            aria-label="Apri impostazioni audio e progressi"
          >
            <PixelIcon name="settings" inverted />
            <span>Studio Audio</span>
          </button>

          <button
            type="button"
            className={`btn-sec ${state.audio.soundEnabled ? 'dark-surface' : 'on'}`}
            onClick={toggleSound}
            aria-pressed={!state.audio.soundEnabled}
            aria-label={state.audio.soundEnabled ? 'Audio attivo: tocca per silenziare' : 'Audio muto: tocca per attivare'}
          >
            <PixelIcon name={state.audio.soundEnabled ? 'volume' : 'mute'} inverted />
            <span className="mh-lbl">{state.audio.soundEnabled ? 'AUDIO ON' : 'MUTO'}</span>
          </button>
        </div>
      </header>

      <div className="shell">
        <aside className="sidebar" aria-label="Indice dei moduli">
          <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)}>
            <span className="search-left">
              <PixelIcon name="search" />
              <span>Cerca argomenti, scale…</span>
            </span>
            <span className="kbd-tag">⌘ K</span>
          </button>

          <div>
            <p className="nav-group-lbl">Moduli</p>
            {moduleList}
          </div>
        </aside>

        <main className="workspace" id="main" tabIndex={-1}>
          <div className="row ws-top" style={{ justifyContent: 'space-between', marginTop: 0, marginBottom: '12px' }}>
            <span className="sec-spec tabular-nums">
              Modulo {MODULES_META[curModule].code} di 09 · Progresso completati: {state.completedModules.length}/9
            </span>
            <button
              type="button"
              className={`btn-sec${isBookmarked ? ' on' : ''}`}
              onClick={() => toggleBookmark(curModule)}
              aria-pressed={isBookmarked}
            >
              <PixelIcon name="bookmark" inverted={isBookmarked} />
              <span>{isBookmarked ? 'Salvato nei segnalibri' : 'Salva nei segnalibri'}</span>
            </button>
          </div>

          {renderActiveModule()}

          <nav className="pn" aria-label="Paginazione moduli">
            <button
              type="button"
              className="btn-sec"
              disabled={!prevMeta}
              onClick={() => prevMeta && goModule(prevMeta.index)}
            >
              <PixelIcon name="back" />
              <span>{prevMeta ? `${prevMeta.code} · ${prevMeta.shortTitle}` : 'Inizio'}</span>
            </button>

            <button
              type="button"
              className="btn-primary"
              disabled={!nextMeta}
              onClick={() => nextMeta && goModule(nextMeta.index)}
            >
              <span>{nextMeta ? `${nextMeta.code} · ${nextMeta.shortTitle}` : 'Fine dei moduli'}</span>
              <PixelIcon name="forward" />
            </button>
          </nav>
        </main>
      </div>

      {/* Solo da telefono: barra delle schede in basso, come in un'app */}
      <nav className="tabbar" aria-label="Navigazione principale">
        <button type="button" className={modulesOpen ? 'on' : ''} onClick={() => setModulesOpen(true)}>
          <PixelIcon name="playlist" />
          <span>
            <b className="tabbar-code">{MODULES_META[curModule].code}</b> Moduli
          </span>
        </button>
        <button type="button" onClick={() => setSearchOpen(true)}>
          <PixelIcon name="search" />
          <span>Cerca</span>
        </button>
        <button type="button" onClick={() => setBookmarksOpen(true)}>
          <PixelIcon name="bookmark" />
          <span>Segnalibri{state.bookmarks.length ? ` (${state.bookmarks.length})` : ''}</span>
        </button>
        <button type="button" onClick={() => setSettingsOpen(true)}>
          <PixelIcon name="settings" />
          <span>Audio</span>
        </button>
      </nav>

      {modulesOpen && (
        <div className="modal-backdrop" onClick={() => setModulesOpen(false)}>
          <div className="modal-box sheet-modules" role="dialog" aria-modal="true" aria-label="Moduli" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <p className="nav-group-lbl" style={{ margin: 0 }}>
                Moduli · completati {state.completedModules.length}/9
              </p>
              <button type="button" className="btn-sec" onClick={() => setModulesOpen(false)}>
                Chiudi
              </button>
            </div>
            {moduleList}
          </div>
        </div>
      )}

      <HintModal hintId={hintId} onClose={() => setHintId(null)} />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onSelect={goModule} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <BookmarksModal open={bookmarksOpen} onClose={() => setBookmarksOpen(false)} onSelectModule={goModule} />
    </div>
  );
};

export default function App() {
  return (
    <ProgressProvider>
      <AppContent />
    </ProgressProvider>
  );
}
