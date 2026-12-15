// Italiano: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Pacchetti persi e ritrasmissione",
    "summary": "Il laptop di Ana invia cinque segmenti e il terzo viene scartato: il ricevitore continua a chiedere il 3, scatta un timer, e un solo reinvio colma il buco.",
    "nodes": {
      "snd": { "label": "Laptop di Ana", "sub": "carica un file" },
      "rcv": { "label": "Server", "sub": "198.51.100.20", "tag": "server" },
      "s1": { "label": "1" },
      "s2": { "label": "2" },
      "s3": { "label": "3" },
      "s4": { "label": "4" },
      "s5": { "label": "5" },
      "r1": { "label": "1" },
      "r2": { "label": "2" },
      "r3": { "label": "3" },
      "r4": { "label": "4" },
      "r5": { "label": "5" }
    },
    "edges": {
      "data": "segmenti",
      "ack": "ACK"
    },
    "groups": {
      "sbuf": "Mittente: copie tenute fino all'ACK",
      "rbuf": "Ricevitore: ciò che è arrivato"
    },
    "steps": [
      {
        "title": "Invia, tieni una copia, aspetta l'ACK",
        "text": [
          "Ana carica un file in cinque segmenti (in miniatura). TCP tiene una copia di ognuno finché il ricevitore non lo conferma con un <b>acknowledgment</b> (ACK).",
          "Nella nostra numerazione di esempio, \"ACK n\" significa \"ho tutto prima di n; ora mandami n\"."
        ],
        "metrics": [
          { "label": "Inviati", "value": "5 segmenti" },
          { "label": "RTT", "value": "100 ms" }
        ],
        "flows": [ "1–5" ]
      },
      {
        "title": "Il segmento 3 viene scartato",
        "text": [
          "Un router congestionato lungo la strada scarta il segmento 3. Arrivano i segmenti 1, 2, 4 e 5.",
          "Ora il ricevitore ha un <b>buco</b>: non può consegnare 4 e 5 all'app prima del 3, quindi li trattiene."
        ],
        "metrics": [ { "label": "Manca", "value": "segmento 3" } ],
        "flows": [ "1", "2", "3 perso", "4", "5" ]
      },
      {
        "title": "Il ricevitore continua a chiedere il 3",
        "text": [
          "Dopo 1 e 2 il ricevitore risponde ACK 2, poi ACK 3. Quando arrivano 4 e 5 può solo ripetere ACK 3: due <b>ACK duplicati</b>.",
          "Ora il mittente può buttare le copie di 1 e 2. Tiene ancora 3, 4 e 5."
        ],
        "flows": [ "ACK 2", "ACK 3", "ACK 3 (dup)", "ACK 3 (dup)" ],
        "callout": "ACK 3, ACK 3, ACK 3… dov'è il 3?"
      },
      {
        "title": "Il timer scade",
        "text": [
          "Ogni segmento inviato fa partire un <b>retransmission timeout</b> (RTO). TCP lo imposta dall'RTT misurato più un margine per la sua variabilità; qui 300 ms di esempio per un RTT di 100 ms.",
          "Nessun ACK oltre il 3 arriva in tempo, quindi il timer scatta."
        ],
        "subs": { "snd": "timer del 3 scaduto" },
        "metrics": [
          { "label": "RTT misurato", "value": "100 ms" },
          { "label": "RTO (esempio)", "value": "300 ms" }
        ]
      },
      {
        "title": "Reinvia il 3; un ACK copre tutto",
        "text": [
          "Il mittente reinvia il segmento 3 dalla sua copia. Il ricevitore colma il buco, consegna da 1 a 5 all'app e risponde ACK 6.",
          "Quel solo <b>ACK cumulativo</b> conferma 3, 4 e 5 in un colpo."
        ],
        "subs": { "snd": "tutti e 5 confermati" },
        "labels": { "data": "reinvio 3" },
        "metrics": [
          { "label": "Consegnati", "value": "5 su 5" },
          { "label": "Reinvii", "value": "1" }
        ],
        "flows": [ "di nuovo 3", "ACK 6" ]
      },
      {
        "title": "Più veloce: tre duplicati, reinvia subito",
        "text": [
          "In un trasferimento più lungo, i segmenti 6 e 7 seguirebbero e porterebbero altri due ACK 3. Dopo <b>tre ACK duplicati</b> TCP reinvia subito senza aspettare il timer: fast retransmit.",
          "Con solo cinque segmenti c'erano solo due duplicati, quindi ha dovuto pensarci il timer."
        ],
        "takeaway": "Tieni le copie, aspetta gli ACK, reinvia al timeout o dopo 3 ACK duplicati.",
        "flows": [ "ACK 3 dup", "reinvio 3" ],
        "callout": "3 ACK duplicati → reinvia ora, salta il timeout"
      }
    ],
    "quiz": [
      {
        "q": "Un mittente invia i segmenti 1–10 e il segmento 4 si perde. Tutto il resto arriva. Cosa rimanda il ricevitore dopo l'arrivo del segmento 7 (nell'esempio \"ACK n = mandami n\")?",
        "options": [ "ACK 8", "ACK 4", "ACK 7", "Niente finché non arriva il 4" ],
        "why": "Gli ACK sono cumulativi: il ricevitore può confermare solo fino al primo buco, quindi ogni segmento dopo la perdita genera un altro ACK 4."
      },
      {
        "q": "Perché TCP basa il suo retransmission timeout sull'RTT misurato invece che su 1 secondo fisso?",
        "options": [
          "Un valore fisso è troppo lento sui percorsi corti e reinvia troppo presto su quelli lunghi",
          "L'RFC vieta i numeri tondi",
          "Così il ricevitore può dire al mittente quanto aspettare"
        ],
        "why": "I percorsi vanno da 1 ms a centinaia di ms. Un timeout che segue l'RTT reale reagisce in fretta senza scattare mentre gli ACK sono ancora in viaggio."
      }
    ]
  },
  "sliding-window": {
    "title": "Sliding window",
    "summary": "Inviare un segmento per round trip lascia quasi inattivo un link da 100 Mbit/s; una finestra di segmenti in volo risolve, e finestra ÷ RTT fissa il limite di velocità.",
    "nodes": {
      "snd": { "label": "Mittente", "sub": "file grande", "tag": "server" },
      "rcv": { "label": "Ricevitore", "sub": "laptop di Ana" },
      "c1": { "label": "1" },
      "c2": { "label": "2" },
      "c3": { "label": "3" },
      "c4": { "label": "4" },
      "c5": { "label": "5" },
      "c6": { "label": "6" },
      "c7": { "label": "7" },
      "c8": { "label": "8" }
    },
    "edges": {
      "data": "link 100 Mbit/s",
      "ack": "ACK"
    },
    "groups": {
      "w1": "finestra = 4",
      "w2": "finestra = 4, spostata di 2"
    },
    "steps": [
      {
        "title": "Stop-and-wait: un segmento per round trip",
        "text": [
          "Il mittente affidabile più semplice invia un segmento (1.460 byte), poi aspetta il suo ACK prima del successivo. Questo è lo <b>stop-and-wait</b>.",
          "Con un RTT di 100 ms sposta 1.460 byte ogni 100 ms: circa 0,12 Mbit/s."
        ],
        "metrics": [
          { "label": "RTT", "value": "100 ms" },
          { "label": "Throughput", "value": "0,12 Mbit/s" }
        ],
        "flows": [ "1", "ACK" ]
      },
      {
        "title": "Il link è inattivo il 99,9% del tempo",
        "text": [
          "Mettere 1.460 byte su un link da 100 Mbit/s richiede circa 0,12 ms. Poi il link resta <b>inattivo</b> per il resto dei 100 ms di round trip.",
          "Il collo di bottiglia non è il link. È l'attesa."
        ],
        "subs": { "snd": "aspetta l'ACK…" },
        "metrics": [
          { "label": "Link occupato", "value": "0,1%" },
          { "label": "Link inattivo", "value": "99,9%" }
        ],
        "flows": [ "2" ]
      },
      {
        "title": "Una finestra: molti segmenti in volo",
        "text": [
          "Una <b>sliding window</b> permette al mittente di avere più segmenti non confermati in volo. Con una finestra di 4 (esempio), i segmenti 1–4 partono uno dietro l'altro.",
          "Il mittente aspetta solo quando tutti e 4 sono fuori e nessuno ha ancora l'ACK."
        ],
        "subs": { "snd": "4 in volo" },
        "metrics": [ { "label": "In volo", "value": "4 segmenti" } ],
        "flows": [ "1–4" ]
      },
      {
        "title": "Ogni ACK sposta la finestra",
        "text": [
          "Tornano gli ACK per 1 e 2, quindi la finestra <b>scorre</b> in avanti di due: i segmenti 5 e 6 possono partire subito.",
          "La finestra copre sempre il segmento più vecchio senza ACK più i pochi successivi."
        ],
        "subs": { "snd": "3–6 in volo" },
        "flows": [ "ACK 1, 2", "5, 6" ]
      },
      {
        "title": "Limite di velocità: finestra ÷ RTT",
        "text": [
          "Si invia al massimo una finestra per round trip, quindi <b>throughput ≤ finestra ÷ RTT</b>. Una classica finestra di 64 KB su 100 ms dà 640 KB/s, circa 5 Mbit/s.",
          "È il tetto anche su un link da 100 Mbit/s."
        ],
        "takeaway": "Throughput ≤ finestra ÷ RTT, qualunque sia la velocità del link.",
        "subs": { "snd": "finestra 64 KB" },
        "metrics": [
          { "label": "Finestra", "value": "64 KB" },
          { "label": "Throughput", "value": "~5 Mbit/s" }
        ],
        "flows": [ "64 KB", "ACK" ]
      },
      {
        "title": "Riempire il link richiede una finestra più grande",
        "text": [
          "Per riempire 100 Mbit/s con 100 ms di RTT, devono essere in volo 1,25 MB. Il campo window di TCP è di 16 bit (max 64 KB), quindi l'opzione <b>window scale</b> lo moltiplica, fino a circa 1 GB.",
          "I sistemi moderni la attivano per default."
        ],
        "takeaway": "Finestra ≥ velocità del link × RTT, o il link aspetta.",
        "subs": { "snd": "finestra 1,25 MB" },
        "metrics": [
          { "label": "Finestra", "value": "1,25 MB" },
          { "label": "Throughput", "value": "100 Mbit/s" }
        ],
        "flows": [ "1,25 MB", "ACK" ]
      }
    ],
    "quiz": [
      {
        "q": "Un trasferimento usa una finestra di 32 KB su un percorso con 200 ms di RTT. Qual è, più o meno, la sua velocità massima?",
        "options": [
          "160 KB/s (circa 1,3 Mbit/s)",
          "32 KB/s",
          "6,4 MB/s",
          "Qualunque sia la velocità del link"
        ],
        "why": "Una finestra per round trip: 32 KB ÷ 0,2 s = 160 KB/s, per quanto veloce sia il link."
      },
      {
        "q": "Cosa rende lento lo stop-and-wait su un percorso lungo?",
        "options": [
          "I segmenti sono troppo grandi",
          "Il mittente resta fermo un RTT intero dopo ogni segmento",
          "Gli ACK sono più grandi dei dati"
        ],
        "why": "Inviare richiede una frazione di millisecondo; il resto di ogni round trip si passa ad aspettare. Una finestra riempie quell'attesa con altri segmenti."
      }
    ]
  },
  "flow-control": {
    "title": "Flow control: non sommergere il ricevitore",
    "summary": "Un server veloce invia un download grande a un'app lenta sul telefono: il telefono annuncia quanto buffer ha libero, e a zero il server si ferma e sonda.",
    "nodes": {
      "srv": { "label": "Server", "sub": "può inviare 50 MB/s", "tag": "server" },
      "buf": { "label": "Buffer di ricezione", "sub": "0 di 64 KB usati", "tag": "TCP" },
      "app": { "label": "App podcast", "sub": "legge lentamente" },
      "probe": { "label": "Window probe", "sub": "1 byte: \"ancora zero?\"" }
    },
    "edges": {
      "data": "dati",
      "ack": "ACK",
      "read": "l'app legge"
    },
    "groups": {
      "ph": "Telefono di Ana"
    },
    "steps": [
      {
        "title": "Mittente veloce, lettore lento",
        "text": [
          "Un server invia al telefono di Ana un podcast da 200 MB. I dati in arrivo aspettano nel <b>buffer di ricezione</b> del telefono finché l'app non li legge.",
          "L'app è impegnata e legge solo 16 KB alla volta. Il buffer contiene 64 KB."
        ],
        "metrics": [
          { "label": "Buffer", "value": "64 KB" },
          { "label": "Libero", "value": "64 KB" }
        ],
        "flows": [ "dati", "16 KB" ]
      },
      {
        "title": "Ogni ACK dice quanto spazio resta",
        "text": [
          "Ogni ACK porta la <b>receive window</b> (rwnd): lo spazio libero nel buffer. Il mittente non ha mai in volo più dati senza ACK di così.",
          "I dati si accumulano: 40 KB usati, quindi rwnd = 24 KB."
        ],
        "subs": { "buf": "40 di 64 KB usati" },
        "labels": { "ack": "ACK, rwnd" },
        "metrics": [ { "label": "Libero", "value": "24 KB" } ],
        "flows": [ "dati", "rwnd 24 KB" ]
      },
      {
        "title": "Buffer pieno: rwnd = 0",
        "text": [
          "Il buffer si riempie. Il telefono risponde con rwnd = 0, una <b>zero window</b>: \"fermati, non ho spazio\".",
          "Il server si mette in pausa. Non si perde niente; i byte semplicemente aspettano dal mittente."
        ],
        "subs": { "buf": "64 di 64 KB usati", "srv": "in pausa" },
        "metrics": [
          { "label": "Libero", "value": "0 KB" },
          { "label": "Invio", "value": "in pausa" }
        ],
        "flows": [ "rwnd 0" ]
      },
      {
        "title": "L'app legge; la finestra si riapre",
        "text": [
          "L'app legge 16 KB. Il telefono invia un <b>window update</b>: rwnd = 16 KB.",
          "Il server invia esattamente altri 16 KB, non più in fretta di quanto l'app svuoti il buffer."
        ],
        "subs": { "buf": "48 → 64 di 64 KB", "srv": "invia 16 KB" },
        "metrics": [ { "label": "Libero", "value": "16 KB → 0" } ],
        "flows": [ "16 KB", "rwnd 16 KB", "16 KB" ]
      },
      {
        "title": "Se l'update si perde: sonda",
        "text": [
          "Se quel window update si perdesse, entrambe le parti potrebbero aspettare per sempre. Così, finché rwnd è 0, il mittente tiene un timer e invia un minuscolo <b>window probe</b>; la risposta porta la rwnd attuale.",
          "Le sonde si ripetono a intervalli crescenti finché la finestra si apre."
        ],
        "takeaway": "Flow control: il ricevitore detta il ritmo annunciando il suo buffer libero.",
        "subs": { "buf": "32 di 64 KB usati", "srv": "sonda" },
        "flows": [ "probe", "rwnd 32 KB" ]
      }
    ],
    "quiz": [
      {
        "q": "Un ricevitore annuncia rwnd = 8 KB. Il mittente ha 1 MB in coda e un link veloce. Quanti dati nuovi può avere in volo?",
        "options": [ "1 MB", "8 KB", "64 KB", "Niente finché rwnd non è 0" ],
        "why": "Il mittente limita i dati non confermati alla finestra annunciata dal ricevitore, qualunque cosa abbia in coda."
      },
      {
        "q": "Perché un mittente continua a sondare quando rwnd è 0?",
        "options": [
          "Per misurare l'RTT",
          "Perché l'update che riapre la finestra potrebbe perdersi, e nient'altro provocherebbe una risposta",
          "Per tenere caldo il buffer di ricezione"
        ],
        "why": "Un window update è un semplice ACK senza dati, quindi nessuno lo reinvia se si perde. Le sonde fanno ripetere al ricevitore la sua finestra attuale."
      }
    ]
  }
});
