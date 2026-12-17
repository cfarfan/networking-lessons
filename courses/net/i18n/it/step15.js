// Italiano: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping e traceroute",
    "summary": "Da Lima, Ana verifica con ping che un server in Virginia risponda, poi mappa con traceroute i 9 hop in mezzo, e scopre che * * * non è un guasto.",
    "nodes": {
      "ana": { "label": "Laptop di Ana", "sub": "Lima" },
      "h1": { "label": "Router di casa", "sub": "hop 1" },
      "isp": { "label": "ISP, Lima", "sub": "hop 2–4" },
      "mia": { "label": "Miami", "sub": "hop 5–7" },
      "srv": { "label": "shop.example", "sub": "hop 9 · Virginia" }
    },
    "edges": {
      "e3": "cavo sottomarino"
    },
    "steps": [
      {
        "title": "ping: ci sei, e quanto sei lontano?",
        "text": [
          "<code>ping shop.example</code> invia un ICMP <b>Echo Request</b>; il server rimanda un Echo Reply. Il tempo tra i due è il round-trip time.",
          "Quattro risposte, 118 ms ciascuna, nessuna persa: il server è raggiungibile. ping non ti dice niente sul percorso in mezzo."
        ],
        "metrics": [
          { "label": "RTT", "value": "118 ms" },
          { "label": "Perdita", "value": "0%" }
        ],
        "flows": [ "echo", "echo", "echo", "echo", "reply", "reply", "reply", "reply" ]
      },
      {
        "title": "TTL 1: il primo router si tradisce",
        "text": [
          "Ogni pacchetto porta un <b>TTL</b> (time to live). Ogni router lo abbassa di uno e scarta il pacchetto quando arriva a zero, rimandando un ICMP Time Exceeded.",
          "traceroute invia la sua prima sonda con TTL 1. Il router di casa la scarta e risponde, rivelandosi: hop 1, 1 ms."
        ],
        "subs": { "h1": "hop 1 · 1 ms" },
        "flows": [ "TTL 1", "Time Exceeded" ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: un hop più in là ogni volta",
        "text": [
          "Le sonde successive partono con TTL 2, poi 3, e così via. Ognuna muore un router più avanti, e quel router lo riferisce.",
          "TTL 5 arriva a Miami. Il tempo salta da 8 ms a 85 ms: è il <b>cavo sottomarino</b> dal Perù, migliaia di chilometri di fibra."
        ],
        "subs": { "isp": "hop 2–4 · 8 ms", "mia": "hop 5–7 · 85 ms" },
        "metrics": [
          { "label": "Lima", "value": "8 ms" },
          { "label": "Miami", "value": "85 ms" }
        ],
        "flows": [ "TTL 5", "TTL 4", "TTL 1", "Time Exceeded" ]
      },
      {
        "title": "* * * significa \"nessuna risposta\", non \"giù\"",
        "text": [
          "L'hop 7 mostra <code>* * *</code>: nessuna delle sue tre sonde ha avuto risposta. Molti router limitano o ignorano questi messaggi ICMP per proteggersi.",
          "Gli hop 8 e 9 rispondono, quindi il traffico passa chiaramente dall'hop 7. Un <b>hop silenzioso</b> è un problema solo se anche tutti gli hop dopo di lui sono silenziosi."
        ],
        "flows": [ "TTL 7", "TTL 8 → 9" ],
        "callout": "hop 7: * * *  ·  hop 8: 112 ms"
      },
      {
        "title": "Tutto il percorso, hop per hop",
        "text": [
          "La sonda con TTL 9 arriva al server stesso, che risponde. traceroute si ferma: 9 hop, 118 ms.",
          "Ora sai dove va il tempo: 8 ms dentro il Perù, circa 77 ms sul cavo, il resto attraverso gli USA. Leggi un <b>traceroute</b> cercando salti che restano alti, non singoli hop lenti."
        ],
        "takeaway": "ping: è su e quanto è lontano? traceroute: quali router ci sono in mezzo, e dove va il tempo.",
        "subs": { "srv": "hop 9 · 118 ms" },
        "metrics": [
          { "label": "Hop", "value": "9" },
          { "label": "Salto più grande", "value": "+77 ms (cavo)" }
        ],
        "flows": [ "TTL 9", "TTL 9", "TTL 9", "TTL 9", "reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Un traceroute mostra l'hop 4 come * * *, e gli hop da 5 a 12 rispondono normalmente con tempi stabili. Cosa concludi?",
        "options": [
          "L'hop 4 è giù",
          "Il percorso va bene; l'hop 4 semplicemente non risponde a queste sonde",
          "I pacchetti si perdono all'hop 4",
          "La destinazione è irraggiungibile"
        ],
        "why": "Gli hop successivi possono rispondere solo se i pacchetti passano dall'hop 4. Inoltra il traffico ma non invia le risposte ICMP che traceroute ascolta."
      },
      {
        "q": "Come fa traceroute a far identificare ogni router sul percorso?",
        "options": [
          "Chiede a ogni router il suo nome con il DNS",
          "Invia sonde con TTL 1, 2, 3… così ogni router a turno ne scarta una e risponde con Time Exceeded",
          "Legge la rotta dalla risposta del server",
          "Fa ping a ogni router di internet"
        ],
        "why": "Un router che scarta un pacchetto con il TTL esaurito rimanda un ICMP Time Exceeded, che rivela il suo indirizzo e il round-trip time fino a lui."
      }
    ]
  },
  "packet-capture": {
    "title": "Leggere una cattura di pacchetti",
    "summary": "Una chiamata API che dovrebbe richiedere 0,2 s ne richiede 1,6; una cattura letta riga per riga mostra un handshake sano, un server veloce, e tre ritrasmissioni su un link con perdite.",
    "nodes": {
      "app": { "label": "App di Ana", "sub": "198.51.100.7" },
      "net": { "label": "Percorso di rete", "sub": "35 ms di round trip" },
      "api": { "label": "api.shop.example", "sub": "203.0.113.20:443" },
      "cap": { "label": "tcpdump sul router · porta 443", "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Righe 1–3: l'handshake",
        "text": [
          "Ana cattura la sua chiamata lenta con tcpdump sul router di casa, sul lato cablato del Wi-Fi. Ogni riga è un pacchetto: un timestamp, una direzione, e cosa trasportava.",
          "SYN in uscita, SYN-ACK di ritorno 35 ms dopo, ACK in uscita. Quell'intervallo è il <b>round-trip time</b>: il percorso funziona e non è lento."
        ],
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "SYN", "SYN", "SYN-ACK", "SYN-ACK" ]
      },
      {
        "title": "Righe 4–6: TLS, poi dati sigillati",
        "text": [
          "Poi arrivano ClientHello e ServerHello: l'handshake TLS, un altro round trip.",
          "Dopo, il GET viaggia come <b>Application Data</b>. La cattura mostra la sua dimensione e i tempi, mai il path o gli header, a meno che tu non dia a Wireshark le chiavi di sessione."
        ],
        "subs": { "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B" },
        "flows": [ "ClientHello", "ClientHello", "ServerHello", "ServerHello" ]
      },
      {
        "title": "Riga 7: il server ha ricevuto la richiesta",
        "text": [
          "A 0,145 s arriva l'<b>ACK</b> del server per il GET. È la prova che la richiesta ha raggiunto il server; la rete non l'ha persa.",
          "Il server inizia a inviare la risposta a 0,180 s. Gli sono bastati circa 50 ms per elaborarla."
        ],
        "subs": { "cap": "0.145 ← ACK · 0.180 ← App Data 1380 B (risposta)" },
        "metrics": [ { "label": "Tempo server", "value": "~50 ms" } ],
        "flows": [ "GET (sigillato)", "GET (sigillato)", "ACK", "ACK" ]
      },
      {
        "title": "Righe 8–10: lo stesso pacchetto, altre tre volte",
        "text": [
          "La risposta non raggiunge mai Ana: il Wi-Fi la scarta. Senza ACK, il server aspetta e la reinvia, poi di nuovo. Wireshark segna ognuna come <b>[TCP Retransmission]</b>.",
          "Le attese raddoppiano, 200, 400, 800 ms: è il timer di ritrasmissione di TCP che fa backoff. La quarta copia arriva finalmente a 1,58 s."
        ],
        "subs": { "net": "il Wi-Fi scarta pacchetti", "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]" },
        "metrics": [
          { "label": "Ritrasmissioni", "value": "3" },
          { "label": "Tempo perso", "value": "1,4 s" }
        ],
        "flows": [ "dati (persi)", "ritrasmissione", "ritrasmissione", "finalmente" ]
      },
      {
        "title": "Verdetto: il link, non il server",
        "text": [
          "Lette insieme, le righe raccontano la storia: handshake veloce, server veloce, una risposta persa tre volte sulla via del ritorno.",
          "La soluzione è il Wi-Fi, non il codice. Una <b>cattura di pacchetti</b> ti permette di dimostrare quale livello è colpevole invece di tirare a indovinare."
        ],
        "takeaway": "In una cattura, cerca gli intervalli: RTT nell'handshake, tempo del server dopo la richiesta, ritrasmissioni in mezzo.",
        "subs": { "cap": "totale 1,6 s = 0,2 s di lavoro + 1,4 s di timeout di ritrasmissione" },
        "metrics": [
          { "label": "Atteso", "value": "0,2 s" },
          { "label": "Misurato", "value": "1,6 s" }
        ],
        "flows": [ "risposta", "risposta" ]
      }
    ],
    "quiz": [
      {
        "q": "In una cattura, il server fa l'ACK della richiesta 30 ms dopo l'invio, ma il primo byte di risposta arriva 4 s dopo senza ritrasmissioni. Dov'è il problema?",
        "options": [
          "Perdita di pacchetti in rete",
          "Il server o ciò che chiama (database, altri servizi)",
          "L'handshake TLS",
          "Il DNS"
        ],
        "why": "L'ACK rapido mostra che la richiesta è arrivata; il lungo silenzio senza ritrasmissioni significa che il server era occupato a lavorare, non che si sono persi pacchetti."
      },
      {
        "q": "Perché in una semplice cattura di pacchetti non vedi l'URL di una richiesta HTTPS?",
        "options": [
          "tcpdump scarta gli header HTTP",
          "Viaggia dentro TLS come Application Data cifrati",
          "Gli URL vengono inviati su UDP",
          "L'URL è solo nella query DNS"
        ],
        "why": "Dopo l'handshake TLS tutto, compresi metodo, path e header, è cifrato. Vedi solo dimensioni e tempi, a meno che tu non carichi le chiavi di sessione."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Colloquio: \"il sito è lento\", trova il livello",
    "summary": "Ti chiedono perché shop.example è lento: dividi una richiesta in DNS, connessione, TLS, attesa del server e download con curl, e i numeri puntano al backend, non alla rete.",
    "nodes": {
      "curl": { "label": "Il tuo laptop", "sub": "curl -w timings" },
      "dns": { "label": "Lookup DNS", "sub": "nome → indirizzo" },
      "tcp": { "label": "Connect TCP", "sub": "un round trip" },
      "tls": { "label": "Handshake TLS", "sub": "chiavi e certificato" },
      "ttfb": { "label": "Attesa 1° byte", "sub": "il server lavora" },
      "dl": { "label": "Download", "sub": "arriva il body" },
      "app": { "label": "App server", "sub": "log delle richieste" },
      "db": { "label": "Database", "sub": "tabella orders" }
    },
    "edges": {
      "w-a": "guarda dentro",
      "a-db": "query"
    },
    "steps": [
      {
        "title": "\"Il sito è lento.\" Misura prima di indovinare",
        "text": [
          "L'intervistatore dice che shop.example sembra lento. Non tirare a indovinare. Una richiesta attraversa i livelli in ordine: nome, connessione, cifratura, server, trasferimento.",
          "Cronometra ciascuno. <code>curl -w</code> stampa l'istante in cui è finita ogni fase; sono tempi <b>cumulativi</b>, quindi sottrai per avere la quota di ogni livello."
        ],
        "metrics": [ { "label": "Totale", "value": "2,6 s" } ],
        "flows": [ "1", "2", "3", "4", "5" ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "Il lookup del nome ha richiesto 2 ms: la risposta è arrivata da una cache vicina. Il DNS non è il problema.",
          "Se fosse stato 1–2 s, avresti guardato il <b>resolver</b>: timeout, un upstream lento, una cache mancante."
        ],
        "subs": { "dns": "2 ms · in cache" },
        "flows": [ "2 ms" ]
      },
      {
        "title": "Connect 35 ms, TLS 73 ms: la rete va bene",
        "text": [
          "Il connect è finito a 37 ms, quindi l'handshake TCP ha richiesto 35 ms: è un <b>round trip</b> verso il server. Il TLS è finito a 110 ms: altri due round trip, perché questo server usa ancora TLS 1.2 (TLS 1.3 ne richiede uno).",
          "Entrambi corrispondono a un percorso sano da 35 ms. Nessuna perdita, nessuna deviazione: la rete non è il problema."
        ],
        "subs": { "tcp": "35 ms = 1 RTT", "tls": "73 ms ≈ 2 RTT" },
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "35 ms", "73 ms" ]
      },
      {
        "title": "Primo byte a 2,51 s: il server ci è rimasto sopra",
        "text": [
          "La richiesta è partita a 0,110 s; il primo byte della risposta è tornato a 2,510 s. Sono 2,4 s di <b>time to first byte</b>, meno un round trip per il viaggio stesso.",
          "Per circa 2,36 s non c'era niente sul cavo. Il server, o qualcosa che lui aspetta, era occupato."
        ],
        "subs": { "ttfb": "2,4 s" },
        "metrics": [ { "label": "Time to first byte", "value": "2,4 s" } ],
        "flows": [ "2,4 s" ]
      },
      {
        "title": "Download 90 ms: il trasferimento va bene",
        "text": [
          "La pagina da 120 KB è poi arrivata in 90 ms. La banda non è il collo di bottiglia, e una CDN non aiuterebbe molto: risparmia round trip, non 2,4 s di lavoro del server.",
          "Conto finale: 0,2 s di <b>rete</b>, 2,4 s di server. Hai trovato il livello."
        ],
        "subs": { "dl": "90 ms · 120 KB" },
        "metrics": [
          { "label": "Rete", "value": "0,2 s" },
          { "label": "Server", "value": "2,4 s" }
        ],
        "flows": [ "90 ms" ]
      },
      {
        "title": "Ora scava nel backend",
        "text": [
          "Il passo successivo è dentro l'app: i suoi log e trace per questa richiesta. Mostrano 2,3 s spesi in una query al database che scansiona ogni riga della tabella orders.",
          "Un indice lo risolve. La tua risposta al colloquio: misura ogni livello, trova il <b>livello lento</b>, poi approfondisci solo lì."
        ],
        "takeaway": "Sito lento? Dividi la richiesta: DNS, connect, TLS, primo byte, download. L'intervallo più grande indica il livello.",
        "subs": { "db": "full scan: 2,3 s" },
        "flows": [ "trace", "query 2,3 s" ]
      }
    ],
    "quiz": [
      {
        "q": "curl riporta: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (secondi). Dove sta la maggior parte del tempo?",
        "options": [
          "Il server",
          "La risoluzione DNS",
          "L'handshake TLS",
          "Il download"
        ],
        "why": "I tempi sono cumulativi: il DNS è finito a 0,9 s, e ogni fase successiva ha aggiunto meno di 0,1 s. Guarda il resolver."
      },
      {
        "q": "La fase di connect TCP richiede 1,03 s verso un server che risponde al ping in 30 ms. Cosa sospetti?",
        "options": [
          "Il database",
          "Il percorso di rete: perdite o ritrasmissioni durante l'handshake",
          "La cache del browser",
          "Il DNS"
        ],
        "why": "Un handshake dovrebbe costare un round trip. Un secondo in più corrisponde a un SYN perso e reinviato dopo il timeout iniziale di 1 s di TCP: un problema di rete."
      }
    ]
  }
});
