// Deutsch: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Wenn der Server Neuigkeiten hat: Polling, Long Polling, SSE",
    "summary": "Eine Sendungsverfolgung mit 10.000 Zuschauern wechselt vom Fragen alle 5 Sekunden zu einem offenen Stream, in den der Server schreibt.",
    "nodes": {
      "ana": { "label": "Anas Browser", "sub": "verfolgt Bestellung #881" },
      "server": { "label": "Tracking-Server", "sub": "10.000 Zuschauer" },
      "courier": { "label": "Kurier-App", "sub": "jede Minute neue Position" }
    },
    "edges": { "a-s": "GET /status", "s-a": "nichts neu", "c-s": "Position" },
    "steps": [
      {
        "title": "Polling: alle 5 s \"was Neues?\"",
        "text": [
          "Ana verfolgt ihr Paket. Die Seite nutzt <b>Polling</b>: Alle 5 Sekunden schickt sie einen neuen Request und fragt nach dem Status.",
          "Der Kurier bewegt den Pin nur einmal pro Minute, also sagen 11 von 12 Antworten \"nichts neu\". Bei 10.000 Zuschauern sind das 2.000 Requests pro Sekunde, meist verschwendet."
        ],
        "metrics": [
          { "label": "Requests", "value": "2.000 / s" },
          { "label": "Mit Neuem", "value": "1 von 12" }
        ],
        "flows": [ "GET", "nichts neu" ]
      },
      {
        "title": "Neues wartet auf den nächsten Poll",
        "text": [
          "Sendet der Kurier eine Position, kann der Server es Ana nicht sagen. Er muss warten, bis ihr nächster Request ankommt, bis zu 5 s später (im Schnitt 2,5 s).",
          "Polling jede 1 s würde das Warten verkürzen, aber die Last verfünffachen: 10.000 Requests pro Sekunde. Dieser Zielkonflikt ist die <b>Polling-Steuer</b>."
        ],
        "labels": { "s-a": "neue Pos." },
        "metrics": [
          { "label": "Verzögerung", "value": "bis zu 5 s" },
          { "label": "Poll jede 1 s", "value": "10.000 / s" }
        ],
        "flows": [ "Pos.", "GET", "neue Pos." ]
      },
      {
        "title": "Long Polling: den Request offen halten",
        "text": [
          "Beim <b>Long Polling</b> antwortet der Server nicht \"nichts neu\". Er hält den Request offen, bis es Neuigkeiten gibt oder ein Timeout wie 30 s abläuft.",
          "Sobald Ana eine Antwort bekommt, fragt ihre Seite erneut. Neues kommt fast sofort an, und die Requests sinken auf etwa 330 pro Sekunde."
        ],
        "labels": { "a-s": "GET, gehalten" },
        "metrics": [
          { "label": "Requests", "value": "~330 / s" },
          { "label": "Verzögerung", "value": "~0 s" }
        ],
        "flows": [ "GET (gehalten)", "Pos.", "neue Pos." ],
        "callout": "10.000 wartende Requests · Antwort bei Neuem oder nach 30 s"
      },
      {
        "title": "Server-Sent Events: eine Response, die nie endet",
        "text": [
          "Bei <b>Server-Sent Events</b> (SSE) schickt der Browser ein GET, und der Server antwortet mit <code>text/event-stream</code> und schreibt dann weiter.",
          "Jedes Event sind ein paar Textzeilen mit <code>id</code> und <code>data</code>. Ein Request pro Zuschauer, solange die Seite offen ist."
        ],
        "labels": { "a-s": "GET, einmal", "s-a": "Event-Stream" },
        "metrics": [
          { "label": "Requests", "value": "1 pro Zuschauer" },
          { "label": "Offene Streams", "value": "10.000" }
        ],
        "flows": [ "Pos.", "id: 41", "id: 42" ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "Die Verbindung bricht ab: dort weitermachen, wo du warst",
        "text": [
          "Anas Zug fährt in einen Tunnel und der Stream bricht ab. Die EventSource des Browsers verbindet sich ein paar Sekunden später von selbst neu.",
          "Sie sendet <b>Last-Event-ID</b>: 42, also spielt der Server Event 43 nach, das Ana verpasst hat, und macht dann weiter."
        ],
        "takeaway": "Polling fragt, Long Polling wartet, SSE streamt. Für Neuigkeiten vom Server an den Browser ist SSE die einfachste Live-Lösung.",
        "labels": { "a-s": "neu verbinden" },
        "metrics": [
          { "label": "Verpasste Events", "value": "0" }
        ],
        "flows": [ "Last-Event-ID: 42", "id: 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Eine Börsenseite pollt für 6.000 Zuschauer alle 2 s, aber die Kurse ändern sich nur alle 20 s. Wie viele Requests pro Sekunde bringen ungefähr nichts Neues?",
        "options": [ "300", "2.700", "3.000", "6.000" ],
        "why": "6.000 Zuschauer / 2 s = 3.000 Requests pro Sekunde. Nur 1 Poll von 10 sieht eine Änderung, also kommen etwa 2.700 pro Sekunde leer zurück."
      },
      {
        "q": "Ein SSE-Stream bricht nach Event 118 ab. Was lässt den Server vermeiden, Events 119 und 120 zu verlieren?",
        "options": [
          "Der Browser sendet den Body seines letzten GET erneut",
          "Der Browser verbindet sich mit Last-Event-ID: 118 neu",
          "TCP überträgt die verlorenen Events nach dem Neuverbinden erneut",
          "Der Server wechselt zu Long Polling"
        ],
        "why": "EventSource verbindet sich selbst neu und sendet die letzte gesehene id; der Server spielt alles danach nach. Eine neue TCP-Verbindung kann keine Daten der alten erneut übertragen."
      }
    ]
  },
  "websockets": {
    "title": "WebSockets",
    "summary": "Eine Team-Chat-App hält 50.000 Verbindungen in beide Richtungen offen: ein HTTP-Upgrade, dann Frames hin und her, Pings zum Am-Leben-Halten und vorsichtiges Neuverbinden, wenn ein Server ersetzt wird.",
    "nodes": {
      "ben": { "label": "Bens Laptop", "sub": "Chat-Tab offen" },
      "ana": { "label": "Anas Handy", "sub": "selber Kanal" },
      "lb": { "label": "Load Balancer", "sub": "ein Socket, ein Server" },
      "ws1": { "label": "Chat-Server A", "sub": "25.000 offene Sockets" },
      "ws2": { "label": "Chat-Server A'", "sub": "neue Version, leer" }
    },
    "edges": { "b-l": "GET + Upgrade", "a-l": "Socket", "l-1": "selber Socket", "l-2": "neu verbinden" },
    "steps": [
      {
        "title": "Es beginnt als HTTP-Request",
        "text": [
          "Ben öffnet den Chat. Sein Browser schickt ein gewöhnliches GET mit <code>Upgrade: websocket</code> und bittet darum, auf dieser Verbindung das Protokoll zu wechseln.",
          "Der Server stimmt mit <b>101 Switching Protocols</b> zu. Ab jetzt ist die TCP-Verbindung kein HTTP mehr: Sie trägt WebSocket-Frames."
        ],
        "metrics": [
          { "label": "Offene Sockets", "value": "50.000" },
          { "label": "Pro Server", "value": "25.000" }
        ],
        "flows": [ "Upgrade", "Upgrade", "101", "101" ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Jetzt können beide Seiten jederzeit reden",
        "text": [
          "Ben tippt \"Deploy fertig?\". Das reist als ein kleiner <b>Frame</b> mit nur 2–14 Bytes Header, kein neuer Request.",
          "Der Server schiebt es direkt in Anas offenen Socket. Keine Seite muss erst fragen: Der Kanal geht in beide Richtungen."
        ],
        "labels": { "b-l": "Frames" },
        "flows": [ "Frame", "Frame", "Push", "Push" ],
        "callout": "Ben: Deploy fertig?"
      },
      {
        "title": "Stille Sockets werden gekappt, also pingen",
        "text": [
          "Ana liest mit, sagt aber minutenlang nichts. NAT-Boxen und Proxies werfen Verbindungen raus, die untätig wirken, oft nach etwa 60 s, und keine Seite erfährt es.",
          "Also schickt der Server alle 30 s einen <b>Ping</b>-Frame und das Handy antwortet mit einem Pong. Der Traffic hält den Pfad offen und beweist, dass die Gegenseite lebt."
        ],
        "metrics": [
          { "label": "Ping alle", "value": "30 s" },
          { "label": "Idle-Abbruch", "value": "~60 s" }
        ],
        "flows": [ "Ping", "Ping", "Pong", "Pong" ]
      },
      {
        "title": "Jeder Socket hängt an einem Server",
        "text": [
          "Zeit, Server A neu auszurollen. Seine 25.000 Sockets leben auf dieser Maschine; der Load Balancer kann sie nicht auf eine andere verschieben.",
          "Also <b>leert</b> sich A (Drain): Er nimmt keine neuen Sockets mehr an und schickt jedem Client einen Close-Frame (Code 1001, \"going away\"). Eine neue Kopie, A', steht bereit."
        ],
        "subs": { "ws1": "leert sich" },
        "metrics": [
          { "label": "Umzuziehende Clients", "value": "25.000" }
        ],
        "flows": [ "Close 1001", "Close", "Close" ]
      },
      {
        "title": "Neu verbinden mit Backoff und Jitter",
        "text": [
          "Verbinden sich 25.000 Clients in derselben Sekunde neu, wird A' überflutet. Jeder Client wartet zufällig 0–5 s vor dem Neuverbinden und verdoppelt diese Grenze nach jedem Fehlschlag: 10 s, 20 s…",
          "Das ist <b>Exponential Backoff mit Jitter</b>. Die Neuverbindungen verteilen sich und A' füllt sich gleichmäßig."
        ],
        "takeaway": "Langlebige Sockets brauchen Keepalives, sauberes Leeren und Neuverbinden mit Jitter.",
        "subs": { "ws2": "25.000 offene Sockets", "ws1": "leer, kann gestoppt werden" },
        "labels": { "a-l": "neu verbinden", "b-l": "neu verbinden" },
        "metrics": [
          { "label": "Alle auf einmal", "value": "25.000 / s" },
          { "label": "Mit Jitter", "value": "~5.000 / s" }
        ],
        "flows": [ "Retry +0,4 s", "Retry +1,7 s", "Upgrade" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein WebSocket-Chat funktioniert im Büro, aber Handys im Mobilfunknetz bekommen nach einer Minute Stille stillschweigend keine Nachrichten mehr. Was ist die wahrscheinlichste Lösung?",
        "options": [
          "Den Server auf HTTP/2 umstellen",
          "Alle 20–30 s Ping/Pong-Frames senden",
          "Ein größeres TCP-Fenster nutzen",
          "Für jede Nachricht einen neuen Socket öffnen"
        ],
        "why": "Eine Middlebox hat die untätige Verbindung gekappt, ohne einer Seite Bescheid zu geben. Regelmäßige Pings halten sie aktiv und entlarven tote Gegenseiten schnell."
      },
      {
        "q": "Warum fügen Clients ihrer Wartezeit vor dem Neuverbinden zufälligen Jitter hinzu?",
        "options": [
          "Um den WebSocket-Handshake sicherer zu machen",
          "Damit sich Tausende gleichzeitig getrennte Clients nicht alle im selben Augenblick neu verbinden",
          "Weil Browser ein Neuverbinden vor 5 s blockieren",
          "Um die Verbindung an den alten Server zu binden"
        ],
        "why": "Gemeinsam getrennte Clients würden es gemeinsam erneut versuchen. Zufall verteilt die Herde über die Zeit, damit der neue Server nicht umfällt."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Eine Response streamen, und Backpressure",
    "summary": "Ein Server streamt eine 4-GB-Datei an ein Handy, das 2 MB/s liest; ohne Backpressure steigt sein Speicher auf 2 GB, mit bleibt er flach.",
    "nodes": {
      "file": { "label": "Backup-Datei", "sub": "4 GB · Platte 500 MB/s" },
      "app": { "label": "Download-Server", "sub": "Speicher: 50 MB" },
      "buf": { "label": "Socket-Puffer", "sub": "Kernel · ~4 MB" },
      "ana": { "label": "Anas Handy", "sub": "liest 2 MB/s über 4G" }
    },
    "edges": { "f-a": "64 KB lesen", "a-b": "schreiben", "b-p": "Daten", "p-b": "ACKs", "b-a": "voll: warten" },
    "steps": [
      {
        "title": "Den Body Stück für Stück senden",
        "text": [
          "Ana lädt ein 4-GB-Backup herunter. Der Server lädt es nie ganz: Er liest 64 KB, schreibt sie in den Socket, liest das nächste Stück. Das ist <b>Streaming</b>.",
          "HTTP/1.1 nutzt Chunked Transfer, wenn die Größe noch nicht bekannt ist (die Tokens eines KI-Modells); HTTP/2 schickt DATA-Frames. Dieselbe Idee."
        ],
        "metrics": [
          { "label": "Datei", "value": "4 GB" },
          { "label": "Server-Speicher", "value": "50 MB" }
        ],
        "flows": [ "Chunk", "Chunk", "Chunk" ]
      },
      {
        "title": "Der Leser ist 250× langsamer",
        "text": [
          "Die Platte liefert 500 MB/s; Anas Handy über 4G nimmt 2 MB/s. Das <b>Receive Window</b> von TCP sagt dem Server, wie viel das Handy noch annehmen kann.",
          "Bald ist das Fenster voll, und der Socket-Puffer des Kernels, ein paar MB, auch. Daten können nur so schnell raus, wie Ana liest."
        ],
        "subs": { "buf": "Kernel · 4 MB, voll" },
        "metrics": [
          { "label": "Platte", "value": "500 MB/s" },
          { "label": "Handy", "value": "2 MB/s" }
        ],
        "flows": [ "Segment", "Fenster: 0" ]
      },
      {
        "title": "Ignorier es, und der Speicher explodiert",
        "text": [
          "Ein naiver Server liest die Datei trotzdem weiter und legt jeden Chunk, den er nicht senden kann, in eine <b>unbegrenzte Queue</b> im eigenen Speicher.",
          "Vier Sekunden später warten 2 GB im RAM. Zehn langsame Downloads wie Anas, und dem Prozess geht der Speicher aus, er wird beendet."
        ],
        "subs": { "app": "Speicher: 2 GB in Queue" },
        "metrics": [
          { "label": "Server-Speicher", "value": "2 GB" },
          { "label": "10 solche Nutzer", "value": "Speicher voll" }
        ],
        "flows": [ "Chunk", "blockiert" ],
        "callout": "Queue: 32.000 Chunks und es werden mehr"
      },
      {
        "title": "Backpressure: Der volle Puffer sagt \"warte\"",
        "text": [
          "Die Lösung ist <b>Backpressure</b>. Ist der Socket-Puffer voll, blockiert ein Write oder meldet \"jetzt nicht\" (in Node liefert <code>write()</code> false).",
          "Der Server hört darauf: Er hört auf, die Datei zu lesen, bis sich der Puffer leert. Nichts staut sich in seinem Speicher."
        ],
        "subs": { "app": "Speicher: 50 MB, pausiert" },
        "metrics": [
          { "label": "Server-Speicher", "value": "50 MB" }
        ],
        "flows": [ "Pause" ]
      },
      {
        "title": "Der langsamste Leser bestimmt das Tempo",
        "text": [
          "Anas Handy liest, ACKs öffnen das Fenster, der Puffer leert sich und der Server liest die nächsten 64 KB. Die ganze Kette läuft mit 2 MB/s, <b>von Ende zu Ende</b>.",
          "Dieselbe Kette gilt für einen KI-Token-Stream: Ein langsamer Client bremst die Writes des Servers, statt seinen Speicher zu füllen."
        ],
        "takeaway": "Puffere nie ohne Grenze: Ist der Leser langsam, pausiere den Schreiber.",
        "subs": { "app": "Speicher: 50 MB, flach", "buf": "Kernel · ~4 MB" },
        "labels": { "b-a": "geleert: weiter" },
        "metrics": [
          { "label": "Server-Speicher", "value": "50 MB, flach" },
          { "label": "Tempo", "value": "2 MB/s Ende zu Ende" }
        ],
        "flows": [ "Fenster offen", "geleert", "Chunk", "Chunk" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Proxy liest von einem schnellen Backend und schreibt an langsame Clients. Sein Speicher wächst, bis er abstürzt. Was fehlt?",
        "options": [
          "Ein größeres initiales TCP-Fenster",
          "Backpressure: nicht mehr vom Backend lesen, solange der Client-Socket voll ist",
          "Chunked Transfer Encoding",
          "Mehr Worker-Threads"
        ],
        "why": "Der Proxy nimmt weiter Daten an, die er nicht weitergeben kann. Die Leseseite zu pausieren, wenn die Schreibseite voll ist, hält den Speicher begrenzt."
      }
    ]
  }
});
