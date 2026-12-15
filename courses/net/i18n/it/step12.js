// Italiano: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC vs REST, e cosa aggiunge la rete",
    "summary": "Un servizio di checkout addebita una carta tramite il servizio pagamenti; una risposta persa e un retry alla cieca fanno pagare il cliente due volte, finché una idempotency key rende sicuri i retry.",
    "nodes": {
      "style": { "label": "RPC: payments.Charge(881, 40)", "sub": "REST: POST /charges {order: 881}" },
      "checkout": { "label": "Servizio checkout", "sub": "ordine 881 · $40" },
      "pay": { "label": "Servizio pagamenti", "sub": "addebita le carte" },
      "db": { "label": "Tabella addebiti", "sub": "vuota" }
    },
    "edges": {
      "c-p": "Charge",
      "p-c": "risultato",
      "p-d": "insert"
    },
    "steps": [
      {
        "title": "Una chiamata che sembra locale",
        "text": [
          "Il checkout deve addebitare $40 per l'ordine 881. Con la <b>RPC</b> (remote procedure call) il codice dice <code>payments.Charge(881, 40)</code>, come se la funzione vivesse nello stesso programma.",
          "REST dice la stessa cosa come risorsa: <code>POST /charges</code>. In entrambi i casi, la richiesta attraversa una rete."
        ],
        "metrics": [
          { "label": "Chiamata locale", "value": "~50 ns" },
          { "label": "Chiamata di rete", "value": "~2 ms" }
        ],
        "flows": [ "Charge", "ok" ]
      },
      {
        "title": "La risposta si perde",
        "text": [
          "Stavolta i pagamenti addebitano la carta e lo salvano, ma la risposta si perde al ritorno. Dopo il suo <b>timeout</b> di 2 s, il checkout smette di aspettare.",
          "La richiesta si è persa, i pagamenti sono lenti, o è sparita la risposta? Dal lato del checkout i tre casi sembrano identici."
        ],
        "subs": { "db": "ordine 881: $40" },
        "metrics": [ { "label": "Timeout", "value": "2 s" } ],
        "flows": [ "Charge", "$40", "ok (persa)" ],
        "callout": "timeout dopo 2 s: addebitato o no?"
      },
      {
        "title": "Un retry alla cieca addebita due volte",
        "text": [
          "Il checkout riprova la stessa chiamata. I pagamenti non hanno modo di sapere che è una ripetizione, quindi addebitano di nuovo la carta.",
          "Una funzione locale gira una volta; una remota può girare <b>zero, una o due volte</b>. Ora il cliente paga $80."
        ],
        "subs": { "db": "ordine 881: $40, $40" },
        "metrics": [ { "label": "Addebitati", "value": "$80" } ],
        "flows": [ "retry", "$40 di nuovo", "ok" ]
      },
      {
        "title": "Una idempotency key rende sicuro il retry",
        "text": [
          "Ora il checkout crea una <b>idempotency key</b> unica, 7f3c, una volta per ordine, e la invia a ogni tentativo.",
          "I pagamenti salvano la chiave con il risultato. Quando arriva il retry di nuovo con 7f3c, restituiscono il risultato salvato e non addebitano niente."
        ],
        "subs": { "db": "7f3c → ordine 881: $40" },
        "labels": { "c-p": "Charge + chiave" },
        "metrics": [ { "label": "Addebitati", "value": "$40" } ],
        "flows": [ "retry · chiave 7f3c", "7f3c già vista?", "stesso risultato" ]
      },
      {
        "title": "Retry con backoff, entro un budget",
        "text": [
          "I retry dovrebbero aspettare ogni volta di più, circa 100 ms, 200 ms, poi 400 ms con un po' di casualità, e fermarsi dopo 3 retry. Questo è il <b>backoff</b>.",
          "Dà a un servizio in difficoltà lo spazio per riprendersi invece di martellarlo."
        ],
        "takeaway": "Una chiamata remota può andare in timeout, fallire a metà o girare due volte: imposta i timeout, riprova con backoff e rendi i retry idempotenti.",
        "metrics": [
          { "label": "Backoff", "value": "100 → 200 → 400 ms" },
          { "label": "Retry max", "value": "3" }
        ],
        "flows": [ "tentativo 1", "tentativo 2 (+100 ms)", "ok" ]
      }
    ],
    "quiz": [
      {
        "q": "Una chiamata per \"inviare l'etichetta di spedizione\" va in timeout. Cosa sa davvero chi chiama?",
        "options": [
          "L'etichetta non è stata inviata",
          "L'etichetta è stata inviata",
          "Niente di sicuro: può essere stata eseguita oppure no",
          "La rete è giù"
        ],
        "why": "Un timeout dice solo che nessuna risposta è arrivata in tempo. La richiesta può essersi persa, essere ancora in corso, o essere stata eseguita con la risposta persa."
      },
      {
        "q": "Quale richiesta si può riprovare alla cieca senza una idempotency key?",
        "options": [
          "POST /charges (addebita $40)",
          "GET /orders/881",
          "POST /emails (invia una ricevuta)",
          "POST /transfers ($100 a Ben)"
        ],
        "why": "Leggere un ordine non cambia niente, quindi eseguirlo due volte è innocuo. Addebiti, email e bonifici ripetono il loro effetto a ogni esecuzione."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Un servizio ordini chiama l'inventario, che chiama i prezzi: un contratto .proto, codice generato, messaggi binari compatti su HTTP/2, e una deadline di 300 ms che viaggia con la chiamata.",
    "nodes": {
      "proto": { "label": "inventory.proto", "sub": "service Inventory { rpc Reserve }", "tag": "contratto" },
      "order": { "label": "Servizio ordini", "sub": "scritto in Go" },
      "inv": { "label": "Inventario", "sub": "scritto in Java" },
      "price": { "label": "Prezzi", "sub": "scritto in Python" },
      "shapes": { "label": "unary · server stream", "sub": "client stream · bidi stream" },
      "browser": { "label": "Browser di Ana", "sub": "shop.example" },
      "proxy": { "label": "Proxy gRPC-Web", "sub": "traduce per i browser" }
    },
    "edges": {
      "pr-o": "client stub",
      "pr-i": "codice server",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "Parti dal contratto",
        "text": [
          "I team scrivono un solo <b>file .proto</b>: il servizio Inventory, il suo metodo <code>Reserve</code>, e i campi esatti di richiesta e risposta.",
          "Un compilatore, <code>protoc</code>, genera uno stub client in Go e uno scheletro server in Java. Nessuno scrive a mano il codice di rete."
        ],
        "metrics": [ { "label": "Linguaggi", "value": "Go, Java, Python" } ],
        "flows": [ "genera", "genera" ]
      },
      {
        "title": "Una chiamata unary: binario su HTTP/2",
        "text": [
          "Il servizio ordini chiama <code>Reserve(sku \"A-42\", qty 2)</code>. La richiesta è codificata in <b>Protobuf</b>: 8 byte, dove lo stesso JSON ne occuperebbe 22.",
          "Viaggia come uno stream su una connessione HTTP/2 di lunga durata, quindi centinaia di chiamate condividono quella connessione insieme."
        ],
        "metrics": [
          { "label": "Protobuf", "value": "8 byte" },
          { "label": "JSON", "value": "22 byte" }
        ],
        "flows": [ "Reserve", "risposta" ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 byte)"
      },
      {
        "title": "Quattro forme di chiamata",
        "text": [
          "Non tutte le chiamate sono una richiesta, una risposta. Il servizio prezzi offre <code>WatchPrice</code>, un <b>server stream</b>: una richiesta, poi un nuovo messaggio a ogni cambio di prezzo.",
          "gRPC ha anche client stream (molti messaggi in su, una risposta) e stream bidirezionali, tutti sulla stessa connessione HTTP/2."
        ],
        "labels": { "i-p": "WatchPrice" },
        "flows": [ "WatchPrice", "$19,90", "$18,50" ]
      },
      {
        "title": "La deadline viaggia con la chiamata",
        "text": [
          "Il servizio ordini dà a tutta la catena una <b>deadline</b> di 300 ms. L'inventario spende 120 ms, poi chiama i prezzi con solo i 180 ms rimasti.",
          "Oggi i prezzi sono lenti. A 300 ms ogni hop riceve DEADLINE_EXCEEDED e smette di lavorare a una risposta che nessuno aspetta più."
        ],
        "subs": { "price": "lento: 250 ms" },
        "labels": { "i-p": "GetPrice" },
        "metrics": [
          { "label": "Deadline", "value": "300 ms" },
          { "label": "Resta ai prezzi", "value": "180 ms" }
        ],
        "flows": [ "300 ms", "restano 180 ms", "DEADLINE_EXCEEDED", "DEADLINE_EXCEEDED" ]
      },
      {
        "title": "I browser hanno bisogno di un traduttore",
        "text": [
          "Il codice nel browser non può controllare frame e trailer HTTP/2 come serve a gRPC. Quindi il browser di Ana parla <b>gRPC-Web</b> con un proxy, che lo trasforma in vero gRPC.",
          "gRPC-Web non ha client stream né stream bidirezionali; per un canale bidirezionale nel browser, i WebSocket restano la scelta abituale."
        ],
        "takeaway": "gRPC: un contratto .proto, codice generato, messaggi binari su HTTP/2, deadline che si propagano.",
        "flows": [ "gRPC-Web", "gRPC", "risposta" ]
      }
    ],
    "quiz": [
      {
        "q": "Un gateway chiama il servizio A con una deadline di 500 ms. A lavora per 350 ms, poi chiama B. Quanto può impiegare B prima che la deadline scada?",
        "options": [
          "500 ms",
          "Circa 150 ms",
          "350 ms",
          "Senza limite: B ha la sua deadline"
        ],
        "why": "La deadline è un istante condiviso da tutta la catena. Quando B viene chiamato restano solo i 150 ms rimanenti."
      },
      {
        "q": "Perché una pagina web usa gRPC-Web tramite un proxy invece di chiamare direttamente un server gRPC?",
        "options": [
          "I browser non possono inviare dati binari",
          "Le API del browser non danno il controllo a basso livello di HTTP/2 (frame, trailer) che serve a gRPC",
          "gRPC funziona solo su UDP",
          "Protobuf non si può interpretare in JavaScript"
        ],
        "why": "fetch e XHR nascondono il framing e i trailer di HTTP/2. Il proxy fa da ponte tra un formato adatto al browser e il gRPC nativo."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Schemi che evolvono: Protobuf vs Thrift",
    "summary": "Durante un rolling deploy, v1 e v2 di due servizi si scambiano messaggi d'ordine; i campi numerati permettono a codice vecchio e nuovo di leggersi a vicenda, finché qualcuno non riusa un numero.",
    "nodes": {
      "schema": { "label": "order.proto", "sub": "id = 1 · qty = 2", "tag": "schema" },
      "cart": { "label": "Servizio carrello", "sub": "v1" },
      "ship": { "label": "Spedizioni", "sub": "v1" },
      "cartOld": { "label": "Servizio carrello", "sub": "v1, istanza vecchia" },
      "shipNew": { "label": "Spedizioni", "sub": "v2, appena rilasciato" },
      "thrift": { "label": "Thrift: 1: string id", "sub": "scegli codifica e trasporto separati" }
    },
    "edges": {
      "c-s": "messaggio Order",
      "o-n": "Order (v1)"
    },
    "steps": [
      {
        "title": "Sul cavo viaggiano numeri, non nomi",
        "text": [
          "Il carrello invia un ordine alle spedizioni. Il suo schema, scritto in un <b>IDL</b> (interface definition language), dà a ogni campo un numero: id = 1, qty = 2.",
          "Sono quei numeri, non i nomi, a viaggiare con ogni valore. Questo piccolo dettaglio è ciò che permette di cambiare uno schema in sicurezza."
        ],
        "flows": [ "1:\"881\" 2:3" ],
        "callout": "campo 1 = id \"881\", campo 2 = qty 3"
      },
      {
        "title": "Scrittore nuovo, lettore vecchio: salta ciò che non conosci",
        "text": [
          "Il rolling deploy raggiunge prima il carrello. La v2 aggiunge <code>gift_note = 3</code> e lo invia.",
          "Le spedizioni sono ancora alla v1 e non hanno mai sentito parlare del campo 3. Ogni campo porta il suo tipo e la sua lunghezza, quindi la v1 lo salta e basta: un <b>campo sconosciuto</b>, non un errore."
        ],
        "subs": { "schema": "id = 1 · qty = 2 · gift_note = 3", "cart": "v2" },
        "metrics": [ { "label": "v2 → v1", "value": "funziona" } ],
        "flows": [ "1 · 2 · 3:\"Happy b-day\"" ],
        "callout": "campo 3? sconosciuto: salta i suoi 13 byte"
      },
      {
        "title": "Scrittore vecchio, lettore nuovo: usa il default",
        "text": [
          "Intanto un'istanza del carrello non ancora aggiornata invia un ordine v1 alle nuove spedizioni v2.",
          "Il campo 3 manca, quindi la v2 legge il <b>default</b>, un biglietto regalo vuoto. Funzionano entrambe le direzioni, quindi le due versioni possono girare fianco a fianco per tutto il deploy."
        ],
        "metrics": [
          { "label": "v2 → v1", "value": "funziona" },
          { "label": "v1 → v2", "value": "funziona" }
        ],
        "flows": [ "1 · 2" ],
        "callout": "gift_note mancante → \"\""
      },
      {
        "title": "Non riusare mai un numero",
        "text": [
          "Più tardi qualcuno elimina qty e dà il suo numero 2 a un nuovo campo di testo, coupon. Le vecchie spedizioni pensano ancora che il campo 2 sia qty.",
          "Ora \"SAVE10\" arriva dove ci va un numero: il parsing fallisce o i dati sono sbagliati in silenzio. La soluzione è <code>reserved 2;</code> e un numero nuovo, <b>coupon = 4</b>."
        ],
        "subs": { "schema": "id = 1 · coupon = 2 (riusato!)" },
        "metrics": [ { "label": "Numero riusato", "value": "rotto" } ],
        "flows": [ "2:\"SAVE10\"" ],
        "callout": "il campo 2 dovrebbe essere qty: tipo sbagliato"
      },
      {
        "title": "Thrift: stesse regole, più manopole",
        "text": [
          "Apache Thrift usa la stessa idea: <code>1: string id</code>, <code>2: i32 qty</code>. Aggiungi campi liberamente, non rinumerare né riusare mai.",
          "La differenza: Thrift ti fa scegliere separatamente la <b>codifica</b> (binaria, compatta, JSON) e il trasporto. Protobuf ha un solo formato binario, di solito trasportato da gRPC."
        ],
        "takeaway": "I campi numerati permettono a codice vecchio e nuovo di parlarsi: aggiungi campi, non riusarli né rinumerarli mai.",
        "subs": { "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4" },
        "labels": { "c-s": "Thrift compact" },
        "flows": [ "compact" ]
      }
    ],
    "quiz": [
      {
        "q": "Il campo 5 \"discount\" non serve più. Qual è la modifica sicura allo schema?",
        "options": [
          "Eliminarlo e dare il numero 5 al prossimo campo nuovo",
          "Eliminarlo e marcare il 5 come reserved",
          "Rinumerare i campi successivi per chiudere il buco",
          "Rinominarlo e continuare a usare il numero 5 con un nuovo significato"
        ],
        "why": "Il codice vecchio ancora in servizio può inviare o aspettarsi il campo 5. Riservarlo impedisce a chiunque di dare al numero un nuovo significato."
      },
      {
        "q": "Un servizio v1 riceve un messaggio con il campo 9, aggiunto nella v2. Cosa succede?",
        "options": [
          "Il parsing fallisce con un errore",
          "La v1 salta il campo 9 e legge il resto",
          "La v1 legge il campo 9 come il suo ultimo campo noto",
          "Al mittente viene chiesto di reinviare in formato v1"
        ],
        "why": "Ogni campo porta il suo numero e il wire type, quindi un lettore sa quanto è lungo un campo sconosciuto e lo salta."
      }
    ]
  }
});
