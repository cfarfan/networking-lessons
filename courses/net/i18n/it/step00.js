// Italiano: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Cosa succede quando apri un URL",
    "summary": "Ana apre shop.example dal Wi-Fi di un bar: una query DNS, un handshake TCP, un handshake TLS e una richiesta HTTP, ognuno un giro di pacchetti attraverso gli stessi pochi hop.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "Wi-Fi del bar" },
      "router": { "label": "Router del bar", "sub": "da Wi-Fi a cavo" },
      "isp": { "label": "ISP", "sub": "provider" },
      "dns": { "label": "Resolver DNS", "sub": "nomi → indirizzi" },
      "shop": { "label": "shop.example", "sub": "web server" }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "cavo",
      "i-s": "internet",
      "i-d": "lookup"
    },
    "steps": [
      {
        "title": "Un clic, molti pacchetti",
        "text": [
          "Ana è seduta in un bar e digita <code>shop.example</code>. La pagina arriva una frazione di secondo dopo.",
          "Sotto il cofano, il suo laptop invia piccoli pezzi di dati chiamati <b>pacchetti</b>. Ognuno salta dal laptop al router del bar, all'ISP, attraverso internet, fino al negozio."
        ],
        "metrics": [ { "label": "Hop fino al negozio", "value": "3 link" } ],
        "flows": [ "pacchetto", "pacchetto", "pacchetto" ]
      },
      {
        "title": "Prima: qual è l'indirizzo di shop.example?",
        "text": [
          "I pacchetti portano numeri, non nomi. Quindi il laptop chiede prima a un <b>resolver DNS</b>: \"Qual è l'indirizzo di shop.example?\"",
          "Il resolver ce l'ha in cache e risponde <code>203.0.113.10</code>. Una piccola domanda, una piccola risposta: circa 20 ms."
        ],
        "subs": { "ana": "ha l'indirizzo" },
        "metrics": [
          { "label": "DNS", "value": "20 ms" },
          { "label": "Totale finora", "value": "20 ms" }
        ],
        "flows": [ "shop.example?", null, null, "203.0.113.10", null, null ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Poi: apri una connessione (TCP)",
        "text": [
          "Ora il laptop sa dove andare. Apre una <b>connessione TCP</b> con un handshake: SYN in uscita, SYN-ACK di ritorno, poi un ACK che parte subito prima del messaggio successivo.",
          "Costa un round trip, o RTT: 40 ms dal bar al negozio e ritorno."
        ],
        "metrics": [
          { "label": "Handshake TCP", "value": "1 RTT · 40 ms" },
          { "label": "Totale finora", "value": "60 ms" }
        ],
        "flows": [ "SYN", null, null, "SYN-ACK", null, null ]
      },
      {
        "title": "Poi: accordati sulla cifratura (TLS)",
        "text": [
          "Il negozio usa HTTPS, quindi le due parti fanno un <b>handshake TLS</b>: controllano il certificato del negozio e si accordano sulle chiavi.",
          "Con TLS 1.3 è un altro round trip: altri 40 ms prima che si muova qualsiasi dato della pagina."
        ],
        "subs": { "shop": "TLS pronto" },
        "metrics": [
          { "label": "TLS 1.3", "value": "1 RTT · 40 ms" },
          { "label": "Totale finora", "value": "100 ms" }
        ],
        "flows": [ "ClientHello", null, null, "ServerHello + cert", null, null ]
      },
      {
        "title": "Infine: chiedi la pagina (HTTP)",
        "text": [
          "Solo ora il browser invia la <b>richiesta HTTP</b>: <code>GET /</code>. Il negozio costruisce la pagina e la rimanda in un flusso di pacchetti.",
          "Tempo del server più trasferimento: circa 120 ms."
        ],
        "subs": { "ana": "pagina caricata" },
        "metrics": [
          { "label": "HTTP", "value": "120 ms" },
          { "label": "Totale", "value": "220 ms" }
        ],
        "flows": [ "GET /", null, null, "200 OK + HTML", null, null ]
      },
      {
        "title": "Quattro giri, una catena",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Quasi metà dell'attesa, 100 ms su 220, sono <b>round trip</b> prima ancora che la pagina inizi.",
          "Questo corso apre ogni pezzo: i link, i router, gli indirizzi e i protocolli sopra."
        ],
        "takeaway": "Aprire un URL = lookup DNS → handshake TCP → handshake TLS → richiesta HTTP, tutto come pacchetti sugli stessi hop.",
        "metrics": [
          { "label": "Setup (DNS+TCP+TLS)", "value": "100 ms" },
          { "label": "Totale", "value": "220 ms" }
        ],
        "flows": [ "pacchetti", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Il round trip di Ana verso un negozio lontano è di 150 ms invece di 40 ms. Quale parte del caricamento cresce di più?",
        "options": [
          "Solo il lookup DNS",
          "Tutto ciò che richiede un round trip: TCP, TLS e HTTP",
          "Niente: i round trip non dipendono dalla distanza",
          "Solo il tempo che il server impiega a costruire la pagina"
        ],
        "why": "Ogni handshake e la richiesta stessa costano almeno un round trip, quindi un RTT più lungo si paga di nuovo a ogni giro."
      },
      {
        "q": "Perché il laptop parla con un resolver DNS prima di contattare shop.example?",
        "options": [
          "Per controllare il certificato del negozio",
          "Per trovare l'indirizzo IP del negozio, perché i pacchetti sono indirizzati per numero",
          "Per aprire la connessione TCP più in fretta"
        ],
        "why": "I router inoltrano i pacchetti in base all'indirizzo IP. Il DNS prima trasforma il nome in quell'indirizzo."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Livelli: ogni livello aggiunge il suo header",
    "summary": "La richiesta HTTP di Ana riceve un header TCP, un header IP e un frame intorno; ogni router sostituisce solo il frame esterno.",
    "nodes": {
      "app": { "label": "Applicazione", "sub": "browser · HTTP" },
      "tcp": { "label": "Trasporto", "sub": "TCP · porte" },
      "ip": { "label": "Rete", "sub": "IP · indirizzi" },
      "link": { "label": "Link", "sub": "Wi-Fi / Ethernet" },
      "hana": { "label": "Ana", "sub": "laptop" },
      "r1": { "label": "Router A", "sub": "Wi-Fi → fibra" },
      "r2": { "label": "Router B", "sub": "prossimo hop" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10" },
      "eth": { "label": "Hdr frame", "sub": "14 B", "tag": "link" },
      "iph": { "label": "Hdr IP", "sub": "20 B", "tag": "rete" },
      "tcph": { "label": "Hdr TCP", "sub": "20 B", "tag": "trasporto" },
      "data": { "label": "GET /", "sub": "HTTP · 400 B", "tag": "dati" },
      "fcs": { "label": "FCS", "sub": "4 B", "tag": "link" }
    },
    "edges": {
      "app-data": "scrive",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "fibra",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "Il browser scrive una richiesta",
        "text": [
          "Il browser di Ana vuole la home page del negozio. Scrive una richiesta HTTP di 400 byte: <code>GET /</code> più qualche header.",
          "Al browser interessa solo questo testo. Farlo arrivare è compito dei <b>livelli</b> sotto di lui."
        ],
        "metrics": [ { "label": "Dimensione", "value": "400 B" } ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TCP aggiunge le porte",
        "text": [
          "Il livello di trasporto mette davanti un <b>header TCP</b> di 20 byte: porta sorgente 51000, porta di destinazione 443, più i numeri di sequenza per poter reinviare i dati persi.",
          "Non legge il testo HTTP. Lo avvolge e basta."
        ],
        "metrics": [ { "label": "Dimensione", "value": "420 B" } ],
        "flows": [ "dati", "+20 B" ],
        "callout": "porta 51000 → 443"
      },
      {
        "title": "IP aggiunge gli indirizzi",
        "text": [
          "Il livello di rete aggiunge un <b>header IP</b> di 20 byte: chi l'ha inviato, dove va (203.0.113.10) e un contatore di hop (TTL).",
          "Header + contenuto ora è un pacchetto IP. I router leggono questo header per scegliere il prossimo hop."
        ],
        "metrics": [ { "label": "Dimensione", "value": "440 B" } ],
        "flows": [ "segmento", "+20 B" ],
        "callout": "a 203.0.113.10 · TTL 64"
      },
      {
        "title": "Il link lo avvolge in un frame",
        "text": [
          "Per ultimo, il livello link mette il pacchetto in un <b>frame</b>: davanti un header con l'indirizzo hardware del dispositivo successivo, in fondo un checksum di 4 byte (FCS).",
          "Qui con le dimensioni di Ethernet: 14 + 4 byte. È questo che passa davvero nell'aria o sul cavo."
        ],
        "takeaway": "Ogni livello avvolge ciò che riceve da sopra e non guarda mai dentro.",
        "metrics": [
          { "label": "Sul cavo", "value": "458 B" },
          { "label": "Header", "value": "58 B" }
        ],
        "flows": [ "pacchetto", "+18 B" ]
      },
      {
        "title": "Ogni router cambia solo il frame",
        "text": [
          "Un frame vive solo per un link. Il router A toglie il frame Wi-Fi, legge l'header IP e mette lo stesso pacchetto in un nuovo frame per la fibra.",
          "Gli header IP e TCP viaggiano fino in fondo; solo il TTL scende di uno a ogni router. Questo è l'<b>incapsulamento</b>."
        ],
        "subs": { "eth": "nuovo a ogni link", "iph": "TTL 64 → 63" },
        "metrics": [
          { "label": "Frame", "value": "sostituito" },
          { "label": "Pacchetto IP", "value": "invariato" }
        ],
        "flows": [ "frame Wi-Fi", "nuovo frame" ]
      },
      {
        "title": "Il limite di 1.500 byte",
        "text": [
          "Ethernet trasporta al massimo 1.500 byte di pacchetto per frame: la <b>MTU</b>. Gli header IP e TCP ne occupano 40.",
          "Quindi un pacchetto pieno contiene al massimo 1.460 byte di dati della pagina. Una foto da 1 MB richiede circa 700 pacchetti."
        ],
        "takeaway": "Dati dentro TCP dentro IP dentro un frame; i router riscrivono il frame, il pacchetto viaggia da un capo all'altro.",
        "subs": { "data": "fino a 1.460 B" },
        "metrics": [
          { "label": "MTU", "value": "1.500 B" },
          { "label": "Dati max", "value": "1.460 B" },
          { "label": "Costo header", "value": "2,7%" }
        ],
        "flows": [ "pacchetto pieno", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Un pacchetto attraversa 6 router tra Ana e il negozio. Quante volte viene riscritto l'indirizzo IP di destinazione?",
        "options": [
          "6 volte, una per router",
          "Mai; a ogni hop viene sostituito solo il frame (header di link)",
          "Due volte: al primo e all'ultimo router",
          "Solo quando il link passa da Wi-Fi a fibra"
        ],
        "why": "I router tolgono e ricostruiscono il frame del livello link, ma la destinazione IP resta la stessa da un capo all'altro (cambia solo il TTL). L'eccezione è il NAT, che vedremo più avanti."
      },
      {
        "q": "Con una MTU di 1.500 byte, quanti dati TCP entrano in un pacchetto con header IP e TCP di 20 byte?",
        "options": [
          "1.500 byte",
          "1.480 byte",
          "1.460 byte",
          "1.442 byte"
        ],
        "why": "La MTU conta il pacchetto IP: 1.500 − 20 (IP) − 20 (TCP) = 1.460 byte. L'header Ethernet e l'FCS stanno fuori dalla MTU."
      }
    ]
  }
});
