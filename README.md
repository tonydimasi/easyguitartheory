# EasyGuitarTheory

**Laboratorio interattivo di teoria musicale applicata alla chitarra e caso di studio di UX Engineering per la didattica complessa.**

EasyGuitarTheory nasce per trasformare lo studio della teoria musicale — spesso affrontato su manuali statici e slegati dallo strumento — in un'esperienza diretta, visiva e sonora direttamente nel browser. Ogni concetto teorico viene tradotto immediatamente in geometria sul manico, lettura sul pentagramma, ascolto fisico in tempo reale e verifica pratica.

---

## Direzione UX & Ricerca Applicata

Il progetto è concepito, progettato e supervisionato da un **UX Engineer** come laboratorio di **studio avanzato della User Experience applicata a domini tecnici e ad alta densità cognitiva**.

L'obiettivo progettuale non è semplicemente "mostrare nozioni", ma ridurre l'attrito tra **teoria astratta**, **percezione uditiva** e **memoria muscolare sullo strumento**:

- **Architettura a Carico Cognitivo Controllato (Progressive Disclosure):** il percorso è scandito in 10 moduli atomici (`00`–`09`) con sotto-sezioni focalizzate. Le curiosità storiche, fisiche e acustiche non appesantiscono la lettura principale, ma vivono nei pop-up contestuali **UX Hints** (3 approfondimenti mirati per modulo, spesso corredati da esempi audio interattivi).
- **Interazione Multimodale (Vista · Udito · Gesto):** ogni widget collega in tempo reale rappresentazione geometrica (`Fretboard` interattiva), notazione tradizionale (`StaffNotation` SVG e `CircleOfFifths`), tablatura dinamica (`TabPlayer`) e sintesi audio immediata.
- **Ancoraggio al Repertorio Reale:** ogni modulo affianca alla teoria una sezione dedicata agli **Esempi Reali in Brani Famosi**, collegando formule astratte (tritono, modi diatonici, tempi dispari, armonici) a riferimenti musicali riconoscibili.
- **Linguaggio Visivo "GT Retro" & Ergonomia Strumentale:** interfaccia ispirata alla strumentazione hardware anni '80 ad alto contrasto (`Midnight #1D1C1A`, `Stone/White #E9E6E0 / #F7F5F0`, `Signal Orange #F04B23`), tipografia tecnica (`Space Grotesk` + `IBM Plex Mono` con `tabular-nums` per evitare salti visivi su BPM, frequenze in Hz e timer) e set dedicato di **18 icone SVG** custom.
- **Accessibilità & Flusso Rapido:** navigazione rapida con indice e ricerca globale istantanea (`Ctrl/Cmd + K`), stati `focus-visible` ad alto contrasto, controlli da tastiera, segnalibri e salvataggio automatico dei progressi in locale senza obbligo di registrazione.

---

## Finalità dell'Applicazione

1. **Unificare teoria, orecchio e tastiera:** eliminare la separazione tra "leggere teoria" e "suonare la chitarra", rendendo ogni regola immediatamente sperimentabile su accordature standard e alternative (6, 7 e 8 corde).
2. **Sviluppare consapevolezza auditiva (Ear Training integrato):** affiancare ai quiz visivi sul manico esercizi d'ascolto su intervalli, articolazioni espressive, scale, qualità accordali, modi con nota bordone (Drone) e metriche dispari.
3. **Offrire uno studio progressivo dal livello base a quello avanzato:** accompagnare lo studente dalle prime note sulla tastiera fino a voicings jazz, scale alterate/simmetriche, poliritmia e serialismo dodecafonico.

---

## Struttura del Percorso (Moduli 00–09)

| Modulo | Area | Contenuti e Strumenti Principali |
| :--- | :--- | :--- |
| **00** | **Allenatore del Manico** | Simulatore libero multi-strumento (Chitarra, Basso, Ukulele) con visualizzazione Note, Scale, Accordi e Quiz interattivi. |
| **01** | **Il Manico e la Mappa delle Note** | Sistema cromatico a 12 semitoni, temperamento equabile, alterazioni, enarmonia, accordature (Standard, Drop D, E♭, DADGAD), chitarra traspositrice (8vb) ed esercizio *Listen Intensely*. |
| **02** | **Geometria degli Intervalli & Ear Training** | Intervalli semplici e composti (0–21 semitoni), forme fisse sulla tastiera, compensazione della 2ª corda (Si) ed Ear Training melodico/armonico. |
| **03** | **Notazione Musicale & Circolo delle Quinte** | Pentagramma dinamico in Chiave di Sol (8vb) e Chiave di Fa, armature di chiave (♯/♭) e Circolo delle Quinte sincronizzato con il manico. |
| **04** | **Ritmo Base, TAB Studio & Armonici** | Metronomo Web Audio (4/4, 3/4, 6/8), costruttore di misure, TAB Player a 6/7/8 corde con articolazioni sintetizzate (`h`, `p`, `s`, `b`, `pb`, `vib`, `pm`, `nh`, `ah`) e fisica dei nodi armonici. |
| **05** | **Scale Diatoniche, Pentatoniche & Blues** | Costruzione `T-T-S-T-T-T-S`, esploratore box **CAGED** vs **3NPS**, Pentatonica Maggiore/Minore e Blue Note (`♭5`). |
| **06** | **Costruzione Accordi & Voicings** | Chord Spelling (triadi, quadriadi, estensioni `9`/`11`/`13`), forme CAGED, **Drop 2** e **Shell Voicings** con strum realistico dal vivo. |
| **07** | **Il Sistema Modale Diatonico** | I 7 modi della scala maggiore (Ionico → Locrio), confronto Parallelo vs Relativo, isolamento della nota caratteristica con **Drone continuo** su tonica. |
| **08** | **Modi Minori Alterati, Scale Esotiche & Simmetriche** | Minore Armonica (Frigia Dominante), Minore Melodica (Lidia Dominante, Superlocria/Alterata), Diminuite, Esatonale, Hirajoshi e Ungherese. |
| **09** | **Ritmo Avanzato, Poliritmi & Dodecafonia** | Metri dispari (`5/4`, `7/8`, `11/8`), **Poliritmo Trainer** a due tracce indipendenti (`3:2`, `4:3`, `5:4`, `5:3`) e **Matrice Dodecafonica 12×12** (`P`, `R`, `I`, `RI`) proiettata sul manico. |

---

## Motore Audio e Architettura Tecnica

L'applicazione funziona interamente lato client senza dipendenze da file audio esterni né backend obbligatori:

- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (con design token dedicati in `src/index.css`).
- **Motore Audio (`src/audio/audioEngine.ts`):** sintesi fisica a corda pizzicata **Karplus-Strong** su **Web Audio API**, catena effetti (`WaveShaperNode` → `BiquadFilterNode` → `DynamicsCompressorNode` → `GainNode`) con 3 preset timbrici (`Acoustic`, `Clean`, `Crunch`), Drone continuo e scheduler ritmico ancorato a `AudioContext.currentTime`.
- **Grafica & Visualizzazione:** componenti SVG nativi (`Fretboard`, `StaffNotation`, `CircleOfFifths`) e 18 icone vettoriali GT Retro in `public/assets/icons/`.
- **Persistenza Locale:** salvataggio automatico in `localStorage` (`egt_state_v1`) per XP, moduli completati, statistiche dei quiz, segnalibri e preferenze audio/notazione.

---

## Avvio Locale

Requisiti: **Node.js** (v18 o superiore) e **npm**.

```bash
# Installa le dipendenze
npm install

# Avvia il server di sviluppo (http://localhost:3000)
npm run dev

# Verifica i tipi TypeScript
npm run lint

# Compila la build di produzione in dist/
npm run build
```

---

## Cronologia delle Modifiche

Le voci sono in ordine dalla più recente alla più vecchia. Ogni voce riporta la data e il commit di riferimento.

### 2026-12-25 · Versione mobile da app

Tutte le modifiche valgono solo fino a 760 px di larghezza: il desktop è rimasto identico (verificato al pixel a 1440 e 1024 px).

- **Barra in alto compatta e fissa**: titolo breve, XP e audio.
- **Barra delle schede in basso**, come in un'app: Moduli (con il codice del modulo aperto), Cerca, Segnalibri, Audio. L'indice laterale sparisce e i moduli si aprono in un **foglio che sale dal basso**. Anche ricerca, segnalibri e impostazioni sono fogli dal basso.
- **Niente esce più dallo schermo**: i menu a tendina si adattano, i gruppi di controlli vanno a capo, i campi hanno testo a 16 px (iPhone non fa più lo zoom automatico).
- **Manico**: scorre da solo fino alla posizione scelta, i nomi delle corde restano fissi a sinistra mentre si scorre, c'è un avviso "Scorri il manico".
- Paginazione a pulsanti pieni, tocchi senza evidenziazioni "appiccicate", spazi per notch e barra di sistema.
- **Installabile sulla schermata Home** (manifest, icona, colore della barra): si apre a schermo intero come un'app.

### 2026-12-19 · Accordi suonabili e manici coerenti in tutta l'app

- **Allenatore · Accordi**: la **barra del barré** sul manico, i **numeri delle dita** sui pallini (selettore Dita / Note / Gradi, Dita predefinito), la riga "Come si suona" corda per corda (tasto e dito, a vuoto, non suonare) e una legenda chiara. La scala intorno all'accordo ora è spenta di default (interruttore "Scala intorno") e non copre più il barré.
- Nuova logica in `positions.ts` per trovare barré e diteggiatura di ogni forma, verificata su 12 tonalità e 8 tipi di accordo.
- **Manici coerenti**: le note "speciali" (nota caratteristica dei modi, gradi alterati, relativa minore, eccezione della corda di Si) non sono più marroni ma grigie con l'anello arancio; nel modulo 06 le note del voicing sono grigie come altrove. Didascalie aggiornate.

### 2026-12-19 · Testi di teoria nei moduli 01–09

- Ogni sezione dei moduli 01–09 ha di nuovo la **spiegazione teorica completa**, presa dal Master Index (sezione "Spiegazione teorica") e dalla prosa del corpus v15, riscritta in modo più chiaro e messa subito sopra il widget che la mette in pratica.
- Nuovi file: `src/data/lessons.ts` (i testi) e `src/components/ui/Lesson.tsx` (paragrafi, elenchi, formule, tabelle e riquadri).
- Corrette alcune imprecisioni del testo di partenza: relativa minore di Do (La minore, non Sol/La), scala "zingara minore" (la formula indicata è la bizantina / doppia armonica), scala giapponese (la formula è la scala In, non Hirajoshi), regola delle forme sulla corda di Si.

### 2026-12-19 · Nuovo Allenatore del manico (posizioni tradizionali e CAGED)

- **Allenatore (modulo 00) riscritto** sulle specifiche consolidate (`claude/allenatore-specifiche.md` nel progetto) e sul prototipo conservato in [`docs/prototipi/`](docs/prototipi/):
  - **Quiz note**: tutte le corde o una sola, solo note naturali, suggerimento a tre livelli (riferimento sul manico, promemoria, risposta), note da ripassare che ripartono con il primo suggerimento.
  - **Note**: una nota evidenziata su tutto il manico e, toccando una casella, nome, ottava reale, corda e tasto.
  - **Scale** e **Accordi** mostrati una posizione alla volta. Sistema **Tradizionale** (predefinito: posizione = tasto dell'indice in numeri romani, un dito per tasto, scala dalla tonica più grave alla più acuta, I posizione aperta) oppure **CAGED** (cinque forme con la posizione accanto). Accordi maggiori, minori, 7, Maj7, m7, sus4, diminuiti e aumentati con le forme suonabili e la scala di contorno sfumata.
  - Note scritte correttamente per tonalità (Mi♭ in Do minore, non Re♯) secondo la notazione scelta nelle impostazioni.
- Nuovo modulo dati `src/data/positions.ts` con la logica delle posizioni, verificato su tutte le tonalità.
- **Fretboard**: zona della posizione evidenziata, anelli per la nota di partenza e per le note dell'accordo, stati "in trasparenza", "contorno" e "corda muta".
- Tolto l'effetto al passaggio del mouse sulle caselle del manico, in tutta l'app.
- Tolti basso e ukulele dall'Allenatore.
- **Tipografia uniforme in tutta l'app**: Space Grotesk per testi, titoli, etichette, pulsanti e schede (niente più maiuscolo spaziato); IBM Plex Mono solo per i dati (note sul manico, numeri dei tasti, sigle, codici dei moduli, XP).
- **Note sul manico**: la tonica resta arancio, le altre note diventano grigio scuro con testo chiaro (non più blu).
- **Manico con l'estetica del prototipo**: piano unico color pietra, corde e tasti sottili, capotasto marcato, nessuna casella bianca.
- Intestazione e menu: tolta la dicitura "GT · Documentazione tecnica · Applicazione allo strumento" e i testi riempitivi ("Percorso completo…").

### 2026-12-17 · Pulizia del template e piccole correzioni

- **Dipendenze:** rimossi i pacchetti non utilizzati dal codice (`@google/genai`, `express`, `dotenv`, `motion`, `lucide-react`, `tsx`, `@types/express`); il pacchetto è stato rinominato da `react-example` a `easyguitartheory` e lo script `clean` ora rimuove solo `dist/`.
- **Residui di Google AI Studio:** eliminati `.env.example` (variabili `GEMINI_API_KEY` e `APP_URL` mai usate), `metadata.json` e l'immagine inutilizzata `public/assets/aistudio/image_86ef6f9e.png`.
- **Configurazione Vite:** rimossi il plugin che copiava `src/assets` (cartella inesistente) e le opzioni `DISABLE_HMR` specifiche di AI Studio; `__dirname` sostituito con `import.meta.dirname`, eliminando l'avviso in fase di build.
- **Documentazione:** `README_TEMP.md` spostato in [`docs/guida-studio-codice.md`](docs/guida-studio-codice.md).
- **Modulo 09 · Matrice Dodecafonica:** i timer che evidenziano la serie durante l'ascolto vengono cancellati a ogni nuova riproduzione e quando si lascia il modulo, evitando evidenziazioni sovrapposte e aggiornamenti di stato su un componente smontato.
- **Modulo 07 · Hint storico sui modi:** corretto il refuso "plasmase"; precisato che i nomi greci sono arrivati attraverso i teorici medievali e indicano scale diverse (il Frigio greco corrisponde all'incirca al nostro Dorico), con esempi di ethos tratti da Aristotele e Platone.

### 2026-12-15 · Rimozione di esbuild (`adb8b19`)

- Eliminata la dipendenza `esbuild`, non più necessaria con Vite 8.

### 2026-12-15 · Prima versione dell'applicazione (`b0f04dc`)

- Laboratorio interattivo GT Retro con React 19, TypeScript, Tailwind CSS v4 e Vite.
- Moduli 00–09: Allenatore del manico, note, intervalli ed ear training, notazione e circolo delle quinte, ritmo e TAB Studio, scale, accordi e voicings, modi diatonici, scale esotiche e simmetriche, poliritmi e dodecafonia.
- Componenti condivisi `Fretboard`, `StaffNotation`, `CircleOfFifths`, `TabPlayer`, `QuizRunner` e `SongHintsGrid`.
- Motore audio Web Audio con sintesi Karplus-Strong, 3 preset timbrici, drone e scheduler ritmico.
- Ricerca globale (`Ctrl/Cmd + K`), segnalibri, impostazioni e salvataggio dei progressi in `localStorage`.
- Set di 18 icone SVG GT Retro.

### 2026-12-15 · Creazione della repository (`7e58b84`)

- Commit iniziale con il README di partenza.
