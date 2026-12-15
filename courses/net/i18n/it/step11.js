// Italiano: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Quando il server ha novità: polling, long polling, SSE",
    "summary": "Una pagina di tracciamento consegne con 10.000 spettatori passa dal chiedere ogni 5 secondi a un unico stream aperto in cui scrive il server.",
    "nodes": {
      "ana": { "label": "Browser di Ana", "sub": "segue l'ordine #881" },
      "server": { "label": "Server di tracking", "sub": "10.000 spettatori" },
      "courier": { "label": "App del corriere", "sub": "nuova posizione ogni minuto" }
    },
    "edges": {
      "a-s": "GET /status",
      "s-a": "nessun cambio",
      "c-s": "posizione"
    },
    "steps": [
      {
        "title": "Polling: \"novità?\" ogni 5 s",
        "text": [
          "Ana segue il suo pacco. La pagina usa il <b>polling</b>: ogni 5 secondi invia una nuova richiesta e chiede lo stato.",
          "Il corriere sposta il segnaposto solo una volta al minuto, quindi 11 risposte su 12 dicono \"nessun cambio\". Con 10.000 spettatori sono 2.000 richieste al secondo, quasi tutte sprecate."
        ],
        "metrics": [
          { "label": "Richieste", "value": "2.000 / s" },
          { "label": "Con novità", "value": "1 su 12" }
        ],
        "flows": [ "GET", "nessun cambio" ]
      },
      {
        "title": "La novità aspetta il prossimo poll",
        "text": [
          "Quando il corriere invia davvero una posizione, il server non può dirlo ad Ana. Deve aspettare che arrivi la sua prossima richiesta, fino a 5 s dopo (2,5 s in media).",
          "Fare polling ogni 1 s ridurrebbe l'attesa, ma moltiplicherebbe il carico per cinque: 10.000 richieste al secondo. Questo compromesso è la <b>tassa del polling</b>."
        ],
        "labels": { "s-a": "nuova pos" },
        "metrics": [
          { "label": "Ritardo", "value": "fino a 5 s" },
          { "label": "Poll ogni 1 s", "value": "10.000 / s" }
        ],
        "flows": [ "pos", "GET", "nuova pos" ]
      },
      {
        "title": "Long polling: tieni aperta la richiesta",
        "text": [
          "Con il <b>long polling</b> il server non risponde \"nessun cambio\". Tiene aperta la richiesta finché c'è una novità, o fino a un timeout come 30 s.",
          "Appena Ana riceve una risposta, la sua pagina richiede. Le novità arrivano quasi subito, e le richieste scendono a circa 330 al secondo."
        ],
        "labels": { "a-s": "GET, trattenuto" },
        "metrics": [
          { "label": "Richieste", "value": "~330 / s" },
          { "label": "Ritardo", "value": "~0 s" }
        ],
        "flows": [ "GET (trattenuto)", "pos", "nuova pos" ],
        "callout": "10.000 richieste in attesa · risposta alla novità o dopo 30 s"
      },
      {
        "title": "Server-Sent Events: una risposta che non finisce mai",
        "text": [
          "Con i <b>Server-Sent Events</b> (SSE) il browser invia un solo GET e il server risponde con <code>text/event-stream</code>, poi continua a scrivere.",
          "Ogni evento è qualche riga di testo con un <code>id</code> e dei <code>data</code>. Una richiesta per spettatore, finché la pagina resta aperta."
        ],
        "labels": { "a-s": "GET, una volta", "s-a": "stream di eventi" },
        "metrics": [
          { "label": "Richieste", "value": "1 per spettatore" },
          { "label": "Stream aperti", "value": "10.000" }
        ],
        "flows": [ "pos", "id: 41", "id: 42" ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "La connessione cade: riprendi da dove eri",
        "text": [
          "Il treno di Ana entra in una galleria e lo stream si interrompe. L'EventSource del browser si riconnette da solo qualche secondo dopo.",
          "Invia <b>Last-Event-ID</b>: 42, così il server ripete l'evento 43, che Ana si era persa, e poi prosegue."
        ],
        "takeaway": "Il polling chiede, il long polling aspetta, SSE trasmette. Per le novità dal server al browser, SSE è la soluzione live più semplice.",
        "labels": { "a-s": "riconnessione" },
        "metrics": [ { "label": "Eventi persi", "value": "0" } ],
        "flows": [ "Last-Event-ID: 42", "id: 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Una pagina di borsa fa polling ogni 2 s per 6.000 spettatori, ma i prezzi cambiano una volta ogni 20 s. Più o meno quante richieste al secondo non portano novità?",
        "options": [ "300", "2.700", "3.000", "6.000" ],
        "why": "6.000 spettatori / 2 s = 3.000 richieste al secondo. Solo 1 poll su 10 vede un cambiamento, quindi circa 2.700 al secondo tornano vuote."
      },
      {
        "q": "Uno stream SSE cade dopo l'evento 118. Cosa permette al server di non perdere gli eventi 119 e 120?",
        "options": [
          "Il browser reinvia il body del suo ultimo GET",
          "Il browser si riconnette con Last-Event-ID: 118",
          "TCP ritrasmette gli eventi persi dopo la riconnessione",
          "Il server passa al long polling"
        ],
        "why": "EventSource si riconnette da solo e invia l'ultimo id che ha visto; il server ripete tutto ciò che viene dopo. Una nuova connessione TCP non può ritrasmettere dati di quella vecchia."
      }
    ]
  },
  "websockets": {
    "title": "WebSocket",
    "summary": "Un'app di chat di team tiene aperte 50.000 connessioni bidirezionali: un upgrade HTTP, poi frame in entrambe le direzioni, ping per restare vive, e riconnessioni prudenti quando un server viene sostituito.",
    "nodes": {
      "ben": { "label": "Laptop di Ben", "sub": "scheda chat aperta" },
      "ana": { "label": "Telefono di Ana", "sub": "stesso canale" },
      "lb": { "label": "Load balancer", "sub": "un socket, un server" },
      "ws1": { "label": "Chat server A", "sub": "25.000 socket aperti" },
      "ws2": { "label": "Chat server A'", "sub": "nuova versione, vuoto" }
    },
    "edges": {
      "b-l": "GET + Upgrade",
      "a-l": "socket",
      "l-1": "stesso socket",
      "l-2": "riconnessione"
    },
    "steps": [
      {
        "title": "Inizia come una richiesta HTTP",
        "text": [
          "Ben apre la chat. Il suo browser invia un normale GET con <code>Upgrade: websocket</code>, chiedendo di cambiare protocollo su questa connessione.",
          "Il server accetta con <b>101 Switching Protocols</b>. Da qui in poi la connessione TCP non è più HTTP: trasporta frame WebSocket."
        ],
        "metrics": [
          { "label": "Socket aperti", "value": "50.000" },
          { "label": "Per server", "value": "25.000" }
        ],
        "flows": [ "Upgrade", "Upgrade", "101", "101" ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Ora entrambi possono parlare quando vogliono",
        "text": [
          "Ben scrive \"deploy fatto?\". Viaggia come un piccolo <b>frame</b>, con solo 2–14 byte di header, senza una nuova richiesta.",
          "Il server lo spinge direttamente nel socket aperto di Ana. Nessuna delle due parti deve chiedere prima: il canale è bidirezionale."
        ],
        "labels": { "b-l": "frame" },
        "flows": [ "frame", "frame", "push", "push" ],
        "callout": "Ben: deploy fatto?"
      },
      {
        "title": "I socket silenziosi vengono tagliati, quindi ping",
        "text": [
          "Ana legge ma non dice niente per minuti. NAT e proxy chiudono le connessioni che sembrano inattive, spesso dopo circa 60 s, e nessuno dei due capi viene avvisato.",
          "Così il server invia un frame <b>ping</b> ogni 30 s e il telefono risponde con un pong. Quel traffico tiene aperto il percorso e dimostra che l'altro capo è vivo."
        ],
        "metrics": [
          { "label": "Ping ogni", "value": "30 s" },
          { "label": "Taglio per inattività", "value": "~60 s" }
        ],
        "flows": [ "ping", "ping", "pong", "pong" ]
      },
      {
        "title": "Ogni socket è legato a un server",
        "text": [
          "È ora di fare il deploy del server A. I suoi 25.000 socket vivono su quella macchina; il load balancer non può spostarli su un'altra.",
          "Quindi A si <b>svuota</b>: smette di accettare nuovi socket e invia a ogni client un frame Close (codice 1001, \"going away\"). Una nuova copia, A', è pronta."
        ],
        "subs": { "ws1": "in svuotamento" },
        "metrics": [ { "label": "Client da spostare", "value": "25.000" } ],
        "flows": [ "Close 1001", "Close", "Close" ]
      },
      {
        "title": "Riconnettiti con backoff e jitter",
        "text": [
          "Se 25.000 client si riconnettono nello stesso secondo, A' viene sommerso. Ogni client aspetta un tempo casuale di 0–5 s prima di riconnettersi, e raddoppia quel limite dopo ogni errore: 10 s, 20 s…",
          "Questo è l'<b>exponential backoff con jitter</b>. Le riconnessioni si distribuiscono e A' si riempie senza scosse."
        ],
        "takeaway": "I socket di lunga durata richiedono keepalive, svuotamenti ordinati e riconnessioni con jitter.",
        "subs": { "ws2": "25.000 socket aperti", "ws1": "vuoto, si può fermare" },
        "labels": { "a-l": "riconnessione", "b-l": "riconnessione" },
        "metrics": [
          { "label": "Tutti insieme", "value": "25.000 / s" },
          { "label": "Con jitter", "value": "~5.000 / s" }
        ],
        "flows": [ "retry +0,4 s", "retry +1,7 s", "Upgrade" ]
      }
    ],
    "quiz": [
      {
        "q": "Una chat WebSocket funziona in ufficio ma i telefoni su rete mobile smettono in silenzio di ricevere messaggi dopo un minuto di quiete. Qual è la soluzione più probabile?",
        "options": [
          "Passare il server a HTTP/2",
          "Inviare frame ping/pong ogni 20–30 s",
          "Usare una finestra TCP più grande",
          "Aprire un nuovo socket per ogni messaggio"
        ],
        "why": "Un middlebox ha chiuso la connessione inattiva senza avvisare nessuna delle parti. Ping regolari la tengono attiva e rivelano in fretta i peer morti."
      },
      {
        "q": "Perché i client aggiungono un jitter casuale al ritardo di riconnessione?",
        "options": [
          "Per rendere più sicuro l'handshake WebSocket",
          "Così migliaia di client tagliati nello stesso momento non si riconnettono tutti nello stesso istante",
          "Perché i browser bloccano le riconnessioni prima di 5 s",
          "Per tenere la connessione legata al vecchio server"
        ],
        "why": "Client disconnessi insieme riproverebbero insieme. La casualità distribuisce la mandria nel tempo, così il nuovo server non viene travolto."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Fare streaming di una risposta, e backpressure",
    "summary": "Un server trasmette un file da 4 GB a un telefono che legge 2 MB/s; senza backpressure la sua memoria sale a 2 GB, con la backpressure resta piatta.",
    "nodes": {
      "file": { "label": "File di backup", "sub": "4 GB · disco 500 MB/s" },
      "app": { "label": "Server di download", "sub": "memoria: 50 MB" },
      "buf": { "label": "Buffer del socket", "sub": "kernel · ~4 MB" },
      "ana": { "label": "Telefono di Ana", "sub": "legge 2 MB/s in 4G" }
    },
    "edges": {
      "f-a": "legge 64 KB",
      "a-b": "scrive",
      "b-p": "dati",
      "p-b": "ACK",
      "b-a": "pieno: aspetta"
    },
    "steps": [
      {
        "title": "Invia il body pezzo per pezzo",
        "text": [
          "Ana scarica un backup da 4 GB. Il server non lo carica mai tutto: legge 64 KB, li scrive nel socket, legge il pezzo successivo. Questo è lo <b>streaming</b>.",
          "HTTP/1.1 usa il chunked transfer quando la dimensione non è ancora nota (i token di un modello AI); HTTP/2 invia frame DATA. Stessa idea."
        ],
        "metrics": [
          { "label": "File", "value": "4 GB" },
          { "label": "Memoria server", "value": "50 MB" }
        ],
        "flows": [ "chunk", "chunk", "chunk" ]
      },
      {
        "title": "Il lettore è 250× più lento",
        "text": [
          "Il disco dà 500 MB/s; il telefono di Ana in 4G prende 2 MB/s. La <b>receive window</b> di TCP dice al server quanto ancora può accettare il telefono.",
          "Presto la finestra è piena, e anche il buffer del socket nel kernel, qualche MB, è pieno. I dati possono uscire solo alla velocità con cui Ana legge."
        ],
        "subs": { "buf": "kernel · 4 MB, pieno" },
        "metrics": [
          { "label": "Disco", "value": "500 MB/s" },
          { "label": "Telefono", "value": "2 MB/s" }
        ],
        "flows": [ "segmento", "window: 0" ]
      },
      {
        "title": "Ignoralo, e la memoria esplode",
        "text": [
          "Un server ingenuo continua comunque a leggere il file e mette ogni chunk che non riesce a inviare in una <b>coda illimitata</b> nella propria memoria.",
          "Quattro secondi dopo ci sono 2 GB in attesa nella RAM. Dieci download lenti come quello di Ana e il processo esaurisce la memoria e viene ucciso."
        ],
        "subs": { "app": "memoria: 2 GB in coda" },
        "metrics": [
          { "label": "Memoria server", "value": "2 GB" },
          { "label": "10 utenti così", "value": "memoria esaurita" }
        ],
        "flows": [ "chunk", "bloccato" ],
        "callout": "coda: 32.000 chunk e in crescita"
      },
      {
        "title": "Backpressure: il buffer pieno dice \"aspetta\"",
        "text": [
          "La soluzione è la <b>backpressure</b>. Quando il buffer del socket è pieno, una scrittura si blocca o risponde \"non ora\" (in Node, <code>write()</code> restituisce false).",
          "Il server ascolta: smette di leggere il file finché il buffer non si svuota. Niente si accumula nella sua memoria."
        ],
        "subs": { "app": "memoria: 50 MB, in pausa" },
        "metrics": [ { "label": "Memoria server", "value": "50 MB" } ],
        "flows": [ "pausa" ]
      },
      {
        "title": "Il lettore più lento detta il ritmo",
        "text": [
          "Il telefono di Ana legge, gli ACK aprono la finestra, il buffer si svuota e il server legge i successivi 64 KB. L'intera catena gira a 2 MB/s, <b>da un capo all'altro</b>.",
          "La stessa catena vale per uno stream di token AI: un client lento rallenta le scritture del server invece di riempirne la memoria."
        ],
        "takeaway": "Non bufferizzare mai senza limite: quando il lettore è lento, metti in pausa chi scrive.",
        "subs": { "app": "memoria: 50 MB, piatta", "buf": "kernel · ~4 MB" },
        "labels": { "b-a": "svuotato: vai" },
        "metrics": [
          { "label": "Memoria server", "value": "50 MB, piatta" },
          { "label": "Velocità", "value": "2 MB/s da capo a capo" }
        ],
        "flows": [ "finestra aperta", "svuotato", "chunk", "chunk" ]
      }
    ],
    "quiz": [
      {
        "q": "Un proxy legge da un backend veloce e scrive verso client lenti. La sua memoria cresce finché non va in crash. Cosa manca?",
        "options": [
          "Una initial window TCP più grande",
          "Backpressure: smettere di leggere dal backend mentre il socket del client è pieno",
          "Il chunked transfer encoding",
          "Più thread worker"
        ],
        "why": "Il proxy continua ad accettare dati che non riesce a passare. Mettere in pausa il lato di lettura quando quello di scrittura è pieno tiene la memoria limitata."
      }
    ]
  }
});
