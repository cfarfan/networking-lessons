// Deutsch: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow Start und AIMD",
    "summary": "Zehn Sender teilen sich einen 100-Mbit/s-Link, und niemand erfährt seinen Anteil: Jeder tastet sich mit Slow Start heran, legt dann ein wenig zu und halbiert bei Verlust.",
    "nodes": {
      "you": { "label": "Dein Upload", "sub": "RTT 50 ms" },
      "others": { "label": "9 andere Sender", "sub": "selber Link" },
      "rtr": { "label": "Engpass", "sub": "100 Mbit/s · Queue leer", "tag": "Router" },
      "srv": { "label": "Server", "sub": "203.0.113.80", "tag": "Server" },
      "cwnd": { "label": "Dein cwnd", "sub": "10 Segmente" },
      "rule": { "label": "Fenster = min(cwnd, rwnd)", "sub": "rwnd: was der Empfänger erlaubt" }
    },
    "edges": { "y-r": "deine Daten", "o-r": "ihre Daten", "r-s": "100 Mbit/s" },
    "steps": [
      {
        "title": "Zehn Sender, ein Link, kein Schiedsrichter",
        "text": [
          "Du und 9 andere ladet über einen 100-Mbit/s-Link hoch. Ein fairer Anteil wären je 10 Mbit/s, aber das sagt dir niemand.",
          "Jeder TCP-Sender führt ein <b>Congestion Window</b> (cwnd): seine eigene Schätzung, wie viele Daten er unterwegs haben darf."
        ],
        "metrics": [
          { "label": "Link", "value": "100 Mbit/s" },
          { "label": "Fairer Anteil", "value": "10 Mbit/s" }
        ],
        "flows": [ "du", "andere", "Mix" ]
      },
      {
        "title": "Slow Start: jeden Round Trip verdoppeln",
        "text": [
          "Eine neue Verbindung startet mit kleinem cwnd, typischerweise 10 Segmente, und verdoppelt ihn jede RTT: 10, 20, 40, 80.",
          "Dieser <b>Slow Start</b> ist nur ganz am Anfang langsam; er wächst exponentiell und findet die Grenze in wenigen Round Trips."
        ],
        "subs": { "cwnd": "10 → 20 → 40 → 80" },
        "metrics": [
          { "label": "Nach 3 RTTs", "value": "80 Segmente" },
          { "label": "Zeit", "value": "150 ms" }
        ],
        "flows": [ "cwnd ×2" ]
      },
      {
        "title": "Die Queue läuft über: halbieren",
        "text": [
          "Bei 80 Segmenten (etwa 19 Mbit/s) überschreitest du mit den anderen den Link. Die Queue des Routers füllt sich und verwirft dein Paket.",
          "TCP deutet den Verlust als Überlast und halbiert cwnd auf 40: <b>Multiplicative Decrease</b>. (Reno halbiert; CUBIC, der Linux-Standard, senkt auf 70 %.)"
        ],
        "subs": { "rtr": "100 Mbit/s · Queue voll", "cwnd": "80 → 40" },
        "metrics": [
          { "label": "Verlust", "value": "1 Paket" },
          { "label": "cwnd", "value": "40" }
        ],
        "flows": [ "Segment", "verworfen" ]
      },
      {
        "title": "Dann um eins pro Round Trip wachsen",
        "text": [
          "Nach einem Verlust tastet sich TCP sanft vor: <b>Additive Increase</b>, ein Segment mehr pro RTT. 40, 41, 42…",
          "Bis 60 dauert es 20 Round Trips, eine volle Sekunde, statt einer einzigen Verdopplung."
        ],
        "subs": { "rtr": "100 Mbit/s · Queue kurz", "cwnd": "40 → 41 → … → 60" },
        "metrics": [
          { "label": "Wachstum", "value": "+1 / RTT" },
          { "label": "40 → 60", "value": "1 s" }
        ],
        "flows": [ "+1", "Daten" ]
      },
      {
        "title": "Das Sägezahnmuster teilt den Link",
        "text": [
          "Um eins rauf, bei Verlust halbieren, wiederholen: cwnd zeichnet einen Sägezahn zwischen etwa 30 und 60 Segmenten, im Schnitt nahe 10 Mbit/s bei 50 ms RTT.",
          "Alle zehn Sender folgen dieser <b>AIMD</b>-Regel, also gleichen sich ihre Anteile ohne Absprache an."
        ],
        "takeaway": "AIMD: +1 pro RTT, bei Verlust halbieren. Viele Sender pendeln sich nahe einem fairen Anteil ein.",
        "subs": { "cwnd": "Sägezahn 30 ↔ 60", "rtr": "100 Mbit/s · geteilt" },
        "metrics": [
          { "label": "Dein Anteil", "value": "≈10 Mbit/s" },
          { "label": "Link-Auslastung", "value": "hoch" }
        ],
        "flows": [ "≈10 Mbit/s", "≈10 je", "100 Mbit/s" ]
      },
      {
        "title": "Zwei Grenzen, die kleinere gewinnt",
        "text": [
          "cwnd schützt das Netzwerk; das rwnd des Empfängers schützt den Empfänger. TCP sendet nicht mehr als das Kleinere: das <b>effektive Fenster</b>.",
          "Meldet der Server nur 30 Segmente, ist dein Fenster 30, auch wenn cwnd 60 ist."
        ],
        "takeaway": "Fenster = min(cwnd, rwnd): Netzwerk und Empfänger haben beide eine Stimme.",
        "subs": { "cwnd": "cwnd 60, rwnd 30 → 30" },
        "callout": "rwnd = 30 Segmente"
      }
    ],
    "quiz": [
      {
        "q": "Das cwnd eines Senders ist 64 Segmente, als er per doppelten ACKs einen Verlust bemerkt. Wie groß ist cwnd mit klassischem AIMD eine RTT nach der Kürzung?",
        "options": [ "33", "1", "65", "128" ],
        "why": "Multiplicative Decrease halbiert auf 32, dann fügt Additive Increase ein Segment pro RTT hinzu: 33."
      },
      {
        "q": "Warum heißt es \"Slow\" Start, wenn es sich jeden Round Trip verdoppelt?",
        "options": [
          "Weil es wirklich langsamer ist als AIMD",
          "Es ist langsam im Vergleich dazu, ein ganzes Fenster auf einmal zu senden, wie es frühes TCP tat",
          "Weil es vor jeder Verdopplung eine Sekunde wartet"
        ],
        "why": "Vor Slow Start feuerten Sender sofort ein volles Fenster ab und verursachten Zusammenbrüche. Klein anzufangen ist im Vergleich \"langsam\", auch wenn das Wachstum exponentiell ist."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: wenn große Queues schaden",
    "summary": "Ein Foto-Upload füllt den übergroßen Puffer eines Heimrouters: Der Upload wird nicht schneller, aber jedes Paket wartet 600 ms und der Videocall zerfällt, bis AQM die Queue kurz hält.",
    "nodes": {
      "lap": { "label": "Laptop", "sub": "lädt 2 GB Fotos hoch" },
      "ph": { "label": "Anas Handy", "sub": "Videocall" },
      "rtr": { "label": "Heimrouter", "sub": "Queue: leer", "tag": "Router" },
      "net": { "label": "Internet", "sub": "Cloud · Gegenstelle" },
      "aqm": { "label": "AQM: CoDel", "sub": "verwirft, wenn Pakete > 5 ms warten" }
    },
    "edges": { "l-r": "Fotos", "p-r": "Call", "r-n": "Uplink 10 Mbit/s" },
    "steps": [
      {
        "title": "Ein ruhiges Netz: 20 ms",
        "text": [
          "Ana ist in einem Videocall über ihren Heimanschluss, der mit 10 Mbit/s hochlädt. Pakete gehen direkt durch die <b>Queue</b> des Routers, weil sie leer ist.",
          "Round Trip Time: 20 ms. Der Call läuft flüssig."
        ],
        "metrics": [
          { "label": "RTT", "value": "20 ms" },
          { "label": "Uplink", "value": "10 Mbit/s" }
        ],
        "flows": [ "Video", "Video" ]
      },
      {
        "title": "Ein Upload füllt den Link",
        "text": [
          "Jemand beginnt, 2 GB Fotos hochzuladen. TCP vergrößert sein Fenster, bis mehr Daten unterwegs sind, als der Uplink tragen kann.",
          "Der Überschuss wartet im Router: Eine <b>stehende Queue</b> entsteht."
        ],
        "subs": { "rtr": "Queue: wächst" },
        "metrics": [
          { "label": "Upload", "value": "10 Mbit/s" }
        ],
        "flows": [ "Fotos", "Fotos" ]
      },
      {
        "title": "Ein riesiger Puffer: 600 ms Warten",
        "text": [
          "Dieser Router kann etwa 725 KB puffern. Bei 10 Mbit/s dauert das Leeren 580 ms, und TCP bremst erst, wenn der Puffer voll ist und ein Paket verworfen wird.",
          "Also bleibt die Queue voll: Die RTT springt von 20 ms auf 600 ms. Das ist <b>Bufferbloat</b>."
        ],
        "subs": { "rtr": "Queue: 725 KB = 580 ms" },
        "metrics": [
          { "label": "RTT", "value": "600 ms" },
          { "label": "Upload", "value": "10 Mbit/s" }
        ],
        "flows": [ "Fotos", "Fotos" ]
      },
      {
        "title": "Der Call wartet hinter den Fotos",
        "text": [
          "Anas Videopakete stellen sich in dieselbe Queue, hinter 580 ms Fotos. Ihre Stimme kommt über eine halbe Sekunde zu spät an, und das Bild friert ein.",
          "Der Upload wurde <b>nicht schneller</b>; der große Puffer hat nur allen Verzögerung gebracht."
        ],
        "subs": { "ph": "Videocall · eingefroren" },
        "metrics": [
          { "label": "Call-Verzögerung", "value": "+580 ms" }
        ],
        "flows": [ "Fotos", "Video", "Video (spät)" ],
        "callout": "\"Hörst du mich? …hallo?\""
      },
      {
        "title": "AQM: früh verwerfen, Queue kurz halten",
        "text": [
          "<b>Active Queue Management</b> verwirft (oder markiert) Pakete, bevor der Puffer voll ist. CoDel greift ein, sobald Pakete länger als 100 ms über 5 ms gewartet haben.",
          "Der Upload bremst etwas, die Queue bleibt ein paar ms tief, und der Call läuft wieder flüssig bei vollem Upload-Tempo."
        ],
        "takeaway": "Eine volle Queue bringt Verzögerung, kein Tempo. Queues kurz halten und früh verwerfen.",
        "subs": { "rtr": "Queue: ~5 ms", "ph": "Videocall · flüssig" },
        "metrics": [
          { "label": "RTT", "value": "~25 ms" },
          { "label": "Upload", "value": "10 Mbit/s" }
        ],
        "flows": [ "Fotos", "Video", "gemischt" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Uplink mit 20 Mbit/s sitzt hinter einem Router, der 2,5 MB Daten in der Queue hält. Wie viel Verzögerung bringt eine volle Queue ungefähr?",
        "options": [ "Etwa 1 Sekunde", "Etwa 125 ms", "Etwa 10 ms", "Keine, der Link ist schnell" ],
        "why": "2,5 MB = 20 Mbit; bei 20 Mbit/s dauert das Leeren 1 s. Jedes Paket in der Schlange wartet so lange."
      },
      {
        "q": "Warum macht ein größerer Router-Puffer den Upload nicht schneller?",
        "options": [
          "Die Link-Rate begrenzt den Durchsatz; zusätzlicher Puffer hält Pakete nur länger fest",
          "Größere Puffer verwerfen mehr Pakete",
          "TCP ignoriert Puffer"
        ],
        "why": "Ist der Link ständig ausgelastet, entspricht der Durchsatz der Link-Rate. Eine tiefere Queue verlängert nur das Warten."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Bandbreite × Verzögerung: warum sich ein schneller Link langsam anfühlen kann",
    "summary": "Ein 1-Gbit/s-Link mit 150 ms Round Trip braucht 18,75 MB unterwegs, um ausgelastet zu sein; ein 64-KB-Fenster nutzt 0,35 % davon, und kleine Übertragungen bestimmen Round Trips, nicht Bandbreite.",
    "nodes": {
      "a": { "label": "Rechenzentrum A", "sub": "198.51.100.0/24", "tag": "Server" },
      "b": { "label": "Rechenzentrum B", "sub": "203.0.113.0/24", "tag": "Server" },
      "fl": { "label": "Daten unterwegs", "sub": "nötig: ?" },
      "ana": { "label": "Ana", "sub": "lädt 50-KB-Seite" },
      "near": { "label": "Naher Server", "sub": "gleiche Seite · 15 ms RTT", "tag": "Server" }
    },
    "edges": { "a-b": "1 Gbit/s", "b-a": "ACKs", "ana-b": "Seite", "ana-n": "Seite" },
    "steps": [
      {
        "title": "Ein schnelles, langes Rohr",
        "text": [
          "Zwei Rechenzentren, ein Ozean dazwischen: 1 Gbit/s zwischen ihnen und 150 ms Round Trip. Stell dir den Link als Rohr vor: Die Bandbreite ist seine Breite, die Verzögerung seine Länge.",
          "Die Datenmenge, die hineinpasst, ist das <b>Bandbreite-Verzögerungs-Produkt</b> (BDP)."
        ],
        "metrics": [
          { "label": "Bandbreite", "value": "1 Gbit/s" },
          { "label": "RTT", "value": "150 ms" }
        ],
        "flows": [ "Daten", "ACK" ]
      },
      {
        "title": "18,75 MB müssen unterwegs sein",
        "text": [
          "Um das Rohr voll zu halten, muss der Sender einen ganzen Round Trip an Daten draußen haben, bevor das erste ACK zurückkommt: 1 Gbit/s × 0,15 s = 150 Mbit = <b>18,75 MB</b>.",
          "Jedes kleinere Fenster lässt das Rohr teilweise leer."
        ],
        "takeaway": "BDP = Bandbreite × RTT: die Bytes, die gleichzeitig unbestätigt sein müssen.",
        "subs": { "fl": "nötig: 18,75 MB" },
        "metrics": [
          { "label": "BDP", "value": "18,75 MB" }
        ],
        "flows": [ "18,75 MB" ]
      },
      {
        "title": "Ein 64-KB-Fenster: 0,35 % des Links",
        "text": [
          "Mit einem altmodischen 64-KB-Fenster stockt der Sender nach 64 KB und wartet 150 ms auf ACKs. 64 KB ÷ 0,15 s ≈ 3,5 Mbit/s.",
          "Das ist ein <b>Long Fat Network</b>: Es braucht Window Scaling und große Socket-Puffer, sonst liegt das Gigabit brach."
        ],
        "subs": { "fl": "64 KB von 18,75 MB" },
        "metrics": [
          { "label": "Durchsatz", "value": "3,5 Mbit/s" },
          { "label": "Link genutzt", "value": "0,35 %" }
        ],
        "flows": [ "64 KB", "ACK" ]
      },
      {
        "title": "Kleine Übertragungen: Latenz gewinnt",
        "text": [
          "Ana lädt eine 50-KB-Seite aus Rechenzentrum B, ebenfalls 150 ms entfernt. 50 KB bei 1 Gbit/s zu senden dauert 0,4 ms, aber TCP-Handshake und Request kosten zwei Round Trips: 300 ms.",
          "Kleine Übertragungen sind <b>latenzgebunden</b>."
        ],
        "subs": { "ana": "50 KB · 300 ms" },
        "metrics": [
          { "label": "50 KB senden", "value": "0,4 ms" },
          { "label": "Round Trips", "value": "300 ms" }
        ],
        "flows": [ "SYN…", "GET" ]
      },
      {
        "title": "Schnellerer Link oder kürzerer Weg?",
        "text": [
          "Upgrade auf 10 Gbit/s, und Ana spart etwa 0,36 ms. Liefere die Seite stattdessen aus 15 ms Entfernung, und sie spart etwa 270 ms.",
          "Große Übertragungen brauchen ein Fenster mindestens so groß wie das BDP; kleine brauchen <b>weniger und kürzere</b> Round Trips."
        ],
        "takeaway": "Große Datenmengen begrenzt Fenster ÷ RTT; kleine Requests die Zahl der Round Trips.",
        "subs": { "fl": "Fenster ≥ 18,75 MB", "ana": "50 KB · 30 ms" },
        "metrics": [
          { "label": "10× Bandbreite", "value": "−0,36 ms" },
          { "label": "10× näher", "value": "−270 ms" }
        ],
        "flows": [ "30 ms", "18,75 MB" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Pfad mit 100 Mbit/s hat 80 ms RTT. Wie groß ist sein Bandbreite-Verzögerungs-Produkt?",
        "options": [ "1 MB", "8 MB", "100 KB", "12,5 MB" ],
        "why": "100 Mbit/s × 0,08 s = 8 Mbit = 1 MB. So viel muss unterwegs sein, damit der Pfad ausgelastet ist."
      },
      {
        "q": "Eine API-Antwort mit 20 KB braucht 400 ms über einen 1-Gbit/s-Link mit 200 ms RTT. Was würde am meisten helfen?",
        "options": [
          "Ein 10-Gbit/s-Link",
          "Ein größeres TCP-Fenster",
          "Eine offene Verbindung wiederverwenden oder ein Server näher am Client"
        ],
        "why": "Die 20 KB selbst brauchen Mikrosekunden zum Senden. Die Zeit sind zwei Round Trips; einen davon zu streichen oder zu verkürzen ist der einzige große Gewinn."
      }
    ]
  }
});
