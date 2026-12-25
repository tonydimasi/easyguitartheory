// Testi di teoria dei moduli 01–09.
// Fonte: "Master Index Chitarra" (sezione 1 · Spiegazione teorica di ogni modulo) e prosa del corpus v15,
// riscritti per chiarezza e corretti dove il testo originale conteneva imprecisioni.
// Sintassi: **grassetto**, `dato` (monospace).

export type LessonBlock =
  | { type: 'h'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'formula'; text: string }
  | { type: 'note'; text: string }
  | { type: 'table'; head: string[]; rows: string[][] };

export const LESSONS: Record<string, LessonBlock[]> = {
  // ===================================================================== MODULO 01
  'm01-1': [
    { type: 'p', text: 'Nella musica occidentale l’**ottava** (la distanza tra un Do e il Do successivo) è divisa in **12 note** tutte alla stessa distanza tra loro. Messe in fila formano la **scala cromatica**: `C – C♯ – D – D♯ – E – F – F♯ – G – G♯ – A – A♯ – B`, poi si ricomincia da C.' },
    { type: 'p', text: 'La distanza più piccola tra due note di questo sistema si chiama **semitono**. Sulla chitarra è facilissimo vederla: **un tasto = un semitono**. Due tasti di distanza fanno un **tono intero**.' },
    { type: 'ul', items: [
      'Da un tasto al tasto subito dopo, sulla stessa corda: 1 semitono.',
      'Saltando un tasto: 2 semitoni, cioè 1 tono.',
      'Dopo 12 tasti ritrovi la stessa nota, un’ottava più acuta: per questo il **12° tasto** ha il doppio pallino.',
    ] },
    { type: 'h', text: 'Perché tutti i semitoni sono uguali: il temperamento equabile' },
    { type: 'p', text: 'Chitarra e pianoforte sono accordati con il **temperamento equabile**. Ogni volta che sali di un tasto, la frequenza della nota viene moltiplicata sempre per lo stesso numero, la radice dodicesima di 2: `¹²√2 ≈ 1,05946`. Fatto 12 volte di fila, il risultato è esattamente 2: la frequenza raddoppia ed ecco l’ottava.' },
    { type: 'p', text: 'Il vantaggio pratico è enorme: un intervallo ha la **stessa forma in qualunque punto del manico**. Una scala imparata in un punto si sposta altrove semplicemente facendola scivolare, senza cambiare diteggiatura.' },
  ],
  'm01-2': [
    { type: 'p', text: 'Le note fondamentali sono 7 e si chiamano **note naturali**: Do, Re, Mi, Fa, Sol, La, Si. Nella notazione anglosassone, usata in tutto il mondo per le sigle degli accordi, diventano `C D E F G A B` (C = Do, D = Re, E = Mi, F = Fa, G = Sol, A = La, B = Si).' },
    { type: 'p', text: 'Le altre 5 note della scala cromatica stanno negli spazi tra le naturali e si scrivono con i **simboli di alterazione**:' },
    { type: 'table', head: ['Simbolo', 'Nome', 'Effetto sul manico'], rows: [
      ['`♯`', 'Diesis', 'alza di 1 semitono: 1 tasto verso il corpo della chitarra'],
      ['`♭`', 'Bemolle', 'abbassa di 1 semitono: 1 tasto verso il capotasto'],
      ['`♮`', 'Bequadro', 'annulla un’alterazione precedente e riporta la nota naturale'],
      ['`×` o `♯♯`', 'Doppio diesis', 'alza di 2 semitoni (1 tono)'],
      ['`♭♭`', 'Doppio bemolle', 'abbassa di 2 semitoni (1 tono)'],
    ] },
    { type: 'h', text: 'La regola che devi ricordare: Mi–Fa e Si–Do' },
    { type: 'p', text: 'Tra quasi tutte le note naturali vicine c’è **un tono**: per esempio tra Do e Re c’è un tasto in mezzo, il Do♯. Ci sono però **due eccezioni**: tra **Mi e Fa** e tra **Si e Do** c’è un solo semitono. Sono tasti attaccati, senza nessuna nota in mezzo.' },
    { type: 'note', text: 'Se conosci la corda a vuoto e questa regola, puoi trovare qualsiasi nota contando i tasti. Esempio sulla 6ª corda (Mi): tasto 1 = Fa (Mi–Fa è un semitono), tasto 3 = Sol, tasto 5 = La, tasto 7 = Si, tasto 8 = Do (Si–Do è un semitono).' },
  ],
  'm01-3': [
    { type: 'p', text: 'Una nota alterata si può raggiungere salendo da sotto o scendendo da sopra. Il tasto tra Do e Re si chiama **Do♯** se ci arrivi salendo dal Do, **Re♭** se ci arrivi scendendo dal Re. Il suono è identico, il nome no: queste note si chiamano **enarmoniche**.' },
    { type: 'ul', items: [
      '`Do♯ = Re♭`, `Re♯ = Mi♭`, `Fa♯ = Sol♭`, `Sol♯ = La♭`, `La♯ = Si♭`.',
      'Anche le naturali hanno nomi enarmonici: `Si♯ = Do`, `Mi♯ = Fa`, `Fa♭ = Mi`, `Do♭ = Si`.',
      'Con le doppie alterazioni: `Fa× = Sol`, `La♭♭ = Sol`.',
    ] },
    { type: 'p', text: '**Quale nome si usa?** Dipende dal contesto. In una scala ogni lettera compare una volta sola: in Fa maggiore si scrive Si♭ e non La♯, perché il La c’è già. In una melodia che sale si preferisce il diesis, in una che scende il bemolle.' },
  ],
  'm01-4': [
    { type: 'h', text: 'La chitarra suona un’ottava sotto lo spartito' },
    { type: 'p', text: 'La chitarra è uno **strumento traspositore d’ottava**: la sua musica si scrive in chiave di Sol, ma suona **un’ottava più in basso** di come è scritta. Quando leggi il Do centrale (Do4) e premi il 3° tasto della 5ª corda, la chitarra produce in realtà un **Do3**, circa 130,8 Hz invece di 261,6 Hz.' },
    { type: 'p', text: 'Il motivo è pratico: senza questo accorgimento le tre corde gravi richiederebbero la chiave di basso o tantissime linee sotto il pentagramma. Così tutta la chitarra si legge su un solo rigo.' },
    { type: 'h', text: 'Le corde a vuoto e le accordature alternative' },
    { type: 'p', text: 'In accordatura standard, dalla corda più grave alla più acuta, le corde a vuoto sono: **6ª Mi · 5ª La · 4ª Re · 3ª Sol · 2ª Si · 1ª Mi**. Al 12° tasto di ogni corda la sequenza delle note ricomincia, un’ottava sopra.' },
    { type: 'ul', items: [
      '**Drop D** (Re La Re Sol Si Mi): solo la 6ª corda scende di un tono, da Mi a Re. I power chord sulle corde gravi si suonano con un dito solo.',
      '**D Standard** (Re Sol Do Fa La Re): tutte le corde scendono di un tono.',
      '**Mezzo tono sotto** (Mi♭ La♭ Re♭ Sol♭ Si♭ Mi♭): tutte le corde scendono di un semitono. Meno tensione, bending più facili, suono più scuro.',
      '**Open G** (Re Sol Re Sol Si Re): le corde a vuoto formano un accordo di Sol maggiore.',
      '**DADGAD** (Re La Re Sol La Re): accordatura modale, tipica del folk e del rock celtico.',
    ] },
    { type: 'h', text: 'Listen Intensely: ascoltare davvero una nota (Steve Vai)' },
    { type: 'p', text: 'Sapere dove si trova un Do è **studio accademico**. Steve Vai propone di affiancarlo allo **studio esperienziale**: pizzica una sola nota e ascoltala fino a quando si spegne, con tutta l’attenzione. Non pensare alla lettera: osserva il timbro, il colore, se ti trasmette tensione o riposo.' },
    { type: 'p', text: 'È così che la mappa del manico smette di essere una nozione e diventa sensibilità musicale: riconosci le note anche dal suono, non solo dalla posizione.' },
  ],

  // ===================================================================== MODULO 02
  'm02-1': [
    { type: 'p', text: 'Un **intervallo** è la distanza tra due note, misurata in semitoni (cioè in tasti). La prima nota, quella da cui misuri, si chiama **radice** o tonica.' },
    { type: 'ul', items: [
      '**Intervallo melodico**: le due note suonano una dopo l’altra, come in una melodia.',
      '**Intervallo armonico**: le due note suonano insieme. È il mattone con cui si costruiscono gli accordi.',
    ] },
    { type: 'h', text: 'Come si dà il nome a un intervallo' },
    { type: 'p', text: 'Il nome ha sempre **due parti**: un numero e una qualità.' },
    { type: 'ol', items: [
      '**Il numero** si ottiene contando le lettere, la prima e l’ultima comprese. Da Do a Mi: Do, Re, Mi = 3 lettere, quindi è una **terza**. Da Do a Sol: 5 lettere, una **quinta**.',
      '**La qualità** dipende dai semitoni esatti: giusta (P), maggiore (M), minore (m), aumentata (A) o diminuita (d). Do–Mi (4 semitoni) è una terza **maggiore**; Do–Mi♭ (3 semitoni) è una terza **minore**: stesse lettere, qualità diversa.',
    ] },
    { type: 'note', text: 'Prova qui sotto: scegli due note e ascolta l’intervallo prima melodico, poi armonico.' },
  ],
  'm02-2': [
    { type: 'p', text: 'Gli intervalli dentro l’ottava (da 0 a 12 semitoni) si dicono **semplici**. Le qualità seguono due famiglie:' },
    { type: 'ul', items: [
      '**Giusti (P)**: unisono, quarta, quinta e ottava. Hanno rapporti di frequenza semplicissimi (ottava 2:1, quinta 3:2, quarta 4:3) e suonano stabili.',
      '**Maggiori e minori (M / m)**: seconda, terza, sesta e settima. La versione minore è un semitono più stretta della maggiore.',
      'Allargando di un semitono un intervallo giusto o maggiore si ottiene un intervallo **aumentato (A)**; stringendo un giusto o un minore si ottiene un **diminuito (d)**.',
      'Il **tritono** (6 semitoni) è a metà ottava: si chiama quarta aumentata o quinta diminuita, a seconda di come si scrive.',
    ] },
    { type: 'h', text: 'Oltre l’ottava: gli intervalli composti' },
    { type: 'p', text: 'Sopra i 12 semitoni gli intervalli si dicono **composti**: sono un intervallo semplice più un’ottava. Nella chitarra jazz, fusion e prog servono soprattutto per gli accordi estesi:' },
    { type: 'table', head: ['Intervallo', 'Semitoni', 'Equivale a'], rows: [
      ['Nona (9ª)', '`14`', 'ottava + seconda maggiore'],
      ['Undicesima (11ª)', '`17`', 'ottava + quarta giusta'],
      ['Tredicesima (13ª)', '`21`', 'ottava + sesta maggiore'],
    ] },
    { type: 'p', text: 'Nella tabella qui sotto trovi tutti gli intervalli da 0 a 21 semitoni: tocca una riga per ascoltarla.' },
  ],
  'm02-3': [
    { type: 'p', text: 'La chitarra ha un vantaggio unico: ogni intervallo ha una **forma fissa** rispetto alla radice. Non serve contare semitoni: basta riconoscere la figura.' },
    { type: 'h', text: 'Sulla stessa corda (in orizzontale)' },
    { type: 'p', text: '1 tasto = seconda minore · 2 tasti = seconda maggiore · 3 tasti = terza minore · 4 tasti = terza maggiore, e così via: ogni tasto aggiunge un semitono.' },
    { type: 'h', text: 'Tra due corde vicine (in verticale)' },
    { type: 'p', text: 'Tra le coppie di corde Mi–La, La–Re, Re–Sol e Si–Mi la distanza è una quarta giusta. Ecco le forme rispetto alla radice, guardando la corda subito più acuta:' },
    { type: 'ul', items: [
      '**Quarta giusta (P4)**: stesso tasto.',
      '**Quinta giusta (P5)**: 2 tasti più avanti. È la forma del power chord.',
      '**Terza maggiore (M3)**: 1 tasto più indietro.',
      '**Terza minore (m3)**: 2 tasti più indietro.',
      '**Ottava (P8)**: due corde più su e 2 tasti più avanti.',
    ] },
    { type: 'note', text: '⚠ **L’eccezione della 2ª corda (Si).** Tra la 3ª corda (Sol) e la 2ª (Si) c’è una terza maggiore, non una quarta. Per questo ogni forma che passa dalla 3ª alla 2ª corda va **spostata di un tasto in avanti**. Esempio: la quinta di un La al 2° tasto della 3ª corda non è al 4° tasto della 2ª, ma al 5°.' },
  ],
  'm02-4': [
    { type: 'p', text: 'Imparare la tabella degli intervalli è la parte accademica. Steve Vai insiste su quella esperienziale: ogni intervallo ha una **personalità**, e riconoscerla a orecchio è la base per improvvisare e comporre.' },
    { type: 'p', text: 'Mentre ascolti, chiediti: è **stabile** o chiede di risolvere? È **luminoso**, malinconico, misterioso, aggressivo? Per esempio la terza maggiore suona solare, la terza minore malinconica, il tritono instabile e teso, la quinta piena e potente.' },
  ],

  // ===================================================================== MODULO 03
  'm03-1': [
    { type: 'p', text: 'La notazione tradizionale si scrive sul **pentagramma**: 5 linee orizzontali e i 4 spazi tra di esse. Le note stanno sulle linee o negli spazi: più una nota è in alto, più è acuta. Quando una nota esce dal pentagramma si aggiungono brevi **linee di taglio** sopra o sotto.' },
    { type: 'p', text: 'All’inizio del rigo c’è la **chiave**, che stabilisce quale nota corrisponde a quale linea:' },
    { type: 'ul', items: [
      '**Chiave di Sol** (o di violino): il Sol è sulla 2ª linea dal basso. È la chiave della chitarra, del flauto, del violino e della mano destra del pianoforte.',
      '**Chiave di Fa** (o di basso): il Fa è sulla 4ª linea dal basso. La usano basso elettrico, violoncello, trombone e la mano sinistra del pianoforte.',
      '**Chiave neutra** (percussioni): due barre verticali. Non indica altezze, serve per gli strumenti senza intonazione precisa come la batteria.',
    ] },
    { type: 'note', text: 'Ricorda la trasposizione vista nel modulo 01: la chitarra si legge in chiave di Sol ma suona un’ottava sotto. Il Do sotto il pentagramma (Do4) sulla chitarra è il 3° tasto della 5ª corda.' },
  ],
  'm03-2': [
    { type: 'p', text: 'Invece di scrivere un diesis o un bemolle davanti a ogni nota, all’inizio del rigo, subito dopo la chiave, si mette l’**armatura di chiave**: dichiara la tonalità e dice quali note sono alterate per tutto il brano.' },
    { type: 'p', text: 'Le alterazioni compaiono sempre nello **stesso ordine**:' },
    { type: 'formula', text: 'Diesis: Fa♯ – Do♯ – Sol♯ – Re♯ – La♯ – Mi♯ – Si♯' },
    { type: 'formula', text: 'Bemolli: Si♭ – Mi♭ – La♭ – Re♭ – Sol♭ – Do♭ – Fa♭' },
    { type: 'h', text: 'Il trucco per riconoscere la tonalità maggiore' },
    { type: 'ul', items: [
      '**Con i diesis**: guarda l’ultimo diesis a destra e sali di un semitono. Ultimo diesis Sol♯ → **La maggiore**.',
      '**Con i bemolli**: il **penultimo** bemolle è il nome della tonalità. Si♭, Mi♭, La♭ → **Mi♭ maggiore**. L’unica eccezione è un solo bemolle (Si♭): **Fa maggiore**.',
      'Nessuna alterazione: **Do maggiore** (o La minore).',
    ] },
  ],
  'm03-3': [
    { type: 'p', text: 'Il **circolo delle quinte** è la mappa di tutte le 12 tonalità. Sono disposte in cerchio, ognuna a una quinta giusta (7 semitoni) dalla vicina.' },
    { type: 'ul', items: [
      '**In senso orario** si sale di una quinta e si aggiunge un diesis: Do (0) → Sol (1♯) → Re (2♯) → La (3♯) → Mi (4♯) → Si (5♯) → Fa♯ (6♯) → Do♯ (7♯).',
      '**In senso antiorario** si sale di una quarta (o si scende di una quinta) e si aggiunge un bemolle: Do (0) → Fa (1♭) → Si♭ (2♭) → Mi♭ (3♭) → La♭ (4♭) → Re♭ (5♭) → Sol♭ (6♭) → Do♭ (7♭).',
    ] },
    { type: 'h', text: 'Le relative minori' },
    { type: 'p', text: 'Ogni armatura vale per **due tonalità**: una maggiore e la sua **relativa minore**. Hanno le stesse identiche note ma un centro diverso. La relativa minore parte dal **6° grado** della maggiore, cioè una terza minore (3 semitoni) sotto la tonica.' },
    { type: 'p', text: 'Esempi: **Do maggiore / La minore** (nessuna alterazione), **Sol maggiore / Mi minore** (1♯, Fa♯). Nel cerchio qui sotto le minori sono all’interno, sotto la loro maggiore.' },
  ],

  // ===================================================================== MODULO 04
  'm04-1': [
    { type: 'p', text: 'Il pentagramma dice **quale** nota suonare; il ritmo dice **quando** e **per quanto**. Le durate si dividono sempre a metà, partendo dalla più lunga (in un tempo di 4/4):' },
    { type: 'table', head: ['Figura', 'Nome inglese', 'Durata'], rows: [
      ['Semibreve', 'whole note', '4 quarti'],
      ['Minima', 'half note', '2 quarti'],
      ['Semiminima', 'quarter note', '1 quarto (1 battito)'],
      ['Croma', 'eighth note', '½ quarto: 2 per battito'],
      ['Semicroma', 'sixteenth note', '¼ di quarto: 4 per battito'],
      ['Biscroma e semibiscroma', '32nd, 64th', 'suddivisioni ancora più rapide, per passaggi veloci e ornamenti'],
    ] },
    { type: 'h', text: 'Punto di valore e legatura' },
    { type: 'ul', items: [
      '**Punto di valore**: un punto a destra della nota aggiunge **metà** della sua durata. Una semiminima puntata vale 1 + ½ = **1,5 battiti**.',
      '**Legatura di valore**: una linea curva tra due note **uguali** somma le durate in un unico suono, senza ripizzicare la corda.',
    ] },
    { type: 'h', text: 'Il tempo (metro)' },
    { type: 'p', text: 'All’inizio del brano due numeri indicano il **metro**: quello in basso dice l’unità (4 = semiminima, 8 = croma), quello in alto quante ne entrano in una battuta. **4/4**: quattro semiminime, il metro più comune. **3/4**: tre semiminime, il valzer. **6/8**: sei crome raggruppate in due gruppi da tre, con accenti sull’1 e sul 4.' },
  ],
  'm04-2': [
    { type: 'h', text: 'La tablatura' },
    { type: 'p', text: 'La **tablatura** (TAB) è una notazione pensata apposta per gli strumenti a corde con i tasti. Ha **6 linee**, una per corda, disposte come se guardassi la chitarra appoggiata sulle gambe:' },
    { type: 'ul', items: [
      'la linea **in alto** è la **1ª corda** (Mi acuto);',
      'la linea **in basso** è la **6ª corda** (Mi grave);',
      'i **numeri** indicano il tasto da premere; `0` è la corda a vuoto.',
    ] },
    { type: 'p', text: 'La TAB dice dove mettere le dita ma non quanto dura ogni nota: per questo spesso è affiancata dal pentagramma o dai segni ritmici. Per chitarre a 7 o 8 corde basta aggiungere linee in basso.' },
    { type: 'h', text: 'Le articolazioni espressive' },
    { type: 'ul', items: [
      '**Hammer-on** (`h`): pizzichi una nota e "martelli" con un dito un tasto più alto della stessa corda, senza ripizzicare.',
      '**Pull-off** (`p`): pizzichi una nota e tiri via il dito strappando leggermente la corda, così suona un tasto più basso o la corda a vuoto.',
      '**Slide** (`s` o `/` `\\`): fai scivolare il dito lungo la corda da un tasto all’altro.',
      '**Bend** (`b`): spingi la corda in alto o in basso per alzare la nota di un semitono, di un tono (full) o più. Il **release** la riporta giù.',
      '**Pre-bend** (`pb`): tiri la corda prima di pizzicarla e poi la lasci scendere: senti la nota calare.',
      '**Vibrato** (`vib` o `~~`): piccoli bend rapidi e regolari che fanno "respirare" la nota.',
      '**Palm mute** (`P.M.`): appoggi il palmo della mano destra sulle corde vicino al ponte; il suono diventa corto, cupo e percussivo.',
      '**Dinamiche** (`pp` → `ff`, `sfz`): indicano il volume, da pianissimo a fortissimo, fino all’accento improvviso.',
    ] },
  ],
  'm04-3': [
    { type: 'p', text: 'Quando pizzichi una corda, vibra per tutta la lunghezza e produce la nota fondamentale. Contemporaneamente vibra anche in metà, terzi, quarti: sono gli **armonici**, che danno il timbro. Toccando la corda nel punto giusto si spegne la fondamentale e resta solo un armonico.' },
    { type: 'h', text: 'Armonici naturali (N.H.)' },
    { type: 'p', text: 'Appoggia il dito **sopra la barretta** del tasto, senza premere la corda sul legno, e pizzica:' },
    { type: 'ul', items: [
      '**12° tasto**: divide la corda a metà e fa suonare il 2° armonico, l’**ottava** della corda a vuoto.',
      '**7° tasto** (o 19°): divide la corda in tre e fa suonare il 3° armonico, un’**ottava più una quinta** sopra.',
      '**5° tasto** (o 24°): divide la corda in quattro e fa suonare il 4° armonico, **due ottave** sopra.',
    ] },
    { type: 'h', text: 'Armonici artificiali (pinch harmonics, A.H.)' },
    { type: 'p', text: 'Si tiene il plettro molto corto, così che il bordo del pollice sfiori la corda un istante dopo l’attacco. La fondamentale si blocca e "strilla" un armonico acuto, in qualunque tasto stai premendo.' },
  ],

  // ===================================================================== MODULO 05
  'm05-1': [
    { type: 'p', text: 'Una **scala** è una sequenza ordinata di note, ascendente o discendente, dentro un’ottava. La distanza di ogni nota dalla tonica si chiama **grado** della scala.' },
    { type: 'h', text: 'La scala maggiore' },
    { type: 'p', text: 'È la scala fondamentale della musica occidentale: 7 note separate da una sequenza fissa di toni (T) e semitoni (S), sempre la stessa in ogni tonalità:' },
    { type: 'formula', text: 'T – T – S – T – T – T – S   →   gradi 1 – 2 – 3 – 4 – 5 – 6 – 7' },
    { type: 'p', text: 'In Do maggiore: Do (T) Re (T) Mi (S) Fa (T) Sol (T) La (T) Si (S) Do. I semitoni cadono proprio tra Mi–Fa e Si–Do, ed è per questo che Do maggiore non ha alterazioni.' },
    { type: 'h', text: 'La scala minore naturale (Eolio)' },
    { type: 'p', text: 'Partendo dalla scala maggiore e abbassando di un semitono **la 3ª, la 6ª e la 7ª** si ottiene la **minore naturale**:' },
    { type: 'formula', text: '1 – 2 – ♭3 – 4 – 5 – ♭6 – ♭7' },
    { type: 'p', text: 'Ogni scala maggiore ha una **relativa minore** con le stesse note, che parte dal suo 6° grado: Do maggiore e **La minore**, Sol maggiore e **Mi minore**.' },
    { type: 'h', text: 'Le pentatoniche' },
    { type: 'p', text: 'Una **pentatonica** ha 5 note per ottava. Togliendo le note che formano i semitoni, restano solo note che stanno bene su quasi ogni accordo della tonalità: per questo è la scala più usata per improvvisare.' },
    { type: 'ul', items: [
      '**Pentatonica maggiore**: la scala maggiore senza il 4° e il 7° grado → `1 – 2 – 3 – 5 – 6`.',
      '**Pentatonica minore**: la minore naturale senza il 2° e il 6° grado → `1 – ♭3 – 4 – 5 – ♭7`.',
    ] },
    { type: 'h', text: 'La scala blues e la blue note' },
    { type: 'p', text: 'La **scala blues** è la pentatonica minore con una nota in più tra il 4° e il 5° grado: la **blue note**, la quinta diminuita (♭5). Rispetto alla tonica forma un tritono e dà il colore ruvido e instabile del blues.' },
    { type: 'formula', text: '1 – ♭3 – 4 – ♭5 – 5 – ♭7' },
    { type: 'note', text: 'Ogni scala si suona **una posizione alla volta**: nell’Allenatore (modulo 00, scheda Scale) trovi le posizioni tradizionali e le forme CAGED di ognuna di queste scale.' },
  ],
  'm05-2': [
    { type: 'h', text: 'Tutto il manico, non solo i box (Steve Vai)' },
    { type: 'p', text: 'Imparare una scala per posizioni è il punto di partenza. Steve Vai però invita a superare la visione per **box isolati** e a sviluppare la **consapevolezza di tutto il manico** (whole-neck awareness): vedere come le posizioni si collegano e si sovrappongono.' },
    { type: 'p', text: 'Un esempio pratico è la **sovrapposizione di scale**. In Sol puoi combinare la **Sol blues** (Sol, Si♭, Do, Do♯, Re, Fa) con la **pentatonica maggiore di Si♭** (Si♭, Do, Re, Fa, Sol): Si♭ maggiore è la relativa maggiore di Sol minore, quindi le due scale hanno quasi tutte le note in comune. Collegando le loro forme e usando le note di passaggio ottieni un suono fluido e moderno.' },
    { type: 'p', text: 'Nell’esploratore qui sotto confronta le forme della stessa scala lungo il manico.' },
  ],

  // ===================================================================== MODULO 06
  'm06-1': [
    { type: 'p', text: 'Due o più note suonate insieme formano un **accordo**. Gli accordi si costruiscono **sovrapponendo terze**, una sopra l’altra.' },
    { type: 'h', text: 'Bicordi, triadi e quadriadi' },
    { type: 'ul', items: [
      '**Bicordi** (double stops): due note insieme, per esempio terze, seste o quinte.',
      '**Triadi**: tre note, cioè radice, terza e quinta.',
      '**Quadriadi** (accordi di settima): si aggiunge un’altra terza sopra la quinta.',
    ] },
    { type: 'table', head: ['Accordo', 'Gradi', 'Esempio in Do'], rows: [
      ['Triade maggiore', '`1 – 3 – 5`', 'C: Do Mi Sol'],
      ['Triade minore', '`1 – ♭3 – 5`', 'Cm: Do Mi♭ Sol'],
      ['Triade diminuita', '`1 – ♭3 – ♭5`', 'Cdim: Do Mi♭ Sol♭'],
      ['Triade aumentata', '`1 – 3 – ♯5`', 'Caug: Do Mi Sol♯'],
      ['Sus2 / Sus4', '`1 – 2 – 5` / `1 – 4 – 5`', 'Csus4: Do Fa Sol (la terza è sostituita)'],
      ['Settima maggiore', '`1 – 3 – 5 – 7`', 'Cmaj7: Do Mi Sol Si'],
      ['Settima di dominante', '`1 – 3 – 5 – ♭7`', 'C7: Do Mi Sol Si♭'],
      ['Settima minore', '`1 – ♭3 – 5 – ♭7`', 'Cm7: Do Mi♭ Sol Si♭'],
      ['Semidiminuito', '`1 – ♭3 – ♭5 – ♭7`', 'Cm7♭5: Do Mi♭ Sol♭ Si♭'],
    ] },
    { type: 'p', text: 'Gli **accordi estesi** aggiungono note oltre l’ottava: 9ª, 11ª e 13ª. Sulla chitarra di solito non si suonano tutte: la quinta (e a volte la terza) si toglie per ragioni di dita e di pulizia del suono.' },
    { type: 'h', text: 'Leggere una sigla: il chord spelling' },
    { type: 'ul', items: [
      '"maj" (o Δ) indica la **7ª maggiore**: Cmaj7 = 1 – 3 – 5 – 7.',
      '"m" o "min" indica la **3ª minore**: Cm.',
      'Il **7 da solo** indica sempre la **7ª minore**: C7 = 1 – 3 – 5 – ♭7.',
      '**add9** aggiunge la 9ª senza la 7ª (1 – 3 – 5 – 9); **9** invece contiene anche la 7ª minore (1 – 3 – 5 – ♭7 – 9).',
      '**alt** (alterato) indica alterazioni della 5ª e/o della 9ª: ♭5, ♯5, ♭9, ♯9.',
    ] },
  ],
  'm06-2': [
    { type: 'p', text: 'Il **voicing** è il modo in cui disponi le note di un accordo, dal basso verso l’alto.' },
    { type: 'ul', items: [
      '**Voicing stretto** (close): le note sono il più vicine possibile, dentro un’ottava (es. Do – Mi – Sol – Si).',
      '**Voicing aperto** (open): le note sono distribuite su più ottave, con spazio tra le voci.',
    ] },
    { type: 'h', text: 'Le inversioni' },
    { type: 'p', text: 'Un accordo cambia nome a seconda di **quale nota sta al basso**: radice al basso = **posizione fondamentale**; 3ª al basso = **1ª inversione** (Cmaj7/E); 5ª al basso = **2ª inversione** (Cmaj7/G); 7ª al basso = **3ª inversione** (Cmaj7/B).' },
    { type: 'h', text: 'Drop 2 e Drop 3' },
    { type: 'p', text: 'Sulla chitarra un voicing stretto a 4 voci è spesso impossibile da diteggiare. La soluzione sono i **drop voicing**:' },
    { type: 'ul', items: [
      '**Drop 2**: prendi la **seconda nota dall’alto** del voicing stretto e abbassala di un’ottava. Le 4 note finiscono su 4 corde vicine, con una presa comoda.',
      '**Drop 3**: abbassi di un’ottava la **terza nota dall’alto**. Il basso si separa dalle altre voci e il suono diventa arioso, perfetto per l’accompagnamento jazz.',
    ] },
    { type: 'h', text: 'Gli accordi di una tonalità: l’armonizzazione della scala maggiore' },
    { type: 'p', text: 'Se costruisci un accordo su ogni grado della scala maggiore usando solo le note della scala, ottieni i 7 **accordi diatonici** della tonalità:' },
    { type: 'table', head: ['Grado', 'Triade', 'Quadriade', 'In Do', 'Funzione'], rows: [
      ['I', 'maggiore', 'maj7', 'Cmaj7', 'tonica (riposo)'],
      ['ii', 'minore', 'm7', 'Dm7', 'sottodominante'],
      ['iii', 'minore', 'm7', 'Em7', 'sostituto della tonica'],
      ['IV', 'maggiore', 'maj7', 'Fmaj7', 'sottodominante'],
      ['V', 'maggiore', '7 (dominante)', 'G7', 'dominante (tensione)'],
      ['vi', 'minore', 'm7', 'Am7', 'relativa minore'],
      ['vii', 'diminuita', 'm7♭5', 'Bm7♭5', 'sensibile (tensione)'],
    ] },
    { type: 'h', text: 'Il sapore degli accordi (Steve Vai)' },
    { type: 'p', text: 'Studiare gli accordi sui libri è solo metà del lavoro. Vai invita a **meditare sul sapore** di ogni accordo: suonalo, chiudi gli occhi e osserva che immagine o che emozione ti evoca (nostalgia, apertura, buio, tensione). Questa relazione con il colore di ogni accordo è ciò che ti fa scegliere il voicing giusto quando componi.' },
  ],

  // ===================================================================== MODULO 07
  'm07-1': [
    { type: 'p', text: 'Un **modo** si ottiene suonando le note di una scala maggiore ma partendo, e fermandosi, su un altro dei suoi 7 gradi. Le note sono le stesse, ma cambia la **tonica**: cambia quindi l’ordine dei toni e dei semitoni, e con esso il colore e l’emozione della scala.' },
    { type: 'p', text: 'Esempio: le note di Do maggiore suonate da **Re a Re** formano il **Re dorico**; da **Mi a Mi** formano il **Mi frigio**.' },
    { type: 'table', head: ['Modo', 'Parte dal', 'Formula', 'Carattere'], rows: [
      ['Ionio', '1° grado', '`1 2 3 4 5 6 7`', 'è la scala maggiore'],
      ['Dorico', '2° grado', '`1 2 ♭3 4 5 6 ♭7`', 'minore con la 6ª maggiore'],
      ['Frigio', '3° grado', '`1 ♭2 ♭3 4 5 ♭6 ♭7`', 'minore scuro ed esotico, con la 2ª minore'],
      ['Lidio', '4° grado', '`1 2 3 ♯4 5 6 7`', 'maggiore sognante, con la 4ª aumentata'],
      ['Misolidio', '5° grado', '`1 2 3 4 5 6 ♭7`', 'maggiore con la 7ª minore: rock, blues, funk'],
      ['Eolio', '6° grado', '`1 2 ♭3 4 5 ♭6 ♭7`', 'è la scala minore naturale'],
      ['Locrio', '7° grado', '`1 ♭2 ♭3 4 ♭5 ♭6 ♭7`', 'instabilissimo: 2ª minore e 5ª diminuita'],
    ] },
    { type: 'h', text: 'Le note caratteristiche' },
    { type: 'p', text: 'Per far "sentire" un modo, e non la scala maggiore di partenza, bisogna mettere in evidenza la sua **nota caratteristica**: quella che lo distingue dalla scala maggiore o minore più vicina.' },
    { type: 'ul', items: [
      '**Dorico**: la 6ª maggiore.',
      '**Frigio**: la 2ª minore.',
      '**Lidio**: la 4ª aumentata (♯4).',
      '**Misolidio**: la 7ª minore (♭7).',
      '**Locrio**: la 5ª diminuita (♭5), insieme alla 2ª minore.',
    ] },
    { type: 'note', text: 'Due modi di pensarli. **Derivato**: Re dorico è il 2° grado di Do maggiore. **Parallelo**: confronti tutti i modi dalla stessa tonica (Do ionio, Do dorico, Do lidio…) e senti subito quale nota cambia. Nell’esploratore qui sotto puoi usare entrambi.' },
  ],
  'm07-2': [
    { type: 'h', text: 'L’armonia modale' },
    { type: 'p', text: 'La musica modale non segue le classiche cadenze tonali (come V7 → I). Di solito si muove su **due o pochi accordi** che girano attorno alla tonica del modo (un "vamp"). Ogni modo genera la propria serie di accordi armonizzando i suoi gradi per terze.' },
    { type: 'p', text: 'Esempio: nel **dorico** l’accordo sulla tonica è minore settima (i m7) e quello sul IV grado è un accordo di settima di dominante (IV7), che contiene proprio la 6ª maggiore caratteristica. In La dorico: Am7 – D7, come in "Oye Como Va".' },
    { type: 'h', text: 'Il sapore dei modi (Steve Vai)' },
    { type: 'p', text: 'In Vaideology Vai chiede di memorizzare l’atmosfera di ogni modo, non solo la formula. Il **dorico** è un minore leggero, che lui associa a un tramonto contro un cielo blu scuro. Il **frigio** ricorda un paesaggio desertico esotico. Il **lidio** è brillante e fluttuante. Il **locrio** è il più scuro e aspro, una specie di fratello brutto del frigio.' },
  ],

  // ===================================================================== MODULO 08
  'm08-1': [
    { type: 'h', text: 'La scala minore armonica e i suoi modi' },
    { type: 'p', text: 'La minore naturale ha la 7ª minore, un tono sotto la tonica. La **minore armonica** alza il 7° grado di un semitono e lo trasforma in **sensibile** (7ª maggiore): nasce una forte spinta verso la tonica e, tra 6° e 7° grado, un salto di **2ª aumentata** (un tono e mezzo) dal sapore mediorientale.' },
    { type: 'formula', text: 'Minore armonica: 1 – 2 – ♭3 – 4 – 5 – ♭6 – 7' },
    { type: 'p', text: 'Armonizzata, produce un accordo di tonica minore con 7ª maggiore (i m(maj7)) e un accordo di dominante V7. Come la scala maggiore, ha 7 modi:' },
    { type: 'ol', items: [
      '**Minore armonica**: `1 2 ♭3 4 5 ♭6 7`',
      '**Locrio ♮6**: `1 ♭2 ♭3 4 ♭5 6 ♭7`',
      '**Ionio ♯5**: `1 2 3 4 ♯5 6 7`',
      '**Dorico ♯4**: `1 2 ♭3 ♯4 5 6 ♭7`',
      '**Frigio dominante**: `1 ♭2 3 4 5 ♭6 ♭7`. Il più famoso: frigio con la 3ª maggiore, perfetto sugli accordi di dominante. Suona flamenco e neoclassico.',
      '**Lidio ♯2**: `1 ♯2 3 ♯4 5 6 7`',
      '**Ultralocrio** (locrio ♭4 ♭♭7): `1 ♭2 ♭3 ♭4 ♭5 ♭6 ♭♭7`',
    ] },
    { type: 'h', text: 'La scala minore melodica e la scala alterata' },
    { type: 'p', text: 'Alzando di un semitono **sia il 6° sia il 7° grado** della minore naturale si ottiene la **minore melodica** (nel jazz si usa uguale salendo e scendendo):' },
    { type: 'formula', text: 'Minore melodica: 1 – 2 – ♭3 – 4 – 5 – 6 – 7' },
    { type: 'ul', items: [
      '**Lidio dominante** (4° modo): `1 2 3 ♯4 5 6 ♭7`. Unisce la 4ª aumentata del lidio alla 7ª minore del dominante.',
      '**Scala alterata** o superlocria (7° modo): `1 ♭2 ♭3 ♭4 ♭5 ♭6 ♭7`, che sul dominante si legge `1 ♭9 ♯9 3 ♯11 ♯5 ♭7`. Contiene tutte e quattro le alterazioni possibili di un accordo di settima di dominante (♭9, ♯9, ♭5, ♯5): è la scala per i dominanti alterati.',
    ] },
    { type: 'h', text: 'Le scale simmetriche' },
    { type: 'p', text: 'Ripetono sempre lo stesso schema di intervalli lungo l’ottava:' },
    { type: 'ul', items: [
      '**Diminuita** (ottatonica, 8 note): alterna tono e semitono (T-S) oppure semitono e tono (S-T). Divide l’ottava in 4 parti uguali di 3 semitoni, quindi ne esistono solo **3 trasposizioni diverse**.',
      '**Esatonale** (whole tone, 6 note): solo toni interi, `1 2 3 ♯4 ♯5 ♭7`. Senza semitoni né quinta giusta, cancella ogni senso di centro tonale: suona sospesa, sognante.',
    ] },
    { type: 'h', text: 'Le scale etniche ed esotiche' },
    { type: 'ul', items: [
      '**Bizantina** (doppia armonica): `1 ♭2 3 4 5 ♭6 7`',
      '**Ungherese minore** (detta anche zingara minore): `1 2 ♭3 ♯4 5 ♭6 7`',
      '**Persiana**: `1 ♭2 3 4 ♭5 ♭6 7`',
      '**Giapponese** (scala In): pentatonica con semitoni, `1 ♭2 4 5 ♭6`',
      '**Balinese** (pelog): `1 ♭2 ♭3 5 ♭6`',
    ] },
  ],
  'm08-2': [
    { type: 'p', text: 'Su un accordo esteso o alterato la domanda è sempre: **quale scala contiene tutte le note dell’accordo?** Una regola utilissima per la scala alterata: invece di imparare un nuovo schema, suona la **minore melodica un semitono sopra** la radice del dominante. Su G7alt, per esempio, usa La♭ minore melodica.' },
  ],

  // ===================================================================== MODULO 09
  'm09-1': [
    { type: 'p', text: 'La metrica moderna va oltre i tempi semplici in 2/4, 3/4 e 4/4.' },
    { type: 'ul', items: [
      '**Tempi dispari**: il numeratore è dispari o asimmetrico, come 5/4, 7/8, 9/8, 13/16.',
      '**Metri composti** (raggruppamenti interni irregolari): una battuta di 7/8 si può organizzare come **4+3** oppure **3+2+2**. Il raggruppamento decide dove cadono gli accenti e quindi come "cammina" il ritmo.',
      '**Polimetria**: due o più metri diversi suonati insieme da strumenti diversi (es. 13/8 contro 12/8). Le battute si riallineano solo dopo un certo numero di misure.',
    ] },
  ],
  'm09-2': [
    { type: 'p', text: 'Un **poliritmo** nasce quando due o più ritmi in contrasto suonano insieme nello stesso spazio di tempo, per esempio 3 note contro 2. Un **gruppo irregolare** (tuplet) inserisce in uno o più battiti un numero di note diverso dalla normale suddivisione, distribuite in modo uniforme:' },
    { type: 'table', head: ['Gruppo', 'Note', 'Nello spazio di'], rows: [
      ['Terzina', '3', '2 note dello stesso valore'],
      ['Quintina', '5', '4 note (o due battiti)'],
      ['Sestina', '6', '4 note'],
      ['Settina', '7', '4 note'],
      ['Gruppi superiori', '9, 11, 13… fino a 23–24', 'più battiti'],
    ] },
    { type: 'p', text: 'Nei livelli più avanzati, come nelle trascrizioni che Steve Vai faceva per Frank Zappa, si trovano i **poliritmi annidati** (nested tuplets): un gruppo irregolare dentro un altro gruppo irregolare.' },
    { type: 'h', text: 'Sentire il ritmo, non contarlo (Steve Vai)' },
    { type: 'p', text: 'Per non restare rigido sui conti, Vai suggerisce di rilassare il corpo, respirare e ascoltare in profondità finché il poliritmo smette di essere un calcolo e diventa un’esperienza naturale, uno stato di flusso in cui il groove scorre da solo.' },
  ],
  'm09-3': [
    { type: 'p', text: 'Nella prima metà del Novecento **Arnold Schoenberg** inventò la **dodecafonia** (o serialismo): un sistema in cui i 12 suoni della scala cromatica sono tutti uguali, senza una tonica che li comandi. La regola base: **nessuna nota si ripete prima che siano state suonate tutte e 12**.' },
    { type: 'p', text: 'Il compositore sceglie un ordine delle 12 note, la **serie**, e la sviluppa con quattro trasformazioni, quasi geometriche:' },
    { type: 'ol', items: [
      '**Originale (P)**: la serie così com’è.',
      '**Retrogrado (R)**: la serie suonata al contrario, dall’ultima nota alla prima.',
      '**Inverso (I)**: la serie capovolta: ogni intervallo che saliva ora scende della stessa quantità, e viceversa.',
      '**Retrogrado dell’inverso (RI)**: l’inverso suonato al contrario.',
    ] },
    { type: 'p', text: 'La **matrice 12×12** qui sotto mostra tutte le trasposizioni di queste quattro forme a partire da una serie.' },
  ],
};
