// Deutsch: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance Vector und Count to Infinity",
    "summary": "Vier Router in einer Reihe teilen ihren Nachbarn \"Ich erreiche X in N Hops\" mit; fällt der Link zu X aus, spielen sich zwei von ihnen veraltete Nachrichten zu, bis der Zähler 16 erreicht.",
    "nodes": {
      "x": { "label": "Netzwerk X", "sub": "10.1.0.0/16" },
      "r1": { "label": "R1", "sub": "X: 1 Hop (direkt)" },
      "r2": { "label": "R2", "sub": "X: ?" },
      "r3": { "label": "R3", "sub": "X: ?" },
      "r4": { "label": "R4", "sub": "X: ?" },
      "rule": { "label": "Split Horizon", "sub": "erzähl einem Nachbarn nie von einer Route, die du von ihm gelernt hast" }
    },
    "edges": { "x-1": "Link" },
    "steps": [
      {
        "title": "Jeder Router kennt nur seine Nachbarn",
        "text": [
          "Vier Router stehen in einer Reihe. R1 ist mit Netzwerk X verkabelt; die anderen haben noch nie davon gehört.",
          "Beim <b>Distance-Vector</b>-Routing (RIP ist der Klassiker) sagt jeder Router seinen Nachbarn regelmäßig: \"Ich erreiche X in N Hops\"."
        ],
        "metrics": [
          { "label": "Update alle", "value": "30 s (RIP)" }
        ]
      },
      {
        "title": "Die Nachricht wandert einen Hop pro Runde",
        "text": [
          "R1 sagt R2 \"X in 1\". R2 zählt einen Hop für sich dazu: \"X in 2, über R1\", und sagt es R3, der es R4 sagt.",
          "Kein Router sieht das ganze Netzwerk. Jeder vertraut der <b>Distanz seines Nachbarn</b> und addiert 1."
        ],
        "subs": { "r2": "X: 2 über R1", "r3": "X: 3 über R2", "r4": "X: 4 über R3" },
        "flows": [ "X in 1", "X in 2", "X in 3" ]
      },
      {
        "title": "Der Link zu X fällt aus",
        "text": [
          "Das Kabel zwischen R1 und X wird durchtrennt. R1 markiert X als unerreichbar.",
          "Doch bevor R1 das melden kann, kommt das reguläre Update von R2: \"X in 2\". R1 ahnt nicht, dass diese Route über R1 selbst läuft, und glaubt es: X in 3, über R2. Eine <b>Routing-Schleife</b> ist geboren."
        ],
        "subs": { "r1": "X: 3 über R2 (falsch)" },
        "flows": [ "X in 2" ],
        "callout": "X ist weg… oh, R2 hat es in 2!"
      },
      {
        "title": "Schlechte Nachrichten schaukeln sich hoch: 3, 4, 5…",
        "text": [
          "R1 sagt R2 \"X in 3\". R2s Route lief über R1, also aktualisiert er: X in 4. R1 hört 4 und geht auf 5, und so weiter.",
          "Pakete für X spielen die ganze Zeit Pingpong zwischen R1 und R2. Das ist <b>Count to Infinity</b>."
        ],
        "subs": { "r1": "X: 5 über R2", "r2": "X: 6 über R1", "r3": "X: 7 über R2", "r4": "X: 8 über R3" },
        "metrics": [
          { "label": "Hop-Zahl", "value": "3 → 4 → 5 …" }
        ],
        "flows": [ "X in 3", "X in 4", "X in 5" ]
      },
      {
        "title": "16 heißt \"unerreichbar\"",
        "text": [
          "RIP stoppt den Anstieg mit einer Obergrenze: 16 Hops gelten als <b>unendlich</b>. Erreicht der Zähler 16, verwerfen endlich alle die Route.",
          "Bei Updates alle 30 Sekunden kann das Minuten dauern. Deshalb taugt RIP auch nur für Netzwerke mit weniger als 16 Hops Durchmesser."
        ],
        "subs": {
          "r1": "X: 16 = unerreichbar",
          "r2": "X: 16 = unerreichbar",
          "r3": "X: 16 = unerreichbar",
          "r4": "X: 16 = unerreichbar"
        },
        "metrics": [
          { "label": "Unendlich (RIP)", "value": "16" },
          { "label": "Bis zur Einigung", "value": "Minuten" }
        ],
        "flows": [ "X in 16", null, null ]
      },
      {
        "title": "Split Horizon stoppt das Pingpong",
        "text": [
          "Die Lösung für diesen Fall: <b>Split Horizon</b>. R2 hat X von R1 gelernt, also kündigt er X nie an R1 zurück an (oder sendet mit Poison Reverse \"X in 16\").",
          "Fällt der Link aus, hört R1 nichts zurück, behält X als unerreichbar, und die schlechte Nachricht fließt in einem Durchgang nach außen."
        ],
        "takeaway": "Distance Vector ist einfach, erfährt schlechte Nachrichten aber langsam; Split Horizon und ein Maximum von 16 halten Schleifen kurz.",
        "subs": { "r1": "X: unerreichbar", "r2": "X: unerreichbar", "r3": "X: unerreichbar", "r4": "X: unerreichbar" },
        "flows": [ "X unerreichbar", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Was schickt ein Router beim Distance-Vector-Routing seinen Nachbarn?",
        "options": [
          "Eine Karte jedes Links im Netzwerk",
          "Seine Liste von Zielen und wie viele Hops er jeweils braucht",
          "Nur die geänderten Routen, geflutet an jeden Router",
          "Die Pakete, die er nicht zustellen konnte"
        ],
        "why": "Jeder Router teilt seine eigene Distanz zu jedem Ziel (seinen \"Vektor\") nur mit direkten Nachbarn."
      },
      {
        "q": "R2 hat seine Route zu X von R1 gelernt. Was sagt R2 mit Split Horizon R1 über X?",
        "options": [
          "Seine volle Distanz zu X",
          "Nichts (oder \"X in 16\" mit Poison Reverse)",
          "R1s eigene Distanz plus eins",
          "Dass X umgezogen ist"
        ],
        "why": "Eine Route an den Router zurück anzukündigen, von dem man sie gelernt hat, lässt die beiden veraltete Nachrichten hin- und herspielen; Split Horizon unterdrückt das."
      }
    ]
  },
  "link-state": {
    "title": "Link State: Jeder bekommt die Karte",
    "summary": "Fünf Router fluten die Kosten ihrer eigenen Links, bis jeder dieselbe Karte hat, dann rechnet jeder Dijkstra; fällt ein Link aus, fluten sie neu und rechnen in Momenten neu.",
    "nodes": {
      "a": { "label": "Router A", "sub": "kennt: B 2, C 5" },
      "b": { "label": "Router B", "sub": "kennt: A, C, D" },
      "c": { "label": "Router C", "sub": "kennt: A, B, E" },
      "d": { "label": "Router D", "sub": "kennt: B, E" },
      "e": { "label": "Router E", "sub": "kennt: C, D" }
    },
    "edges": { "ab": "2", "ac": "5", "bc": "1", "bd": "3", "de": "2", "ce": "6" },
    "steps": [
      {
        "title": "Jeder Router kennt seine eigenen Links",
        "text": [
          "Fünf Router in einem Firmennetz. Jeder Link hat <b>Kosten</b>, vom Admin festgelegt: niedriger heißt schneller oder billiger.",
          "Anfangs kennt jeder Router nur seine eigenen Links. Router A kennt: B mit Kosten 2, C mit Kosten 5."
        ],
        "metrics": [
          { "label": "Router", "value": "5" },
          { "label": "Links", "value": "6" }
        ]
      },
      {
        "title": "Flute deine Links an alle",
        "text": [
          "Jeder Router packt seine Links in ein <b>Link-State Advertisement</b> (LSA) und schickt es seinen Nachbarn, die es unverändert an ihre weitergeben.",
          "As LSA \"A–B 2, A–C 5\" erreicht jeden Router innerhalb von Millisekunden."
        ],
        "flows": [ "LSA von A", null, null, null ]
      },
      {
        "title": "Alle haben dieselbe Karte",
        "text": [
          "Sobald sich das LSA jedes Routers verbreitet hat, halten alle fünf dieselbe <b>Link-State-Datenbank</b>: 5 Router, 6 Links, alle Kosten.",
          "Anders als bei Distance Vector verlässt sich niemand auf die Meinung eines Nachbarn; jeder sieht das ganze Bild."
        ],
        "takeaway": "Link State: Teile Fakten über deine Links und lass jeden selbst rechnen.",
        "subs": {
          "a": "Karte: 5 Router, 6 Links",
          "b": "Karte: 5 Router, 6 Links",
          "c": "Karte: 5 Router, 6 Links",
          "d": "Karte: 5 Router, 6 Links",
          "e": "Karte: 5 Router, 6 Links"
        }
      },
      {
        "title": "Jeder rechnet Dijkstra auf der Karte",
        "text": [
          "Router A führt den <b>Dijkstra-Algorithmus</b> aus: die billigsten Wege von sich aus nach außen wachsen lassen. Nach E: A–B–D–E kostet 2 + 3 + 2 = 7, billiger als A–B–C–E (9) oder A–C–E (11).",
          "A schickt Pakete für E an B. Jeder Router berechnet seinen eigenen Baum auf dieselbe Weise."
        ],
        "subs": { "a": "nach E: über B · Kosten 7" },
        "metrics": [
          { "label": "A → E", "value": "Kosten 7" }
        ],
        "flows": [ "nach E", null, null ]
      },
      {
        "title": "Ein Link fällt aus: neu fluten",
        "text": [
          "Der Link B–D fällt aus. B und D merken es innerhalb einer Sekunde und fluten neue LSAs ohne diesen Link.",
          "Jeder Router aktualisiert seine Karte und rechnet Dijkstra neu. Kein langsames Hin und Her: Die Fakten kommen an, die Rechnung wird wiederholt. Diese schnelle Erholung heißt <b>Konvergenz</b>."
        ],
        "subs": {
          "a": "Karte: 5 Router, 5 Links",
          "b": "Karte: 5 Router, 5 Links",
          "c": "Karte: 5 Router, 5 Links",
          "d": "Karte: 5 Router, 5 Links",
          "e": "Karte: 5 Router, 5 Links"
        },
        "flows": [ "B–D down", null, "B–D down", null ]
      },
      {
        "title": "Ein neuer bester Weg, in Momenten",
        "text": [
          "As neuer kürzester Weg nach E ist A–B–C–E: 2 + 1 + 6 = 9. Der Traffic wechselt, sobald die neuen LSAs ankommen.",
          "So funktioniert <b>OSPF</b> in den meisten Firmen- und ISP-Netzen."
        ],
        "takeaway": "Link-Fakten fluten, kürzeste Wege lokal berechnen, bei Änderung neu fluten: schnell und schleifenfrei, sobald die Karten übereinstimmen.",
        "subs": { "a": "nach E: über B · Kosten 9" },
        "metrics": [
          { "label": "A → E", "value": "Kosten 9" },
          { "label": "Erholung", "value": "meist < 1 s" }
        ],
        "flows": [ "nach E", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Was schickt ein Link-State-Router in seinen Advertisements?",
        "options": [
          "Seine Distanz zu jedem Ziel",
          "Die Kosten jedes seiner eigenen Links, geflutet an jeden Router",
          "Seine volle Routing-Tabelle, nur an Nachbarn",
          "Nur den kürzesten Weg, den er berechnet hat"
        ],
        "why": "Jeder Router beschreibt nur seine eigenen Links; das Fluten bringt das zu allen, und jeder baut die volle Karte und rechnet Dijkstra selbst."
      },
      {
        "q": "Links: A–B 1, B–E 8, A–C 4, C–E 3. Was ist As billigster Weg nach E?",
        "options": [ "A–B–E, Kosten 9", "A–C–E, Kosten 7", "A–B–C–E", "Beide kosten gleich viel" ],
        "why": "A–C–E = 4 + 3 = 7 schlägt A–B–E = 1 + 8 = 9. Dijkstra vergleicht die Gesamtkosten des Weges, nicht den ersten Hop."
      }
    ]
  },
  "bgp": {
    "title": "BGP: wie Netzwerke einander erreichen",
    "summary": "Eine Bank kündigt ihr /24 per BGP an, Anas ISP wählt einen Weg über ein Transitnetz, Mallory zieht den Traffic mit einem spezifischeren /25 weg, und RPKI lässt den ISP es ablehnen.",
    "nodes": {
      "isp": { "label": "Anas ISP", "sub": "AS64500" },
      "tr": { "label": "Transit", "sub": "AS64503" },
      "cl": { "label": "Cloud", "sub": "AS64501" },
      "bank": { "label": "Bank", "sub": "AS64502 · 198.51.100.0/24" },
      "mal": { "label": "Mallory", "sub": "AS64511", "tag": "Angreifer" },
      "roa": { "label": "RPKI-Eintrag (ROA)", "sub": "198.51.100.0/24 · max. /24 · AS64502" }
    },
    "edges": { "b-t": "ankündigen", "m-c": "ankündigen" },
    "steps": [
      {
        "title": "Das Internet ist ein Netz aus Netzen",
        "text": [
          "Jeder ISP, jede Cloud und jede große Firma betreibt ein eigenes Netz, ein <b>autonomes System</b> (AS) mit einer Nummer wie AS64500. Intern routen sie, wie sie wollen.",
          "Untereinander sprechen sie ein Protokoll: BGP. Hier: Anas ISP, ein Transit-Provider, eine Cloud und eine Bank."
        ],
        "metrics": [
          { "label": "ASes im Internet", "value": "~75.000" }
        ]
      },
      {
        "title": "Die Bank kündigt ihren Block an",
        "text": [
          "Die Bank sagt ihrem Nachbarn: \"198.51.100.0/24 ist über mich erreichbar\", mit <b>AS-Pfad</b> <code>64502</code>.",
          "Transit setzt seine eigene Nummer davor und gibt es weiter: <code>64503 64502</code>. Cloud fügt ihre hinzu und sagt es auch dem ISP."
        ],
        "subs": { "isp": "AS64500 · 2 Wege zur Bank" },
        "flows": [ "Pfad 64502", "64503 64502", null, "64501 64503 64502" ]
      },
      {
        "title": "Der ISP wählt einen Weg",
        "text": [
          "Der ISP hat zwei Routen für denselben Block. BGP wendet zuerst <b>Policy</b> an (zum Beispiel: bevorzuge Wege, die Geld einbringen oder weniger kosten), dann den kürzeren AS-Pfad.",
          "Hier ist die Policy neutral, also gewinnt der Pfad mit 2 ASes über Transit. Anas Traffic zur Bank fließt dort entlang."
        ],
        "takeaway": "BGP wählt Wege zuerst nach Policy, dann nach AS-Pfad-Länge, nicht nach Tempo.",
        "subs": { "isp": "AS64500 · über 64503 64502" },
        "flows": [ "Ana → Bank", null ]
      },
      {
        "title": "Mallory kündigt einen spezifischeren Block an",
        "text": [
          "Mallorys Netz, AS64511, kündigt <code>198.51.100.0/25</code> mit Ursprung AS64511 an: die Hälfte des /24 der Bank. Viele Netze verwerfen Routen länger als /24, aber die Cloud filtert ihren Kunden nicht.",
          "Das ist ein <b>Hijack</b>. Eine versehentliche Ankündigung eines verwirrten Netzes (ein Route Leak) richtet denselben Schaden an."
        ],
        "subs": { "isp": "AS64500 · hat /24 und /25" },
        "flows": [ "/25 Pfad 64511", null ]
      },
      {
        "title": "Die spezifischere Route gewinnt",
        "text": [
          "Ana besucht die Bank unter <code>198.51.100.10</code>. Die Router ihres ISPs nutzen <b>Longest-Prefix-Match</b>: Das /25 schlägt das /24, egal wie der AS-Pfad aussieht.",
          "Ihre Pakete gehen an Mallory, die sie verwerfen, lesen oder die Seite fälschen kann."
        ],
        "metrics": [
          { "label": "Traffic zur Bank", "value": "gekapert" }
        ],
        "flows": [ "Ana → Bank?", null ]
      },
      {
        "title": "RPKI: signierter Nachweis, wer ankündigen darf",
        "text": [
          "Die Lösung: Die Bank veröffentlicht eine signierte <b>ROA</b> in RPKI: \"198.51.100.0/24, maximale Länge /24, Ursprung AS64502\".",
          "Der ISP prüft jede Route dagegen. Mallorys /25 hat den falschen Ursprung und ist zu lang: ungültig, abgelehnt. Anas Traffic geht wieder über Transit."
        ],
        "takeaway": "BGP glaubt Ankündigungen; mit RPKI können Netze prüfen, wer ein Präfix ankündigen darf.",
        "subs": { "isp": "AS64500 · /25 abgelehnt (RPKI)" },
        "metrics": [
          { "label": "Mallorys /25", "value": "abgelehnt" }
        ],
        "flows": [ "/25 ungültig", "Ana → Bank", null ]
      }
    ],
    "quiz": [
      {
        "q": "Ein ISP bekommt zwei Routen für dasselbe Präfix: AS-Pfad \"64510 64502\" und \"64509 64507 64502\". Welche wählt BGP ohne besondere Policy?",
        "options": [
          "Die mit mehr ASes, für Redundanz",
          "Den kürzeren AS-Pfad: 64510 64502",
          "Die mit geringerer Latenz, von BGP gemessen",
          "Beide, Traffic 50/50 aufgeteilt"
        ],
        "why": "Nach der Policy (Local Preference) bevorzugt BGP den kürzesten AS-Pfad. Latenz misst es nicht."
      },
      {
        "q": "Warum zieht das /25 eines Angreifers Traffic von einem legitimen /24 weg, selbst mit längerem AS-Pfad?",
        "options": [
          "Router leiten per Longest-Prefix-Match weiter, also gewinnt das spezifischere /25",
          "BGP vertraut immer der neuesten Ankündigung",
          "Das /24 läuft ab, wenn das /25 auftaucht",
          "Längere AS-Pfade werden bevorzugt"
        ],
        "why": "Die Pfadauswahl vergleicht Routen für dasselbe Präfix. Ein /25 ist ein anderes, spezifischeres Präfix, und das Forwarding nimmt immer den längsten Treffer."
      }
    ]
  }
});
