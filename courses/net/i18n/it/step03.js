// Italiano: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Indirizzi e subnet",
    "summary": "Il laptop di Ana a 192.168.1.20/24 divide ogni indirizzo in una parte di rete e una parte host, e la usa per decidere: consegnare direttamente o passare il pacchetto al router.",
    "nodes": {
      "o1": { "label": "192", "sub": "8 bit" },
      "o2": { "label": "168", "sub": "8 bit" },
      "o3": { "label": "1", "sub": "8 bit" },
      "o4": { "label": "20", "sub": "8 bit" },
      "mask": { "label": "/24 = maschera 255.255.255.0", "sub": "primi 24 bit: rete" },
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "tv": { "label": "Smart TV", "sub": "192.168.1.30" },
      "rtr": { "label": "Router di casa", "sub": "192.168.1.1 · gateway" },
      "srv": { "label": "shop.example", "sub": "203.0.113.10" }
    },
    "edges": {
      "a-t": "diretto",
      "a-r": "al gateway",
      "r-s": "internet"
    },
    "groups": {
      "home": "Rete di casa 192.168.1.0/24"
    },
    "steps": [
      {
        "title": "Un indirizzo IPv4 è di 32 bit",
        "text": [
          "Il laptop di Ana ha l'indirizzo <code>192.168.1.20</code>. È un unico numero di 32 bit, scritto come quattro pezzi da 8 bit (0–255) separati da punti.",
          "Questo dà circa 4,3 miliardi di <b>indirizzi IPv4</b> possibili."
        ],
        "metrics": [
          { "label": "Bit", "value": "32" },
          { "label": "Indirizzi", "value": "≈ 4,3 miliardi" }
        ]
      },
      {
        "title": "/24: la parte di rete e la parte host",
        "text": [
          "L'indirizzo ha una <b>lunghezza del prefisso</b>: <code>/24</code>. I primi 24 bit (<code>192.168.1</code>) indicano la rete; gli ultimi 8 bit (<code>20</code>) il dispositivo al suo interno.",
          "La stessa divisione a volte si scrive come maschera, 255.255.255.0."
        ],
        "subs": { "o1": "rete", "o2": "rete", "o3": "rete", "o4": "host" }
      },
      {
        "title": "Una /24 = 256 indirizzi",
        "text": [
          "Con 8 bit di host ci sono 2⁸ = 256 indirizzi, da <code>.0</code> a <code>.255</code>. Quel blocco è una <b>subnet</b>.",
          "<code>.0</code> indica la rete stessa e <code>.255</code> è il broadcast della subnet, quindi ne restano 254 per i dispositivi."
        ],
        "subs": { "o4": ".0 – .255" },
        "metrics": [
          { "label": "Indirizzi", "value": "256" },
          { "label": "Host utilizzabili", "value": "254" }
        ]
      },
      {
        "title": "Stessa subnet: consegna diretta",
        "text": [
          "Ana trasmette un video alla TV a <code>192.168.1.30</code>. Il suo laptop confronta i primi 24 bit: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Stessa subnet, quindi è un <b>vicino</b>: il pacchetto va dritto sul link locale, senza router di mezzo."
        ],
        "subs": { "o1": "vs 192", "o2": "vs 168", "o3": "vs 1", "o4": "vs 30" },
        "flows": [ "a .30" ],
        "callout": "192.168.1 = 192.168.1 → locale"
      },
      {
        "title": "Altra subnet: mandalo al gateway",
        "text": [
          "Ora Ana apre shop.example a <code>203.0.113.10</code>. I primi 24 bit sono diversi, quindi non è sul suo link.",
          "Il laptop passa il pacchetto al suo <b>default gateway</b>, il router a <code>192.168.1.1</code>, che lo inoltra verso internet."
        ],
        "takeaway": "Confronta i bit di rete: stessa subnet → invia direttamente; diversa → invia al default gateway.",
        "subs": { "o1": "vs 203", "o2": "vs 0", "o3": "vs 113", "o4": "vs 10" },
        "flows": [ "a 203.0.113.10", null ],
        "callout": "203.0.113 ≠ 192.168.1 → gateway"
      }
    ],
    "quiz": [
      {
        "q": "Un laptop è 10.20.30.40/24. Quale indirizzo è nella stessa subnet?",
        "options": [ "10.20.31.40", "10.20.30.200", "10.21.30.40", "10.20.40.30" ],
        "why": "Con /24 i primi tre numeri devono coincidere: 10.20.30.x. Solo 10.20.30.200 lo fa."
      },
      {
        "q": "Quanti dispositivi possono avere un indirizzo in una subnet /24?",
        "options": [ "256", "255", "254", "24" ],
        "why": "8 bit di host danno 256 indirizzi, meno l'indirizzo di rete (.0) e il broadcast (.255): 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: da un indirizzo IP a un indirizzo MAC",
    "summary": "Il laptop di Ana conosce l'indirizzo IP del router ma ha bisogno del suo indirizzo MAC; ARP chiede a tutto il link, mette in cache la risposta e può essere ingannato da Mallory.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "sw": { "label": "Switch di casa", "sub": "un link" },
      "rtr": { "label": "Router", "sub": "192.168.1.1 · 58:ef:68:00:00:01" },
      "mal": { "label": "Mallory", "sub": "192.168.1.66 · 02:66:66:66:66:66", "tag": "attaccante" },
      "cache": { "label": "Cache ARP di Ana", "sub": "(vuota)" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Un indirizzo IP, ma nessun MAC",
        "text": [
          "Il laptop di Ana vuole inviare un pacchetto verso internet, quindi va al gateway <code>192.168.1.1</code>.",
          "Ma sul link i frame sono indirizzati per MAC. Il laptop ha bisogno dell'<b>indirizzo MAC</b> del router, e la sua cache è vuota."
        ],
        "callout": "prossimo hop 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"Chi ha 192.168.1.1?\"",
        "text": [
          "Il laptop invia in broadcast una <b>richiesta ARP</b> a <code>ff:ff:ff:ff:ff:ff</code>: \"Chi ha 192.168.1.1? Dillo a 192.168.1.20.\"",
          "Ogni dispositivo sul link la riceve, Mallory compresa."
        ],
        "flows": [ "chi ha .1?", null, null ]
      },
      {
        "title": "Risponde il proprietario",
        "text": [
          "Solo il router possiede <code>192.168.1.1</code>, quindi solo lui risponde, direttamente ad Ana: una <b>risposta ARP</b> che dice \"192.168.1.1 è a 58:ef:68:00:00:01\".",
          "Mallory ignora la richiesta."
        ],
        "flows": [ ".1 è a 58:ef…", null ]
      },
      {
        "title": "Mettilo in cache, poi invia",
        "text": [
          "Il laptop salva la coppia nella sua <b>cache ARP</b>, di solito per qualche minuto, così non chiede prima di ogni pacchetto.",
          "Ora ogni pacchetto per internet va in un frame indirizzato al MAC del router."
        ],
        "takeaway": "ARP: domanda in broadcast, risposta unicast in cache.",
        "subs": { "cache": "192.168.1.1 → 58:ef:68:00:00:01" },
        "flows": [ "salva", "frame a 58:ef…", null ]
      },
      {
        "title": "ARP crede a chiunque",
        "text": [
          "ARP non ha alcuna prova di chi stia parlando. Mallory invia ad Ana una risposta non richiesta: \"192.168.1.1 è a 02:66:66:66:66:66\", e la ripete ogni pochi secondi.",
          "Il laptop di Ana sovrascrive la cache. Questo è l'<b>ARP spoofing</b>."
        ],
        "subs": { "cache": "192.168.1.1 → 02:66:66:66:66:66" },
        "flows": [ ".1 è a 02:66…", null, "sovrascrive" ]
      },
      {
        "title": "Mallory nel mezzo",
        "text": [
          "Ora i frame di Ana vanno a Mallory, che li legge e li passa al vero router, così niente sembra rotto: un <b>man-in-the-middle</b>.",
          "Difese: switch che confrontano le risposte ARP con i record DHCP, e cifratura (HTTPS, VPN) così ciò che vede è illeggibile."
        ],
        "takeaway": "ARP si fida di ogni risposta sul link, quindi chiunque ci sia può deviare il tuo traffico.",
        "metrics": [ { "label": "Ana nota", "value": "niente" } ],
        "flows": [ "a 02:66…", null, "inoltrato" ]
      }
    ],
    "quiz": [
      {
        "q": "Il laptop di Ana invia un pacchetto a shop.example a 203.0.113.10. Di chi chiede il MAC con ARP?",
        "options": [
          "Di 203.0.113.10",
          "Del default gateway",
          "Del server DNS",
          "Il proprio"
        ],
        "why": "203.0.113.10 non è nella sua subnet, quindi il frame va al prossimo hop, il gateway. ARP risolve solo indirizzi sul link locale."
      },
      {
        "q": "Perché Mallory può avvelenare la cache ARP di Ana?",
        "options": [
          "Le risposte ARP sono cifrate con una chiave debole",
          "ARP non ha autenticazione: gli host accettano risposte da chiunque sul link",
          "Mallory controlla il server DNS",
          "Il router inoltra ARP verso internet"
        ],
        "why": "ARP è stato progettato per link fidati. Qualsiasi dispositivo può dichiarare qualsiasi indirizzo IP, e la maggior parte degli host aggiorna la cache quando glielo si dice."
      }
    ]
  },
  "longest-prefix": {
    "title": "Longest-prefix match",
    "summary": "Il router di un ISP ha tre rotte sovrapposte; per ogni pacchetto sceglie quella più specifica che corrisponde, e abbassa di uno il TTL del pacchetto.",
    "nodes": {
      "in": { "label": "Clienti", "sub": "arrivano pacchetti" },
      "rtr": { "label": "Router ISP", "sub": "esamina ogni pacchetto" },
      "up": { "label": "Upstream", "sub": "resto di internet" },
      "ca": { "label": "Core A", "sub": "tutto 10.x" },
      "br": { "label": "Filiale B", "sub": "un ufficio" },
      "r0": { "label": "0.0.0.0/0 → Upstream", "sub": "rotta di default" },
      "r8": { "label": "10.0.0.0/8 → Core A", "sub": "8 bit devono coincidere" },
      "r24": { "label": "10.1.2.0/24 → Filiale B", "sub": "24 bit devono coincidere" }
    },
    "edges": {
      "i-r": "pacchetto"
    },
    "steps": [
      {
        "title": "Una tabella con rotte sovrapposte",
        "text": [
          "Il router di un ISP ha una <b>tabella di forwarding</b>: blocchi di indirizzi e dove mandarli. Questi tre si sovrappongono: 10.1.2.0/24 sta dentro 10.0.0.0/8, e /0 copre tutto.",
          "Quindi un indirizzo può corrispondere a più righe. Quale vince?"
        ],
        "metrics": [ { "label": "Rotte", "value": "3" } ]
      },
      {
        "title": "Pacchetto 1: corrisponde solo il default",
        "text": [
          "Arriva un pacchetto per <code>198.51.100.7</code>. Non è in 10.x, quindi corrisponde solo <code>0.0.0.0/0</code>: la <b>rotta di default</b>, \"tutto il resto\".",
          "Esce verso Upstream. Il router abbassa anche il suo TTL da 64 a 63."
        ],
        "metrics": [ { "label": "Corrisponde", "value": "/0" } ],
        "flows": [ "198.51.100.7", "TTL 63" ]
      },
      {
        "title": "Pacchetto 2: /8 batte /0",
        "text": [
          "Poi, <code>10.9.8.7</code>. Corrispondono due righe: /0 e 10.0.0.0/8. Il router prende quella con il prefisso più lungo, /8, perché dice di più su dove si trova questo indirizzo.",
          "Questa regola è il <b>longest-prefix match</b>."
        ],
        "metrics": [
          { "label": "Corrispondenze", "value": "/0, /8" },
          { "label": "Scelta", "value": "/8" }
        ],
        "flows": [ "10.9.8.7", "TTL 63" ]
      },
      {
        "title": "Pacchetto 3: vince il più specifico",
        "text": [
          "Infine, <code>10.1.2.50</code>. Corrispondono tutte e tre le righe. La /24 è la <b>più specifica</b>: 24 bit coincidono con l'indirizzo.",
          "Va alla Filiale B, anche se la /8 \"funzionerebbe\" lo stesso. È così che si può ritagliare un ufficio da un blocco più grande."
        ],
        "takeaway": "Tra tutte le rotte che corrispondono, usa quella con il prefisso più lungo.",
        "metrics": [
          { "label": "Corrispondenze", "value": "/0, /8, /24" },
          { "label": "Scelta", "value": "/24" }
        ],
        "flows": [ "10.1.2.50", "TTL 63" ]
      },
      {
        "title": "TTL: il contatore di hop",
        "text": [
          "Ogni router abbassa il <b>TTL</b> di uno. Un pacchetto che arriva con TTL 1 arriverebbe a 0, quindi il router lo scarta e manda al mittente un messaggio ICMP \"time exceeded\".",
          "Questo elimina i pacchetti bloccati in un loop di routing. Traceroute lo usa apposta per elencare ogni hop."
        ],
        "takeaway": "A ogni hop: lookup longest-prefix, TTL − 1, inoltra (o scarta a 0).",
        "subs": { "rtr": "TTL 1 → 0: scarta" },
        "metrics": [
          { "label": "Arrivato con", "value": "TTL 1" },
          { "label": "Risultato", "value": "scartato" }
        ],
        "flows": [ "TTL 1", "time exceeded" ]
      }
    ],
    "quiz": [
      {
        "q": "Rotte: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. Dove va un pacchetto per 172.16.9.1?",
        "options": [ "X", "Y", "Z", "Viene scartato" ],
        "why": "172.16.9.1 non è in 172.16.5.0/24, ma è in 172.16.0.0/12. Delle due corrispondenze (/0 e /12), la /12 è più lunga."
      },
      {
        "q": "Un pacchetto parte con TTL 3. È in un loop di routing. Cosa succede?",
        "options": [
          "Gira per sempre",
          "Dopo 3 router il suo TTL arriva a 0; quel router lo scarta e invia un ICMP time exceeded",
          "Il TCP del mittente lo ferma",
          "Il primo router lo scarta"
        ],
        "why": "Ogni router sottrae 1; quello che lo porta a 0 lo scarta, quindi i loop non possono tenere in vita un pacchetto."
      }
    ]
  }
});
