# EasyGuitarTheory — README Temporaneo: Stack Tecnologico, Architettura e Mappa di Studio

> Documento tecnico temporaneo pensato come guida di riferimento per studiare il codice del progetto, comprenderne l'architettura modulare e imparare a gestirlo in autonomia.

---

## 1. Stack Tecnologico

L'applicazione è una **Single Page Application (SPA) 100% client-side**: non richiede database né chiamate a server esterni per funzionare. Tutto (interfaccia, teoria musicale, sintesi audio e salvataggio progressi) gira direttamente nel browser.

| Strato | Tecnologia | Versione / Dettagli | Ruolo nel progetto |
| :--- | :--- | :--- | :--- |
| **UI Framework** | **React** | `^19.0.1` | Gestione componenti funzionali, stato locale (`useState`, `useMemo`, `useRef`, `useEffect`) e stato globale (`Context`). |
| **Linguaggio** | **TypeScript** | `^7.0.2` (strict type-checking con `tsc --noEmit`) | Tipizzazione forte di note, intervalli, accordi, tablatura, domande quiz e stato utente (`src/types/music.ts`). |
| **Build Tool & Dev Server** | **Vite** | `^8.3.0` (`@vitejs/plugin-react`) | Compilazione rapida in sviluppo (porta `3000`) e bundling ottimizzato in produzione (`dist/`). |
| **Styling & Design System** | **Tailwind CSS v4** + **CSS Custom Properties** | `@tailwindcss/vite ^4.3.3` + `src/index.css` | Utility Tailwind affiancate da token di design **GT Retro** (`--orange`, `--midnight`, `--stone`, `--white`, `Space Grotesk` + `IBM Plex Mono`). |
| **Motore Audio** | **Web Audio API nativa** | `src/audio/audioEngine.ts` (zero librerie audio esterne) | Sintesi fisica a corda pizzicata (**Karplus-Strong**), catena effetti DSP (`WaveShaper`, filtro passa-basso, compressore), Drone continuo e metronomo sample-accurate. |
| **Grafica Musicale & Icone** | **SVG / HTML-CSS nativo** | `public/assets/icons/*.svg` + SVG React | 18 icone pixel custom + rendering vettoriale dinamico per Pentagramma, Circolo delle Quinte e Tastiera (Fretboard). |
| **Persistenza Dati** | **Browser `localStorage`** | Chiave `egt_state_v1` | Salva XP, modulo attivo, segnalibri, moduli completati, statistiche dei quiz e impostazioni audio. |

*(Nota su `package.json`: sono presenti anche dipendenze di template come `express`, `dotenv`, `lucide-react`, `motion`, `@google/genai`, attualmente non necessarie alla logica core di EasyGuitarTheory che gira interamente nel browser.)*

---

## 2. Albero dei File e Responsabilità

```text
/
├── index.html                  # Entry point HTML, meta tag SEO e Google Fonts (Space Grotesk, IBM Plex Mono)
├── package.json                # Script npm (dev, build, lint) e lista dipendenze
├── tsconfig.json               # Configurazione compilatore TypeScript
├── vite.config.ts              # Configurazione bundler Vite
├── public/
│   └── assets/icons/           # 18 icone SVG GT Retro (play, stop, metronome, bookmark, settings, ...)
└── src/
    ├── main.tsx                # Monta <App /> nel nodo #root del DOM
    ├── index.css               # Design System GT Retro: palette, bottoni, griglie, fretboard, modali
    ├── App.tsx                 # Shell principale: masthead, barra moduli 00–09, HUD XP/audio, routing modali
    ├── types/
    │   └── music.ts            # Interfacce TypeScript condivise (TabStep, QuizQuestion, ChordSpec, ModeInfo...)
    ├── data/
    │   └── theory.ts           # "Database" statico: note, accordature, intervalli, scale, voicings, preset TAB,
    │                           # UX Hints (m1h1..m9h3), Brani Reali (Moduli 01–09) e indice di ricerca
    ├── audio/
    │   └── audioEngine.ts      # Classe singleton GuitarAudioEngine (Web Audio API)
    ├── context/
    │   └── ProgressContext.tsx # Provider React + persistenza automatica su localStorage
    └── components/
        ├── ui/
        │   └── PixelIcon.tsx   # Wrapper per renderizzare le 18 icone SVG da /assets/icons/
        ├── modals/
        │   ├── HintModal.tsx      # Finestra pop-up per gli UX Hints con eventuale bottone audio "Ascolta"
        │   ├── SearchModal.tsx    # Ricerca globale istantanea (Ctrl/Cmd + K) su tutte le sezioni
        │   ├── SettingsModal.tsx  # Preset audio (Acoustic/Clean/Crunch), volume, notazione EN/IT, reset
        │   └── BookmarksModal.tsx # Lista rapida dei moduli salvati nei segnalibri
        ├── music/              # Componenti musicali riutilizzabili tra più moduli
        │   ├── Fretboard.tsx      # Tastiera interattiva (4–8 corde, capotasto, highlight, beam intervalli)
        │   ├── StaffNotation.tsx  # Pentagramma SVG (Chiave di Sol 8vb, Chiave di Fa, armature ♯/♭)
        │   ├── CircleOfFifths.tsx # Circolo delle Quinte SVG interattivo a 12 spicchi
        │   ├── TabPlayer.tsx      # Studio TAB (6/7/8 corde, loop, step editor, sync con Fretboard)
        │   ├── QuizRunner.tsx     # Motore generico per quiz teorici, su manico e Ear Training + calcolo XP
        │   └── SongHintsGrid.tsx  # Griglia card "Esempi Reali in Brani Famosi" per ogni modulo
        └── modules/            # I 10 moduli didattici veri e propri (00–09)
            ├── AllenatoreModule.tsx   # 00: Simulatore libero (Chitarra/Basso/Ukulele, Note/Scale/Accordi/Quiz)
            ├── Modulo01Notes.tsx      # 01: Note sul manico, 12 semitoni, enarmonia, Listen Intensely
            ├── Modulo02Intervals.tsx  # 02: Intervalli semplici/composti, geometria su tastiera, Ear Training
            ├── Modulo03Notation.tsx   # 03: Chiavi, armature, lettura trasposta 8vb, Circolo delle Quinte
            ├── Modulo04RhythmTab.tsx  # 04: Metronomo 4/4-3/4-6/8, costruttore misura, TAB Player, Armonici
            ├── Modulo05Scales.tsx     # 05: Scala Maggiore, Pentatonica, Blues, box CAGED e 3NPS
            ├── Modulo06Chords.tsx     # 06: Chord Spelling (triadi → 13ª), Drop 2, Shell Voicings e CAGED
            ├── Modulo07Modes.tsx      # 07: I 7 Modi Diatonici (Paralleli vs Relativi) con Drone continuo
            ├── Modulo08Exotic.tsx     # 08: Minore Armonica/Melodica, Simmetriche (Diminuita/Esatonale), Esotiche
            └── Modulo09PolyTwelve.tsx # 09: Metri dispari (5/4, 7/8, 11/8), Poliritmo Trainer e Matrice 12×12
```

---

## 3. Architettura & Flusso dei Dati

L'app segue un'architettura **Data-Driven a 4 livelli**:

1. **Livello Dati & Tipi (`src/types/music.ts` + `src/data/theory.ts`)**:
   Tutte le informazioni musicali (accordature in numeri MIDI, formule intervallari, scale, modi, preset di tablatura, testi dei pop-up `HINTS_MAP`, brani reali `REAL_SONGS_BY_MODULE`, indice ricerca `SEARCH_INDEX`) vivono separate dalla grafica.
   *Vantaggio:* per aggiungere una scala, un brano o correggere un testo, nella maggior parte dei casi basta modificare `theory.ts` senza toccare i componenti React.

2. **Livello Stato Globale (`src/context/ProgressContext.tsx`)**:
   `ProgressProvider` avvolge l'intera app in `App.tsx`. Mantiene lo stato `UserProgressState` (`xp`, `lastModule`, `bookmarks`, `completedModules`, `quizStats`, `audio`) e:
   - lo sincronizza automaticamente in `localStorage` (`egt_state_v1`) ad ogni modifica;
   - riconfigura in automatico il singleton `audioEngine` ogni volta che cambiano volume, mute o preset sonoro.

3. **Livello Shell & Navigazione (`src/App.tsx`)**:
   Non usa un router basato su URL (`react-router`), ma uno stato `curModule` (`0..9`). Cambiare modulo monta direttamente il componente corrispondente (`AllenatoreModule` o `Modulo01..09`) e aggiorna `lastModule` nel Context. Le finestre modali (`HintModal`, `SearchModal`, `SettingsModal`, `BookmarksModal`) sono gestite allo stesso livello con stato locale in `App.tsx`.

4. **Livello Componenti Specializzati (`components/music/` + `components/modules/`)**:
   I moduli non disegnano quasi mai tasti o pentagrammi a mano: preparano invece delle **mappe dichiarative** (es. `FretHighlightMap`, dove la chiave `"corda-tasto"` descrive colore CSS e testo del pallino) e le passano a `<Fretboard />` o `<QuizRunner />`.

---

## 4. Come Funziona il Motore Audio (`src/audio/audioEngine.ts`)

Per evitare di scaricare decine di MB di file `.mp3`/`.wav`, il suono è generato matematicamente dal browser in tempo reale tramite **Web Audio API**:

- **Catena di segnale (Signal Chain):**
  `Sorgente Buffer / Oscillatore` → `WaveShaperNode` (saturazione armonica per `clean` / `crunch`) → `BiquadFilterNode` (filtro passa-basso per simulare la risposta della cassa) → `DynamicsCompressorNode` (previene clipping negli accordi) → `GainNode` (volume master) → `ctx.destination`.
- **Sintesi a corda pizzicata (Karplus-Strong):**
  `createKarplusPluckBuffer` riempie una linea di ritardo lunga quanto il periodo della frequenza desiderata (`sampleRate / freq`) con rumore filtrato e applica una media mobile iterativa (`0.5 * (prev + curr) * damping`). Questo produce naturalmente l'attacco brillante del plettro seguito dal decadimento caldo tipico di una corda reale.
- **Articolazioni espressive:**
  `playTone` gestisce modificatori specifici:
  - `b` / `pb` / `s` / `vib` modulano il `playbackRate` del buffer nel tempo (curva di pitch per bend, pre-bend, slide e LFO sinusoidale per vibrato);
  - `pm` (Palm Mute) accorcia l'inviluppo e smorza le alte frequenze;
  - `nh` / `ah` (Armonici naturali e artificiali) usano sintesi additiva/sinusoidale cristallina.
- **Temporizzazione ritmica (Metronomo, Poliritmi, TAB Player):**
  In `Modulo04RhythmTab`, `Modulo09PolyTwelve` e `TabPlayer`, i suoni vengono pianificati usando l'orologio hardware della scheda audio (`audioContext.currentTime`) con finestra *lookahead*, mentre la UI si aggiorna in parallelo tramite `setTimeout` o `requestAnimationFrame`. Questo evita i ritardi/scatti tipici di `setInterval`.

---

## 5. Comandi Utili per Gestire il Progetto

```bash
# 1. Installare le dipendenze (solo la prima volta o dopo modifiche a package.json)
npm install

# 2. Avviare l'ambiente di sviluppo locale su http://localhost:3000
npm run dev

# 3. Controllare errori di tipo TypeScript e import mancanti (senza generare file)
npm run lint

# 4. Compilare la build finale di produzione nella cartella dist/
npm run build
```

---

## 6. Guida Pratica: Dove Mettere Mano per Modificare l'App

- **Cambiare colori, font o stile GT Retro:** modifica le variabili `:root` in cima a `src/index.css`.
- **Aggiungere/modificare un brano reale o un Hint:** modifica `REAL_SONGS_BY_MODULE` o `HINTS_MAP` dentro `src/data/theory.ts`.
- **Aggiungere una nuova scala o accordo:** aggiungi una voce a `SCALES` o `CHORD_SPECS` in `src/data/theory.ts` (i selettori in Modulo 05 e Modulo 06 si aggiornano automaticamente).
- **Aggiungere un esercizio nella TAB Studio:** aggiungi un oggetto `TabPreset` in `TAB_PRESETS` (`src/data/theory.ts`).
- **Aggiungere domande ai quiz:** ogni modulo ha le sue funzioni generatrici `gen...Quiz()` nella parte alta del file `ModuloXX...tsx`.
- **Aggiungere un nuovo Modulo (es. Modulo 10):**
  1. Crea `src/components/modules/Modulo10....tsx`.
  2. Aggiungi i metadati in `MODULES_META` e le voci di ricerca in `SEARCH_INDEX` (`src/data/theory.ts`).
  3. Collegalo nello `switch (curModule)` dentro `src/App.tsx`.

---

## 7. Percorso Didattico Consigliato (Per Diventare Autonomo)

Se vuoi studiare questo progetto un passo alla volta per capirlo fino in fondo, l'ordine ideale di apprendimento è:

1. **Step 1 — Fondamenti TypeScript & Modello Dati (`src/types/music.ts`, `src/data/theory.ts`)**:
   Imparare `interface`, `type`, `Record<K, V>`, unioni letterali (`'acoustic' | 'clean' | 'crunch'`) e come si rappresentano note e intervalli tramite numeri MIDI e classi di altezza (`% 12`).
2. **Step 2 — Componenti React & Props (`PixelIcon.tsx`, `SongHintsGrid.tsx`, `Fretboard.tsx`)**:
   Capire JSX, rendering di liste con `.map()`, props tipizzate e stato locale con `useState`.
3. **Step 3 — Performance & Memoizzazione (`Modulo05Scales.tsx`, `Modulo07Modes.tsx`)**:
   Capire `useMemo` (calcolare i pallini sul manico solo quando cambiano tonica/scala) e `useCallback`.
4. **Step 4 — Stato Globale & Browser Storage (`ProgressContext.tsx`)**:
   Capire il pattern `Context + Provider + custom hook (useProgress)` e la serializzazione JSON in `localStorage`.
5. **Step 5 — SVG Dinamico (`StaffNotation.tsx`, `CircleOfFifths.tsx`)**:
   Capire come React disegna geometria vettoriale dinamica calcolando coordinate `(x, y)` e archi trigonometrici.
6. **Step 6 — Web Audio API & Timing (`audioEngine.ts`, `TabPlayer.tsx`, `Modulo09PolyTwelve.tsx`)**:
   Capire `AudioContext`, nodi audio collegati in serie, sintesi Karplus-Strong, `useRef` per mantenere cursori fuori dal ciclo di render React e lookahead scheduling con `currentTime`.
