# Diario della notte

## Compiti fatti
- 1.1 Progetto, comandi e test.
- 1.2 Testi, catalogo e limiti.
- 1.3 Regole pure.
- 1.4 Schema, identità, errori.
- 1.6 Mondo demo.
- 1.7 Carte e swipe sul server.
- 1.8 Match e scelta della missione sul server.
- 1.9 Chat, conferma, timbro e passaporto sul server.
- 1.10 Mosse dei bot.
- 1.11 Base dell'interfaccia e apertura.
- 1.12 Discover.
- 1.13 Momento del match ed elenco dei match.
- 1.14 Swipe delle missioni.
- 1.15 Chat.
- 1.16 Timbro e passaporto.
- 2.1 Profilo vero sul server.
- 2.2 Profilo: passi 1 e 2.
- 2.3 Profilo: passi 3 e 4.
- 2.4 Filtri e carte finite.
- 2.5 Pagina del profilo e cambio di città.
- 2.6 QR della città e demo a due telefoni.
- 2.7 Due telefoni simulati e richieste simultanee (e2e passato 3 volte di fila).
- 3.1 Block, Report, Unmatch.
- 3.2 Test da malintenzionato (il caso del complimento si aggiunge con 3.8).
- 3.3 Nessuna fuga di informazioni.
- 3.4 Scadenze e pause.
- 3.5 Elimina tutto e pulizia delle demo.
- 3.6 Avviso di sicurezza e timbri mancanti.
- 3.7 Immagine da condividere (i timbri nell'immagine hanno testo e colore, senza icona).
- 3.8 Complimenti.
- 3.9 Foto della missione.
- 3.10 Errori, connessione assente, accessibilità (trovati e corretti 3 testi/foto che uscivano dallo schermo).
- 4.1 Come funziona, spiegato.
- 4.2 Crediti.
- 4.4 Copione del video.

## Problemi aperti

- 4.3 non spuntato: il README è scritto e una copia nuova della repo si avvia seguendolo, ma mancano indirizzo pubblico (1.5) e nomi del team e strumenti di AI usati prima della repo (H6).

- 3.11 non spuntato: il peso è a posto (181,8 KB su 200), ma manca la misura del consumo di Convex (serve l'account) e le foto demo vere in WebP (H4).
- 3.12 non spuntato: mancano le foto (H4). Pronti lo script `scripts/prepare-photos.mjs` e il test su file e crediti. Per le foto delle città va cambiato anche il percorso usato dalla pagina iniziale (`/cities/<città>.svg`).

- Limite noto (trovato in 2.7): `profiles.setPhotos` controlla di chi è un file leggendo tutti i profili. Se decine di persone nuove caricano la foto nello stesso secondo, qualche salvataggio può fallire con `OptimisticConcurrencyControlFailure` (l'app mostra il pulsante per riprovare). Con pochi utenti non succede. Per risolverlo servirebbe una tabella dei file caricati, non prevista dalla roadmap. Il test delle richieste simultanee crea quindi le persone una alla volta; le azioni da provare partono tutte insieme.

- 1.17: il test è fatto (percorso intero per i due ruoli, 8 tocchi fino al timbro, circa 5 secondi per un robot). La casella resta vuota: manca la verifica sul sito pubblico (dipende da 1.5) e la vostra prova su iPhone e Android.

- 1.5 Prima pubblicazione: non fatta, mancano H1 (Convex), H2 (Cloudflare) e H3 (indirizzo pubblico).

## Scelte fatte

- 3.9: testo non previsto: `Remove photo` (solo per chi l'ha caricata). La casella `OK to share` si spunta quando il server ha risposto.

- 3.1: testi non previsti dalla roadmap: `Block or report` (nel profilo aperto), `Block {nome}?` con `Cancel`, `Report {nome}`, `You haven't blocked anyone.`
- 3.1: chi blocca una persona mai swipata la segna come già vista, così dopo lo sblocco non torna tra le carte (D10).

- 2.6: chiudendo il QR nella demo si torna a Discover con carte ridistribuite, così il primo telefono vede per primo chi è appena entrato (le carte già caricate non vengono riordinate).

- 2.5: per ripartire dai valori salvati di una città già usata, `profiles.me` restituisce in `stays` anche università, date e temi (la roadmap prevedeva solo città e ruolo).
- 2.5: il pulsante che salva profilo e città si chiama `Save` (la roadmap non dava il testo).

- `setPhotos` rifiuta un file già usato da un altro profilo o da una missione. Senza nuove tabelle, per farlo legge tutti i profili del mondo a ogni nuova foto: va bene per l'hackathon, non per migliaia di persone.

- I controlli schermata per schermata sono in `tests/e2e/demo-screens.spec.ts`; `demo.spec.ts` contiene solo i due percorsi interi chiesti da 1.17.

- Nella chat la barra in basso non c'è: con la tastiera aperta servono spazio e la freccia indietro basta. Per la tastiera l'app usa l'altezza davvero visibile (`src/lib/useVisibleHeight.ts`).
- Nello swipe delle missioni ci sono anche due pulsanti, `Nah` e `I'm in`, per chi non trascina.

## Verifiche da fare a mano

- 3.11: fare 5 demo complete e leggere *Usage* nella dashboard di Convex prima e dopo; scrivere il risultato in `docs/TEST_NOTES.md`.
- 3.12: mettere le foto in `photos-inbox/`, lanciare `node scripts/prepare-photos.mjs`, poi aggiungere i nomi a `READY_PHOTOS` e i crediti; guardare ogni carta.

- 3.10: la fascia offline è provata nel browser di test; verificarla con la modalità aereo su un telefono vero. Provare anche un lettore di schermo (VoiceOver o TalkBack).

- 3.9: scattare una foto dal telefono vero e provare `Share photo`.

- 3.4: l'etichetta `Expires soon` e il pallino su Matches sono coperti dai test del server ma non visti a schermo (serve un match vecchio di due giorni).

- 2.6: scansionare il QR con la fotocamera di un telefono vero e provare `Share link` su iPhone e Android.

- Creare un profilo da telefono con una foto vera presa dalla galleria e cronometrare da `Start` alla prima carta (meno di 60 secondi). Provare anche i campi mese su iPhone.

- 1.17: fare la demo dal sito pubblico su un iPhone e un Android, cronometrata (meno di 2 minuti).

- Su un iPhone e un Android veri: swipe col pollice, vibrazione, e nella chat campo e missione visibili con la tastiera aperta.

- H1, H2, H3, poi il compito 1.5.
