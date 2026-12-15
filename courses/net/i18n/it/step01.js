// Italiano: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Frame e indirizzi MAC",
    "summary": "Tre dispositivi condividono un link: ogni frame raggiunge tutti, e ognuno tiene solo i frame indirizzati al proprio indirizzo MAC (o all'indirizzo di broadcast).",
    "nodes": {
      "ana": { "label": "Ana", "sub": "a4:5e:60:01:02:03" },
      "ben": { "label": "Ben", "sub": "f0:18:98:0b:0c:0d" },
      "prn": { "label": "Stampante", "sub": "00:1b:a9:44:55:66" },
      "seg": { "label": "Link condiviso", "sub": "un segmento" },
      "fmt": { "label": "Header del frame", "sub": "MAC dest · MAC sorg · tipo" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Tre vicini su un link",
        "text": [
          "Il laptop di Ana, quello di Ben e una stampante condividono un link: un canale Wi-Fi, o un vecchio hub Ethernet. Qualunque cosa invii uno di loro, la ricevono tutti.",
          "Ogni scheda di rete ha un nome hardware di 48 bit, il suo <b>indirizzo MAC</b>, scritto come sei coppie esadecimali."
        ],
        "metrics": [
          { "label": "Dimensione MAC", "value": "48 bit" },
          { "label": "MAC possibili", "value": "≈ 281 mila miliardi" }
        ]
      },
      {
        "title": "Un frame dice a chi è destinato",
        "text": [
          "Ana invia un messaggio a Ben. La sua scheda lo mette in un <b>frame</b> il cui header inizia con il MAC di destinazione (quello di Ben), poi il MAC sorgente (il suo).",
          "Qui gli indirizzi IP non si usano: su un link, i nomi sono i MAC."
        ],
        "flows": [ "a f0:18:98…" ],
        "callout": "a f0:18:98:0b:0c:0d · da a4:5e:60:01:02:03"
      },
      {
        "title": "Lo sentono tutti, solo Ben lo tiene",
        "text": [
          "Il frame raggiunge sia Ben sia la stampante. Ogni scheda confronta il MAC di destinazione con il proprio.",
          "Quello di Ben corrisponde, quindi la sua scheda passa il frame verso l'alto. Quello della stampante no, quindi lo <b>scarta</b> in silenzio."
        ],
        "takeaway": "Su un link condiviso tutti ricevono ogni frame; il MAC decide chi lo tiene.",
        "subs": { "prn": "non è mio · scartato" },
        "flows": [ "corrisponde", "non è mio" ]
      },
      {
        "title": "Ben risponde",
        "text": [
          "Ben risponde con i due indirizzi scambiati: al MAC di Ana, dal suo. Anche questo la stampante lo scarta.",
          "Un link collega solo <b>vicini</b>: per raggiungere qualcosa fuori da questo link, i frame vanno a un router, e questo arriva più avanti."
        ],
        "subs": { "prn": "00:1b:a9:44:55:66" },
        "flows": [ "a a4:5e:60…", null ],
        "callout": "a a4:5e:60:01:02:03 · da f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: un frame per tutti",
        "text": [
          "A volte Ana non sa a chi chiedere, quindi invia al MAC di <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code>.",
          "Ogni scheda sul link tiene quel frame. Trovare il MAC del router (ARP) e ottenere un indirizzo (DHCP) iniziano entrambi così."
        ],
        "takeaway": "MAC unicast: lo tiene una sola scheda. Broadcast ff:ff:ff:ff:ff:ff: lo tengono tutte.",
        "subs": { "prn": "broadcast · tenuto" },
        "flows": [ "a ff:ff:ff:ff:ff:ff", null, null ],
        "callout": "a ff:ff:ff:ff:ff:ff · da a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Su un canale Wi-Fi condiviso, un frame per il MAC di Ben raggiunge la stampante. Cosa fa la scheda della stampante?",
        "options": [
          "Lo inoltra a Ben",
          "Confronta il MAC di destinazione, vede che non è il suo e lo scarta",
          "Risponde con un frame di errore",
          "Lo tiene, perché ogni dispositivo tiene ogni frame"
        ],
        "why": "Ogni scheda su un link condiviso riceve ogni frame, ma passa verso l'alto solo i frame per il proprio MAC o di broadcast."
      },
      {
        "q": "Quale MAC di destinazione fa sì che ogni dispositivo sul link tenga il frame?",
        "options": [
          "00:00:00:00:00:00",
          "Il MAC del mittente stesso",
          "ff:ff:ff:ff:ff:ff"
        ],
        "why": "Tutti uno, ff:ff:ff:ff:ff:ff, è l'indirizzo di broadcast: ogni scheda sul link lo accetta."
      }
    ]
  },
  "error-detection": {
    "title": "Scoprire gli errori sui bit",
    "summary": "Il rumore inverte un bit nel frame di Ana; il CRC-32 in fondo al frame non corrisponde più, quindi la scheda di Ben lo scarta e TCP lo reinvia.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "invia 1.500 B" },
      "wire": { "label": "Cavo", "sub": "trasporta bit" },
      "ben": { "label": "Ben", "sub": "controlla ogni frame" },
      "noise": { "label": "Rumore", "sub": "un motore vicino" },
      "tcp": { "label": "TCP", "sub": "trasporto di Ana" },
      "par": { "label": "Bit di parità (giocattolo)", "sub": "1011 0010 → 4 uni → parità 0" }
    },
    "edges": {
      "a-w": "frame",
      "w-b": "frame",
      "n-w": "inverte 1 bit",
      "t-a": "reinvio"
    },
    "steps": [
      {
        "title": "I bit possono arrivare sbagliati",
        "text": [
          "Ana invia a Ben un frame di 1.500 byte: 12.000 bit come tensioni o onde radio. Un'interferenza può trasformare un 1 in uno 0 lungo la strada.",
          "Il ricevitore ha bisogno di un modo economico per accorgersene: il <b>rilevamento degli errori</b>."
        ],
        "metrics": [ { "label": "Frame", "value": "12.000 bit" } ],
        "flows": [ "frame", null ]
      },
      {
        "title": "Il mittente aggiunge un CRC",
        "text": [
          "Prima di inviare, la scheda di Ana passa tutto il frame in una formula fissa, un <b>CRC-32</b>, e aggiunge il risultato di 4 byte come ultimo campo del frame (l'FCS).",
          "La scheda di Ben applicherà la stessa formula a ciò che riceve."
        ],
        "metrics": [
          { "label": "Campo di controllo", "value": "4 B" },
          { "label": "Overhead", "value": "0,3%" }
        ],
        "flows": [ "dati + CRC" ],
        "callout": "CRC-32 = 8f3a21c4 (esempio)"
      },
      {
        "title": "Il rumore inverte un bit",
        "text": [
          "A metà cavo, un picco di <b>rumore</b> elettrico inverte il bit 6.341 da 1 a 0.",
          "Niente sul cavo può accorgersene. Il frame sembra ancora un frame normale."
        ],
        "flows": [ "frame", "zap", "danneggiato" ]
      },
      {
        "title": "Il controllo fallisce: scartalo",
        "text": [
          "La scheda di Ben calcola il CRC sul frame ricevuto: <code>1b07e95d</code>, non <code>8f3a21c4</code>. Non corrisponde.",
          "La scheda non prova a ripararlo; semplicemente <b>scarta</b> il frame. Ethernet non manda indietro nessun reclamo."
        ],
        "takeaway": "I link rilevano gli errori e buttano via il frame; non lo correggono.",
        "subs": { "ben": "CRC errato · scartato" },
        "metrics": [ { "label": "Frame", "value": "scartato" } ],
        "flows": [ "danneggiato" ],
        "callout": "ricevuto 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Un livello superiore lo reinvia",
        "text": [
          "Il TCP di Ana non riceve mai una conferma per quei dati. Dopo un timeout li <b>reinvia</b>, in un frame nuovo di zecca con un CRC nuovo.",
          "Questa copia arriva pulita e supera il controllo."
        ],
        "subs": { "ben": "CRC ok · tenuto" },
        "metrics": [ { "label": "Frame", "value": "consegnato" } ],
        "flows": [ "reinvio", "frame", "CRC ok" ]
      },
      {
        "title": "Perché non un solo bit di parità?",
        "text": [
          "Il controllo più semplice è un <b>bit di parità</b>: conta gli 1. Inverti due bit, per esempio uno 0→1 e un 1→0, e il conteggio resta quattro, quindi la parità dice \"tutto ok\".",
          "Un CRC-32 rileva ogni raffica di errori lunga fino a 32 bit, e quasi tutte le altre."
        ],
        "takeaway": "Un CRC è economico, rileva gli errori comuni e costa solo 4 byte per frame.",
        "subs": { "par": "1011 0010 → 1101 0010: sempre 4 uni → passa!" },
        "metrics": [
          { "label": "Parità", "value": "perde 2 inversioni" },
          { "label": "CRC-32", "value": "le rileva" }
        ]
      }
    ],
    "quiz": [
      {
        "q": "La scheda Ethernet di Ben riceve un frame il cui CRC non corrisponde. Cosa succede poi al livello link?",
        "options": [
          "Inverte bit finché il CRC corrisponde",
          "Scarta il frame; un livello superiore (come TCP) deve accorgersene e reinviare",
          "Chiede alla scheda di Ana di reinviare quel frame",
          "Passa il frame verso l'alto con un avviso"
        ],
        "why": "Ethernet si limita a rilevare gli errori: un frame danneggiato viene scartato. Il recupero è lasciato ai protocolli superiori, come TCP."
      },
      {
        "q": "Il rumore inverte esattamente due bit in un byte. Quale controllo se ne accorge di sicuro?",
        "options": [
          "Un bit di parità pari",
          "Un CRC-32",
          "Nessuno dei due"
        ],
        "why": "Due inversioni lasciano il numero di 1 pari o dispari come prima, quindi la parità non le vede. CRC-32 rileva tutte le raffiche fino a 32 bit."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi: fare a turno nell'aria",
    "summary": "Un bar pieno di laptop condivide un canale Wi-Fi: ogni radio ascolta, aspetta un backoff casuale e attende un ACK, e più laptop parlano, meno ne ottiene ciascuno.",
    "nodes": {
      "ap": { "label": "Access point del bar", "sub": "un canale" },
      "ana": { "label": "Ana", "sub": "vuole inviare" },
      "ben": { "label": "Ben", "sub": "vuole inviare" },
      "crowd": { "label": "Altri 18 laptop", "sub": "tutti su un canale" },
      "wall": { "label": "Muro spesso", "sub": "Ana e Ben non si sentono" }
    },
    "edges": {
      "a-ap": "frame",
      "ap-a": "ACK",
      "b-ap": "frame",
      "c-ap": "frame"
    },
    "steps": [
      {
        "title": "Un canale, uno che parla alla volta",
        "text": [
          "Venti laptop in un bar condividono un canale Wi-Fi. Se due inviano insieme, i segnali si sovrappongono all'access point ed entrambi i frame diventano spazzatura: una <b>collisione</b>.",
          "Quindi le radio devono fare a turno."
        ],
        "metrics": [
          { "label": "Laptop", "value": "20" },
          { "label": "Canali", "value": "1 condiviso" }
        ],
        "flows": [ "frame", "frame" ],
        "callout": "due segnali insieme → spazzatura"
      },
      {
        "title": "Ascolta prima di parlare",
        "text": [
          "Il segnale di una radio è molto più forte di quello di chiunque altro, quindi non può sentire una collisione mentre trasmette. Il Wi-Fi cerca invece di evitarla.",
          "Prima regola: <b>carrier sense</b>. Ben sta trasmettendo, quindi Ana sente il canale occupato e aspetta."
        ],
        "subs": { "ana": "canale occupato · aspetta", "ben": "trasmette" },
        "flows": [ "frame di Ben" ]
      },
      {
        "title": "Poi aspetta un backoff casuale",
        "text": [
          "Quando il canale si libera, tutti quelli che aspettavano partirebbero insieme. Quindi ognuno sceglie un <b>backoff casuale</b>: un numero di slot da 9 µs da contare all'indietro.",
          "Ana estrae 3 slot, Ben 7. Il conto di Ana finisce prima, quindi lei trasmette; Ben la sente e mette in pausa il suo."
        ],
        "subs": { "ana": "backoff 3 slot · trasmette", "ben": "backoff 7 slot · in pausa" },
        "metrics": [
          { "label": "Ana", "value": "3 × 9 µs" },
          { "label": "Ben", "value": "7 × 9 µs" }
        ],
        "flows": [ "frame di Ana" ]
      },
      {
        "title": "Un ACK conferma l'arrivo",
        "text": [
          "Visto che nessuno sente le collisioni, l'access point risponde a ogni frame buono con un breve <b>ACK</b>.",
          "Nessun ACK significa \"probabilmente collisione\": Ana reinvia dopo un'attesa casuale più lunga (la finestra di backoff raddoppia, 15 → 31 → 63 slot)."
        ],
        "takeaway": "CSMA/CA: ascolta, aspetta un backoff casuale, trasmetti, attendi un ACK.",
        "subs": { "ana": "ACK ricevuto · fatto" },
        "flows": [ "frame", "ACK" ]
      },
      {
        "title": "Il problema del nodo nascosto",
        "text": [
          "Ana e Ben sono ai lati opposti di un muro spesso. Entrambi sentono l'access point, ma non si sentono tra loro.",
          "Ognuno sente il canale libero e trasmette; i frame collidono all'access point. È il <b>problema del nodo nascosto</b>. Uno scambio RTS/CTS opzionale chiede all'access point di riservare prima l'aria."
        ],
        "subs": { "ana": "sente silenzio · trasmette", "ben": "sente silenzio · trasmette" },
        "flows": [ "frame", "frame" ],
        "callout": "collisione: nessun ACK a nessuno"
      },
      {
        "title": "Più voci, meno per ciascuno",
        "text": [
          "Con tutti i 20 laptop attivi, più tempo d'aria va in backoff, collisioni e ritrasmissioni. Un link da 300 Mbit/s può consegnare ~150 Mbit/s in totale, quindi circa 7 Mbit/s a testa (cifre indicative).",
          "L'aria è <b>condivisa</b>: ogni nuova voce rallenta le altre."
        ],
        "takeaway": "La velocità del Wi-Fi è tempo d'aria condiviso: più radio parlano, più piccola è la quota di ciascuna.",
        "subs": { "ana": "aspetta il turno", "ben": "aspetta il turno" },
        "metrics": [
          { "label": "Velocità link", "value": "300 Mbit/s" },
          { "label": "Totale reale", "value": "~150 Mbit/s" },
          { "label": "Per laptop", "value": "~7 Mbit/s" }
        ],
        "flows": [ "frame", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Perché il Wi-Fi ha bisogno di un ACK per ogni frame, mentre l'Ethernet cablata classica no?",
        "options": [
          "I frame radio non hanno CRC",
          "Una radio che trasmette non sente una collisione, quindi serve che il ricevitore confermi",
          "Gli ACK rendono il Wi-Fi più veloce",
          "L'Ethernet cablata non ha mai errori"
        ],
        "why": "Il segnale della radio stessa copre gli altri mentre trasmette, quindi non può rilevare le collisioni. L'ACK (o la sua assenza) è il modo in cui lo scopre."
      },
      {
        "q": "Due laptop hanno aspettato entrambi un canale occupato. Perché ognuno conta un numero casuale di slot prima di trasmettere?",
        "options": [
          "Per non partire entrambi nell'istante in cui il canale si libera",
          "Per risparmiare batteria",
          "Per lasciare che l'access point scelga un canale"
        ],
        "why": "Senza backoff casuale, ogni radio in attesa trasmetterebbe nello stesso istante e colliderebbe. Attese casuali diverse le distribuiscono."
      }
    ]
  }
});
