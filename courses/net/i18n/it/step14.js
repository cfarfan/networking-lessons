// Italiano: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Firewall che tengono traccia delle connessioni",
    "summary": "Un router di casa fa entrare le risposte alle connessioni aperte da Ana, scarta la scansione della porta 22 fatta da uno sconosciuto, e apre SSH solo a un indirizzo fidato.",
    "nodes": {
      "laptop": { "label": "Laptop di Ana", "sub": "192.168.1.20" },
      "nas": { "label": "NAS di casa", "sub": "SSH sulla porta 22" },
      "fw": { "label": "Router di casa", "sub": "out: allow · in: deny", "tag": "firewall" },
      "table": { "label": "Tabella connessioni", "sub": "(vuota)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "office": { "label": "Ana al lavoro", "sub": "192.0.2.10" },
      "mallory": { "label": "Mallory", "sub": "198.51.100.66", "tag": "attaccante" }
    },
    "edges": {
      "l-f": "uscita",
      "f-s": "TCP :443",
      "f-t": "registra",
      "m-f": "SYN :22",
      "o-f": "SSH :22",
      "f-n": "permesso"
    },
    "groups": {
      "home": "Rete di casa"
    },
    "steps": [
      {
        "title": "Parti da \"nega\"",
        "text": [
          "Il router di casa di Ana è anche un firewall. La sua policy sta in una riga: tutto ciò che sta dentro può uscire, niente da fuori può entrare.",
          "Quella seconda metà è il <b>default deny</b>: un pacchetto viene scartato a meno che una regola non lo permetta."
        ],
        "metrics": [
          { "label": "In uscita", "value": "permesso" },
          { "label": "In entrata", "value": "negato" }
        ],
        "flows": [ "SYN" ]
      },
      {
        "title": "Uscire annota la connessione",
        "text": [
          "Ana apre shop.example. Mentre il suo SYN esce, il firewall registra la connessione nella sua <b>tabella delle connessioni</b>: il suo indirizzo e la sua porta, quelli del sito, il protocollo, lo stato."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 TCP" },
        "flows": [ "SYN", "SYN", "nuova voce" ]
      },
      {
        "title": "Le risposte corrispondono a una voce, quindi entrano",
        "text": [
          "Il SYN-ACK del sito e ogni pacchetto successivo arrivano da fuori. L'entrata è negata per default, ma questi corrispondono esattamente alla voce, quindi passano.",
          "È questo che rende il firewall <b>stateful</b>: decide in base a ciò che ricorda, non solo al pacchetto che ha davanti."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED" },
        "flows": [ "SYN-ACK", "corrisponde", "SYN-ACK" ]
      },
      {
        "title": "Una scansione non trova niente",
        "text": [
          "Mallory scansiona internet in cerca di SSH e invia un SYN all'indirizzo pubblico di Ana sulla porta 22. Nessuna voce corrisponde: nessuno dentro l'ha iniziata.",
          "Nemmeno una regola la permette, quindi il firewall la <b>scarta</b> senza rispondere. Per Mallory, l'indirizzo sembra vuoto."
        ],
        "metrics": [ { "label": "Esito scansione", "value": "nessuna risposta" } ],
        "flows": [ "SYN :22", "nessuna voce" ],
        "callout": "→ :22 · nessuna voce, nessuna regola: scartato"
      },
      {
        "title": "Apri una porta, per un indirizzo",
        "text": [
          "Ana vuole fare SSH sul suo NAS dal lavoro. Aggiunge una <b>regola</b> per porta e indirizzo: permetti TCP 22 solo da 192.0.2.10, inoltrato al NAS.",
          "Il suo ufficio passa. Mallory, da qualsiasi altro indirizzo, viene ancora scartata."
        ],
        "takeaway": "Un firewall stateful fa entrare le risposte a ciò che hai iniziato, più solo ciò che una regola nomina. Tutto il resto viene scartato.",
        "subs": { "fw": "allow tcp/22 da 192.0.2.10" },
        "flows": [ "SSH", "SSH", "SYN :22" ]
      }
    ],
    "quiz": [
      {
        "q": "Il laptop di Ben dietro un firewall stateful ascolta musica in streaming su UDP. Perché i pacchetti musicali entrano, anche se l'entrata è negata?",
        "options": [
          "UDP non viene mai filtrato",
          "Il firewall ha registrato il suo flusso UDP in uscita e fa entrare i pacchetti che corrispondono",
          "Il server musicale è in una allow list per default",
          "Il firewall filtra solo la porta TCP 22"
        ],
        "why": "I firewall stateful tracciano anche i flussi UDP: un pacchetto in uscita crea una voce, e le risposte da quell'indirizzo e porta corrispondono finché non scade."
      },
      {
        "q": "Una regola permette TCP 443 da qualsiasi indirizzo verso un web server, e il default deny copre il resto. Quale pacchetto in entrata viene scartato?",
        "options": [
          "Un SYN alla porta 443 da 198.51.100.5",
          "Un SYN alla porta 3306 (MySQL) da 198.51.100.5",
          "Una risposta a una connessione iniziata dal web server",
          "Un SYN alla porta 443 da 203.0.113.9"
        ],
        "why": "La porta 3306 non corrisponde a nessuna regola né a nessuna connessione esistente, quindi il default deny la scarta."
      }
    ]
  },
  "dos-floods": {
    "title": "Flood di denial-of-service",
    "summary": "Un server di gioco va giù due volte: un SYN flood riempie la sua tabella di connessioni semiaperte finché i SYN cookie non lo risolvono, poi un attacco di amplificazione DNS riempie il suo link finché lo scrubbing a monte non lo assorbe.",
    "nodes": {
      "players": { "label": "Giocatori", "sub": "5.000 online" },
      "bots": { "label": "Botnet", "sub": "20.000 host", "tag": "attaccante" },
      "server": { "label": "Server di gioco", "sub": "203.0.113.40" },
      "table": { "label": "Tabella semiaperte", "sub": "12 / 1.024 slot" },
      "dns": { "label": "Resolver DNS aperti", "sub": "rispondono a chiunque" },
      "scrub": { "label": "Rete di scrubbing", "sub": "anycast, molti siti" }
    },
    "edges": {
      "p-s": "gioco",
      "b-s": "SYN flood",
      "s-t": "semiaperta",
      "b-d": "query minuscole",
      "d-s": "risposte enormi",
      "d-x": "risposte enormi",
      "p-x": "gioco",
      "x-s": "solo pulito"
    },
    "steps": [
      {
        "title": "Una sera normale",
        "text": [
          "Un server di gioco ospita 5.000 giocatori. Ognuno fa login su TCP, quindi ogni nuova connessione inizia con il solito SYN, SYN-ACK, ACK.",
          "Tra il SYN-ACK e l'ACK finale, il server tiene una nota sulla connessione <b>semiaperta</b>. Ha spazio per 1.024."
        ],
        "metrics": [
          { "label": "Giocatori", "value": "5.000" },
          { "label": "Semiaperte", "value": "12 / 1.024" },
          { "label": "Link", "value": "10 Gbit/s" }
        ],
        "flows": [ "SYN", "nota" ]
      },
      {
        "title": "SYN flood: riempi la tabella di fantasmi",
        "text": [
          "La botnet di Mallory invia 100.000 SYN al secondo da indirizzi falsi. Il server risponde a ognuno e aspetta un ACK che non arriva mai.",
          "In una frazione di secondo tutti i 1.024 slot sono pieni. I SYN dei giocatori veri non trovano posto e vengono scartati. Questo è un <b>SYN flood</b>."
        ],
        "subs": { "table": "1.024 / 1.024 slot" },
        "metrics": [
          { "label": "Flood", "value": "100.000 SYN/s" },
          { "label": "Semiaperte", "value": "1.024 / 1.024" }
        ],
        "flows": [ "SYN (falsificato)", "pieno", "SYN" ]
      },
      {
        "title": "SYN cookie: non ricordare niente",
        "text": [
          "Con i <b>SYN cookie</b> il server non tiene nessuna nota. Mette i dettagli della connessione, firmati con un segreto, nel numero di sequenza del suo SYN-ACK.",
          "L'ACK di un giocatore vero riporta quel numero, così il server può ricostruire la connessione in quel momento. I SYN falsi non gli costano niente da ricordare."
        ],
        "subs": { "table": "0 salvate · stato nel cookie" },
        "metrics": [
          { "label": "Semiaperte salvate", "value": "0" },
          { "label": "Giocatori", "value": "entrano" }
        ],
        "flows": [ "SYN (falsificato)", "ACK + cookie" ]
      },
      {
        "title": "Amplificazione: prendi in prestito la banda altrui",
        "text": [
          "Poi Mallory invia piccole query DNS, di circa 60 byte, a resolver aperti, con l'indirizzo sorgente falsificato come quello del server di gioco.",
          "Ogni resolver invia al server una risposta da 3.000 byte: circa 50× di più. Questa è l'<b>amplificazione</b>. Server memcached sfruttati hanno raggiunto decine di migliaia di ×."
        ],
        "subs": { "server": "link pieno al 100%" },
        "metrics": [
          { "label": "Mallory invia", "value": "1 Gbit/s" },
          { "label": "Arriva", "value": "~50 Gbit/s" }
        ],
        "flows": [ "60 B, da .40", "3 KB" ]
      },
      {
        "title": "Assorbilo a monte",
        "text": [
          "Il link è pieno prima che il server veda un solo pacchetto, quindi la difesa deve stare a monte. Una <b>rete di scrubbing</b> annuncia l'indirizzo del server in anycast da molti siti.",
          "Ogni sito prende una fetta del flood, scarta le risposte DNS che nessuno ha chiesto, e inoltra solo il traffico di gioco pulito."
        ],
        "takeaway": "I flood esauriscono una tabella o un link. Non tenere stato per gli sconosciuti (SYN cookie) e assorbi il volume a monte.",
        "subs": { "server": "link usato al 3%" },
        "metrics": [
          { "label": "Assorbiti", "value": "50 Gbit/s" },
          { "label": "Arriva al server", "value": "0,3 Gbit/s" }
        ],
        "flows": [ "3 KB", "gioco", "pulito" ]
      }
    ],
    "quiz": [
      {
        "q": "Perché gli attacchi di amplificazione devono falsificare l'indirizzo sorgente?",
        "options": [
          "Per nascondere la botnet agli antivirus",
          "Così le risposte grandi vanno alla vittima invece di tornare all'attaccante",
          "Perché il DNS rifiuta gli indirizzi veri",
          "Per rendere i pacchetti più piccoli"
        ],
        "why": "UDP non ha handshake, quindi un resolver risponde a qualunque indirizzo sorgente dichiari la query. Falsificare l'indirizzo della vittima manda lì le risposte amplificate."
      },
      {
        "q": "Un server sotto SYN flood ha ancora molta CPU e banda, ma i nuovi utenti non riescono a connettersi. Cosa è pieno?",
        "options": [
          "Il disco",
          "La tabella delle connessioni semiaperte",
          "La cache DNS",
          "La cache delle sessioni TLS"
        ],
        "why": "Ogni SYN falsificato riserva uno slot mentre il server aspetta un ACK che non arriva mai. I SYN cookie evitano proprio di salvare quegli slot."
      }
    ]
  }
});
