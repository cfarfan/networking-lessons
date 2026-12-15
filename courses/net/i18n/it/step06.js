// Italiano: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Porte e socket",
    "summary": "Il laptop di Ana fa girare insieme un browser, un gioco e un'app di posta: l'indirizzo IP porta i pacchetti al laptop, il numero di porta porta ciascuno al programma giusto.",
    "nodes": {
      "web": { "label": "Browser", "sub": "shop.example" },
      "game": { "label": "Gioco", "sub": "partita live" },
      "mail": { "label": "App di posta", "sub": "controlla la posta" },
      "os": { "label": "Stack di rete del SO", "sub": "un indirizzo IP", "tag": "kernel" },
      "shop": { "label": "Web server", "sub": "203.0.113.10", "tag": "server" },
      "gsrv": { "label": "Server di gioco", "sub": "198.51.100.7", "tag": "server" },
      "msrv": { "label": "Mail server", "sub": "203.0.113.25", "tag": "server" }
    },
    "edges": {
      "o-s": "TCP",
      "o-g": "UDP",
      "o-m": "TCP"
    },
    "groups": {
      "lap": "Laptop di Ana · 192.0.2.10"
    },
    "steps": [
      {
        "title": "Tre programmi, un indirizzo",
        "text": [
          "Il laptop di Ana ha un indirizzo IP, 192.0.2.10. In questo momento un browser, un gioco e un'app di posta parlano tutti con internet insieme.",
          "IP porta ogni pacchetto al laptop. Ma quale <b>programma</b> deve riceverlo?"
        ],
        "metrics": [
          { "label": "Indirizzi IP", "value": "1" },
          { "label": "Programmi online", "value": "3" }
        ],
        "flows": [ "pacchetto", "pacchetto", "pacchetto" ]
      },
      {
        "title": "I server aspettano su porte note",
        "text": [
          "Una <b>porta</b> è un numero di 16 bit (0–65535) che identifica un programma su una macchina. I server ascoltano su numeri concordati.",
          "HTTPS usa la 443 e la posta IMAP sicura la 993. Il server di questo gioco ha semplicemente scelto la 27015."
        ],
        "subs": {
          "shop": "203.0.113.10 :443",
          "gsrv": "198.51.100.7 :27015",
          "msrv": "203.0.113.25 :993"
        },
        "labels": {
          "o-s": "TCP :443",
          "o-g": "UDP :27015",
          "o-m": "TCP :993"
        },
        "metrics": [
          { "label": "Dimensione porta", "value": "16 bit" },
          { "label": "HTTPS", "value": ":443" }
        ]
      },
      {
        "title": "Ogni app riceve una porta temporanea",
        "text": [
          "Quando un'app apre una connessione, il SO le assegna una <b>porta effimera</b> libera da un intervallo alto (49152–65535 secondo la regola IANA).",
          "Il browser riceve la 51000, il gioco la 51001, l'app di posta la 51002. Ogni pacchetto che Ana invia porta quel numero come porta sorgente."
        ],
        "subs": { "web": "porta 51000", "game": "porta 51001", "mail": "porta 51002" },
        "flows": [ ":51000", ":51001", ":51002" ]
      },
      {
        "title": "La porta sceglie il programma",
        "text": [
          "Una risposta dal mail server arriva indirizzata a 192.0.2.10, porta 51002. Il SO legge la porta e consegna i dati solo all'app di posta.",
          "Smistare i pacchetti in arrivo ai programmi in base alla porta si chiama <b>demultiplexing</b>."
        ],
        "takeaway": "IP trova la macchina; la porta trova il programma.",
        "flows": [ "a :51002", "nuova mail" ],
        "callout": "porta dest 51002 → App di posta"
      },
      {
        "title": "Un socket e la sua 5-tupla",
        "text": [
          "Il capo della conversazione dal lato del programma è un <b>socket</b>. Il SO distingue i socket con cinque valori: IP sorgente, porta sorgente, IP di destinazione, porta di destinazione e protocollo.",
          "Apri una seconda scheda del browser verso lo stesso negozio e cambia solo la porta sorgente (51003), che basta."
        ],
        "takeaway": "Cambia uno qualsiasi dei cinque valori ed è una connessione diversa.",
        "subs": { "web": "porte 51000, 51003" },
        "metrics": [ { "label": "Valori per connessione", "value": "5" } ],
        "flows": [ "scheda 1", "scheda 2", ":51000", ":51003" ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "Il laptop di Ben ha due videochiamate verso lo stesso server, entrambe su UDP alla porta 3478. Come fa il SO a tenere separate le due chiamate?",
        "options": [
          "Con la porta di destinazione",
          "Con la porta sorgente assegnata a ciascuna chiamata",
          "Con l'indirizzo IP del server",
          "Non può: funziona solo una chiamata per server"
        ],
        "why": "IP di destinazione, porta di destinazione e protocollo sono uguali, quindi è la porta sorgente a rendere diverse le due 5-tuple."
      },
      {
        "q": "Un pacchetto arriva a 192.0.2.10 con porta di destinazione 993. Cosa decide quale programma lo legge?",
        "options": [
          "Il router prima del laptop",
          "L'indirizzo IP",
          "Il SO, che cerca il socket legato alla porta 993 (e al resto della 5-tupla)"
        ],
        "why": "I router usano solo l'indirizzo IP. Una volta che il pacchetto è sulla macchina, il SO associa la porta (e gli altri valori della tupla) a un socket."
      }
    ]
  },
  "udp": {
    "title": "UDP: invia e spera",
    "summary": "La chiamata vocale e il gioco di Ana inviano su UDP: niente handshake, niente reinvio, niente ordine, e un pacchetto perso viene semplicemente saltato perché uno in ritardo sarebbe comunque inutile.",
    "nodes": {
      "ana": { "label": "Telefono di Ana", "sub": "chiamata vocale" },
      "net": { "label": "Internet", "sub": "best effort" },
      "ben": { "label": "Telefono di Ben", "sub": "riproduce l'audio" },
      "hdr": { "label": "Header UDP · 8 byte", "sub": "porta sorg · porta dest · lunghezza · checksum" },
      "game": { "label": "Server di gioco", "sub": "30 update / s", "tag": "server" }
    },
    "edges": {
      "a-n": "UDP",
      "n-b": "UDP",
      "g-a": "posizioni"
    },
    "steps": [
      {
        "title": "Niente handshake: invia e basta",
        "text": [
          "Ana chiama Ben. Il suo telefono trasforma ogni 20 ms di suono in un <b>datagramma</b> e lo invia subito su UDP.",
          "Non c'è setup né connessione: il primo pacchetto porta già la voce."
        ],
        "metrics": [
          { "label": "Pacchetti", "value": "50 / s" },
          { "label": "Tempo di setup", "value": "0 ms" }
        ],
        "flows": [ "#1", "#1" ]
      },
      {
        "title": "Un header minuscolo",
        "text": [
          "L'<b>header UDP</b> è di soli 8 byte: porta sorgente, porta di destinazione, lunghezza e checksum, 2 byte ciascuno.",
          "L'header TCP è di almeno 20 byte. UDP aggiunge a IP le porte e un checksum, e nient'altro."
        ],
        "metrics": [
          { "label": "Header UDP", "value": "8 byte" },
          { "label": "Header TCP", "value": "≥ 20 byte" }
        ],
        "flows": [ "8 B + voce" ]
      },
      {
        "title": "Il 2% dei pacchetti non arriva mai",
        "text": [
          "La rete è <b>best effort</b>: può scartare pacchetti. In questa chiamata se ne perde il 2%, un pacchetto su cinquanta.",
          "UDP non se ne accorge e non reinvia. L'app di Ben nasconde ogni buco di 20 ms smussandolo."
        ],
        "subs": { "ben": "buco: 20 ms saltati" },
        "metrics": [
          { "label": "Perdita", "value": "2%" },
          { "label": "Reinvii", "value": "0" }
        ],
        "flows": [ "#7", "#8 perso", "#7" ]
      },
      {
        "title": "In ritardo è inutile",
        "text": [
          "Perché non reinviare? Il telefono di Ben riproduce il suono con solo circa 60 ms di buffer. Un reinvio richiederebbe un round trip più un timeout, quindi arriverebbe dopo che il suo momento è già passato.",
          "Per l'audio dal vivo, un pacchetto che arriva <b>troppo tardi</b> è grave quanto uno perso."
        ],
        "takeaway": "Quando i dati vecchi non valgono niente, reinviare aggiunge solo ritardo.",
        "flows": [ "#8 di nuovo?" ],
        "callout": "#8 serviva 100 ms fa: scartalo"
      },
      {
        "title": "Neanche ordine: decide l'app",
        "text": [
          "UDP consegna i datagrammi all'app nell'ordine in cui arrivano. Un server di gioco invia 30 aggiornamenti di posizione al secondo; se l'aggiornamento 41 si perde, il 42 lo sostituisce 33 ms dopo.",
          "Le app a cui importa aggiungono i propri <b>numeri di sequenza</b> e ignorano tutto ciò che è più vecchio di quello che hanno."
        ],
        "subs": { "ana": "chiamata + gioco" },
        "metrics": [ { "label": "Update ogni", "value": "33 ms" } ],
        "flows": [ "pos 41", "pos 42" ]
      },
      {
        "title": "Dove vince UDP",
        "text": [
          "UDP è adatto a domande brevi e dati dal vivo: una query <b>DNS</b> è un datagramma in uscita e uno di ritorno, e l'app richiede se va in timeout. Voce, videochiamate e giochi lo usano perché fresco batte completo."
        ],
        "takeaway": "UDP: porte e un checksum. Ordine, reinvii e ritmo spettano all'app.",
        "flows": [ "voce", "voce", "pos 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Uno stream sportivo live su UDP perde il frame 900. Lo spettatore ora sta guardando il frame 960. Cosa deve fare il player?",
        "options": [
          "Chiedere al server di reinviare il frame 900",
          "Mettere in pausa finché arriva il frame 900",
          "Saltarlo e continuare a riprodurre i frame più nuovi",
          "Passare a un header UDP più grande"
        ],
        "why": "Il frame 900 è già nel passato. Per i dati dal vivo, saltare un buco costa meno che aspettare un reinvio."
      },
      {
        "q": "Quanto è grande un header UDP?",
        "options": [ "8 byte", "20 byte", "40 byte" ],
        "why": "Quattro campi da 2 byte: porta sorgente, porta di destinazione, lunghezza, checksum. TCP ha bisogno di almeno 20 byte."
      }
    ]
  },
  "tcp-handshake": {
    "title": "Il three-way handshake di TCP",
    "summary": "Il laptop di Ana a Lima apre una connessione TCP verso un server in Virginia, a 120 ms: tre segmenti, un round trip, prima di un solo byte di dati.",
    "nodes": {
      "ana": { "label": "Laptop di Ana", "sub": "Lima" },
      "srv": { "label": "shop.example", "sub": "Virginia · :443" },
      "tl": { "label": "Timeline", "sub": "t = 0 ms" }
    },
    "edges": {
      "a-s": "al server",
      "s-a": "ad Ana"
    },
    "steps": [
      {
        "title": "Da Lima alla Virginia: 120 ms di round trip",
        "text": [
          "Ana vuole una pagina da un server in Virginia. Un pacchetto impiega circa 60 ms per direzione, quindi un <b>round trip time</b> (RTT) è di 120 ms.",
          "TCP non invia dati finché entrambe le parti non concordano che esiste una connessione."
        ],
        "metrics": [
          { "label": "RTT", "value": "120 ms" },
          { "label": "Solo andata", "value": "60 ms" }
        ]
      },
      {
        "title": "SYN: \"parliamo, io parto da 8152\"",
        "text": [
          "Il laptop di Ana invia un segmento <b>SYN</b>. Porta il suo numero di sequenza iniziale, un valore casuale di 32 bit; qui un 8152 di esempio.",
          "Numeri iniziali casuali impediscono che segmenti vaganti di una vecchia connessione, o un attaccante alla cieca, ci si infilino."
        ],
        "subs": { "tl": "t = 60 ms: arriva il SYN" },
        "labels": { "a-s": "SYN" },
        "flows": [ "SYN seq=8152" ],
        "callout": "SYN, seq = 8152 (esempio; quelli veri sono casuali)"
      },
      {
        "title": "SYN-ACK: \"ricevuto, io parto da 30117\"",
        "text": [
          "Il server risponde con un solo segmento <b>SYN-ACK</b>: il suo inizio casuale (30117 di esempio) e ack = 8153, cioè \"ho ricevuto il tuo SYN, mandami il byte 8153\".",
          "Arriva ad Ana 120 ms dopo che ha iniziato."
        ],
        "subs": { "tl": "t = 120 ms: arriva il SYN-ACK" },
        "labels": { "s-a": "SYN-ACK" },
        "flows": [ "SYN-ACK" ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, e i dati subito dietro",
        "text": [
          "Ana invia l'<b>ACK</b> finale (ack = 30118) e può mettere la sua richiesta nello stesso invio. L'handshake è costato un RTT completo prima che si muovessero dati.",
          "La richiesta arriva a 180 ms; il primo byte di risposta raggiunge Ana a 240 ms."
        ],
        "takeaway": "Una nuova connessione TCP costa un round trip prima dei dati.",
        "subs": { "tl": "t = 240 ms: primo byte di risposta" },
        "labels": { "a-s": "ACK + richiesta", "s-a": "dati" },
        "metrics": [
          { "label": "Handshake", "value": "120 ms" },
          { "label": "Primo byte di risposta", "value": "240 ms" }
        ],
        "flows": [ "ACK + GET", "pagina" ]
      },
      {
        "title": "Chiusura: un FIN per direzione",
        "text": [
          "Quando Ana ha finito, ogni parte invia un <b>FIN</b> (\"da me niente più dati\") e l'altra risponde con un ACK: fino a quattro segmenti, spesso tre quando un ACK viaggia insieme a un FIN.",
          "La parte che ha chiuso per prima aspetta un po' in TIME-WAIT così i segmenti vaganti in ritardo si estinguono."
        ],
        "takeaway": "Apertura: SYN, SYN-ACK, ACK. Chiusura: un FIN e un ACK per direzione.",
        "subs": { "tl": "chiusa · Ana in TIME-WAIT" },
        "labels": { "a-s": "FIN", "s-a": "ACK, FIN" },
        "flows": [ "FIN", "ACK + FIN" ]
      }
    ],
    "quiz": [
      {
        "q": "Un telefono a Madrid apre una nuova connessione TCP verso un server a 80 ms (round trip) e invia una richiesta subito dopo l'handshake. Quando arriva, al più presto, il primo byte della risposta?",
        "options": [ "80 ms", "160 ms", "240 ms", "40 ms" ],
        "why": "Un RTT per SYN/SYN-ACK, poi un RTT per richiesta e risposta: 2 × 80 ms = 160 ms (ignorando il tempo del server)."
      },
      {
        "q": "Perché ogni parte sceglie un numero di sequenza iniziale casuale invece di partire da 0?",
        "options": [
          "Per comprimere l'header",
          "Così è improbabile che segmenti di una vecchia connessione o di un attaccante alla cieca si adattino a quella nuova",
          "Per rendere l'handshake più veloce"
        ],
        "why": "Un segmento viene accettato solo se il suo numero di sequenza cade nella finestra prevista. Punti di partenza casuali fanno quasi sempre mancare il bersaglio ai segmenti vecchi o falsificati."
      }
    ]
  }
});
