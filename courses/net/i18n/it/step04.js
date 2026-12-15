// Italiano: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance vector e count to infinity",
    "summary": "Quattro router in fila condividono \"Raggiungo X in N hop\" con i vicini; quando il link di X si guasta, due di loro si rimbalzano notizie vecchie finché il conteggio arriva a 16.",
    "nodes": {
      "x": { "label": "Rete X", "sub": "10.1.0.0/16" },
      "r1": { "label": "R1", "sub": "X: 1 hop (diretto)" },
      "r2": { "label": "R2", "sub": "X: ?" },
      "r3": { "label": "R3", "sub": "X: ?" },
      "r4": { "label": "R4", "sub": "X: ?" },
      "rule": { "label": "Split horizon", "sub": "mai parlare a un vicino di una rotta imparata da lui" }
    },
    "edges": {
      "x-1": "link"
    },
    "steps": [
      {
        "title": "Ogni router conosce solo i suoi vicini",
        "text": [
          "Quattro router sono in fila. R1 è collegato alla Rete X; gli altri non ne hanno mai sentito parlare.",
          "Nel routing <b>distance vector</b> (RIP è il classico), ogni router dice regolarmente ai vicini: \"Raggiungo X in N hop\"."
        ],
        "metrics": [ { "label": "Update ogni", "value": "30 s (RIP)" } ]
      },
      {
        "title": "La notizia si sparge di un hop a giro",
        "text": [
          "R1 dice a R2 \"X in 1\". R2 aggiunge un hop per sé: \"X in 2, via R1\", e lo dice a R3, che lo dice a R4.",
          "Nessun router vede tutta la rete. Ognuno si fida della <b>distanza del vicino</b> e aggiunge 1."
        ],
        "subs": { "r2": "X: 2 via R1", "r3": "X: 3 via R2", "r4": "X: 4 via R3" },
        "flows": [ "X in 1", "X in 2", "X in 3" ]
      },
      {
        "title": "Il link verso X si guasta",
        "text": [
          "Il cavo tra R1 e X viene tagliato. R1 segna X come irraggiungibile.",
          "Ma prima che R1 possa dirlo, arriva l'update regolare di R2: \"X in 2\". R1 non sa che quella rotta passa proprio da R1, quindi ci crede: X in 3, via R2. Nasce un <b>loop di routing</b>."
        ],
        "subs": { "r1": "X: 3 via R2 (sbagliato)" },
        "flows": [ "X in 2" ],
        "callout": "X è sparita… ah, R2 ce l'ha in 2!"
      },
      {
        "title": "La cattiva notizia sale: 3, 4, 5…",
        "text": [
          "R1 dice a R2 \"X in 3\". La rotta di R2 passava da R1, quindi si aggiorna: X in 4. R1 sente 4 e passa a 5, e così via.",
          "Per tutto il tempo i pacchetti per X rimbalzano tra R1 e R2. Questo è il <b>count to infinity</b>."
        ],
        "subs": { "r1": "X: 5 via R2", "r2": "X: 6 via R1", "r3": "X: 7 via R2", "r4": "X: 8 via R3" },
        "metrics": [ { "label": "Conteggio hop", "value": "3 → 4 → 5 …" } ],
        "flows": [ "X in 3", "X in 4", "X in 5" ]
      },
      {
        "title": "16 significa \"irraggiungibile\"",
        "text": [
          "RIP ferma la salita con un tetto: 16 hop vale come <b>infinito</b>. Quando il conteggio arriva a 16, tutti finalmente eliminano la rotta.",
          "Con update ogni 30 secondi, arrivarci può richiedere minuti. È anche per questo che RIP va bene solo per reti con meno di 16 hop da un capo all'altro."
        ],
        "subs": {
          "r1": "X: 16 = irraggiungibile",
          "r2": "X: 16 = irraggiungibile",
          "r3": "X: 16 = irraggiungibile",
          "r4": "X: 16 = irraggiungibile"
        },
        "metrics": [
          { "label": "Infinito (RIP)", "value": "16" },
          { "label": "Tempo per accordarsi", "value": "minuti" }
        ],
        "flows": [ "X in 16", null, null ]
      },
      {
        "title": "Lo split horizon ferma il ping-pong",
        "text": [
          "La soluzione per questo caso: lo <b>split horizon</b>. R2 ha imparato X da R1, quindi non annuncia mai X di ritorno a R1 (oppure, con il poison reverse, invia \"X in 16\").",
          "Quando il link si guasta, R1 non sente niente di ritorno, tiene X irraggiungibile, e la cattiva notizia si propaga in un solo passaggio."
        ],
        "takeaway": "Il distance vector è semplice ma lento a sapere le cattive notizie; split horizon e un massimo di 16 tengono corti i loop.",
        "subs": {
          "r1": "X: irraggiungibile",
          "r2": "X: irraggiungibile",
          "r3": "X: irraggiungibile",
          "r4": "X: irraggiungibile"
        },
        "flows": [ "X irraggiungibile", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Nel routing distance vector, cosa invia un router ai vicini?",
        "options": [
          "Una mappa di ogni link della rete",
          "La sua lista di destinazioni e quanti hop gli servono per raggiungere ciascuna",
          "Solo le rotte cambiate, in flooding a ogni router",
          "I pacchetti che non è riuscito a consegnare"
        ],
        "why": "Ogni router condivide la propria distanza verso ogni destinazione (il suo \"vettore\") solo con i vicini diretti."
      },
      {
        "q": "R2 ha imparato la rotta verso X da R1. Con lo split horizon, cosa dice R2 a R1 su X?",
        "options": [
          "La sua distanza completa verso X",
          "Niente (o \"X in 16\" con il poison reverse)",
          "La distanza di R1 stesso più uno",
          "Che X si è spostata"
        ],
        "why": "Annunciare una rotta al router da cui l'hai imparata è ciò che permette ai due di rimbalzarsi notizie vecchie; lo split horizon lo impedisce."
      }
    ]
  },
  "link-state": {
    "title": "Link state: tutti ricevono la mappa",
    "summary": "Cinque router diffondono in flooding i costi dei propri link finché ognuno ha la stessa mappa, poi ognuno esegue Dijkstra; quando un link si guasta rifanno il flooding e ricalcolano in pochi istanti.",
    "nodes": {
      "a": { "label": "Router A", "sub": "conosce: B 2, C 5" },
      "b": { "label": "Router B", "sub": "conosce: A, C, D" },
      "c": { "label": "Router C", "sub": "conosce: A, B, E" },
      "d": { "label": "Router D", "sub": "conosce: B, E" },
      "e": { "label": "Router E", "sub": "conosce: C, D" }
    },
    "edges": { "ab": "2", "ac": "5", "bc": "1", "bd": "3", "de": "2", "ce": "6" },
    "steps": [
      {
        "title": "Ogni router conosce i propri link",
        "text": [
          "Cinque router nella rete di un'azienda. Ogni link ha un <b>costo</b>, deciso dall'amministratore: più basso vuol dire più veloce o più economico.",
          "All'inizio, ogni router conosce solo i propri link. Il router A sa: B a costo 2, C a costo 5."
        ],
        "metrics": [
          { "label": "Router", "value": "5" },
          { "label": "Link", "value": "6" }
        ]
      },
      {
        "title": "Diffondi i tuoi link a tutti",
        "text": [
          "Ogni router mette i propri link in un <b>link-state advertisement</b> (LSA) e lo invia ai vicini, che lo passano invariato ai loro.",
          "L'LSA di A \"A–B 2, A–C 5\" raggiunge ogni router in pochi millisecondi."
        ],
        "flows": [ "LSA di A", null, null, null ]
      },
      {
        "title": "Tutti hanno la stessa mappa",
        "text": [
          "Quando l'LSA di ogni router si è diffuso, tutti e cinque hanno lo stesso <b>link-state database</b>: 5 router, 6 link, ogni costo.",
          "A differenza del distance vector, nessuno dipende dall'opinione di un vicino; ognuno vede il quadro completo."
        ],
        "takeaway": "Link state: condividi fatti sui tuoi link, e lascia che ognuno calcoli.",
        "subs": {
          "a": "mappa: 5 router, 6 link",
          "b": "mappa: 5 router, 6 link",
          "c": "mappa: 5 router, 6 link",
          "d": "mappa: 5 router, 6 link",
          "e": "mappa: 5 router, 6 link"
        }
      },
      {
        "title": "Ognuno esegue Dijkstra sulla mappa",
        "text": [
          "Il router A esegue l'<b>algoritmo di Dijkstra</b>: fa crescere i percorsi più economici a partire da sé. Per raggiungere E: A–B–D–E costa 2 + 3 + 2 = 7, meno di A–B–C–E (9) o A–C–E (11).",
          "A manda a B i pacchetti per E. Ogni router calcola il proprio albero allo stesso modo."
        ],
        "subs": { "a": "verso E: via B · costo 7" },
        "metrics": [ { "label": "A → E", "value": "costo 7" } ],
        "flows": [ "verso E", null, null ]
      },
      {
        "title": "Un link si guasta: di nuovo flooding",
        "text": [
          "Il link B–D cade. B e D se ne accorgono entro un secondo e diffondono nuovi LSA senza quel link.",
          "Ogni router aggiorna la sua mappa e riesegue Dijkstra. Niente lento avanti e indietro: arrivano i fatti e si rifanno i conti. Questo recupero rapido si chiama <b>convergenza</b>."
        ],
        "subs": {
          "a": "mappa: 5 router, 5 link",
          "b": "mappa: 5 router, 5 link",
          "c": "mappa: 5 router, 5 link",
          "d": "mappa: 5 router, 5 link",
          "e": "mappa: 5 router, 5 link"
        },
        "flows": [ "B–D giù", null, "B–D giù", null ]
      },
      {
        "title": "Un nuovo percorso migliore, in pochi istanti",
        "text": [
          "Il nuovo percorso più breve di A verso E è A–B–C–E: 2 + 1 + 6 = 9. Il traffico si sposta appena arrivano i nuovi LSA.",
          "È così che funziona <b>OSPF</b> dentro la maggior parte delle reti aziendali e degli ISP."
        ],
        "takeaway": "Diffondi fatti sui link, calcola i percorsi più brevi in locale, rifai il flooding a ogni cambio: veloce e senza loop una volta che le mappe coincidono.",
        "subs": { "a": "verso E: via B · costo 9" },
        "metrics": [
          { "label": "A → E", "value": "costo 9" },
          { "label": "Ripristino", "value": "< 1 s tipico" }
        ],
        "flows": [ "verso E", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Cosa invia un router link state nei suoi annunci?",
        "options": [
          "La sua distanza verso ogni destinazione",
          "Il costo di ciascuno dei propri link, in flooding a ogni router",
          "La sua tabella di routing completa, solo ai vicini",
          "Solo il percorso più breve che ha calcolato"
        ],
        "why": "Ogni router descrive solo i propri link; il flooding li porta a tutti, e ognuno costruisce la mappa completa ed esegue Dijkstra da sé."
      },
      {
        "q": "Link: A–B 1, B–E 8, A–C 4, C–E 3. Qual è il percorso più economico da A a E?",
        "options": [
          "A–B–E, costo 9",
          "A–C–E, costo 7",
          "A–B–C–E",
          "Costano uguale"
        ],
        "why": "A–C–E = 4 + 3 = 7 batte A–B–E = 1 + 8 = 9. Dijkstra confronta il costo totale del percorso, non il primo hop."
      }
    ]
  },
  "bgp": {
    "title": "BGP: come le reti si raggiungono",
    "summary": "Una banca annuncia la sua /24 con BGP, l'ISP di Ana sceglie un percorso tramite una rete di transito, Mallory sottrae il traffico con una /25 più specifica, e RPKI fa sì che l'ISP la rifiuti.",
    "nodes": {
      "isp": { "label": "ISP di Ana", "sub": "AS64500" },
      "tr": { "label": "Transito", "sub": "AS64503" },
      "cl": { "label": "Cloud", "sub": "AS64501" },
      "bank": { "label": "Banca", "sub": "AS64502 · 198.51.100.0/24" },
      "mal": { "label": "Mallory", "sub": "AS64511", "tag": "attaccante" },
      "roa": { "label": "Record RPKI (ROA)", "sub": "198.51.100.0/24 · max /24 · AS64502" }
    },
    "edges": {
      "b-t": "annuncia",
      "m-c": "annuncia"
    },
    "steps": [
      {
        "title": "Internet è una rete di reti",
        "text": [
          "Ogni ISP, cloud e grande azienda gestisce la propria rete, un <b>autonomous system</b> (AS) con un numero come AS64500. Al suo interno, fa il routing come vuole.",
          "Tra di loro, parlano un solo protocollo: BGP. Qui: l'ISP di Ana, un provider di transito, un cloud e una banca."
        ],
        "metrics": [ { "label": "AS su internet", "value": "~75.000" } ]
      },
      {
        "title": "La banca annuncia il suo blocco",
        "text": [
          "La banca dice al suo vicino: \"198.51.100.0/24 è raggiungibile tramite me\", con <b>AS path</b> <code>64502</code>.",
          "Il transito aggiunge davanti il proprio numero e lo passa: <code>64503 64502</code>. Il cloud aggiunge il suo e lo dice anche all'ISP."
        ],
        "subs": { "isp": "AS64500 · 2 percorsi verso la banca" },
        "flows": [ "path 64502", "64503 64502", null, "64501 64503 64502" ]
      },
      {
        "title": "L'ISP sceglie un percorso",
        "text": [
          "L'ISP ha due rotte per lo stesso blocco. BGP applica prima la <b>policy</b> (per esempio, preferire i percorsi che fanno guadagnare o costano meno), poi l'AS path più corto.",
          "Qui la policy è neutra, quindi vince il percorso di 2 AS tramite il Transito. Il traffico di Ana verso la banca passa di lì."
        ],
        "takeaway": "BGP sceglie i percorsi prima in base alla policy, poi alla lunghezza dell'AS path, non alla velocità.",
        "subs": { "isp": "AS64500 · via 64503 64502" },
        "flows": [ "Ana → banca", null ]
      },
      {
        "title": "Mallory annuncia un blocco più specifico",
        "text": [
          "La rete di Mallory, AS64511, annuncia <code>198.51.100.0/25</code> con origine AS64511: metà della /24 della banca. Molte reti scartano le rotte più lunghe di /24, ma il cloud non filtra il suo cliente.",
          "Questo è un <b>hijack</b>. Un annuncio sbagliato di una rete confusa (un route leak) fa lo stesso danno."
        ],
        "subs": { "isp": "AS64500 · ha /24 e /25" },
        "flows": [ "/25 path 64511", null ]
      },
      {
        "title": "Vince la rotta più specifica",
        "text": [
          "Ana visita la banca a <code>198.51.100.10</code>. I router del suo ISP usano il <b>longest-prefix match</b>: la /25 batte la /24, qualunque sia l'AS path.",
          "I suoi pacchetti vanno a Mallory, che può scartarli, leggerli o falsificare il sito."
        ],
        "metrics": [ { "label": "Traffico alla banca", "value": "dirottato" } ],
        "flows": [ "Ana → banca?", null ]
      },
      {
        "title": "RPKI: prova firmata di chi può annunciare",
        "text": [
          "La soluzione: la banca pubblica in RPKI un <b>ROA</b> firmato: \"198.51.100.0/24, lunghezza max /24, origine AS64502\".",
          "L'ISP confronta ogni rotta con esso. La /25 di Mallory ha l'origine sbagliata ed è troppo lunga: non valida, rifiutata. Il traffico di Ana torna via Transito."
        ],
        "takeaway": "BGP crede agli annunci; RPKI permette alle reti di verificare chi può originare un prefisso.",
        "subs": { "isp": "AS64500 · /25 rifiutata (RPKI)" },
        "metrics": [ { "label": "/25 di Mallory", "value": "rifiutata" } ],
        "flows": [ "/25 non valida", "Ana → banca", null ]
      }
    ],
    "quiz": [
      {
        "q": "Un ISP riceve due rotte per lo stesso prefisso: AS path \"64510 64502\" e \"64509 64507 64502\". Senza policy particolari, quale sceglie BGP?",
        "options": [
          "Quella con più AS, per ridondanza",
          "L'AS path più corto: 64510 64502",
          "Quella con latenza più bassa, misurata da BGP",
          "Entrambe, dividendo il traffico 50/50"
        ],
        "why": "Dopo la policy (local preference), BGP preferisce l'AS path più corto. Non misura la latenza."
      },
      {
        "q": "Perché la /25 di chi fa hijack sottrae traffico a una /24 legittima, anche con un AS path più lungo?",
        "options": [
          "I router inoltrano con longest-prefix match, quindi vince la /25 più specifica",
          "BGP si fida sempre dell'annuncio più recente",
          "La /24 scade quando compare la /25",
          "Sono preferiti gli AS path più lunghi"
        ],
        "why": "La selezione del percorso confronta rotte per lo stesso prefisso. Una /25 è un prefisso diverso e più specifico, e il forwarding prende sempre la corrispondenza più lunga."
      }
    ]
  }
});
