// Italiano: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP ti dà un indirizzo",
    "summary": "Il laptop di Ana entra nel Wi-Fi del bar senza indirizzo; quattro messaggi DHCP (Discover, Offer, Request, Ack) gli danno indirizzo IP, maschera, gateway e server DNS per 24 ore.",
    "nodes": {
      "ana": { "label": "Laptop di Ana", "sub": "IP: nessuno (0.0.0.0)" },
      "srv": { "label": "Router del bar", "sub": "server DHCP · 192.168.50.1" },
      "lease": { "label": "Lease", "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 h" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Sul Wi-Fi, ma senza indirizzo",
        "text": [
          "Ana entra nel Wi-Fi del bar. Ora il suo laptop può inviare frame, ma non ha indirizzo IP, né gateway, né server DNS.",
          "Ottiene tutto questo dal <b>DHCP</b> (Dynamic Host Configuration Protocol), di solito gestito dal router del bar."
        ],
        "metrics": [
          { "label": "Indirizzo IP", "value": "nessuno" },
          { "label": "Gateway / DNS", "value": "ignoti" }
        ]
      },
      {
        "title": "1. Discover: \"C'è un server DHCP?\"",
        "text": [
          "Il laptop non sa a chi chiedere, quindi invia in broadcast un <b>DHCPDISCOVER</b> da 0.0.0.0 porta 68 a 255.255.255.255 porta 67.",
          "Include il suo indirizzo MAC, così la risposta trova la strada del ritorno."
        ],
        "flows": [ "DISCOVER" ],
        "callout": "da 0.0.0.0:68 a 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Puoi avere il .23\"",
        "text": [
          "Il router sceglie un indirizzo libero dal suo pool e invia un <b>DHCPOFFER</b>: 192.168.50.23, maschera /24, gateway 192.168.50.1, DNS 192.168.50.1, lease di 24 ore."
        ],
        "metrics": [ { "label": "Pool", "value": ".20 – .200" } ],
        "flows": [ "OFFER .23" ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 h"
      },
      {
        "title": "3. Request: \"Lo prendo\"",
        "text": [
          "Il laptop risponde con un <b>DHCPREQUEST</b> per 192.168.50.23, sempre in broadcast.",
          "Il broadcast conta quando più server DHCP hanno fatto offerte: quelli non scelti lo sentono e rimettono le loro offerte nel pool."
        ],
        "flows": [ "REQUEST .23" ]
      },
      {
        "title": "4. Ack: \"È tuo per 24 ore\"",
        "text": [
          "Il router registra il <b>lease</b> e conferma con un DHCPACK.",
          "Il laptop si configura: indirizzo 192.168.50.23/24, default gateway .1, DNS .1. Quattro messaggi, ben meno di un secondo."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": { "ana": "IP: 192.168.50.23/24" },
        "metrics": [
          { "label": "Indirizzo IP", "value": "192.168.50.23" },
          { "label": "Lease", "value": "24 h" }
        ],
        "flows": [ "registra", "ACK" ]
      },
      {
        "title": "I lease si rinnovano, o scadono",
        "text": [
          "Un indirizzo è <b>in prestito</b>, non di proprietà. Dopo 12 ore (metà del lease) il laptop chiede direttamente al router di estenderlo: un Request, un Ack.",
          "Se Ana se ne va e non rinnova mai, il lease scade e il .23 torna nel pool per il prossimo cliente."
        ],
        "takeaway": "DHCP assegna indirizzo, maschera, gateway e DNS, con una scadenza.",
        "subs": { "lease": "192.168.50.23 · rinnovato · di nuovo 24 h" },
        "metrics": [ { "label": "Rinnovo a", "value": "12 h (50%)" } ],
        "flows": [ "REQUEST (rinnovo)", "ACK" ]
      }
    ],
    "quiz": [
      {
        "q": "Perché il primo messaggio DHCP è un broadcast?",
        "options": [
          "Per risparmiare batteria",
          "Il laptop non ha ancora un indirizzo e non conosce quello del server",
          "I broadcast sono cifrati",
          "I router rispondono solo ai broadcast"
        ],
        "why": "Senza configurazione IP, l'unico modo per raggiungere un server sconosciuto sul link è inviare a tutti."
      },
      {
        "q": "Quale di queste cose di solito il DHCP NON dà a un laptop?",
        "options": [
          "Il suo indirizzo IP e la maschera",
          "Il suo default gateway",
          "Il suo server DNS",
          "Il suo indirizzo MAC"
        ],
        "why": "L'indirizzo MAC è integrato nella scheda di rete. Il DHCP fornisce le impostazioni a livello IP: indirizzo, maschera, gateway e DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: molti dispositivi dietro un indirizzo",
    "summary": "I cinque dispositivi di una famiglia condividono un indirizzo IPv4 pubblico: il router di casa riscrive indirizzi e porte sorgente in uscita, tiene una tabella per rimappare le risposte, e scarta ciò per cui non ha una voce.",
    "nodes": {
      "ana": { "label": "Laptop di Ana", "sub": "192.168.1.20" },
      "fam": { "label": "Altri 4 dispositivi", "sub": "telefoni, TV, NAS .50" },
      "rtr": { "label": "Router di casa", "sub": "pubblico 203.0.113.7" },
      "tbl": { "label": "Tabella NAT", "sub": "(vuota)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "scan": { "label": "Qualcuno fuori", "sub": "uno sconosciuto che scansiona" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Cinque dispositivi, un indirizzo pubblico",
        "text": [
          "Una famiglia ha cinque dispositivi online. L'ISP le dà un solo indirizzo IPv4 pubblico, 203.0.113.7.",
          "Dentro casa, i dispositivi usano <b>indirizzi privati</b> come 192.168.1.20. Sono riusati in milioni di case, quindi internet non li instrada."
        ],
        "metrics": [
          { "label": "Dispositivi", "value": "5" },
          { "label": "IPv4 pubblici", "value": "1" }
        ]
      },
      {
        "title": "In uscita: riscrivi la sorgente",
        "text": [
          "Il laptop di Ana invia da 192.168.1.20:51000 verso il negozio. Il router sostituisce la sorgente con la propria: 203.0.113.7:40001.",
          "Annota la coppia nella sua <b>tabella NAT</b>. Questa è la traduzione degli indirizzi (e delle porte) di rete."
        ],
        "subs": { "tbl": "40001 ↔ 192.168.1.20:51000" },
        "flows": [ "da .20:51000", "registra", "da 203.0.113.7:40001" ]
      },
      {
        "title": "Le risposte vengono rimappate",
        "text": [
          "Il negozio risponde a 203.0.113.7:40001; non vede mai l'indirizzo privato di Ana. Il router cerca la porta 40001 nella tabella.",
          "Riscrive la destinazione in 192.168.1.20:51000 e lo fa entrare. Per entrambe le parti, semplicemente <b>funziona</b>."
        ],
        "flows": [ "a 203.0.113.7:40001", "lookup", "a .20:51000" ]
      },
      {
        "title": "Tutti condividono l'indirizzo tramite le porte",
        "text": [
          "Telefoni e TV escono allo stesso modo, e ogni connessione riceve la sua porta pubblica: 40002, 40003 e così via.",
          "Un indirizzo offre circa 64.000 porte, più che sufficienti per una casa. La tabella ha una voce per ogni <b>connessione</b>."
        ],
        "subs": { "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311" },
        "metrics": [
          { "label": "Voci", "value": "3" },
          { "label": "Porte per IP", "value": "~64.000" }
        ],
        "flows": [ "Ana", "TV, telefoni", "tutti da 203.0.113.7" ]
      },
      {
        "title": "In entrata non richiesto: nessuna voce, scartato",
        "text": [
          "Uno sconosciuto invia un pacchetto a 203.0.113.7 porta 22. Nessuno in casa ha iniziato quella conversazione, quindi la tabella <b>non ha una voce</b>.",
          "Il router non sa a quale dispositivo sia destinato, quindi lo scarta. Come effetto collaterale, il NAT blocca le nuove connessioni in entrata."
        ],
        "flows": [ "a :22", "nessuna voce" ],
        "callout": "porta 22? nessuna voce → scarta"
      },
      {
        "title": "Port forwarding: una voce fissa",
        "text": [
          "Per raggiungere il NAS di famiglia da fuori, aggiungono un <b>port forward</b>: tutto ciò che arriva su 203.0.113.7:8080 va a 192.168.1.50:80.",
          "Ora i pacchetti in entrata sulla porta 8080 hanno una voce, ed entrano."
        ],
        "takeaway": "Il NAT riscrive gli indirizzi in uscita e tiene una tabella per le risposte; in entrata serve una voce corrispondente.",
        "subs": { "tbl": "fissa: 8080 → 192.168.1.50:80", "scan": "Ana, dal lavoro" },
        "flows": [ "a :8080", "a .50:80" ]
      }
    ],
    "quiz": [
      {
        "q": "Al router di casa arriva una risposta per 203.0.113.7:40002. Come sa il router a quale dispositivo darla?",
        "options": [
          "La invia in broadcast a tutti i dispositivi",
          "Cerca la porta 40002 nella sua tabella NAT",
          "Il pacchetto contiene dentro l'indirizzo privato",
          "Lo chiede all'ISP"
        ],
        "why": "La porta pubblica è stata assegnata quando il dispositivo ha inviato il primo pacchetto; la tabella la rimappa all'indirizzo e alla porta privati."
      },
      {
        "q": "Perché uno sconosciuto su internet non può aprire una connessione verso un laptop dietro NAT (senza port forwarding)?",
        "options": [
          "Gli indirizzi privati sono cifrati",
          "Il router non ha una voce per una connessione in entrata che nessuno dentro ha iniziato",
          "I laptop rifiutano tutte le connessioni",
          "L'ISP blocca la porta 22 ovunque"
        ],
        "why": "Le voci NAT vengono create dal traffico in uscita. Un nuovo pacchetto in entrata non corrisponde a niente, quindi il router non può consegnarlo."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, e perché non raggiungi il tuo server di casa",
    "summary": "Il port forward di Ana verso la telecamera di casa non fa niente perché il suo ISP aggiunge un secondo NAT; STUN e hole punching permettono comunque a telecamera e telefono di collegarsi direttamente.",
    "nodes": {
      "cam": { "label": "Telecamera", "sub": "192.168.1.50" },
      "home": { "label": "Router di casa", "sub": "WAN 100.64.12.34" },
      "cg": { "label": "CGNAT dell'ISP", "sub": "pubblico 203.0.113.7" },
      "ana": { "label": "Telefono di Ana", "sub": "al lavoro, 4G" },
      "stun": { "label": "Server STUN", "sub": "dice cosa vede" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Il port forward che non fa niente",
        "text": [
          "Ana ha configurato un <b>port forward</b> sul router di casa: porta 8080 → la telecamera. Dal lavoro, il suo telefono prova a connettersi all'indirizzo di casa.",
          "Non risponde niente. La regola del router di casa è corretta, quindi dove muore il pacchetto?"
        ],
        "metrics": [ { "label": "Telecamera raggiungibile", "value": "no" } ],
        "flows": [ "connetti?" ]
      },
      {
        "title": "L'indirizzo \"pubblico\" del router non è pubblico",
        "text": [
          "L'indirizzo esterno del router di casa è 100.64.12.34. È in 100.64.0.0/10, un blocco riservato all'uso interno degli ISP.",
          "L'ISP ha finito gli indirizzi IPv4, quindi mette migliaia di case dietro un secondo NAT tutto suo: il <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [ { "label": "Case per IP pubblico", "value": "decine" } ],
        "callout": "100.64.12.34: spazio condiviso, non instradabile"
      },
      {
        "title": "Il traffico in entrata muore al primo NAT",
        "text": [
          "Il pacchetto del telefono raggiunge l'indirizzo pubblico del CGNAT. Non c'è una voce in tabella, e Ana non può aggiungerla: quella macchina è dell'ISP.",
          "Il pacchetto viene scartato un NAT prima che il router di casa lo veda. Il suo forward sta <b>un livello troppo in profondità</b>."
        ],
        "flows": [ "a 203.0.113.7:8080" ],
        "callout": "nessuna voce → scarta"
      },
      {
        "title": "L'uscita funziona ancora, attraverso entrambi i NAT",
        "text": [
          "Uscire va bene. Quando la telecamera invia un pacchetto, ogni NAT aggiunge una voce: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Le risposte a <b>quell'</b>indirizzo pubblico e porta rientrano. Il trucco è partire da dentro."
        ],
        "subs": { "cg": "203.0.113.7:62001 → casa" },
        "flows": [ "da :5000", "da :41000" ]
      },
      {
        "title": "STUN: \"come mi vedi da fuori?\"",
        "text": [
          "La telecamera chiede a un server <b>STUN</b> su internet: \"con quale indirizzo e porta mi vedi?\" Risposta: 203.0.113.7:62001.",
          "Il telefono fa lo stesso attraverso il NAT del proprio operatore. Il server dell'app della telecamera passa a ciascuna parte l'indirizzo e la porta pubblici dell'altra."
        ],
        "flows": [ "chi sono?", "203.0.113.7:62001", "chi sono?" ]
      },
      {
        "title": "Hole punching: inviano entrambi insieme",
        "text": [
          "Ora telecamera e telefono si inviano pacchetti all'indirizzo pubblico dell'altro <b>nello stesso momento</b>. Ogni pacchetto in uscita apre una voce nel proprio NAT.",
          "Così quando arriva il pacchetto dell'altra parte, corrisponde ed entra: una connessione diretta. Se i NAT sono troppo rigidi, le app ripiegano su un server relay (TURN)."
        ],
        "takeaway": "Dietro CGNAT nessuno può chiamare dentro; invece, entrambe le parti chiamano fuori nello stesso momento.",
        "metrics": [ { "label": "Telecamera raggiungibile", "value": "sì, diretta" } ],
        "flows": [ "punch", null, "video", "punch" ]
      }
    ],
    "quiz": [
      {
        "q": "Il tuo router mostra come indirizzo WAN 100.72.5.9. Cosa ti dice?",
        "options": [
          "Hai un indirizzo IPv4 pubblico",
          "Il tuo ISP usa CGNAT: sei dietro un secondo NAT",
          "Il tuo router è configurato male",
          "Sei su IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) è lo spazio di indirizzi condiviso per il carrier-grade NAT, quindi l'ISP traduce di nuovo prima di internet."
      },
      {
        "q": "Perché l'hole punching richiede che entrambe le parti inviino più o meno nello stesso momento?",
        "options": [
          "Per raddoppiare la velocità",
          "Il pacchetto in uscita di ciascuna parte crea la voce NAT che fa entrare il pacchetto dell'altra",
          "I server STUN rispondono solo a coppie",
          "Per cifrare la connessione"
        ],
        "why": "I NAT accettano solo pacchetti in entrata che corrispondono a una voce creata dal traffico in uscita, quindi ogni parte deve inviare per prima per aprire la propria porta."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: perché, e cosa cambia",
    "summary": "Un ISP dà a una casa una /56 IPv6; ogni dispositivo si configura da solo un indirizzo globale con SLAAC, il NAT sparisce, e il firewall del router deve comunque bloccare il traffico non invitato.",
    "nodes": {
      "isp": { "label": "ISP", "sub": "assegna /56" },
      "rtr": { "label": "Router di casa", "sub": "aspetta un prefisso" },
      "ana": { "label": "Laptop di Ana", "sub": "ancora senza IPv6" },
      "srv": { "label": "shop.example", "sub": "2001:db8:5::10" },
      "scan": { "label": "Sconosciuto", "sub": "prova a entrare" }
    },
    "edges": {
      "i-r": "prefisso"
    },
    "steps": [
      {
        "title": "IPv4 è finito",
        "text": [
          "IPv4 ha indirizzi di 32 bit, circa 4,3 miliardi, e i registri regionali hanno distribuito gli ultimi blocchi liberi tra il 2011 e il 2019. NAT e CGNAT sono i rimedi.",
          "<b>IPv6</b> usa indirizzi di 128 bit: circa 3,4 × 10³⁸, abbastanza da non doverli mai più razionare."
        ],
        "metrics": [
          { "label": "IPv4", "value": "2³² ≈ 4,3 × 10⁹" },
          { "label": "IPv6", "value": "2¹²⁸ ≈ 3,4 × 10³⁸" }
        ]
      },
      {
        "title": "L'ISP dà alla casa una /56",
        "text": [
          "Invece di un indirizzo, l'ISP delega un intero blocco al router di casa: <code>2001:db8:4a00:1200::/56</code>.",
          "Il router può dividerlo in 256 <b>subnet /64</b>, una per ogni rete della casa. Ogni /64 da sola ha 2⁶⁴ indirizzi."
        ],
        "subs": { "rtr": "2001:db8:4a00:1200::/56" },
        "metrics": [ { "label": "Subnet per la casa", "value": "256 × /64" } ],
        "flows": [ "/56" ]
      },
      {
        "title": "SLAAC: i dispositivi si configurano da soli",
        "text": [
          "Il router annuncia \"questo link è <code>2001:db8:4a00:1201::/64</code>\" in un router advertisement. Il laptop di Ana aggiunge il proprio interface ID di 64 bit, di solito casuale.",
          "Questo è <b>SLAAC</b> (stateless address autoconfiguration): non serve nessun server DHCP."
        ],
        "subs": { "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14" },
        "flows": [ "prefisso …:1201::/64" ]
      },
      {
        "title": "Ogni dispositivo è indirizzabile globalmente",
        "text": [
          "L'indirizzo del laptop è <b>globale</b>: il negozio vede esattamente quell'indirizzo, e le risposte tornano dritte. Nessuna traduzione, nessuna tabella NAT.",
          "Due dispositivi possono collegarsi direttamente, senza STUN né trucchi di hole punching."
        ],
        "metrics": [ { "label": "NAT", "value": "nessuno" } ],
        "flows": [ "da …:7b14", "stesso indirizzo", "risposta" ]
      },
      {
        "title": "Ma ti serve comunque un firewall",
        "text": [
          "Senza NAT, niente impedisce a uno sconosciuto di inviare all'indirizzo del laptop. Per questo i router di casa usano un <b>firewall stateful</b>: le risposte alle connessioni iniziate da dentro sono permesse, le nuove connessioni in entrata sono bloccate per default."
        ],
        "takeaway": "Il NAT non è mai stato una funzione di sicurezza; il firewall sì.",
        "subs": { "rtr": "firewall: entrata bloccata" },
        "flows": [ "a …:7b14" ],
        "callout": "non risponde a niente → blocca"
      },
      {
        "title": "Dual stack: entrambi insieme",
        "text": [
          "Il passaggio è graduale. La maggior parte dei dispositivi usa il <b>dual stack</b>: un indirizzo IPv4 e uno IPv6 fianco a fianco.",
          "Il DNS restituisce entrambi (record A e AAAA), e il dispositivo preferisce IPv6 quando funziona. Oggi una grossa parte del traffico verso i grandi siti, quasi la metà, passa già su IPv6."
        ],
        "takeaway": "IPv6: indirizzi enormi, autoconfigurazione, niente NAT; tieni il firewall; per ora usa entrambi.",
        "subs": { "rtr": "IPv6 /56 + IPv4 NAT", "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20" },
        "flows": [ "IPv6", "IPv4 (NAT)" ]
      }
    ],
    "quiz": [
      {
        "q": "Una casa riceve un prefisso IPv6 /56. Quante subnet /64 può creare?",
        "options": [ "8", "56", "256", "65.536" ],
        "why": "Da /56 a /64 ci sono 8 bit in più: 2⁸ = 256 subnet."
      },
      {
        "q": "Con IPv6 e senza NAT, cosa impedisce agli sconosciuti di connettersi al tuo laptop?",
        "options": [
          "Niente; gli indirizzi IPv6 sono segreti",
          "Il firewall stateful del router, che blocca per default le nuove connessioni in entrata",
          "SLAAC le rifiuta",
          "Gli indirizzi IPv6 sono troppo lunghi da scansionare, quindi non serve protezione"
        ],
        "why": "In linea di principio ogni dispositivo è raggiungibile; è un firewall che permette solo le risposte alle connessioni in uscita a tenere fuori il traffico non invitato."
      }
    ]
  }
});
