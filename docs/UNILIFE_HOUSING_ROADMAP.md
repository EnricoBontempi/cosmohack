# UniLife · Roadmap Housing

Piano del 26 dicembre 2026 sulla base [e32bb56](https://github.com/EnricoBontempi/cosmohack/commit/e32bb569bc82eaf30ffb3e57e29196e6a3a379e8). **Stato: H1–H5 fatti in demo con annunci simulati, H6–H8 fatti con due fonti reali (26 dicembre 2026).** Per le fonti vale [HOUSING_SOURCES](HOUSING_SOURCES.md): dove questo documento dice altro (niente scraping, solo fonti con accordo, 50 annunci per fonte), vale quello. **Dal 27 dicembre 2026** Housing si apre senza profilo e da qualunque città, ha un ingresso comune con Meet Your Local e una pagina per ogni casa: dove questo documento dice altro valgono [HOW_IT_WORKS §9](HOW_IT_WORKS.md) e il codice. Questo documento non cambia la coda di lavoro di [AGENTS.md](../AGENTS.md). Eseguire una scheda solo quando il team incarica esplicitamente di lavorare su questo piano.

## 1. Risultato e confini

UniLife ha due sezioni. **Meet Your Local** mantiene l'intero percorso dall'incontro al timbro. **Housing** permette di scorrere affitti, scegliere in base a costi e posizione, salvare, confrontare e proseguire sul sito di origine. Niente ricerca coinquilini, gruppi, altri prodotti, contatti interni con proprietari, pagamenti o prenotazioni. Nessun annuncio alimenta chat o abbinamenti.

**Pilota a Milano** (`milan`, EUR/mese, Europe/Rome). [Il catalogo](../shared/catalog.ts) contiene già tema, fuso e sei università, [i luoghi](../shared/feed/milan.ts) offrono punti selezionabili. Ci sono esempi pubblici locali sia per camere sia per case (§3). Una città permette di verificare a mano zone, distanze e doppioni. La copertura dei fornitori resta da misurare.

- Primo incremento H1 in demo, con due ingressi sintetici indipendenti e tutto il percorso fino all'apertura della scheda di origine simulata.
- Demo completa dopo H2–H5. Solo appartamenti interi (monolocali inclusi) e camere private, canone mensile fisso positivo. Escludere vendite, letti condivisi, soggiorni a notte, prezzi «a partire da» senza importo fisso e valute diverse. Limite pilota di 50 offerte per fonte, due fonti, 30 preferiti per profilo, confronto di 2–3.
- H6 può procedere mentre si sviluppa la demo. H7 con un solo fornitore è un collaudo privato. V1 reale solo dopo H8 con due fonti indipendenti autorizzate, foto utilizzabili, entrambe le tipologie nel complesso e aggiornamenti provati. Nessun passaggio automatico da reale a demo.

## 2. Cosa conservare e cosa separare

Prima di intervenire leggere [README](../README.md), [PRODOTTO §11](PRODOTTO.md), [ROADMAP §§3–6](ROADMAP.md), [NIGHT_2](NIGHT_2.md) e [NIGHT_3](NIGHT_3.md). Le estensioni spiegano perché il codice attuale contiene anche appuntamenti, mappa, QR e feed. Restano le decisioni sociali, il limite 18+, i due ruoli, l'inglese nell'app e l'assenza di AI nel prodotto.

| Area osservata | Decisione |
| --- | --- |
| [App](../src/App.tsx), [sessione](../src/lib/session.ts), [barra](../src/components/TabBar.tsx) | Conservare BrowserRouter, Entry, inside/outside, chiave token, tema, banner e quattro tab sociali. Aggiungere un selettore testuale UniLife in Discover e nell'intestazione Housing. Meet Your Local torna a /discover. Nessun nuovo onboarding. |
| [Marchio](../shared/brand.ts) | Aggiungere il nome ombrello separato da APP_NAME e TAGLINE sociali. Presentarlo anche sulla landing mantenendo titoli, pulsanti e priorità degli inviti. |
| [CityFeed](../src/screens/city/CityFeed.tsx) | Riprendere scorrimento verticale, gerarchia foto, crediti e link. Creare componenti autonomi caricati con lazy. Nessun post sponsorizzato, missione o FindSomeone in Housing. Il topic housing nel profilo è un interesse sociale. |
| [Schema](../convex/schema.ts), [sessione server](../convex/model/session.ts) | Stesso profilo e soggiorno attivo per accesso e città. Preferiti privati separati da stays.wishes. Nessuna lettura delle posizioni di incontro, nessuna modifica a swipes o matches. |
| [Demo](../convex/demo.ts), [pulizia](../convex/cleanup.ts), [cron](../convex/crons.ts) | Inserire i dati fittizi una volta in createWorld, mai entrando su invito. Separare ogni world da real. Aggiungere pulizia e pianificazione dedicate senza alterare la scadenza degli incontri. |

**Contratto di navigazione.** Aggiungere /housing e /housing/saved sotto inside, poi /housing/compare. Da anonimo vale il ritorno a /. Conservare /, /join, /discover, /city, /map, /stamp/:missionId, /matches, /matches/:matchId, /matches/:matchId/missions, /passport, /profile e relative /edit, /city, /blocked. Nessun prefisso aggiunto. Mantenere i parametri city, demo e role e il redirect a /discover. Il cambio sezione non cambia token, ruolo o città. Fuori Milano mostrare “Housing is available in Milan only” e ritorno a Discover, senza cambiare soggiorno. Tornando a Milano ricompaiono i salvataggi. Lasciare intatti gli effetti globali di match e timbro.

## 3. Istruttoria sulle fonti

Verifica del 26 dicembre 2026 su pagine pubbliche e condizioni, senza credenziali, download massivi o chiamate autenticate. I campioni sono puntuali, possono cambiare o sparire. I campi visibili non provano lo schema di un feed. Non incorporare contenuti dei campioni nel codice o nei test.

| Candidato e accesso osservato | Dati, foto e aggiornamento osservati | Condizioni, limiti e decisione |
| --- | --- | --- |
| **idealista** · [richiesta Search API](https://developers.idealista.com/access-request) con descrizione del progetto e chiave su richiesta | [Risultati camere Milano](https://www.idealista.it/affitto-stanze/milano-milano/con-data-disponibile-da_2026-11-01/) con link, anteprima, zona, canone, locali e data di disponibilità. L'apertura diretta del [dettaglio provato](https://www.idealista.it/immobile/28818867/) non è riuscita nello strumento di verifica. Nessuna prova sulla frequenza di sincronizzazione. | [Condizioni italiane](https://www.idealista.it/assistenzautenti/articoli/condizioni-generali-del-servizio/) richiedono consenso scritto preventivo per accesso automatizzato e pongono vincoli anche ai link profondi in ambito commerciale o concorrenziale. Prima candidatura API. Confermare Italia, camere, foto, costi, coordinate, pagine, quote e ritiri. |
| **Spotahome** · [partnership educativa](https://www.spotahome.com/it/become-a-partner-of-spotahome) su candidatura | [Esempio milanese](https://www.spotahome.com/milan/for-rent%3Arooms/1420429) con riferimento, foto, prezzo mensile, utenze, deposito e aggiornamento relativo del calendario. È un posto letto, utile a provare l'esclusione. Il calendario non certifica l'ultimo aggiornamento di tutti i campi. | [Termini](https://www.spotahome.com/terms-and-conditions) riservano i diritti sui materiali prodotti dalla piattaforma e richiedono consenso scritto per il loro uso da terzi. Seconda candidatura solo se UniLife è ammessa e riceve dati riutilizzabili. Nessuna API, esportazione, quota o cadenza garantita dalla pagina partner. |
| **Immobiliare.it** · [scheda appartamento Milano](https://www.immobiliare.it/annunci/119024565/) leggibile pubblicamente | Galleria, planimetria, zona, canone, condominio, cauzione, data di modifica. Alcune stime solo nella descrizione. La data non indica un intervallo di consegna. | [Condizioni](https://www.immobiliare.it/terms/) tutelano anche foto e database e limitano riproduzione e distribuzione in assenza di autorizzazione o altra base applicabile. Continuità di accesso non garantita. Riserva solo con accordo di redistribuzione e interfaccia documentata. |

**Nessun connettore confermato.** Non usare scraping, endpoint privati, link a immagini senza permesso o moduli di pubblicazione come canali di lettura. Un referral da solo non alimenta il feed. Per ciascuna fonte mancano campione autorizzato, diritti, specifiche e prova di aggiornamento. Se le candidature falliscono, valutare con H6 un export fornito direttamente da un operatore autorizzato. Non ipotizzare che esista. Nessun invio di candidature da parte dell'agente.

## 4. Contratto comune agli incrementi

I percorsi nuovi sotto shared/housing/, convex/model/housing/ e src/screens/housing/ sono proposte. Tenere un solo modello di lettura per demo e reale.

- **Offerta** in housingOffers. Chiave logica (world, source, externalId) con indice e upsert atomico. Conservare cityId, kind, zone, rentCents, costi, availableFrom facoltativo, posizione, foto con credito e scadenza se applicabile, URL di dettaglio, sourceUpdatedAt facoltativo, firstSeenAt, lastSeenAt, stato e groupKey. Importi interi in centesimi. Timestamp UTC, data di disponibilità come giorno locale. Mai usare l'ora di importazione come data di pubblicazione.
- **Accesso** tramite requireMe e loadPerson. Ricavare world, profileId e città sul server, rifiutare token invalido, soggiorno assente, città diversa e riferimenti esterni al mondo. Le query pubbliche restituiscono solo campi presentabili. Indici by_world e (world, cityId, source, status) per le offerte, (world, profileId, cityId, groupKey) e by_profile per housingSaves. Nessuna copia di foto o descrizioni nei salvataggi.
- **Lettura limitata** a due sorgenti configurate, ciascuna con insieme completo concordato di massimo 50 record. Rifiutare un lotto oltre limite, senza interpretare il taglio come ritiro. Leggere con indici, proiettare dati compatti, filtrare in memoria sul client solo quanto già autorizzato. Ordinare per prima acquisizione decrescente poi chiave crescente. Mostrare 10 schede alla volta con “Show more”. Non risalire in cima al semplice refresh.
- **Provenienza** obbligatoria. In reale solo HTTPS su host approvati per quella fonte, senza credenziali incorporate, link al singolo annuncio, nuova scheda con noopener e noreferrer. Foto solo dal canale autorizzato, senza referrer, con attribuzione e scadenza rispettate. In assenza di diritti sulla foto ometterla. Nessun caricamento di HTML remoto, dati di contatto, token o payload grezzi nei log. In demo solo percorso locale controllato con ID sintetico.
- **Costi** separare condominio e utenze (inclusi, extra fissi, stima, esclusi senza importo, ignoti), deposito e commissioni una tantum. Non contare due volte voci incluse. Mostrare “Known monthly subtotal” solo se esistono extra mensili certi, con avviso per voci ignote o variabili. Mai sommare cauzione, commissioni o stime al mensile. Ignoto non vale zero. Prezzo o tipologia ambigui e link invalido impediscono la pubblicazione. Zona assente mostra solo la città. Dettagli facoltativi assenti mostrano “Not provided”.

## 5. Schede eseguibili

Per ogni scheda leggere §§1–4 e le dipendenze. Un compito e un commit inglese alla volta, seguire AGENTS.md inclusi sospensione dei push, controllo del diff, niente PR, force push o deploy manuale. Prima di Convex leggere node_modules/convex/docs/what-to-use-when.md e le guide installate, poi rigenerare con `npx convex dev --once` dopo le modifiche. TypeScript strict, shared puro, args e returns, withIndex, niente Date.now() in query, nessun nuovo ramo demo nelle schermate. CSS Modules, tokens.css e motion.ts. Non aggiungere dipendenze.

**Verifica comune** per ogni commit futuro, oltre ai casi sotto. Eseguire `npm run check`. Se cambia src/ o convex/ fermare il server di sviluppo ed eseguire `npm run e2e` solo sul backend locale azzerabile. Test Playwright per ruolo e testo in tests/e2e/housing.spec.ts. Per UI esaminare screenshot 390×844 e 360×640. Fermarsi su errori senza indebolire i test. Registrare esito e blocchi. H6 è istruttoria, senza commit se mancano evidenze pubblicabili.

### H1 · Acquisire → mostrare → filtrare → salvare → aprire

**Dipendenze e obiettivo.** Nessun accesso esterno. Consegnare in un unico incremento il percorso verticale minimo e il ritorno al social. Commit suggerito `Add the UniLife housing demo loop`.

**Aree e decisioni.**

1. Creare shared/housing/types.ts, normalize.ts e fixtures.ts. Fonte A con ID e centesimi, B con riferimento e stringa EUR decimale. Due adattatori convergono sul §4. Preparare A1 camera 600 €, A2 appartamento 1.100 €, B1 camera 750 €, B2 appartamento 950 €, più un record senza URL da scartare. Solo immagini proprie o illustrazioni locali dichiarate con crediti. Nessun marchio reale.
2. In convex/schema.ts, convex/model/housing/import.ts e convex/demo.ts inserire le quattro offerte alla creazione del mondo. In convex/housing.ts esporre list, saved e setSaved(token, groupKey, saved) idempotente. Inizialmente groupKey deriva da fonte e ID. Validare l'offerta attiva per salvare, consentire la rimozione anche dopo ritiro. Estendere purgeProfile e WORLD_TABLES in convex/cleanup.ts per eliminare i preferiti del profilo e tutti i dati del mondo scaduto. Non eliminare il catalogo comune quando si cancella un profilo.
3. Applicare §2 in src/App.tsx, shared/brand.ts, landing, discover e nuovi HousingFeed, HousingCard e Saved. Foto o illustrazione, tipo, zona, canone, fonte, pulsanti “Save” e “Open source”. Filtri combinati tipo e canone massimo inclusivo. Stato filtri e ancora della scheda nel contenitore Housing per token e città. Salvati accessibili anche a filtri attivi.
4. Aggiungere /housing/sample/:source/:id protetta, scheda statica della fixture di origine distinta dal feed. Risolvere solo record sintetici del mondo corrente. Restituire dal server etichetta “Sample listing” e link “Open sample source” per questi record. Estendere il banner demo esistente per dichiarare gli annunci simulati. Nessun accesso esterno. Il mondo reale senza fonti mostra “Listings unavailable”.

**Stati.** Caricamento con aria-busy, errore con “Retry”, zero corrispondenze con “Clear filters”, zero salvati con “Browse housing”. Disabilitare la scrittura durante il salvataggio, confermare solo alla risposta. A errore mantenere lo stato precedente. Al limite chiedere di rimuovere un preferito. ID di esempio sconosciuto mostra indisponibilità e ritorno al feed.

**Prova di fine.** Test unitari su conversione, link invalido e soglia. Test Convex su doppio import, doppio save, 31° preferito, altro utente nello stesso mondo, altro mondo e cancellazione in convex/deletion.test.ts. E2E da demo Milano verificare 4 schede, camera + massimo 600 → solo A1, salvare, ricaricare, aprire A1 dai salvati in altra scheda e rimuoverla. Reset demo senza preferiti, uscita senza esempi in reale. Verificare anche anonimo e città non coperta. I percorsi sociali esistenti devono passare.

**Esito, 26 dicembre 2026: fatto.** `npm run check` 343 test, `npm run e2e` 62 test sul backend locale, schermate guardate a 390×844 e 360×640. «Canone massimo» guarda il solo canone, spese escluse.

### H2 · Foto, costi e scorrimento su telefono

**Dipende da H1.** Rendere confrontabili i dettagli economici e fluido il feed. Intervenire in shared/housing/costs.ts, fixtures, HousingCard, HousingFeed, relativi moduli CSS e docs/CREDITS.md per gli asset locali.

**Decisioni e stati.** Applicare §4. Prima foto grande con rapporto riservato, successive su comando con contatore, massimo cinque. Caricare subito solo la prima visibile, differire le altre. Scorrimento nativo con aggancio leggero, mai bloccare schede più alte dello schermo. Prezzo, zona, fonte, Save e apertura sempre raggiungibili. Dettagli espandibili per spese, disponibilità e aggiornamento della fonte. Foto assente, scaduta o rotta → “Photo unavailable” senza spostare i comandi. Rispettare movimento ridotto, focus e testi alternativi.

**Prova di fine.** Con 600 + 80 fissi, utenze ignote e deposito 1.200 mostrare 680 parziali, deposito separato e filtro a 600 superato. Testare incluso, stima e importo nullo. Con 12 record di test espandere da 10 a 12, simulare errore immagine, aprire e chiudere dettagli, tornare dai salvati sulla stessa scheda. Nessun testo tagliato ai due formati.

**Esito, 26 dicembre 2026: fatto.** `npm run check` 347 test, `npm run e2e` 63 test sul backend locale, schermate guardate a 390×844 e 360×640. I 12 record di prova entrano con `convex import` nel database locale.

### H3 · Distanze e punti scelti

**Dipende da H2.** Aggiungere shared/housing/points.ts, distance.ts, selettore in src/screens/housing/, filtri e righe di distanza. Riutilizzare Point, isPoint e distance di [shared/geo.ts](../shared/geo.ts). Nessuna scrittura in positions.

**Decisioni e stati.** Primo campus [Politecnico di Milano Leonardo](https://www.polimi.it/il-politecnico/governance/strutture/sedi/milano-leonardo) in piazza Leonardo da Vinci. La pagina conferma la sede. Prima di attivarla verificare coordinate dell'ingresso su fonte riutilizzabile e registrare riferimento, licenza e data. In mancanza, disabilitare quel campus e usare punti di prova solo nei test. Non dedurre la sede da stay.university. Offrire anche i luoghi milanesi di shared/feed e un punto personale inserito come latitudine e longitudine con etichetta, solo in memoria. Fino a tre punti selezionati, uno attivo per il filtro. Ripristinare la selezione vuota a cambio token o città. Nessun GPS o geocodifica automatica.

- Con coordinate valide e dichiarate precise mostrare “Straight-line distance” in km a un decimale. Con punto approssimativo dichiarato mostrare “Approx. distance to area” arrotondata al km, “<1 km” sotto il primo km. Mai inferire un civico. Senza coordinate o precisione interpretabile mostrare “Distance unavailable”. Senza destinazione invitare a sceglierla.
- Aggiungere filtro zona e raggio inclusivo sul punto attivo. Con raggio usare metri non arrotondati e solo posizioni precise, spiegare quante schede approssimative o ignote sono escluse. Rimuovendo il punto azzerare il raggio. Input non valido mantiene l'ultima scelta valida. Nessun minuto da walkMinutes. Tempi di percorso fuori V1, richiederebbero un fornitore di itinerari, modalità e orario.

**Prova di fine.** Testare punti coincidenti, 0,01° di latitudine (circa 1.113 m), confine esatto, stima e assenza. E2E cambiare destinazione e verificare filtro e distanza anche nei salvati. Verificare che il punto personale non finisca in URL, storage persistente o richieste. Il campus verificato è necessario per chiudere H3, le altre prove restano eseguibili.

**Esito, 26 dicembre 2026: fatto.** Coordinate del campus attivate: civico ufficiale di piazza Leonardo da Vinci 32 (45.47786, 9.22708), registro civici italiano via OpenAddresses e Overture Maps 2026-12-16.0, record `de/ff7680fe-e128-4ead-856f-be05b2266ae7`, CC BY 4.0, verificato il 26 dicembre 2026. È l'accesso su strada, non una porta rilevata sul posto. `npm run check` 353 test, `npm run e2e` 64 test, schermate a 390×844 e 360×640.

### H4 · Duplicati, scadenze e guasti

**Dipende da H1–H2.** Usare lotti simulati e orologio controllato. Estendere schema, import, convex/model/housing/lifecycle.ts, convex/crons.ts, cleanup, list, saved e relativi avvisi. Eseguibile anche se manca la verifica del campus.

**Identità.** Revisione più recente dello stesso ID aggiorna l'offerta senza cambiare firstSeenAt. Ignorare revisioni precedenti. Tra fonti unire solo con riferimento condiviso verificato alla stessa unità e stessa tipologia. Per camere richiedere identità della singola camera. Stessa via, foto, prezzo o coordinate da soli non bastano. Senza prova mantenere schede distinte. Conservare una chiave stabile del gruppo, mappare le vecchie chiavi come alias per risolvere i salvataggi precedenti, contare una sola volta e rimuovere tutti gli alias al deselezionamento. Mostrare l'offerta attiva confermata più di recente, spareggio per fonte e ID. Altre offerte accessibili con rispettivi prezzi, foto, date e link, mai combinare i costi. Applicare tutti i filtri alla stessa offerta prima di scegliere la rappresentante.

**Ciclo.** Aggiungere housingSources per mondo e fonte con stato, ultimo tentativo, ultimo successo e versione completa. Indici per mondo, chiave e scadenza, pulizia dei mondi anche per nuove tabelle. Solo mutazioni interne aggiornano lo stato temporale. Pianificare controllo ogni 15 minuti, anticipare rimozioni a scadenze contrattuali con operazioni programmate. Nessun Date.now() in query.

| Evento | Effetto osservabile |
| --- | --- |
| Snapshot completo valido o riconferma esplicita | Upsert atomico e lastSeenAt aggiornato. Zero esplicito valido mostra “No current listings”. Un lotto vuoto anomalo va verificato, nessun ritiro implicito. |
| Ritiro esplicito, scadenza dichiarata o assenza da snapshot completo autorevole con semantica concordata | Nascondere subito quella variante. Se ne resta una attiva mantenere il gruppo. Altrimenti nei salvati solo “No longer available” e rimozione. Rispettare cancellazione di contenuti e immagini alla fonte. |
| Timeout, pagina mancante, schema incompatibile, delta senza conferma completa | Nessuna cancellazione per assenza. Non rinnovare la freschezza dei record non confermati. Per errori mostrare ultimo successo e avviso. Dopo 24 ore senza conferma o prima se richiesto dal contratto, nascondere le offerte non verificabili, salvati “Availability unknown”. |
| Revoca, nessuna fonte o guasto totale senza dati utilizzabili | Revoca disabilita immediatamente la fonte e avvia eliminazione secondo accordo. Con una fonte sana mostrare risultati parziali. Senza dati affidabili mostrare indisponibilità e riprova della lettura, mai fixture. |

**Prova di fine.** Test Convex con tempo simulato appena prima e dopo soglia, import ripetuto e fuori ordine, due camere allo stesso indirizzo, unione dopo il salvataggio, ritiro di una variante poi di entrambe, lotto troncato, zero confermato, guasto e recupero. Verificare che un backup sano mantenga il link giusto, senza duplicare i salvati o ripubblicare contenuti revocati.

**Esito, 26 dicembre 2026: fatto.** Tempo simulato nei test server, lotti simulati con `convex run` nel browser. Gli alias non hanno una tabella: la chiave di un gruppo è sempre quella di una sua offerta, che dopo il ritiro resta come segnaposto senza contenuti. Le fonti di esempio di una demo non hanno sincronizzazione, quindi non diventano vecchie. `npm run check` 363 test, `npm run e2e` 65 test.

### H5 · Confronto dai preferiti

**Dipende da H2, H3 e H4** per la verifica completa. In src/App.tsx, Saved, Compare e shared/housing/compare.ts aggiungere selezione temporanea per groupKey, limitata ai salvati attivi del profilo. Nessuna nuova tabella.

**Decisioni e stati.** Con 2–3 selezioni abilitare “Compare”, alla quarta spiegare il limite. Colonne scorrevoli con intestazione e nomi di riga visibili, stesso ordine per tipo, zona, canone, extra, subtotale, deposito, commissioni, disponibilità, distanze per ciascun punto, precisione, aggiornamento e fonte apribile. Usare la stessa variante dei salvati. Indicare il cambio se subentra un'altra fonte. Nessuna classifica basata su importi incompleti. Se una scheda scade o viene rimossa, escluderla con avviso. Sotto due o all'apertura diretta senza selezione offrire il ritorno ai salvati.

**Prova di fine.** E2E con 0, 1, 2, 3 e tentativo di 4 selezioni, costi ignoti, distanze diverse, link di ciascuna colonna e ritiro a confronto aperto. Controllare scorrimento e focus da tastiera sul formato piccolo.

**Esito, 26 dicembre 2026: fatto.** `npm run check` 365 test, `npm run e2e` 66 test sul backend locale, schermate guardate a 390×844 e 360×640. JavaScript iniziale 197,4 KB compressi (limite 200). Non ancora provato su telefoni veri.

**H6–H8, esito del 26 dicembre 2026.** Il team ha cambiato la regola: sono ammessi API, feed e scraping consentito dalle condizioni. Fonti reali: milanolocare e Milan Housing, 57 annunci. Differenze dalle schede sotto:

- H6: fonti scelte per condizioni e `robots.txt`, senza accordi scritti. L'autorizzazione resta da chiedere prima di un lancio pubblico.
- H7: accensione per fonte con un comando interno invece che con credenziali. Lettura ogni 8 ore, 100 annunci per fonte al massimo.
- H8: nessuna approvazione automatica alla pubblicazione, le fonti restano spente finché il team non le accende. Mancano la prova su telefoni veri e quella da un server pubblicato.

### H6 · Qualificare ciascun fornitore

**Dipendenze e obiettivo.** Indipendente da H1. Il team deve procurare autorizzazione, referente, eventuale budget, credenziali di prova e specifiche. Ripetere per A e B. Area futura docs/HOUSING_SOURCES.md per la sola sintesi pubblicabile. Accordi, chiavi e campioni riservati restano fuori dalla repository pubblica.

**Procedura.** Compilare per fonte la matrice seguente. Registrare esito, data e riferimento alla prova consentita. Se manca un dato necessario classificare “bloccata” e continuare con l'altra. Nessun adattatore su supposizioni.

| Verifica | Evidenza minima per procedere |
| --- | --- |
| Licenza e cessazione | Permesso documentato per aggregazione con concorrenti, campi, attribuzione, link, foto e modalità di consegna, durata cache, revoca, conservazione degli ID e trattamento dei salvati. Se un campo opzionale è vietato, eliminarlo a monte. |
| Accesso | Endpoint o export effettivo, autenticazione, ambiente di prova, costi e quote, paginazione, limiti di dimensione, intervallo ammesso e gestione errori. Nessun segreto VITE_ o nel browser. |
| Campione Milano | Verificare su record autorizzati ID stabile, unità, tipologia, prezzo e periodo, costi, zona, precisione, disponibilità, URL, foto e scadenza. Annotare campi mancanti e copertura. Verificare apertura link e immagini nel contesto autorizzato. |
| Continuità | Due acquisizioni successive e prova controllata di variazione e ritiro. Dimostrare come delimitare un insieme completo entro 50, riconfermare entro 24 ore e distinguere zero, errore e fine pagine. Se solo delta, richiedere riconciliazione completa o conferma equivalente. |

**Fine.** Approvata solo la fonte con tutte le prove necessarie e un responsabile della revoca. Un feed senza diritti fotografici può integrare dati solo se ammesso, non soddisfa da solo il requisito fotografico. Se nessuna supera la matrice, consegnare l'elenco dei blocchi e mantenere la demo.

### H7 · Collegare la prima fonte in ambiente isolato

**Dipende da H4 e H6 positiva per A.** Serve un ambiente di collaudo autorizzato separato dai dati pubblici. In convex/housingSync.ts, convex/model/housing/providers/, convex/crons.ts e test server aggiungere un solo adattatore conforme alle specifiche ottenute. Nessun nuovo percorso pubblico di importazione.

**Decisioni e stati.** Azione interna per I/O, segreti nell'ambiente Convex, mutazione interna per pubblicare il lotto validato. Sorgente disabilitata per impostazione iniziale. Usare frequenza e quote approvate in H6. Una sincronizzazione per fonte alla volta con identificatore di esecuzione e scadenza del blocco. Ignorare conclusioni tardive. Acquisire tutte le pagine prima di sostituire i dati. Scartare record fuori perimetro con contatori. Su record indecifrabile che impedisce di riconoscere un'offerta precedente trattare il lotto come incompleto. Nessun ritiro derivato da errori.

Credenziali assenti → disabilitata. 401/403 → sospendere e segnalare. 429 → rispettare Retry-After e quote. Timeout o 5xx → al massimo due ritentativi distanziati se ammessi, poi applicare H4. Registrare solo codice errore, durata, quantità ricevute, valide, escluse e ritirate, mai corpi o URL firmati. “Retry” nell'interfaccia rilegge Convex senza interrogare il partner.

**Prova di fine.** Test con trasporto simulato per pagine, concorrenza, errori sopra, nessuna chiave nel bundle, nessuna rete partner nei test ordinari. In collaudo eseguire due cicli autorizzati, verificare prezzo, foto, modifica e ritiro rispetto alla fonte. Percorrere feed → filtro → salva → link HTTPS reale. Se non riproducibile, lasciare disattivata e registrare il blocco.

### H8 · Seconda fonte e decisione di rilascio

**Dipende da H1–H7 e da H6 positiva per B.** Ripetere H7 per B con adattatore separato. Intervenire nei provider, configurazione server per fonte, test E2E e README inglese. Descrivere copertura effettiva, limiti, demo e come disattivare una fonte. Nessun deploy manuale.

**Comportamento e ripristino.** Tenere la lettura reale pubblica spenta fino all'approvazione del team. Distinguere configurazione di acquisizione da visibilità. Se un fornitore fallisce dopo il lancio, applicare H4 e disattivarlo indipendentemente. Se entrambi falliscono mantenere accesso a preferiti rimovibili e a Meet Your Local. Per ripristinare verificare di nuovo permessi e acquisizione completa prima di riattivare. Nessuna modifica ai dati sociali.

**Criteri di rilascio osservabili.**

- [ ] In collaudo due origini realmente diverse contribuiscono ciascuna almeno un annuncio attivo. Nel complesso ci sono camera e appartamento, foto autorizzate visibili per entrambe le tipologie e almeno una posizione utile per verificare la distanza dal campus convalidato. Controllare per fonte fino a cinque schede contro gli originali, incluse voci di spesa e link.
- [ ] Dimostrare su telefono acquisizione, scorrimento, filtri, salvataggio persistente, confronto, apertura di entrambe le fonti e ritorno. Simulare in test un guasto singolo, uno totale, ritiro e ripresa. Nessun annuncio sintetico nel mondo reale.
- [ ] Riprovare invito demo e link città, /join, Discover, City → missione salvata, match, chat, appuntamento, mappa, QR, timbro e passaporto. Provare cambio città, cancellazione e reset demo. Nessuna perdita di stato sociale, nessuna lettura dei preferiti altrui.
- [ ] Registrare versione, esiti dei controlli comuni, fonti abilitate, ultima acquisizione riuscita e procedura di spegnimento senza dati personali. Se manca una prova, conservare lo stato di collaudo. Non dichiarare disponibile la V1 reale.
