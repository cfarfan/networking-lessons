// Deutsch: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Was passiert, wenn du eine URL öffnest",
    "summary": "Ana öffnet shop.example im Café-WLAN: ein DNS-Lookup, ein TCP-Handshake, ein TLS-Handshake und ein HTTP-Request, jeder eine Runde Pakete über dieselben wenigen Hops.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "Café-WLAN" },
      "router": { "label": "Café-Router", "sub": "WLAN zu Kabel" },
      "isp": { "label": "ISP", "sub": "Provider" },
      "dns": { "label": "DNS-Resolver", "sub": "Namen → Adressen" },
      "shop": { "label": "shop.example", "sub": "Webserver" }
    },
    "edges": { "a-r": "WLAN", "r-i": "Kabel", "i-s": "Internet", "i-d": "Lookup" },
    "steps": [
      {
        "title": "Ein Klick, viele Pakete",
        "text": [
          "Ana sitzt in einem Café und tippt <code>shop.example</code>. Die Seite kommt einen Bruchteil einer Sekunde später an.",
          "Unter der Haube sendet ihr Laptop kleine Datenstücke, sogenannte <b>Pakete</b>. Jedes hüpft von ihrem Laptop zum Café-Router, zum ISP, quer durchs Internet bis zum Shop."
        ],
        "metrics": [
          { "label": "Hops zum Shop", "value": "3 Links" }
        ],
        "flows": [ "Paket", "Paket", "Paket" ]
      },
      {
        "title": "Zuerst: Welche Adresse hat shop.example?",
        "text": [
          "Pakete tragen Nummern, keine Namen. Also fragt der Laptop zuerst einen <b>DNS-Resolver</b>: \"Was ist die Adresse von shop.example?\"",
          "Der Resolver hat sie im Cache und antwortet <code>203.0.113.10</code>. Eine kleine Frage, eine kleine Antwort: etwa 20 ms."
        ],
        "subs": { "ana": "hat die Adresse" },
        "metrics": [
          { "label": "DNS", "value": "20 ms" },
          { "label": "Bisher", "value": "20 ms" }
        ],
        "flows": [ "shop.example?", null, null, "203.0.113.10", null, null ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Dann: eine Verbindung öffnen (TCP)",
        "text": [
          "Jetzt weiß der Laptop, wohin. Er öffnet eine <b>TCP-Verbindung</b> mit einem Handshake: SYN hin, SYN-ACK zurück, dann ein ACK, das direkt vor der nächsten Nachricht losgeht.",
          "Das kostet einen Round Trip, kurz RTT: 40 ms vom Café zum Shop und zurück."
        ],
        "metrics": [
          { "label": "TCP-Handshake", "value": "1 RTT · 40 ms" },
          { "label": "Bisher", "value": "60 ms" }
        ],
        "flows": [ "SYN", null, null, "SYN-ACK", null, null ]
      },
      {
        "title": "Dann: Verschlüsselung aushandeln (TLS)",
        "text": [
          "Der Shop nutzt HTTPS, also führen beide Seiten einen <b>TLS-Handshake</b> durch: Sie prüfen das Zertifikat des Shops und einigen sich auf Schlüssel.",
          "Mit TLS 1.3 ist das ein weiterer Round Trip: noch einmal 40 ms, bevor Seitendaten fließen."
        ],
        "subs": { "shop": "TLS bereit" },
        "metrics": [
          { "label": "TLS 1.3", "value": "1 RTT · 40 ms" },
          { "label": "Bisher", "value": "100 ms" }
        ],
        "flows": [ "ClientHello", null, null, "ServerHello + Zert.", null, null ]
      },
      {
        "title": "Endlich: die Seite anfordern (HTTP)",
        "text": [
          "Erst jetzt sendet der Browser den <b>HTTP-Request</b>: <code>GET /</code>. Der Shop baut die Seite und schickt sie in einem Strom von Paketen zurück.",
          "Serverzeit plus Übertragung: etwa 120 ms."
        ],
        "subs": { "ana": "Seite geladen" },
        "metrics": [
          { "label": "HTTP", "value": "120 ms" },
          { "label": "Gesamt", "value": "220 ms" }
        ],
        "flows": [ "GET /", null, null, "200 OK + HTML", null, null ]
      },
      {
        "title": "Vier Runden, eine Kette",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Fast die Hälfte des Wartens, 100 von 220 ms, sind <b>Round Trips</b>, bevor die Seite überhaupt beginnt.",
          "Dieser Kurs öffnet jedes Teil: die Links, die Router, die Adressen und die Protokolle darüber."
        ],
        "takeaway": "Eine URL öffnen = DNS-Lookup → TCP-Handshake → TLS-Handshake → HTTP-Request, alles als Pakete über dieselben Hops.",
        "metrics": [
          { "label": "Setup (DNS+TCP+TLS)", "value": "100 ms" },
          { "label": "Gesamt", "value": "220 ms" }
        ],
        "flows": [ "Pakete", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Anas Round Trip zu einem weit entfernten Shop dauert 150 ms statt 40 ms. Welcher Teil des Seitenaufbaus wächst am meisten?",
        "options": [
          "Nur der DNS-Lookup",
          "Alles, was einen Round Trip braucht: TCP, TLS und HTTP",
          "Nichts: Round Trips hängen nicht von der Entfernung ab",
          "Nur die Zeit, die der Server zum Bauen der Seite braucht"
        ],
        "why": "Jeder Handshake und der Request selbst kosten mindestens einen Round Trip, also zahlst du eine längere RTT in jeder Runde erneut."
      },
      {
        "q": "Warum spricht der Laptop mit einem DNS-Resolver, bevor er shop.example kontaktiert?",
        "options": [
          "Um das Zertifikat des Shops zu prüfen",
          "Um die IP-Adresse des Shops zu finden, denn Pakete werden per Nummer adressiert",
          "Um die TCP-Verbindung schneller zu öffnen"
        ],
        "why": "Router leiten Pakete nach IP-Adresse weiter. DNS macht aus dem Namen zuerst diese Adresse."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Schichten: Jede Schicht fügt ihren eigenen Header hinzu",
    "summary": "Anas HTTP-Request bekommt einen TCP-Header, einen IP-Header und einen Frame drumherum; jeder Router tauscht nur den äußeren Frame.",
    "nodes": {
      "app": { "label": "Anwendung", "sub": "Browser · HTTP" },
      "tcp": { "label": "Transport", "sub": "TCP · Ports" },
      "ip": { "label": "Netzwerk", "sub": "IP · Adressen" },
      "link": { "label": "Link", "sub": "WLAN / Ethernet" },
      "hana": { "label": "Ana", "sub": "Laptop" },
      "r1": { "label": "Router A", "sub": "WLAN → Glasfaser" },
      "r2": { "label": "Router B", "sub": "nächster Hop" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10" },
      "eth": { "label": "Frame-Hdr", "sub": "14 B", "tag": "Link" },
      "iph": { "label": "IP-Hdr", "sub": "20 B", "tag": "Netzwerk" },
      "tcph": { "label": "TCP-Hdr", "sub": "20 B", "tag": "Transport" },
      "data": { "label": "GET /", "sub": "HTTP · 400 B", "tag": "Daten" },
      "fcs": { "label": "FCS", "sub": "4 B", "tag": "Link" }
    },
    "edges": {
      "app-data": "schreibt",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "WLAN",
      "r1-r2": "Glasfaser",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "Der Browser schreibt einen Request",
        "text": [
          "Anas Browser will die Startseite des Shops. Er schreibt einen 400 Byte großen HTTP-Request: <code>GET /</code> plus ein paar Header.",
          "Den Browser interessiert nur dieser Text. Ihn ans Ziel zu bringen ist die Aufgabe der <b>Schichten</b> darunter."
        ],
        "metrics": [
          { "label": "Größe", "value": "400 B" }
        ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TCP fügt Ports hinzu",
        "text": [
          "Die Transportschicht setzt einen 20 Byte großen <b>TCP-Header</b> davor: Quellport 51000, Zielport 443, dazu Sequenznummern, damit verlorene Daten erneut gesendet werden können.",
          "Den HTTP-Text liest sie nicht. Sie packt ihn nur ein."
        ],
        "metrics": [
          { "label": "Größe", "value": "420 B" }
        ],
        "flows": [ "Daten", "+20 B" ],
        "callout": "Port 51000 → 443"
      },
      {
        "title": "IP fügt Adressen hinzu",
        "text": [
          "Die Netzwerkschicht fügt einen 20 Byte großen <b>IP-Header</b> hinzu: wer es gesendet hat, wohin es geht (203.0.113.10) und einen Hop-Zähler (TTL).",
          "Header + Inhalt sind jetzt ein IP-Paket. Router lesen diesen Header, um den nächsten Hop zu wählen."
        ],
        "metrics": [
          { "label": "Größe", "value": "440 B" }
        ],
        "flows": [ "Segment", "+20 B" ],
        "callout": "an 203.0.113.10 · TTL 64"
      },
      {
        "title": "Der Link packt es in einen Frame",
        "text": [
          "Zuletzt steckt die Link-Schicht das Paket in einen <b>Frame</b>: vorne ein Header mit der Hardware-Adresse des nächsten Geräts, am Ende eine 4 Byte große Prüfsumme (FCS).",
          "Hier mit den Größen von Ethernet: 14 + 4 Bytes. Genau das geht tatsächlich durch die Luft oder das Kabel."
        ],
        "takeaway": "Jede Schicht packt ein, was sie von oben bekommt, und schaut nie hinein.",
        "metrics": [
          { "label": "Auf der Leitung", "value": "458 B" },
          { "label": "Header", "value": "58 B" }
        ],
        "flows": [ "Paket", "+18 B" ]
      },
      {
        "title": "Jeder Router tauscht nur den Frame",
        "text": [
          "Ein Frame lebt nur für einen Link. Router A nimmt den WLAN-Frame ab, liest den IP-Header und steckt dasselbe Paket in einen neuen Frame für die Glasfaser.",
          "IP- und TCP-Header reisen den ganzen Weg mit; nur die TTL sinkt an jedem Router um eins. Das ist <b>Kapselung</b>."
        ],
        "subs": { "eth": "neu pro Link", "iph": "TTL 64 → 63" },
        "metrics": [
          { "label": "Frame", "value": "ersetzt" },
          { "label": "IP-Paket", "value": "bleibt" }
        ],
        "flows": [ "WLAN-Frame", "neuer Frame" ]
      },
      {
        "title": "Die Grenze von 1.500 Bytes",
        "text": [
          "Ethernet trägt höchstens 1.500 Bytes Paket pro Frame: die <b>MTU</b>. IP- und TCP-Header belegen 40 davon.",
          "Ein Paket in voller Größe fasst also höchstens 1.460 Bytes Seitendaten. Ein 1-MB-Foto braucht etwa 700 Pakete."
        ],
        "takeaway": "Daten in TCP in IP in einem Frame; Router schreiben den Frame neu, das Paket reist von Ende zu Ende.",
        "subs": { "data": "bis 1.460 B" },
        "metrics": [
          { "label": "MTU", "value": "1.500 B" },
          { "label": "Max. Daten", "value": "1.460 B" },
          { "label": "Header-Anteil", "value": "2,7 %" }
        ],
        "flows": [ "volles Paket", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Paket passiert 6 Router zwischen Ana und dem Shop. Wie oft wird die IP-Zieladresse neu geschrieben?",
        "options": [
          "6-mal, einmal pro Router",
          "Nie; nur der Frame (Link-Header) wird an jedem Hop ersetzt",
          "Zweimal: am ersten und am letzten Router",
          "Nur wenn der Link von WLAN auf Glasfaser wechselt"
        ],
        "why": "Router entfernen den Frame der Link-Schicht und bauen ihn neu, aber das IP-Ziel bleibt von Ende zu Ende gleich (nur die TTL ändert sich). NAT ist die Ausnahme, dazu später mehr."
      },
      {
        "q": "Wie viele TCP-Daten passen bei einer MTU von 1.500 Bytes in ein Paket, wenn IP- und TCP-Header je 20 Bytes groß sind?",
        "options": [ "1.500 Bytes", "1.480 Bytes", "1.460 Bytes", "1.442 Bytes" ],
        "why": "Die MTU zählt das IP-Paket: 1.500 − 20 (IP) − 20 (TCP) = 1.460 Bytes. Ethernet-Header und FCS liegen außerhalb der MTU."
      }
    ]
  }
});
