// Deutsch: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Ports und Sockets",
    "summary": "Auf Anas Laptop laufen gleichzeitig ein Browser, ein Spiel und eine Mail-App: Die IP-Adresse bringt Pakete zum Laptop, die Portnummer jedes zum richtigen Programm.",
    "nodes": {
      "web": { "label": "Browser", "sub": "shop.example" },
      "game": { "label": "Spiel", "sub": "Live-Match" },
      "mail": { "label": "Mail-App", "sub": "prüft Posteingang" },
      "os": { "label": "Netzwerk-Stack", "sub": "eine IP-Adresse", "tag": "Kernel" },
      "shop": { "label": "Webserver", "sub": "203.0.113.10", "tag": "Server" },
      "gsrv": { "label": "Spielserver", "sub": "198.51.100.7", "tag": "Server" },
      "msrv": { "label": "Mailserver", "sub": "203.0.113.25", "tag": "Server" }
    },
    "edges": { "o-s": "TCP", "o-g": "UDP", "o-m": "TCP" },
    "groups": { "lap": "Anas Laptop · 192.0.2.10" },
    "steps": [
      {
        "title": "Drei Programme, eine Adresse",
        "text": [
          "Anas Laptop hat eine IP-Adresse, 192.0.2.10. Gerade reden ein Browser, ein Spiel und eine Mail-App gleichzeitig mit dem Internet.",
          "IP bringt jedes Paket zum Laptop. Aber welches <b>Programm</b> soll welches bekommen?"
        ],
        "metrics": [
          { "label": "IP-Adressen", "value": "1" },
          { "label": "Programme online", "value": "3" }
        ],
        "flows": [ "Paket", "Paket", "Paket" ]
      },
      {
        "title": "Server warten auf bekannten Ports",
        "text": [
          "Ein <b>Port</b> ist eine 16-Bit-Zahl (0–65535), die ein Programm auf einer Maschine benennt. Server lauschen auf vereinbarten Nummern.",
          "HTTPS nutzt 443 und sicheres IMAP für Mail nutzt 993. Der Server dieses Spiels hat einfach 27015 gewählt."
        ],
        "subs": { "shop": "203.0.113.10 :443", "gsrv": "198.51.100.7 :27015", "msrv": "203.0.113.25 :993" },
        "labels": { "o-s": "TCP :443", "o-g": "UDP :27015", "o-m": "TCP :993" },
        "metrics": [
          { "label": "Port-Größe", "value": "16 Bits" },
          { "label": "HTTPS", "value": ":443" }
        ]
      },
      {
        "title": "Jede App bekommt einen temporären Port",
        "text": [
          "Öffnet eine App eine Verbindung, gibt ihr das OS einen freien <b>ephemeren Port</b> aus einem hohen Bereich (49152–65535 nach IANA-Regel).",
          "Der Browser bekommt 51000, das Spiel 51001, die Mail-App 51002. Jedes Paket, das Ana sendet, trägt diese Nummer als Quellport."
        ],
        "subs": { "web": "Port 51000", "game": "Port 51001", "mail": "Port 51002" },
        "flows": [ ":51000", ":51001", ":51002" ]
      },
      {
        "title": "Der Port wählt das Programm",
        "text": [
          "Eine Antwort vom Mailserver kommt an 192.0.2.10, Port 51002. Das OS liest den Port und gibt die Daten nur der Mail-App.",
          "Eingehende Pakete per Port auf Programme zu verteilen heißt <b>Demultiplexing</b>."
        ],
        "takeaway": "IP findet die Maschine; der Port findet das Programm.",
        "flows": [ "an :51002", "neue Mail" ],
        "callout": "Zielport 51002 → Mail-App"
      },
      {
        "title": "Ein Socket und sein 5-Tupel",
        "text": [
          "Das Ende eines Gesprächs auf Seiten des Programms ist ein <b>Socket</b>. Das OS unterscheidet Sockets an fünf Werten: Quell-IP, Quellport, Ziel-IP, Zielport und Protokoll.",
          "Öffne einen zweiten Browser-Tab zum selben Shop, und nur der Quellport unterscheidet sich (51003), was genügt."
        ],
        "takeaway": "Ändere einen der fünf Werte, und es ist eine andere Verbindung.",
        "subs": { "web": "Ports 51000, 51003" },
        "metrics": [
          { "label": "Werte pro Verbindung", "value": "5" }
        ],
        "flows": [ "Tab 1", "Tab 2", ":51000", ":51003" ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "Auf Bens Laptop laufen zwei Videocalls zum selben Server, beide per UDP an Port 3478. Wie hält sein OS die beiden Calls auseinander?",
        "options": [
          "Über den Zielport",
          "Über den Quellport, den jeder Call bekommen hat",
          "Über die IP-Adresse des Servers",
          "Gar nicht: Nur ein Call pro Server funktioniert"
        ],
        "why": "Ziel-IP, Zielport und Protokoll sind gleich, also macht der Quellport die beiden 5-Tupel verschieden."
      },
      {
        "q": "Ein Paket erreicht 192.0.2.10 mit Zielport 993. Was entscheidet, welches Programm es liest?",
        "options": [
          "Der Router vor dem Laptop",
          "Die IP-Adresse",
          "Das OS, das den an Port 993 gebundenen Socket nachschlägt (und den Rest des 5-Tupels)"
        ],
        "why": "Router nutzen nur die IP-Adresse. Ist das Paket auf der Maschine, ordnet das OS den Port (und die anderen Tupel-Werte) einem Socket zu."
      }
    ]
  },
  "udp": {
    "title": "UDP: senden und hoffen",
    "summary": "Anas Sprachanruf und ihr Spiel senden über UDP: kein Handshake, kein erneutes Senden, keine Reihenfolge, und ein verlorenes Paket wird einfach übersprungen, weil ein verspätetes ohnehin nutzlos wäre.",
    "nodes": {
      "ana": { "label": "Anas Handy", "sub": "Sprachanruf" },
      "net": { "label": "Internet", "sub": "Best Effort" },
      "ben": { "label": "Bens Handy", "sub": "spielt Audio ab" },
      "hdr": { "label": "UDP-Header · 8 Bytes", "sub": "Quellport · Zielport · Länge · Prüfsumme" },
      "game": { "label": "Spielserver", "sub": "30 Updates / s", "tag": "Server" }
    },
    "edges": { "a-n": "UDP", "n-b": "UDP", "g-a": "Positionen" },
    "steps": [
      {
        "title": "Kein Handshake: einfach senden",
        "text": [
          "Ana ruft Ben an. Ihr Handy macht aus je 20 ms Ton ein <b>Datagramm</b> und sendet es sofort per UDP.",
          "Kein Setup, keine Verbindung: Schon das erste Paket trägt Sprache."
        ],
        "metrics": [
          { "label": "Pakete", "value": "50 / s" },
          { "label": "Setup-Zeit", "value": "0 ms" }
        ],
        "flows": [ "#1", "#1" ]
      },
      {
        "title": "Ein winziger Header",
        "text": [
          "Der <b>UDP-Header</b> hat nur 8 Bytes: Quellport, Zielport, Länge und Prüfsumme, je 2 Bytes.",
          "Der TCP-Header hat mindestens 20 Bytes. UDP ergänzt IP um Ports und eine Prüfsumme, sonst nichts."
        ],
        "metrics": [
          { "label": "UDP-Header", "value": "8 Bytes" },
          { "label": "TCP-Header", "value": "≥ 20 Bytes" }
        ],
        "flows": [ "8 B + Sprache" ]
      },
      {
        "title": "2 % der Pakete kommen nie an",
        "text": [
          "Das Netzwerk arbeitet nach <b>Best Effort</b>: Es darf Pakete verwerfen. Bei diesem Anruf fehlen 2 %, eins von fünfzig.",
          "UDP merkt es nicht und sendet nicht erneut. Bens App kaschiert jede 20-ms-Lücke, indem sie darüber glättet."
        ],
        "subs": { "ben": "Lücke: 20 ms übersprungen" },
        "metrics": [
          { "label": "Verlust", "value": "2 %" },
          { "label": "Neu gesendet", "value": "0" }
        ],
        "flows": [ "#7", "#8 verloren", "#7" ]
      },
      {
        "title": "Zu spät ist nutzlos",
        "text": [
          "Warum nicht erneut senden? Bens Handy spielt Ton mit nur etwa 60 ms Puffer. Ein erneutes Senden bräuchte einen Round Trip plus Timeout, käme also erst an, nachdem sein Moment schon abgespielt ist.",
          "Bei Live-Audio ist ein Paket, das <b>zu spät</b> kommt, so schlecht wie ein verlorenes."
        ],
        "takeaway": "Wenn alte Daten keinen Wert haben, bringt erneutes Senden nur Verzögerung.",
        "flows": [ "#8 nochmal?" ],
        "callout": "#8 war vor 100 ms fällig: weg damit"
      },
      {
        "title": "Auch keine Reihenfolge: Die App entscheidet",
        "text": [
          "UDP gibt Datagramme der App in der Reihenfolge, in der sie ankommen. Ein Spielserver schickt 30 Positions-Updates pro Sekunde; geht Update 41 verloren, ersetzt es Update 42 nach 33 ms.",
          "Apps, denen es wichtig ist, fügen eigene <b>Sequenznummern</b> hinzu und ignorieren einfach alles, was älter ist als das, was sie haben."
        ],
        "subs": { "ana": "Sprachanruf + Spiel" },
        "metrics": [
          { "label": "Update alle", "value": "33 ms" }
        ],
        "flows": [ "Pos. 41", "Pos. 42" ]
      },
      {
        "title": "Wo UDP gewinnt",
        "text": [
          "UDP passt zu kurzen Fragen und Live-Daten: Eine <b>DNS</b>-Anfrage ist ein Datagramm hin und eins zurück, und die App fragt bei einem Timeout einfach erneut. Sprache, Videocalls und Spiele nutzen es, weil frisch wichtiger ist als vollständig."
        ],
        "takeaway": "UDP: Ports und eine Prüfsumme. Reihenfolge, erneutes Senden und Tempo sind Sache der App.",
        "flows": [ "Sprache", "Sprache", "Pos. 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Live-Sportstream über UDP verliert Frame 900. Der Zuschauer sieht gerade Frame 960. Was sollte der Player tun?",
        "options": [
          "Den Server bitten, Frame 900 erneut zu senden",
          "Pausieren, bis Frame 900 ankommt",
          "Ihn überspringen und die neuesten Frames weiter abspielen",
          "Auf einen größeren UDP-Header wechseln"
        ],
        "why": "Frame 900 liegt schon in der Vergangenheit. Bei Live-Daten kostet eine übersprungene Lücke weniger als das Warten auf ein erneutes Senden."
      },
      {
        "q": "Wie groß ist ein UDP-Header?",
        "options": [ "8 Bytes", "20 Bytes", "40 Bytes" ],
        "why": "Vier Felder zu je 2 Bytes: Quellport, Zielport, Länge, Prüfsumme. TCP braucht mindestens 20 Bytes."
      }
    ]
  },
  "tcp-handshake": {
    "title": "Der Three-Way-Handshake von TCP",
    "summary": "Anas Laptop in Lima öffnet eine TCP-Verbindung zu einem Server in Virginia, 120 ms entfernt: drei Segmente, ein Round Trip, bevor ein einziges Byte Daten fließt.",
    "nodes": {
      "ana": { "label": "Anas Laptop", "sub": "Lima" },
      "srv": { "label": "shop.example", "sub": "Virginia · :443" },
      "tl": { "label": "Zeitleiste", "sub": "t = 0 ms" }
    },
    "edges": { "a-s": "zum Server", "s-a": "zu Ana" },
    "steps": [
      {
        "title": "Lima nach Virginia: 120 ms Round Trip",
        "text": [
          "Ana will eine Seite von einem Server in Virginia. Ein Paket braucht etwa 60 ms pro Richtung, also beträgt eine <b>Round Trip Time</b> (RTT) 120 ms.",
          "TCP sendet keine Daten, bevor sich beide Seiten einig sind, dass eine Verbindung besteht."
        ],
        "metrics": [
          { "label": "RTT", "value": "120 ms" },
          { "label": "Eine Richtung", "value": "60 ms" }
        ]
      },
      {
        "title": "SYN: \"Lass uns reden, ich starte bei 8152\"",
        "text": [
          "Anas Laptop sendet ein <b>SYN</b>-Segment. Es trägt ihre initiale Sequenznummer, einen zufälligen 32-Bit-Wert; hier zur Vereinfachung 8152.",
          "Zufällige Startnummern verhindern, dass verirrte Segmente einer alten Verbindung oder eines blinden Angreifers hineinpassen."
        ],
        "subs": { "tl": "t = 60 ms: SYN kommt an" },
        "labels": { "a-s": "SYN" },
        "flows": [ "SYN seq=8152" ],
        "callout": "SYN, seq = 8152 (Beispiel; echte sind zufällig)"
      },
      {
        "title": "SYN-ACK: \"Angekommen, ich starte bei 30117\"",
        "text": [
          "Der Server antwortet mit einem einzigen <b>SYN-ACK</b>-Segment: seinem eigenen zufälligen Start (hier 30117) und ack = 8153, also \"Ich habe dein SYN, schick als Nächstes Byte 8153\".",
          "Es erreicht Ana 120 ms nach ihrem Start."
        ],
        "subs": { "tl": "t = 120 ms: SYN-ACK kommt an" },
        "labels": { "s-a": "SYN-ACK" },
        "flows": [ "SYN-ACK" ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, und die Daten gleich hinterher",
        "text": [
          "Ana sendet das abschließende <b>ACK</b> (ack = 30118) und kann ihren Request gleich mitschicken. Der Handshake hat eine volle RTT gekostet, bevor Daten flossen.",
          "Der Request kommt bei 180 ms an; das erste Byte der Antwort erreicht Ana bei 240 ms."
        ],
        "takeaway": "Eine neue TCP-Verbindung kostet einen Round Trip vor den Daten.",
        "subs": { "tl": "t = 240 ms: erstes Antwort-Byte" },
        "labels": { "a-s": "ACK + Request", "s-a": "Daten" },
        "metrics": [
          { "label": "Handshake", "value": "120 ms" },
          { "label": "Erstes Antwort-Byte", "value": "240 ms" }
        ],
        "flows": [ "ACK + GET", "Seite" ]
      },
      {
        "title": "Schließen: ein FIN pro Richtung",
        "text": [
          "Ist Ana fertig, sendet jede Seite ein <b>FIN</b> (\"keine Daten mehr von mir\") und die andere bestätigt mit ACK: bis zu vier Segmente, oft drei, wenn ein ACK mit einem FIN mitfährt.",
          "Die Seite, die zuerst geschlossen hat, wartet kurz in TIME-WAIT, damit späte verirrte Segmente aussterben."
        ],
        "takeaway": "Öffnen: SYN, SYN-ACK, ACK. Schließen: ein FIN und ein ACK pro Richtung.",
        "subs": { "tl": "geschlossen · Ana in TIME-WAIT" },
        "labels": { "a-s": "FIN", "s-a": "ACK, FIN" },
        "flows": [ "FIN", "ACK + FIN" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Handy in Madrid öffnet eine frische TCP-Verbindung zu einem Server mit 80 ms Round Trip und sendet direkt nach dem Handshake einen Request. Wann kommt frühestens das erste Byte der Antwort?",
        "options": [ "80 ms", "160 ms", "240 ms", "40 ms" ],
        "why": "Eine RTT für SYN/SYN-ACK, dann eine RTT für Request und Antwort: 2 × 80 ms = 160 ms (ohne Serverzeit)."
      },
      {
        "q": "Warum wählt jede Seite eine zufällige initiale Sequenznummer, statt bei 0 zu beginnen?",
        "options": [
          "Um den Header zu komprimieren",
          "Damit Segmente einer alten Verbindung oder eines blinden Angreifers kaum in die neue passen",
          "Um den Handshake schneller zu machen"
        ],
        "why": "Ein Segment wird nur angenommen, wenn seine Sequenznummer ins erwartete Fenster fällt. Zufällige Startpunkte lassen alte oder gefälschte Segmente fast immer danebenliegen."
      }
    ]
  }
});
