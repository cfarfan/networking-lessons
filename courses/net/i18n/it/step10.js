// Italiano: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: richiesta e risposta",
    "summary": "Il browser di Ana chiede /products a shop.example: escono una request line e gli header, tornano uno status code, gli header e un body, e una risposta lenta trattiene la successiva.",
    "nodes": {
      "br": { "label": "Browser di Ana", "sub": "shop.example" },
      "srv": { "label": "shop.example", "sub": "web server · :443" },
      "codes": { "label": "Status code", "sub": "2xx ok · 3xx guarda altrove · 4xx errore client · 5xx errore server" }
    },
    "edges": {
      "req": "richiesta",
      "res": "risposta"
    },
    "steps": [
      {
        "title": "La richiesta: una riga di testo e header",
        "text": [
          "HTTP/1.1 è testo semplice. Il browser invia una <b>request line</b> (metodo, path, versione), poi header come Host, poi una riga vuota.",
          "Un GET non ha body; un POST ne porterebbe uno dopo la riga vuota."
        ],
        "metrics": [ { "label": "Metodo", "value": "GET" } ],
        "flows": [ "GET /products" ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "La risposta: status, header, body",
        "text": [
          "Il server risponde con una status line, gli header, una riga vuota e il <b>body</b>: qui 18.240 byte di HTML.",
          "Content-Type dice cos'è il body; Content-Length dice dove finisce."
        ],
        "metrics": [
          { "label": "Status", "value": "200 OK" },
          { "label": "Body", "value": "18.240 B" }
        ],
        "flows": [ "200 OK" ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Gli status code raccontano la storia",
        "text": [
          "Lo <b>status code</b> a tre cifre è la prima cosa che un client legge. 301 Moved Permanently arriva con un header Location da seguire; 404 Not Found significa che quel path non esiste; 503 Service Unavailable significa riprova più tardi."
        ],
        "metrics": [
          { "label": "301", "value": "spostato" },
          { "label": "404", "value": "non trovato" },
          { "label": "503", "value": "non disponibile" }
        ],
        "flows": [ "301", "404", "503" ]
      },
      {
        "title": "Keep-alive: riusa la connessione",
        "text": [
          "Aprire una connessione TCP costa un round trip, quindi HTTP/1.1 la tiene aperta per default: una <b>connessione persistente</b>.",
          "La richiesta successiva, GET /logo.png, esce sulla stessa connessione senza un nuovo handshake."
        ],
        "subs": { "br": "1 connessione, riusata" },
        "metrics": [ { "label": "Handshake risparmiati", "value": "1 RTT l'uno" } ],
        "flows": [ "GET /logo.png", "200 OK" ]
      },
      {
        "title": "Una risposta lenta blocca la fila",
        "text": [
          "Anche se il browser invia entrambe le richieste una dietro l'altra (<em>pipelining</em>), HTTP/1.1 deve rispondere in ordine. /products richiede 800 ms per essere costruita, quindi il logo aspetta dietro, anche se è pronto.",
          "Questo è l'<b>head-of-line blocking</b>."
        ],
        "subs": { "srv": "costruisce /products…" },
        "metrics": [ { "label": "Ritardo logo", "value": "+800 ms" } ],
        "flows": [ "/products", "/logo.png", "products (800 ms)", "il logo aspetta" ],
        "callout": "logo pronto, ma bloccato dietro /products"
      },
      {
        "title": "Il rimedio: sei connessioni",
        "text": [
          "I browser lo aggirano aprendo fino a circa <b>sei connessioni</b> per host e distribuendo le richieste tra di esse.",
          "Aiuta, ma ogni connessione ha bisogno del suo handshake e della sua congestion window."
        ],
        "takeaway": "HTTP/1.1: una richiesta alla volta per connessione, quindi i browser ne aprono diverse.",
        "subs": { "br": "fino a 6 connessioni", "srv": "web server · :443" },
        "labels": { "req": "6 connessioni" },
        "flows": [ "conn 1", "conn 2", "conn 3", "risposte" ]
      }
    ],
    "quiz": [
      {
        "q": "Un client chiede /old-page e riceve \"301 Moved Permanently\" con \"Location: /new-page\". Cosa deve fare?",
        "options": [
          "Mostrare una pagina di errore",
          "Chiedere invece /new-page",
          "Riprovare /old-page più tardi",
          "Chiudere la connessione"
        ],
        "why": "I codici 3xx significano \"guarda altrove\"; l'header Location dice dove. I browser lo seguono in automatico."
      },
      {
        "q": "Due richieste escono sulla stessa connessione HTTP/1.1. La prima richiede 2 s sul server, la seconda 10 ms. Quando può arrivare la seconda risposta?",
        "options": [
          "Dopo circa 10 ms",
          "Solo dopo che è stata inviata la prima risposta",
          "Mai; HTTP/1.1 permette una richiesta per connessione"
        ],
        "why": "Su una connessione HTTP/1.1 le risposte tornano nell'ordine delle richieste, quindi quella veloce aspetta dietro quella lenta."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Contare i round trip nel caricamento di una pagina",
    "summary": "Un caricamento a freddo di shop.example con 100 ms di RTT spende 400 ms in DNS, TCP, TLS e richiesta HTML prima che arrivi qualsiasi contenuto; un edge CDN vicino riduce i giri di TCP, TLS e HTML da 300 ms a 30 ms.",
    "nodes": {
      "ana": { "label": "Browser di Ana", "sub": "a freddo: niente cache" },
      "dns": { "label": "Resolver DNS", "sub": "shop.example?", "tag": "DNS" },
      "orig": { "label": "Server origin", "sub": "RTT 100 ms", "tag": "server" },
      "cdn": { "label": "Edge CDN", "sub": "RTT 10 ms", "tag": "CDN" }
    },
    "edges": {
      "a-d": "lookup",
      "a-o": "all'origin",
      "o-a": "ritorno",
      "a-c": "tutto"
    },
    "steps": [
      {
        "title": "Un caricamento a freddo",
        "text": [
          "Ana apre shop.example per la prima volta oggi. Non c'è niente in cache: né indirizzo, né connessione, né chiavi.",
          "Per tenere i conti visibili, conta ogni <b>round trip</b> come 100 ms (esempio: il server è lontano)."
        ],
        "metrics": [
          { "label": "RTT", "value": "100 ms" },
          { "label": "Trascorso", "value": "0 ms" }
        ]
      },
      {
        "title": "Round trip 1: DNS",
        "text": [
          "Prima il nome: un <b>lookup DNS</b> per sapere che shop.example è a 203.0.113.10.",
          "Non si è ancora mosso un solo byte della pagina."
        ],
        "subs": { "dns": "→ 203.0.113.10" },
        "metrics": [
          { "label": "Round trip", "value": "1" },
          { "label": "Trascorso", "value": "100 ms" }
        ],
        "flows": [ "A?", "203.0.113.10" ]
      },
      {
        "title": "Round trip 2: handshake TCP",
        "text": [
          "Poi, un <b>handshake TCP</b>: SYN in uscita, SYN-ACK di ritorno. L'ACK di Ana può viaggiare con il messaggio successivo, quindi costa un round trip."
        ],
        "labels": { "a-o": "SYN", "o-a": "SYN-ACK" },
        "metrics": [
          { "label": "Round trip", "value": "2" },
          { "label": "Trascorso", "value": "200 ms" }
        ],
        "flows": [ "SYN", "SYN-ACK" ]
      },
      {
        "title": "Round trip 3: TLS 1.3",
        "text": [
          "HTTPS ha bisogno di chiavi. Un handshake <b>TLS 1.3</b> richiede un round trip: ClientHello in uscita, ServerHello e certificato di ritorno. (TLS 1.2 ne richiedeva due.)"
        ],
        "subs": { "ana": "TLS pronto" },
        "labels": { "a-o": "ClientHello", "o-a": "ServerHello" },
        "metrics": [
          { "label": "Round trip", "value": "3" },
          { "label": "Trascorso", "value": "300 ms" }
        ],
        "flows": [ "ClientHello", "ServerHello + cert" ]
      },
      {
        "title": "Round trip 4: l'HTML, e altro in arrivo",
        "text": [
          "Solo ora parte GET /. Il primo byte di HTML arriva a 400 ms: il <b>time to first byte</b>.",
          "L'HTML poi nomina CSS, script e immagini, che costano almeno un altro round trip, quindi il contenuto compare dopo 500 ms o più."
        ],
        "labels": { "a-o": "GET", "o-a": "HTML" },
        "metrics": [
          { "label": "Primo byte HTML", "value": "400 ms" },
          { "label": "Pagina con stile", "value": "500+ ms" }
        ],
        "flows": [ "GET /", "HTML", "CSS, JS…" ]
      },
      {
        "title": "Viaggi più corti: un edge CDN",
        "text": [
          "Una <b>CDN</b> ha server vicini agli utenti. I giri di TCP, TLS e HTML di Ana ora vanno a un edge a 10 ms: 30 ms invece di 300, e CSS e immagini in cache arrivano dallo stesso posto.",
          "Round trip meno numerosi e più corti battono un tubo più largo."
        ],
        "takeaway": "Conta prima i round trip: DNS, TCP, TLS, HTML. Ognuno costa un RTT intero.",
        "metrics": [
          { "label": "Origin", "value": "400 ms" },
          { "label": "Edge CDN", "value": "~130 ms" }
        ],
        "flows": [ "TCP", "TLS", "HTML" ]
      }
    ],
    "quiz": [
      {
        "q": "Un caricamento HTTPS a freddo (TLS 1.3) su un percorso con 60 ms di RTT, con il DNS che impiega anch'esso 60 ms. Quando arriva il primo byte HTML, ignorando il tempo del server?",
        "options": [ "60 ms", "180 ms", "240 ms", "360 ms" ],
        "why": "Quattro round trip: DNS, TCP, TLS 1.3 e la richiesta HTML. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Quale cambiamento riduce di più un caricamento a freddo per utenti lontani dall'origin?",
        "options": [
          "Raddoppiare la banda del server",
          "Servire da un edge CDN vicino agli utenti",
          "Comprimere l'HTML del 10%"
        ],
        "why": "Handshake e richieste costano round trip. Un edge vicino li rende tutti brevi; per una pagina piccola la banda conta pochissimo."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: molte richieste su una connessione",
    "summary": "Una pagina prodotto ha bisogno di 40 immagini piccole: HTTP/2 invia tutte e 40 le richieste insieme come stream su una connessione TCP, comprime gli header ripetuti, ma blocca ogni stream quando si perde un pacchetto TCP.",
    "nodes": {
      "br": { "label": "Browser di Ana", "sub": "servono 40 immagini" },
      "srv": { "label": "shop.example", "sub": "server HTTP/2" },
      "hp": { "label": "Tabella HPACK", "sub": "user-agent, cookie, accept… (salvati una volta)" }
    },
    "edges": {
      "req": "6 connessioni",
      "res": "immagini"
    },
    "steps": [
      {
        "title": "HTTP/1.1: 40 immagini, 7 giri",
        "text": [
          "Una pagina prodotto elenca 40 immagini piccole. Su HTTP/1.1 il browser può avere 6 richieste in volo, una per connessione, quindi servono 7 giri.",
          "Con 100 ms di RTT sono circa 700 ms passati quasi tutti ad <b>aspettare</b> (esempio: immagini minuscole, niente tempo del server)."
        ],
        "metrics": [
          { "label": "Giri", "value": "7" },
          { "label": "Tempo", "value": "~700 ms" }
        ],
        "flows": [ "6 richieste", "6 immagini" ]
      },
      {
        "title": "Una connessione, molti stream",
        "text": [
          "HTTP/2 usa una connessione TCP e dà a ogni richiesta il suo <b>stream</b>, numerato 1, 3, 5… (numeri dispari per il client).",
          "Tutte e 40 le richieste escono insieme, senza aspettare alcuna risposta."
        ],
        "subs": { "br": "40 stream aperti" },
        "labels": { "req": "1 connessione" },
        "metrics": [
          { "label": "Connessioni", "value": "1" },
          { "label": "Richieste in volo", "value": "40" }
        ],
        "flows": [ "stream 1", "stream 3", "stream 5", "… stream 79" ]
      },
      {
        "title": "Frame binari, intercalati",
        "text": [
          "Tutto viaggia come <b>frame</b> binari: HEADERS e DATA, ognuno etichettato con il numero del suo stream. Il server intercala frame di molte immagini sulla stessa connessione.",
          "Tutte e 40 arrivano in circa un round trip più il tempo di trasferimento."
        ],
        "subs": { "br": "40 immagini caricate" },
        "metrics": [ { "label": "Tempo", "value": "~100 ms + trasferimento" } ],
        "flows": [ "DATA s1", "DATA s7", "DATA s3", "DATA s5" ]
      },
      {
        "title": "HPACK: invia una volta gli header ripetuti",
        "text": [
          "Ogni richiesta ripete gli stessi header: user-agent, cookie, accept. Possono essere 700 byte, per 40 volte.",
          "<b>HPACK</b> tiene una tabella su entrambi i lati: un header già visto viene inviato come un breve indice, quindi la maggior parte delle richieste si riduce a poche decine di byte."
        ],
        "metrics": [
          { "label": "Prima richiesta", "value": "~700 B" },
          { "label": "Le successive", "value": "~30 B" }
        ],
        "flows": [ "700 B (prima)", "~30 B" ]
      },
      {
        "title": "Un pacchetto perso blocca ogni stream",
        "text": [
          "Il problema: sotto HTTP/2 c'è ancora un solo flusso di byte TCP. Se si perde un pacchetto dell'immagine 4 (stream 7), TCP trattiene ogni byte successivo finché non arriva il reinvio.",
          "I frame di altre immagini già arrivati restano non consegnati: <b>head-of-line blocking</b> di TCP."
        ],
        "takeaway": "HTTP/2 ha risolto l'head-of-line blocking in HTTP, non nel TCP sottostante.",
        "subs": { "br": "aspetta 1 reinvio" },
        "metrics": [
          { "label": "Stream bloccati", "value": "tutti" },
          { "label": "Attesa extra", "value": "≥ 1 RTT" }
        ],
        "flows": [ "s7 perso", "s9 fermo", "s11 fermo" ],
        "callout": "TCP: i byte dopo il buco aspettano"
      }
    ],
    "quiz": [
      {
        "q": "Perché HTTP/2 può inviare 40 richieste insieme su una connessione mentre HTTP/1.1 no?",
        "options": [
          "HTTP/2 usa UDP",
          "Ogni richiesta è uno stream separato i cui frame portano uno stream ID, quindi le risposte possono intercalarsi",
          "I server HTTP/2 sono più veloci"
        ],
        "why": "Gli stream ID permettono a entrambe le parti di mescolare frame di molte richieste su una connessione e poi rimetterli in ordine."
      },
      {
        "q": "Su un link mobile con perdite, HTTP/2 a volte va peggio di HTTP/1.1 con 6 connessioni. Perché?",
        "options": [
          "HPACK si rompe con le perdite",
          "Un pacchetto perso blocca tutti gli stream sull'unica connessione TCP; con 6 connessioni ne blocca solo una",
          "HTTP/2 disattiva la ritrasmissione"
        ],
        "why": "TCP consegna i byte in ordine. Con tutto su una connessione, una sola perdita blocca ogni stream."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 e QUIC",
    "summary": "Il telefono di Ana carica shop.example su QUIC: un round trip per connettersi (zero alla ripresa), un pacchetto perso ritarda solo il suo stream, e la connessione sopravvive al passaggio dal Wi-Fi del bar al 4G.",
    "nodes": {
      "ph": { "label": "Telefono di Ana", "sub": "HTTP/3" },
      "wifi": { "label": "Wi-Fi del bar", "sub": "il telefono è 192.0.2.44", "tag": "rete" },
      "lte": { "label": "Rete 4G", "sub": "il telefono è 198.51.100.77", "tag": "rete" },
      "srv": { "label": "shop.example", "sub": "QUIC · UDP 443" }
    },
    "edges": {
      "p-w": "UDP",
      "w-s": "UDP",
      "p-l": "UDP",
      "l-s": "UDP"
    },
    "steps": [
      {
        "title": "QUIC: il trasporto ricostruito su UDP",
        "text": [
          "<b>QUIC</b> gira sulla porta UDP 443 e fa da sé il lavoro del trasporto: consegna affidabile, stream e controllo della congestione, tutto cifrato. HTTP/3 è HTTP sopra di esso.",
          "Costruirlo su UDP ha permesso di distribuirlo in app e browser senza cambiare ogni router e kernel."
        ],
        "metrics": [
          { "label": "Gira su", "value": "UDP 443" },
          { "label": "Cifrato", "value": "sempre" }
        ],
        "flows": [ "QUIC", "QUIC" ]
      },
      {
        "title": "Un handshake invece di due",
        "text": [
          "TCP + TLS 1.3 richiede due round trip prima di una richiesta: uno per TCP, uno per TLS. QUIC porta i messaggi TLS 1.3 dentro il proprio handshake, quindi connessione e chiavi richiedono <b>un round trip</b>."
        ],
        "metrics": [
          { "label": "TCP + TLS 1.3", "value": "2 RTT" },
          { "label": "QUIC", "value": "1 RTT" }
        ],
        "flows": [ "Initial + ClientHello", "Initial + ClientHello", "ServerHello" ]
      },
      {
        "title": "0-RTT al ritorno",
        "text": [
          "Ana ha visitato il sito ieri, quindi il suo telefono ha tenuto un ticket di ripresa. Invia il GET nel primissimo pacchetto: <b>0-RTT</b>.",
          "Il problema: un attaccante potrebbe riprodurre quei dati anticipati, quindi i server li accettano solo per richieste sicure come GET."
        ],
        "subs": { "ph": "ripresa · 0-RTT" },
        "metrics": [ { "label": "Attesa prima della richiesta", "value": "0 RTT" } ],
        "flows": [ "hello + GET", "hello + GET", "pagina" ]
      },
      {
        "title": "Una perdita blocca solo il suo stream",
        "text": [
          "La pagina scarica CSS sullo stream 0, uno script sullo stream 4 e un'immagine sullo stream 8. Si perde un pacchetto dell'immagine.",
          "QUIC numera e reinvia per stream, quindi gli stream 0 e 4 vengono consegnati subito: ogni stream è <b>indipendente</b>. Aspetta solo l'immagine."
        ],
        "subs": { "ph": "CSS ✓ JS ✓ immagine…" },
        "metrics": [ { "label": "Stream bloccati", "value": "1 su 3" } ],
        "flows": [ "stream 0", "stream 4", "stream 8 perso", "CSS, JS ✓" ]
      },
      {
        "title": "Uscire dal bar: la connessione sopravvive",
        "text": [
          "Ana esce; il suo telefono passa al 4G e riceve un nuovo indirizzo IP. Una connessione TCP, legata al vecchio indirizzo e alla vecchia porta, si romperebbe.",
          "I pacchetti QUIC portano un <b>connection ID</b>, quindi dopo un rapido controllo del nuovo percorso il server continua sulla stessa connessione."
        ],
        "takeaway": "QUIC: setup in 1 RTT, recupero delle perdite per stream, connessioni che sopravvivono a un cambio di rete.",
        "subs": { "wifi": "fuori portata", "ph": "stessa connessione" },
        "metrics": [
          { "label": "Nuovo IP", "value": "198.51.100.77" },
          { "label": "Riconnessione", "value": "nessuna" }
        ],
        "flows": [ "conn ID 7f3a", "conn ID 7f3a" ]
      }
    ],
    "quiz": [
      {
        "q": "Su un percorso con 100 ms di RTT, quanto passa prima di poter inviare la prima richiesta HTTP su una connessione nuova?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "Entrambi: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "TCP ha bisogno di un round trip e TLS 1.3 di un altro. QUIC li combina in uno. Lo 0-RTT vale solo quando si riprende una sessione precedente."
      },
      {
        "q": "Perché una connessione QUIC sopravvive al passaggio dal Wi-Fi al 4G mentre una connessione TCP no?",
        "options": [
          "I pacchetti QUIC portano un connection ID invece di dipendere dalla tupla IP/porta",
          "La rete 4G inoltra il vecchio IP",
          "QUIC si riconnette così in fretta che nessuno se ne accorge"
        ],
        "why": "TCP identifica una connessione con indirizzi e porte, che cambiano. QUIC trova la connessione tramite il suo ID e valida il nuovo percorso."
      }
    ]
  }
});
