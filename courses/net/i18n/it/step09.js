// Italiano: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "Lookup DNS, passo per passo",
    "summary": "Ana digita shop.example: il suo laptop chiede a un resolver, che scende dalla root al TLD fino al name server del negozio e riporta un indirizzo.",
    "nodes": {
      "ana": { "label": "Laptop di Ana", "sub": "stub resolver" },
      "res": { "label": "Resolver ricorsivo", "sub": "198.51.100.53", "tag": "ISP" },
      "root": { "label": "Root server", "sub": "conosce ogni TLD", "tag": "DNS" },
      "tld": { "label": "TLD .example", "sub": "sa chi gestisce shop.example", "tag": "DNS" },
      "auth": { "label": "ns1.shop.example", "sub": "autoritativo", "tag": "DNS" }
    },
    "edges": {
      "a-r": "domanda",
      "r-a": "risposta",
      "r-root": "chiede",
      "root-r": "rinvio",
      "r-tld": "chiede",
      "tld-r": "rinvio",
      "r-auth": "chiede",
      "auth-r": "risposta"
    },
    "steps": [
      {
        "title": "Una domanda a un resolver",
        "text": [
          "Ana digita shop.example. Il suo laptop ha solo un minuscolo <b>stub resolver</b>: invia una domanda al resolver ricorsivo che le ha dato la rete, e aspetta.",
          "Per ora non c'è niente in cache da nessuna parte."
        ],
        "metrics": [
          { "label": "Cache", "value": "vuota" },
          { "label": "Trascorso", "value": "5 ms" }
        ],
        "flows": [ "shop.example A?" ]
      },
      {
        "title": "La root rimanda al TLD",
        "text": [
          "Il resolver parte dall'alto. Un <b>root server</b> non conosce shop.example, ma sa chi gestisce ogni dominio di primo livello.",
          "Risponde con un rinvio: \"chiedi ai server di .example, ecco nomi e indirizzi\"."
        ],
        "metrics": [ { "label": "Trascorso", "value": "35 ms" } ],
        "flows": [ "shop.example?", "vai a .example" ]
      },
      {
        "title": "Il TLD rimanda al server del negozio",
        "text": [
          "Nemmeno il <b>server TLD</b> di .example ha l'indirizzo del negozio. Sa quali name server ha registrato il negozio: ns1.shop.example, a 203.0.113.53.",
          "Un altro rinvio, un livello più in basso."
        ],
        "metrics": [ { "label": "Trascorso", "value": "65 ms" } ],
        "flows": [ "shop.example?", "chiedi a ns1" ]
      },
      {
        "title": "Risponde il server autoritativo",
        "text": [
          "ns1.shop.example è <b>autoritativo</b>: ha lui stesso i record del negozio. Restituisce un record A (IPv4) 203.0.113.10, e un record AAAA (IPv6) 2001:db8::10 se richiesto.",
          "Questa è la prima vera risposta."
        ],
        "metrics": [ { "label": "Trascorso", "value": "95 ms" } ],
        "flows": [ "shop.example A?", "203.0.113.10" ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Quattro server, una risposta",
        "text": [
          "Il resolver dà l'indirizzo ad Ana e ne tiene una copia. Ora il suo laptop può aprire una connessione verso 203.0.113.10.",
          "Il resolver ha fatto tutto il percorso: ecco cosa significa <b>ricorsivo</b>. Ana ha chiesto una volta sola."
        ],
        "takeaway": "Root → TLD → autoritativo: ognuno rimanda al successivo finché uno lo sa.",
        "subs": { "res": "198.51.100.53 · in cache" },
        "metrics": [
          { "label": "Totale", "value": "~100 ms" },
          { "label": "Server coinvolti", "value": "4" }
        ],
        "flows": [ "203.0.113.10" ]
      }
    ],
    "quiz": [
      {
        "q": "Un resolver con la cache vuota cerca api.bank.example. Quale server restituisce davvero l'indirizzo IP?",
        "options": [
          "Un root server",
          "Il server TLD di .example",
          "Il name server autoritativo di bank.example",
          "Il laptop di Ana"
        ],
        "why": "I server root e TLD rimandano il resolver solo verso il basso. Il server autoritativo della zona ha il record."
      },
      {
        "q": "Cosa contiene un rinvio da un root server?",
        "options": [
          "L'indirizzo IP finale",
          "I nomi e gli indirizzi dei server del livello successivo",
          "Un errore, perché la root non conosce il nome"
        ],
        "why": "Un rinvio è \"non lo so, ma questi server sono responsabili di quella parte del nome\". Il resolver lo segue."
      }
    ]
  },
  "dns-ttl": {
    "title": "Caching e TTL",
    "summary": "shop.example si sposta su un nuovo server: con un TTL di un giorno alcuni visitatori continuano ad andare al vecchio indirizzo per un giorno; abbassare prima il TTL a 300 s fa durare il passaggio pochi minuti.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "chiede per prima" },
      "ben": { "label": "Ben", "sub": "un'ora dopo" },
      "res": { "label": "Cache del resolver", "sub": "vuota", "tag": "resolver" },
      "auth": { "label": "ns1.shop.example", "sub": "A 203.0.113.10 · TTL 86.400", "tag": "DNS" },
      "old": { "label": "Vecchio server", "sub": "203.0.113.10", "tag": "server" },
      "new": { "label": "Nuovo server", "sub": "198.51.100.20", "tag": "server" }
    },
    "edges": {
      "ana-r": "lookup",
      "ben-r": "lookup",
      "r-auth": "chiede",
      "ana-old": "HTTPS",
      "ben-new": "HTTPS"
    },
    "steps": [
      {
        "title": "Ogni risposta arriva con un TTL",
        "text": [
          "Ana cerca shop.example. Il server autoritativo risponde 203.0.113.10 con un <b>TTL</b> (time to live) di 86.400 secondi: un giorno.",
          "Il TTL dice a ogni resolver per quanto può riusare quella risposta senza chiedere di nuovo."
        ],
        "subs": { "res": "A 203.0.113.10 · restano 86.400 s" },
        "metrics": [ { "label": "TTL", "value": "86.400 s = 1 giorno" } ],
        "flows": [ "shop.example?", "chiede", "A + TTL" ]
      },
      {
        "title": "Un cache hit: niente viaggio a monte",
        "text": [
          "Un'ora dopo Ben chiede allo stesso resolver. Ha ancora la risposta, con 82.800 s rimasti, e risponde in circa 2 ms.",
          "Questo <b>cache hit</b> non raggiunge mai il server autoritativo. Il caching è il motivo per cui il DNS regge miliardi di lookup al giorno."
        ],
        "subs": { "res": "A 203.0.113.10 · restano 82.800 s" },
        "metrics": [
          { "label": "Tempo di risposta", "value": "2 ms" },
          { "label": "Query a monte", "value": "0" }
        ],
        "flows": [ "shop.example?", "dalla cache" ]
      },
      {
        "title": "Il negozio si sposta; la cache non lo sa",
        "text": [
          "Il negozio si sposta su un nuovo server, 198.51.100.20, e aggiorna il suo record. Il resolver tiene ancora la vecchia risposta per al massimo altre 23 ore e continua a distribuirla.",
          "Questa diffusione lenta è ciò che si chiama <b>propagazione DNS</b>: in realtà sono cache che scadono."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 86.400", "res": "A 203.0.113.10 (vecchio)" },
        "metrics": [ { "label": "Vecchio fino a", "value": "24 h" } ],
        "flows": [ "IP vecchio", "verso IP vecchio" ]
      },
      {
        "title": "La soluzione: abbassa prima il TTL",
        "text": [
          "Fallo in ordine. Un giorno prima dello spostamento, imposta il TTL a 300 s e <b>aspetta che scada il vecchio TTL</b>, così ogni cache ha quello corto.",
          "Poi cambia l'indirizzo. Ogni cache è indietro al massimo di 5 minuti, e Ben arriva sul nuovo server."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 300", "res": "A 198.51.100.20 · restano 300 s" },
        "metrics": [
          { "label": "TTL", "value": "300 s" },
          { "label": "Vecchio fino a", "value": "5 min" }
        ],
        "flows": [ "aggiorna", "IP nuovo", "verso IP nuovo" ]
      },
      {
        "title": "I TTL corti costano query",
        "text": [
          "Con 300 s, ogni resolver trafficato richiede ogni 5 minuti: fino a 288 volte al giorno invece di una, e alcuni visitatori aspettano un lookup nuovo.",
          "Quindi il piano solito è un TTL basso <b>temporaneo</b> intorno a un cambio, poi di nuovo a ore."
        ],
        "takeaway": "Un cambio impiega fino al vecchio TTL per raggiungere tutti. Abbassalo prima di spostarti.",
        "metrics": [
          { "label": "TTL 86.400", "value": "1 query/giorno" },
          { "label": "TTL 300", "value": "288 query/giorno" }
        ],
        "flows": [ "ogni 5 min" ]
      }
    ],
    "quiz": [
      {
        "q": "Un record ha TTL 3.600 s. Cambi l'IP alle 10:00. Un resolver ha messo in cache la vecchia risposta alle 09:50. Fino a quando può ancora restituire il vecchio IP?",
        "options": [ "10:00", "10:50", "11:00", "Per sempre, finché non viene riavviato" ],
        "why": "La copia in cache vive un TTL da quando è stata recuperata: 09:50 + 1 ora = 10:50."
      },
      {
        "q": "Abbassi un TTL da 1 giorno a 300 s e sposti il server 10 minuti dopo. Perché alcuni utenti raggiungono ancora il vecchio server per ore?",
        "options": [
          "I browser ignorano i TTL",
          "Le cache che hanno preso il record prima del cambio hanno ancora il vecchio TTL di 1 giorno",
          "300 s è troppo corto per essere valido"
        ],
        "why": "Il nuovo TTL corto vale solo quando una cache riprende il record. Devi aspettare che scada il vecchio TTL prima che quello basso sia ovunque."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing e DNSSEC",
    "summary": "Mallory sul Wi-Fi del bar falsifica una risposta DNS per shop.example; DNSSEC permette a un resolver di rifiutare i record falsi, e il DNS over HTTPS protegge il tratto dal laptop di Ana.",
    "nodes": {
      "ana": { "label": "Laptop di Ana", "sub": "Wi-Fi del bar" },
      "wifi": { "label": "Wi-Fi del bar", "sub": "condiviso, aperto", "tag": "rete" },
      "res": { "label": "Resolver", "sub": "198.51.100.53", "tag": "DNS" },
      "auth": { "label": "DNS di shop.example", "sub": "vero: 203.0.113.10", "tag": "DNS" },
      "mal": { "label": "Mallory", "sub": "stesso Wi-Fi del bar", "tag": "attaccante" },
      "chain": { "label": "Catena DNSSEC", "sub": "root → .example → shop" }
    },
    "edges": {
      "a-w": "query",
      "w-r": "query",
      "r-auth": "query",
      "m-a": "risposta falsa",
      "m-r": "risposte false",
      "c-r": "verifica"
    },
    "steps": [
      {
        "title": "Una query DNS in chiaro, allo scoperto",
        "text": [
          "Ana è sul Wi-Fi del bar e cerca shop.example. Il DNS classico è un pacchetto UDP non cifrato per direzione.",
          "Il suo laptop sceglie un <b>transaction ID</b> casuale di 16 bit e una porta sorgente, e accetta la prima risposta che corrisponde."
        ],
        "metrics": [
          { "label": "Cifrato", "value": "no" },
          { "label": "Transaction ID", "value": "16 bit" }
        ],
        "flows": [ "id 0x5c21", "id 0x5c21", "A?" ]
      },
      {
        "title": "Mallory risponde per prima",
        "text": [
          "Mallory, sullo stesso Wi-Fi, vede la query, ID compreso. Risponde subito con shop.example = 192.0.2.66, il suo server, e batte la risposta vera di decine di millisecondi.",
          "Il laptop di Ana la accetta. Questo è il <b>DNS spoofing</b>."
        ],
        "subs": { "ana": "shop.example = 192.0.2.66 ✗" },
        "flows": [ "id 0x5c21", "192.0.2.66" ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Avvelenare un'intera cache",
        "text": [
          "Mallory può anche puntare al resolver: inviargli una valanga di risposte false, indovinando ID e porta, mentre aspetta quella vera. Basta un colpo e il falso resta nella sua cache per tutto il TTL.",
          "Questo <b>cache poisoning</b> inganna chiunque usi il resolver."
        ],
        "subs": { "res": "in cache: 192.0.2.66 ✗" },
        "metrics": [
          { "label": "Tentativi", "value": "migliaia" },
          { "label": "Vittime", "value": "tutti gli utenti" }
        ],
        "flows": [ "tentativo" ]
      },
      {
        "title": "DNSSEC: record firmati",
        "text": [
          "Con <b>DNSSEC</b> il negozio firma i suoi record. La zona .example garantisce per la chiave del negozio, e la root garantisce per .example.",
          "Un resolver che valida controlla quella catena fino alla chiave root di cui si fida. Il record di Mallory non ha una firma valida, quindi viene buttato."
        ],
        "takeaway": "DNSSEC dimostra che una risposta è autentica. Non la nasconde.",
        "subs": { "res": "valida · 203.0.113.10 ✓" },
        "flows": [ "falso", "controlla firma" ],
        "callout": "nessuna firma valida → rifiutato"
      },
      {
        "title": "Il tratto nel bar: DNS over HTTPS",
        "text": [
          "Ora il resolver valida, ma il tratto dal laptop di Ana è ancora UDP in chiaro. Il <b>DNS over HTTPS</b> mette le sue query dentro una connessione TLS verso il resolver.",
          "Mallory non può né leggerle né falsificarle, e il bar non vede quali nomi cerca Ana."
        ],
        "takeaway": "DNSSEC: la risposta è autentica? DoH: la rete può vederla o cambiarla? Problemi diversi.",
        "subs": { "ana": "shop.example = 203.0.113.10 ✓", "wifi": "vede solo TLS" },
        "labels": { "a-w": "HTTPS :443", "w-r": "HTTPS :443" },
        "flows": [ "cifrato", "cifrato", "falso ✗" ],
        "callout": "non può leggere né falsificare TLS"
      }
    ],
    "quiz": [
      {
        "q": "Un'azienda attiva DNSSEC sulla sua zona. Cosa impedisce?",
        "options": [
          "Che il Wi-Fi del bar veda quali nomi cercano i dipendenti",
          "Che i resolver che validano accettino record falsi per quella zona",
          "Tutti i siti di phishing",
          "I lookup DNS lenti"
        ],
        "why": "DNSSEC aggiunge firme che i resolver che validano controllano. Non cifra le query; a quello servono DoH o DoT."
      },
      {
        "q": "Perché transaction ID casuale + porta sorgente casuale rendono più difficile il cache poisoning da fuori percorso?",
        "options": [
          "L'attaccante deve indovinare entrambi i valori per corrispondere alla query vera",
          "Cifra la risposta",
          "Accorcia il TTL"
        ],
        "why": "Una risposta falsa conta solo se corrisponde all'ID e alla porta della query. Renderli entrambi casuali moltiplica i tentativi necessari."
      }
    ]
  }
});
