// Deutsch: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: Request und Response",
    "summary": "Anas Browser fragt shop.example nach /products: Eine Request-Zeile und Header gehen raus, ein Statuscode, Header und ein Body kommen zurück, und eine langsame Antwort hält die nächste auf.",
    "nodes": {
      "br": { "label": "Anas Browser", "sub": "shop.example" },
      "srv": { "label": "shop.example", "sub": "Webserver · :443" },
      "codes": { "label": "Statuscodes", "sub": "2xx ok · 3xx woanders · 4xx Client-Fehler · 5xx Server-Fehler" }
    },
    "edges": { "req": "Request", "res": "Response" },
    "steps": [
      {
        "title": "Der Request: eine Textzeile und Header",
        "text": [
          "HTTP/1.1 ist reiner Text. Der Browser schickt eine <b>Request-Zeile</b> (Methode, Pfad, Version), dann Header wie Host, dann eine leere Zeile.",
          "Ein GET hat keinen Body; ein POST würde einen nach der leeren Zeile tragen."
        ],
        "metrics": [
          { "label": "Methode", "value": "GET" }
        ],
        "flows": [ "GET /products" ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "Die Response: Status, Header, Body",
        "text": [
          "Der Server antwortet mit einer Statuszeile, Headern, einer leeren Zeile und dem <b>Body</b>: hier 18.240 Bytes HTML.",
          "Content-Type sagt, was der Body ist; Content-Length sagt, wo er endet."
        ],
        "metrics": [
          { "label": "Status", "value": "200 OK" },
          { "label": "Body", "value": "18.240 B" }
        ],
        "flows": [ "200 OK" ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Statuscodes erzählen die Geschichte",
        "text": [
          "Der dreistellige <b>Statuscode</b> ist das Erste, was ein Client liest. 301 Moved Permanently kommt mit einem Location-Header, dem man folgen soll; 404 Not Found heißt, diesen Pfad gibt es nicht; 503 Service Unavailable heißt, versuch es später."
        ],
        "metrics": [
          { "label": "301", "value": "umgezogen" },
          { "label": "404", "value": "nicht gefunden" },
          { "label": "503", "value": "nicht verfügbar" }
        ],
        "flows": [ "301", "404", "503" ]
      },
      {
        "title": "Keep-alive: die Verbindung wiederverwenden",
        "text": [
          "Eine TCP-Verbindung zu öffnen kostet einen Round Trip, also hält HTTP/1.1 sie standardmäßig offen: eine <b>persistente Verbindung</b>.",
          "Der nächste Request, GET /logo.png, geht über dieselbe Verbindung, ohne neuen Handshake."
        ],
        "subs": { "br": "1 Verbindung, wiederverwendet" },
        "metrics": [
          { "label": "Gesparte Handshakes", "value": "je 1 RTT" }
        ],
        "flows": [ "GET /logo.png", "200 OK" ]
      },
      {
        "title": "Eine langsame Antwort blockiert die Schlange",
        "text": [
          "Selbst wenn der Browser beide Requests direkt hintereinander schickt (<em>Pipelining</em>), muss HTTP/1.1 der Reihe nach antworten. /products braucht 800 ms zum Bauen, also wartet das Logo dahinter, obwohl es fertig ist.",
          "Das ist <b>Head-of-Line Blocking</b>."
        ],
        "subs": { "srv": "baut /products…" },
        "metrics": [
          { "label": "Logo-Verzögerung", "value": "+800 ms" }
        ],
        "flows": [ "/products", "/logo.png", "products (800 ms)", "Logo wartet" ],
        "callout": "Logo fertig, aber hinter /products festgesteckt"
      },
      {
        "title": "Der Workaround: sechs Verbindungen",
        "text": [
          "Browser umgehen das, indem sie bis zu etwa <b>sechs Verbindungen</b> pro Host öffnen und Requests darauf verteilen.",
          "Das hilft, aber jede Verbindung braucht ihren eigenen Handshake und ihr eigenes Congestion Window."
        ],
        "takeaway": "HTTP/1.1: ein Request nach dem anderen pro Verbindung, also öffnen Browser mehrere.",
        "subs": { "br": "bis zu 6 Verbindungen", "srv": "Webserver · :443" },
        "labels": { "req": "6 Verbindungen" },
        "flows": [ "Verb. 1", "Verb. 2", "Verb. 3", "Antworten" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Client fordert /old-page an und bekommt \"301 Moved Permanently\" mit \"Location: /new-page\". Was sollte er tun?",
        "options": [
          "Eine Fehlerseite zeigen",
          "Stattdessen /new-page anfordern",
          "/old-page später erneut versuchen",
          "Die Verbindung schließen"
        ],
        "why": "3xx-Codes heißen \"schau woanders\"; der Location-Header sagt, wo. Browser folgen ihm automatisch."
      },
      {
        "q": "Zwei Requests gehen über dieselbe HTTP/1.1-Verbindung. Der erste braucht auf dem Server 2 s, der zweite 10 ms. Wann kann die zweite Antwort ankommen?",
        "options": [
          "Nach etwa 10 ms",
          "Erst nachdem die erste Antwort gesendet wurde",
          "Nie; HTTP/1.1 erlaubt einen Request pro Verbindung"
        ],
        "why": "Antworten auf einer HTTP/1.1-Verbindung kommen in Request-Reihenfolge zurück, also wartet die schnelle hinter der langsamen."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Round Trips beim Seitenaufbau zählen",
    "summary": "Ein kalter Aufruf von shop.example bei 100 ms RTT verbraucht 400 ms für DNS, TCP, TLS und den HTML-Request, bevor Inhalt ankommt; ein naher CDN-Edge senkt die Wege für TCP, TLS und HTML von 300 ms auf 30 ms.",
    "nodes": {
      "ana": { "label": "Anas Browser", "sub": "kalt: kein Cache" },
      "dns": { "label": "DNS-Resolver", "sub": "shop.example?", "tag": "DNS" },
      "orig": { "label": "Origin-Server", "sub": "RTT 100 ms", "tag": "Server" },
      "cdn": { "label": "CDN-Edge", "sub": "RTT 10 ms", "tag": "CDN" }
    },
    "edges": { "a-d": "Lookup", "a-o": "zum Origin", "o-a": "zurück", "a-c": "alles" },
    "steps": [
      {
        "title": "Ein kalter Seitenaufbau",
        "text": [
          "Ana öffnet shop.example heute zum ersten Mal. Nichts ist gecacht: keine Adresse, keine Verbindung, keine Schlüssel.",
          "Damit die Rechnung sichtbar bleibt, zählt jeder <b>Round Trip</b> als 100 ms (Beispiel: Der Server ist weit weg)."
        ],
        "metrics": [
          { "label": "RTT", "value": "100 ms" },
          { "label": "Vergangen", "value": "0 ms" }
        ]
      },
      {
        "title": "Round Trip 1: DNS",
        "text": [
          "Zuerst der Name: ein <b>DNS-Lookup</b>, um zu erfahren, dass shop.example unter 203.0.113.10 liegt.",
          "Noch hat sich kein einziges Byte der Seite bewegt."
        ],
        "subs": { "dns": "→ 203.0.113.10" },
        "metrics": [
          { "label": "Round Trips", "value": "1" },
          { "label": "Vergangen", "value": "100 ms" }
        ],
        "flows": [ "A?", "203.0.113.10" ]
      },
      {
        "title": "Round Trip 2: TCP-Handshake",
        "text": [
          "Als Nächstes ein <b>TCP-Handshake</b>: SYN hin, SYN-ACK zurück. Anas ACK kann mit der nächsten Nachricht mitfahren, also kostet es einen Round Trip."
        ],
        "labels": { "a-o": "SYN", "o-a": "SYN-ACK" },
        "metrics": [
          { "label": "Round Trips", "value": "2" },
          { "label": "Vergangen", "value": "200 ms" }
        ],
        "flows": [ "SYN", "SYN-ACK" ]
      },
      {
        "title": "Round Trip 3: TLS 1.3",
        "text": [
          "HTTPS braucht Schlüssel. Ein <b>TLS-1.3</b>-Handshake dauert einen Round Trip: ClientHello hin, ServerHello und Zertifikat zurück. (TLS 1.2 brauchte zwei.)"
        ],
        "subs": { "ana": "TLS bereit" },
        "labels": { "a-o": "ClientHello", "o-a": "ServerHello" },
        "metrics": [
          { "label": "Round Trips", "value": "3" },
          { "label": "Vergangen", "value": "300 ms" }
        ],
        "flows": [ "ClientHello", "ServerHello + Zert." ]
      },
      {
        "title": "Round Trip 4: das HTML, und es kommt noch mehr",
        "text": [
          "Erst jetzt geht GET / raus. Das erste Byte HTML kommt bei 400 ms an: die <b>Time to First Byte</b>.",
          "Das HTML nennt dann CSS, Skripte und Bilder, die mindestens einen weiteren Round Trip kosten, also erscheint Inhalt erst nach 500 ms oder mehr."
        ],
        "labels": { "a-o": "GET", "o-a": "HTML" },
        "metrics": [
          { "label": "Erstes HTML-Byte", "value": "400 ms" },
          { "label": "Gestylte Seite", "value": "500+ ms" }
        ],
        "flows": [ "GET /", "HTML", "CSS, JS…" ]
      },
      {
        "title": "Kürzere Wege: ein CDN-Edge",
        "text": [
          "Ein <b>CDN</b> betreibt Server nahe an den Nutzern. Anas Wege für TCP, TLS und HTML gehen jetzt zu einem Edge in 10 ms Entfernung: 30 ms statt 300, und gecachtes CSS und Bilder kommen vom selben Ort.",
          "Weniger und kürzere Round Trips schlagen ein dickeres Rohr."
        ],
        "takeaway": "Zähl zuerst die Round Trips: DNS, TCP, TLS, HTML. Jeder kostet eine volle RTT.",
        "metrics": [
          { "label": "Origin", "value": "400 ms" },
          { "label": "CDN-Edge", "value": "~130 ms" }
        ],
        "flows": [ "TCP", "TLS", "HTML" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein kalter HTTPS-Aufruf (TLS 1.3) über einen Pfad mit 60 ms RTT, und auch DNS braucht 60 ms. Wann kommt das erste HTML-Byte an, ohne Serverzeit?",
        "options": [ "60 ms", "180 ms", "240 ms", "360 ms" ],
        "why": "Vier Round Trips: DNS, TCP, TLS 1.3 und der HTML-Request. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Welche Änderung verkürzt einen kalten Aufruf für Nutzer weit weg vom Origin am meisten?",
        "options": [
          "Die Bandbreite des Servers verdoppeln",
          "Von einem CDN-Edge nahe den Nutzern ausliefern",
          "Das HTML um 10 % komprimieren"
        ],
        "why": "Handshakes und Requests kosten Round Trips. Ein naher Edge macht jeden kurz; Bandbreite spielt für eine kleine Seite kaum eine Rolle."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: viele Requests auf einer Verbindung",
    "summary": "Eine Produktseite braucht 40 kleine Bilder: HTTP/2 schickt alle 40 Requests auf einmal als Streams über eine TCP-Verbindung, komprimiert wiederholte Header, bremst aber jeden Stream, wenn ein TCP-Paket verloren geht.",
    "nodes": {
      "br": { "label": "Anas Browser", "sub": "braucht 40 Bilder" },
      "srv": { "label": "shop.example", "sub": "HTTP/2-Server" },
      "hp": { "label": "HPACK-Tabelle", "sub": "user-agent, cookie, accept… (einmal gespeichert)" }
    },
    "edges": { "req": "6 Verbindungen", "res": "Bilder" },
    "steps": [
      {
        "title": "HTTP/1.1: 40 Bilder, 7 Runden",
        "text": [
          "Eine Produktseite listet 40 kleine Bilder. Über HTTP/1.1 kann der Browser 6 Requests gleichzeitig unterwegs haben, einen pro Verbindung, also braucht er 7 Runden.",
          "Bei 100 ms RTT sind das etwa 700 ms, die meiste Zeit <b>Warten</b> (Beispiel: winzige Bilder, keine Serverzeit)."
        ],
        "metrics": [
          { "label": "Runden", "value": "7" },
          { "label": "Zeit", "value": "~700 ms" }
        ],
        "flows": [ "6 Requests", "6 Bilder" ]
      },
      {
        "title": "Eine Verbindung, viele Streams",
        "text": [
          "HTTP/2 nutzt eine TCP-Verbindung und gibt jedem Request einen eigenen <b>Stream</b>, nummeriert 1, 3, 5… (ungerade Nummern für den Client).",
          "Alle 40 Requests gehen auf einmal raus, ohne auf eine Antwort zu warten."
        ],
        "subs": { "br": "40 Streams offen" },
        "labels": { "req": "1 Verbindung" },
        "metrics": [
          { "label": "Verbindungen", "value": "1" },
          { "label": "Requests unterwegs", "value": "40" }
        ],
        "flows": [ "Stream 1", "Stream 3", "Stream 5", "… Stream 79" ]
      },
      {
        "title": "Binäre Frames, verschränkt",
        "text": [
          "Alles reist als binäre <b>Frames</b>: HEADERS und DATA, jeweils mit ihrer Stream-Nummer markiert. Der Server verschränkt Frames vieler Bilder auf derselben Verbindung.",
          "Alle 40 kommen in etwa einem Round Trip plus Übertragungszeit an."
        ],
        "subs": { "br": "40 Bilder geladen" },
        "metrics": [
          { "label": "Zeit", "value": "~100 ms + Transfer" }
        ],
        "flows": [ "DATA s1", "DATA s7", "DATA s3", "DATA s5" ]
      },
      {
        "title": "HPACK: wiederholte Header nur einmal senden",
        "text": [
          "Jeder Request wiederholt dieselben Header: user-agent, Cookies, accept. Das können 700 Bytes sein, 40-mal.",
          "<b>HPACK</b> führt an beiden Enden eine Tabelle: Ein schon gesehener Header geht als kurzer Index raus, also schrumpfen die meisten Requests auf ein paar Dutzend Bytes."
        ],
        "metrics": [
          { "label": "Erster Request", "value": "~700 B" },
          { "label": "Spätere", "value": "~30 B" }
        ],
        "flows": [ "700 B (erster)", "~30 B" ]
      },
      {
        "title": "Ein verlorenes Paket bremst jeden Stream",
        "text": [
          "Der Haken: Unter HTTP/2 gibt es immer noch einen TCP-Bytestrom. Geht ein Paket von Bild 4 (Stream 7) verloren, hält TCP jedes Byte danach zurück, bis die Wiederholung ankommt.",
          "Schon angekommene Frames anderer Bilder bleiben unzugestellt: TCP-<b>Head-of-Line Blocking</b>."
        ],
        "takeaway": "HTTP/2 hat Head-of-Line Blocking in HTTP behoben, nicht im TCP darunter.",
        "subs": { "br": "wartet auf 1 Wiederholung" },
        "metrics": [
          { "label": "Blockierte Streams", "value": "alle" },
          { "label": "Extra Warten", "value": "≥ 1 RTT" }
        ],
        "flows": [ "s7 verloren", "s9 wartet", "s11 wartet" ],
        "callout": "TCP: Bytes nach der Lücke warten"
      }
    ],
    "quiz": [
      {
        "q": "Warum kann HTTP/2 40 Requests auf einmal über eine Verbindung schicken, HTTP/1.1 aber nicht?",
        "options": [
          "HTTP/2 nutzt UDP",
          "Jeder Request ist ein eigener Stream, dessen Frames eine Stream-ID tragen, also können Antworten verschränkt werden",
          "HTTP/2-Server sind schneller"
        ],
        "why": "Mit Stream-IDs können beide Seiten Frames vieler Requests auf einer Verbindung mischen und trotzdem auseinanderhalten."
      },
      {
        "q": "Auf einem verlustreichen Mobilfunk-Link schneidet HTTP/2 manchmal schlechter ab als HTTP/1.1 mit 6 Verbindungen. Warum?",
        "options": [
          "HPACK geht bei Verlust kaputt",
          "Ein verlorenes Paket blockiert alle Streams auf der einen TCP-Verbindung; bei 6 Verbindungen blockiert es nur eine",
          "HTTP/2 schaltet Retransmission ab"
        ],
        "why": "TCP liefert Bytes in Reihenfolge. Läuft alles über eine Verbindung, bremst ein einziger Verlust jeden Stream."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 und QUIC",
    "summary": "Anas Handy lädt shop.example über QUIC: ein Round Trip zum Verbinden (null bei Wiederaufnahme), ein verlorenes Paket verzögert nur seinen eigenen Stream, und die Verbindung übersteht den Wechsel vom Café-WLAN zu 4G.",
    "nodes": {
      "ph": { "label": "Anas Handy", "sub": "HTTP/3" },
      "wifi": { "label": "Café-WLAN", "sub": "Handy ist 192.0.2.44", "tag": "Netzwerk" },
      "lte": { "label": "4G-Netz", "sub": "Handy ist 198.51.100.77", "tag": "Netzwerk" },
      "srv": { "label": "shop.example", "sub": "QUIC · UDP 443" }
    },
    "edges": { "p-w": "UDP", "w-s": "UDP", "p-l": "UDP", "l-s": "UDP" },
    "steps": [
      {
        "title": "QUIC: Transport, neu gebaut auf UDP",
        "text": [
          "<b>QUIC</b> läuft über UDP-Port 443 und erledigt die Transportarbeit selbst: zuverlässige Zustellung, Streams und Congestion Control, alles verschlüsselt. HTTP/3 ist HTTP obendrauf.",
          "Weil es auf UDP aufbaut, konnte es in Apps und Browsern ausgeliefert werden, ohne jeden Router und Kernel zu ändern."
        ],
        "metrics": [
          { "label": "Läuft auf", "value": "UDP 443" },
          { "label": "Verschlüsselt", "value": "immer" }
        ],
        "flows": [ "QUIC", "QUIC" ]
      },
      {
        "title": "Ein Handshake statt zwei",
        "text": [
          "TCP + TLS 1.3 braucht zwei Round Trips vor einem Request: einen für TCP, einen für TLS. QUIC trägt die TLS-1.3-Nachrichten in seinem eigenen Handshake, also kosten Verbindung und Schlüssel <b>einen Round Trip</b>."
        ],
        "metrics": [
          { "label": "TCP + TLS 1.3", "value": "2 RTT" },
          { "label": "QUIC", "value": "1 RTT" }
        ],
        "flows": [ "Initial + ClientHello", "Initial + ClientHello", "ServerHello" ]
      },
      {
        "title": "0-RTT beim nächsten Besuch",
        "text": [
          "Ana war gestern schon da, also hat ihr Handy ein Resumption Ticket behalten. Es schickt das GET gleich im allerersten Paket: <b>0-RTT</b>.",
          "Der Haken: Ein Angreifer könnte diese frühen Daten wiederholen, also nehmen Server sie nur für sichere Requests wie GET an."
        ],
        "subs": { "ph": "fortgesetzt · 0-RTT" },
        "metrics": [
          { "label": "Warten vor Request", "value": "0 RTT" }
        ],
        "flows": [ "hello + GET", "hello + GET", "Seite" ]
      },
      {
        "title": "Ein Verlust bremst nur seinen eigenen Stream",
        "text": [
          "Die Seite holt CSS auf Stream 0, ein Skript auf Stream 4 und ein Bild auf Stream 8. Ein Paket des Bildes geht verloren.",
          "QUIC nummeriert und wiederholt pro Stream, also werden Stream 0 und 4 sofort zugestellt: Jeder Stream ist <b>unabhängig</b>. Nur das Bild wartet."
        ],
        "subs": { "ph": "CSS ✓ JS ✓ Bild…" },
        "metrics": [
          { "label": "Blockierte Streams", "value": "1 von 3" }
        ],
        "flows": [ "Stream 0", "Stream 4", "Stream 8 verloren", "CSS, JS ✓" ]
      },
      {
        "title": "Raus aus dem Café: Die Verbindung überlebt",
        "text": [
          "Ana geht hinaus; ihr Handy wechselt zu 4G und bekommt eine neue IP-Adresse. Eine TCP-Verbindung, an alte Adresse und Port gebunden, würde abbrechen.",
          "QUIC-Pakete tragen eine <b>Connection ID</b>, also macht der Server nach einer kurzen Prüfung des neuen Pfads auf derselben Verbindung weiter."
        ],
        "takeaway": "QUIC: 1-RTT-Aufbau, Verlustbehandlung pro Stream, Verbindungen, die einen Netzwechsel überleben.",
        "subs": { "wifi": "außer Reichweite", "ph": "selbe Verbindung" },
        "metrics": [
          { "label": "Neue IP", "value": "198.51.100.77" },
          { "label": "Neu verbinden", "value": "nicht nötig" }
        ],
        "flows": [ "Conn-ID 7f3a", "Conn-ID 7f3a" ]
      }
    ],
    "quiz": [
      {
        "q": "Wie lange dauert es über einen Pfad mit 100 ms RTT, bis der erste HTTP-Request auf einer brandneuen Verbindung gesendet werden kann?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "Beide: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "TCP braucht einen Round Trip und TLS 1.3 einen weiteren. QUIC fasst sie zu einem zusammen. 0-RTT gilt nur beim Fortsetzen einer früheren Sitzung."
      },
      {
        "q": "Warum übersteht eine QUIC-Verbindung den Wechsel von WLAN zu 4G, eine TCP-Verbindung aber nicht?",
        "options": [
          "QUIC-Pakete tragen eine Connection ID, statt sich auf das IP/Port-Tupel zu verlassen",
          "Das 4G-Netz leitet die alte IP weiter",
          "QUIC verbindet sich so schnell neu, dass es keiner merkt"
        ],
        "why": "TCP erkennt eine Verbindung an Adressen und Ports, die sich ändern. QUIC findet die Verbindung über ihre ID und prüft den neuen Pfad."
      }
    ]
  }
});
