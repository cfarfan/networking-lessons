// Deutsch: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "VPN-Tunnel: ein Paket in einem Paket",
    "summary": "Ana erreicht das Büro-Wiki aus einem Café: Ihr Laptop packt jedes Paket verschlüsselt in ein UDP-Paket an den VPN-Server des Büros, der es drinnen wieder auspackt.",
    "nodes": {
      "ana": { "label": "Anas Laptop", "sub": "Tunnel-IP 10.0.200.5" },
      "cafe": { "label": "Café-WLAN", "sub": "und das Internet" },
      "vpn": { "label": "VPN-Server", "sub": "203.0.113.30" },
      "wiki": { "label": "Büro-Wiki", "sub": "10.0.3.20" },
      "video": { "label": "video.example", "sub": "öffentliche Seite" }
    },
    "edges": { "a-c": "an 10.0.3.20", "v-w": "inneres Paket" },
    "groups": { "office": "Büronetz 10.0.0.0/16" },
    "steps": [
      {
        "title": "Eine private Adresse aus einem öffentlichen Café",
        "text": [
          "Ana arbeitet im Café und braucht das Büro-Wiki unter 10.0.3.20. Das ist eine <b>private Adresse</b>: Sie bedeutet nur innerhalb des Büronetzes etwas.",
          "So abgeschickt kommt das Paket nirgendwo an: Kein Router im Internet trägt Traffic für 10.x-Adressen."
        ],
        "flows": [ "→ 10.0.3.20" ],
        "callout": "Café: keine Route zu 10.0.0.0/16, verworfen"
      },
      {
        "title": "Einpacken: verschlüsseln, dann in ein UDP-Paket",
        "text": [
          "Das VPN des Laptops, hier WireGuard, nimmt das ganze Paket, verschlüsselt es und legt es als Nutzlast in ein neues UDP-Paket an den VPN-Server, 203.0.113.30 Port 51820.",
          "Das ist ein <b>Tunnel</b>: ein Paket in einem Paket. Das Einpacken kostet über IPv4 60 Bytes pro Paket."
        ],
        "labels": { "a-c": "UDP 51820" },
        "metrics": [
          { "label": "Overhead", "value": "+60 Bytes" }
        ],
        "flows": [ "verpackt", "verpackt" ],
        "callout": "außen: → 203.0.113.30 UDP · innen: verschlüsselt"
      },
      {
        "title": "Was das Café sehen kann",
        "text": [
          "Das Café-Netz sieht nur den äußeren Header: UDP von Ana an einen Server. Nicht die Adresse des Wikis, nicht die Seiten, nicht einmal, dass es ein Wiki ist.",
          "Sehen kann es trotzdem <b>Metadaten</b>: wann Ana sendet, wie viel und welchen VPN-Server sie nutzt."
        ],
        "flows": [ "████", "████" ],
        "callout": "Café sieht: UDP → 203.0.113.30 · 1.480 Bytes · ████"
      },
      {
        "title": "Drinnen auspacken, Antwort genauso zurück",
        "text": [
          "Der VPN-Server prüft, dass das Paket von Anas Schlüssel kommt, entschlüsselt es und leitet das innere Paket, 10.0.200.5 → 10.0.3.20, ins Büronetz weiter.",
          "Für das Wiki sieht Ana aus wie jeder Bürorechner. Seine Antwort wird auf dem Weg nach draußen wieder <b>gekapselt</b>."
        ],
        "flows": [ "GET /wiki", "Seite", "verpackt", "verpackt" ]
      },
      {
        "title": "Alles macht den Umweg übers Büro",
        "text": [
          "Mit einem Full Tunnel geht sogar Anas Video Café → Büro → Videoseite → Büro → Café. Dieser <b>Hairpin</b> fügt den Weg zum Büro in beide Richtungen hinzu.",
          "Ein Split Tunnel schickt nur 10.0.0.0/16 durchs VPN und lässt den Rest direkt gehen. Das ist schneller, aber das Büro sieht und filtert diesen Traffic nicht mehr."
        ],
        "takeaway": "Ein VPN packt jedes Paket verschlüsselt in ein anderes Paket an einen Server; Außenstehende sehen nur die Verpackung.",
        "metrics": [
          { "label": "Direkt", "value": "20 ms" },
          { "label": "Übers Büro", "value": "65 ms" }
        ],
        "flows": [ "Video", "Video", "Video" ]
      }
    ],
    "quiz": [
      {
        "q": "Ben nutzt im Hotel ein Full-Tunnel-VPN. Was kann das Hotelnetz trotzdem erfahren?",
        "options": [
          "Die Websites, die er besucht",
          "Die Adresse des VPN-Servers und wie viele Daten er sendet",
          "Seine Passwörter",
          "Gar nichts"
        ],
        "why": "Der äußere Header muss lesbar sein, um zugestellt zu werden, also sind Adresse des VPN-Servers, Zeitpunkte und Größen sichtbar; die inneren Pakete sind verschlüsselt."
      },
      {
        "q": "Warum legt der VPN-Server und nicht der Laptop Anas Paket ins Büronetz?",
        "options": [
          "Weil er im Büronetz steht, wo 10.x-Adressen erreichbar sind",
          "Weil UDP nur einen Hop weit reist",
          "Weil das Café TCP blockiert",
          "Weil das Wiki nur verschlüsselte Pakete annimmt"
        ],
        "why": "Private 10.x-Adressen sind nur von drinnen erreichbar. Der Tunnel trägt das Paket zu einer Maschine drinnen, die es auspackt und weiterleitet."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnets: Mesh-VPNs",
    "summary": "Anas Laptop, ihr Heim-NAS hinter Carrier-Grade NAT und ihr Handy im 4G-Netz bilden ein privates Netzwerk: Ein Koordinationsserver verteilt Schlüssel, und die Geräte verbinden sich direkt oder, wenn nötig, über ein Relay.",
    "nodes": {
      "coord": { "label": "Koordinationsserver", "sub": "Schlüssel und Adressen" },
      "laptop": { "label": "Anas Laptop", "sub": "100.64.0.1 · Café" },
      "nas": { "label": "Heim-NAS", "sub": "100.64.0.2 · CGNAT" },
      "phone": { "label": "Anas Handy", "sub": "100.64.0.3 · im 4G" },
      "relay": { "label": "Relay", "sub": "kann nichts lesen" }
    },
    "edges": { "c-l": "Schlüssel", "c-n": "Schlüssel", "l-n": "direkt UDP", "p-r": "verschlüsselt", "r-n": "verschlüsselt" },
    "steps": [
      {
        "title": "Ein Server verteilt Schlüssel, keinen Traffic",
        "text": [
          "Ana installiert denselben Client auf drei Geräten. Jedes meldet sich bei einem <b>Koordinationsserver</b> an, der ihm eine private Adresse wie 100.64.0.2 und die öffentlichen Schlüssel der anderen gibt.",
          "Mehr tut er nicht. Die Daten selbst trägt er nie."
        ],
        "metrics": [
          { "label": "Geräte", "value": "3" }
        ],
        "flows": [ "Schlüssel", "Schlüssel", "Schlüssel" ]
      },
      {
        "title": "Die eigene Außenadresse erfahren",
        "text": [
          "Das NAS sitzt hinter zwei NAT-Schichten: ihrem Router und dem <b>CGNAT</b> des Providers. Niemand draußen kann eine Verbindung zu ihm öffnen.",
          "Also fragt jedes Gerät einen STUN-Server \"Unter welcher Adresse siehst du mich?\" und meldet diesen Endpunkt dem Koordinationsserver, der ihn mit den anderen teilt."
        ],
        "labels": { "c-l": "Endpunkte", "c-n": "Endpunkte" },
        "flows": [ "mein Endpunkt", "NAS unter 203.0.113.50:62001" ],
        "callout": "von außen gesehen als 203.0.113.50:62001"
      },
      {
        "title": "Hole Punching: beide klopfen gleichzeitig",
        "text": [
          "Laptop und NAS schicken sich im selben Moment UDP-Pakete an den Endpunkt des anderen. Jedes NAT sieht ein ausgehendes Paket und lässt deshalb die passende Antwort herein.",
          "Dieses <b>Hole Punching</b> öffnet einen direkten Weg. Kein Port wurde von Hand geöffnet."
        ],
        "metrics": [
          { "label": "Weg", "value": "direkt" },
          { "label": "Round Trip", "value": "12 ms" }
        ],
        "flows": [ "klopf", "klopf", "hallo" ]
      },
      {
        "title": "Namen funktionieren, und nur die Enden können lesen",
        "text": [
          "Ana öffnet <code>http://nas</code>. Der Client löst Namen innerhalb des Tailnets auf, also bedeutet \"nas\" 100.64.0.2, egal wo sie ist.",
          "Pakete sind mit WireGuard <b>Ende zu Ende</b> verschlüsselt, vom Laptop zum NAS. Der Koordinationsserver sieht sie nie und könnte sie auch nicht lesen."
        ],
        "labels": { "l-n": "WireGuard" },
        "flows": [ "GET /photos", "Fotos" ],
        "callout": "sieht Schlüssel und Endpunkte, nie deine Dateien"
      },
      {
        "title": "Klappt das Punching nicht: Relay",
        "text": [
          "Das 4G-Netz des Handys gibt jedem neuen Ziel einen anderen Außenport, also passen die Klopfzeichen nie zusammen und das Loch lässt sich nicht stanzen.",
          "Der Client weicht auf ein <b>Relay</b> aus. Es leitet die weiterhin verschlüsselten Pakete weiter: langsamer, aber es klappt immer."
        ],
        "takeaway": "Ein Tailnet: zentrale Schlüssel, direkte verschlüsselte Wege durch NAT, ein Relay nur bei Bedarf.",
        "metrics": [
          { "label": "Direkt", "value": "12 ms" },
          { "label": "Über Relay", "value": "45 ms" }
        ],
        "flows": [ "versiegelt", "versiegelt" ]
      }
    ],
    "quiz": [
      {
        "q": "In einem Tailnet kopiert Ben eine 2-GB-Datei vom Laptop auf sein NAS. Wo laufen die Daten der Datei durch?",
        "options": [
          "Durch den Koordinationsserver",
          "Direkt zwischen den beiden Geräten, oder über ein Relay, wenn die NAT-Traversierung scheitert",
          "Durch das CGNAT des Providers, entschlüsselt",
          "Durch einen STUN-Server"
        ],
        "why": "Der Koordinationsserver tauscht nur Schlüssel und Endpunkte aus. Daten gehen verschlüsselt von Gerät zu Gerät, notfalls über ein Relay, das sie nicht lesen kann."
      },
      {
        "q": "Warum senden beim Hole Punching beide Gegenstellen gleichzeitig Pakete?",
        "options": [
          "Um die Bandbreite zu verdoppeln",
          "Weil jedes NAT nur Antworten auf Traffic hereinlässt, der zuerst hinausging",
          "Um Angreifer zu verwirren",
          "Weil UDP einen Three-Way-Handshake braucht"
        ],
        "why": "Ein NAT verwirft ungefragte eingehende Pakete. Zuerst nach außen zu senden lässt das Paket der anderen Seite wie eine Antwort aussehen, also kommt es herein."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward Proxies",
    "summary": "Ein Büro mit 200 Leuten schickt seinen Web-Traffic über einen Proxy, der cacht, filtert, HTTPS per CONNECT tunnelt und HTTPS nur lesen kann, wenn jeder Laptop der eigenen CA des Büros vertraut.",
    "nodes": {
      "staff": { "label": "Büroteam", "sub": "200 Leute" },
      "proxy": { "label": "Forward Proxy", "sub": "handelt fürs Team" },
      "news": { "label": "news.example", "sub": "reines HTTP" },
      "shop": { "label": "shop.example", "sub": "HTTPS" },
      "games": { "label": "games.example", "sub": "per Policy blockiert" },
      "ca": { "label": "Büro-CA", "sub": "auf allen Laptops installiert" },
      "git": { "label": "git.example", "sub": "SSH auf Port 22" }
    },
    "edges": {
      "s-p": "Web-Traffic",
      "p-n": "GET",
      "p-s": "TCP-Tunnel",
      "p-g": "blockiert",
      "ca-p": "signiert falsche Zerts",
      "p-t": "SOCKS5"
    },
    "steps": [
      {
        "title": "Eine Maschine holt für alle",
        "text": [
          "Jeder Browser im Büro schickt seine Requests an einen <b>Forward Proxy</b>. Der Proxy holt die Seite und reicht sie zurück.",
          "Er handelt für die Clients: news.example sieht die Adresse des Proxys, nie die 200 Leute dahinter."
        ],
        "metrics": [
          { "label": "Team", "value": "200" },
          { "label": "Von Seiten gesehene Adr.", "value": "1" }
        ],
        "flows": [ "GET news", "GET", "Seite", "Seite" ]
      },
      {
        "title": "Cache: einmal laden, 200-mal ausliefern",
        "text": [
          "Montagmorgen wollen alle 200 Laptops dasselbe 80-MB-Update. Der Proxy lädt es einmal herunter und behält eine Kopie: ein <b>Cache</b>.",
          "Die anderen 199 Requests werden aus dem Büro bedient, schnell und ohne den Internet-Link zu berühren."
        ],
        "subs": { "proxy": "Cache: update.bin" },
        "metrics": [
          { "label": "Internet-Traffic", "value": "80 MB, nicht 16 GB" }
        ],
        "flows": [ "80 MB, einmal", "aus dem Cache" ]
      },
      {
        "title": "Filtern: manche Seiten sind tabu",
        "text": [
          "Die Büro-Policy blockiert Spieleseiten. Ein Request an games.example verlässt nie das Gebäude; der Proxy antwortet selbst mit <b>403 Forbidden</b>.",
          "Er kann auch protokollieren, wer was angefragt hat, was mit ein Grund ist, warum Firmen einen betreiben."
        ],
        "subs": { "proxy": "Filter + Cache" },
        "flows": [ "GET games", "403" ]
      },
      {
        "title": "HTTPS: CONNECT öffnet einen blinden Tunnel",
        "text": [
          "Für https://shop.example sendet der Browser <code>CONNECT shop.example:443</code>. Der Proxy öffnet eine TCP-Verbindung und kopiert ab da nur noch Bytes in beide Richtungen.",
          "TLS läuft in diesem <b>Tunnel</b>, Ende zu Ende. Der Proxy kennt den Hostnamen, aber nicht die Seiten, den Warenkorb oder das Passwort."
        ],
        "flows": [ "CONNECT :443", "TCP offen", "TLS-Bytes", "TLS-Bytes" ],
        "callout": "sieht: shop.example:443 · nicht: /cart, Passwörter"
      },
      {
        "title": "HTTPS lesen braucht die eigene CA des Büros",
        "text": [
          "Um HTTPS zu prüfen, muss der Proxy TLS selbst beenden und dem Laptop ein selbst erzeugtes Zertifikat für shop.example zeigen.",
          "Das klappt nur, weil die IT auf jedem Laptop eine <b>Büro-CA</b> installiert hat, also wird der Fälschung vertraut. Apps, die ihre Zertifikate pinnen, lehnen sie ab."
        ],
        "subs": { "proxy": "liest HTTPS" },
        "labels": { "p-s": "zweites TLS" },
        "flows": [ "Zert. für shop", "TLS zum Proxy", "neues TLS" ],
        "callout": "Aussteller des Zertifikats: Büro-CA"
      },
      {
        "title": "SOCKS: ein Proxy für jedes TCP",
        "text": [
          "HTTP-Proxies verstehen Web-Requests. Ein <b>SOCKS5</b>-Proxy arbeitet eine Ebene tiefer: Der Client nennt Host und Port, und SOCKS leitet jede TCP-Verbindung dorthin.",
          "So kann Bens <code>git push</code> per SSH an git.example auf Port 22 denselben Ausgang nutzen."
        ],
        "takeaway": "Ein Forward Proxy handelt für Clients: Er cacht, filtert und tunnelt und sieht nur in HTTPS hinein, wenn du seiner CA vertraust.",
        "subs": { "proxy": "handelt fürs Team" },
        "labels": { "s-p": "SOCKS5", "p-s": "TCP-Tunnel" },
        "flows": [ "SOCKS5: git.example:22", "SSH-Bytes" ]
      }
    ],
    "quiz": [
      {
        "q": "Was kann ein Büro-Proxy mit CONNECT (ohne TLS-Interception) protokollieren, wenn Ana https://bank.example/accounts besucht?",
        "options": [
          "Die volle URL /accounts",
          "Nur, dass sie sich mit bank.example auf Port 443 verbunden hat, und wie viele Daten flossen",
          "Ihren Kontostand",
          "Nichts, nicht einmal den Hostnamen"
        ],
        "why": "CONNECT nennt Host und Port, dann versteckt TLS alles im Tunnel: Pfad, Header und Inhalt."
      },
      {
        "q": "Ein Firmen-Proxy liest den HTTPS-Traffic der Mitarbeiter ohne Browserwarnungen. Was muss gelten?",
        "options": [
          "Der Proxy hat die privaten Schlüssel der Seiten",
          "Der eigenen CA der Firma wird auf den Laptops vertraut",
          "Die Seiten nutzen HTTP/1.1",
          "Der Proxy nutzt SOCKS5"
        ],
        "why": "Der Proxy fälscht Zertifikate im Flug; Browser akzeptieren sie nur, weil die Firmen-CA als vertrauenswürdig installiert wurde."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse Proxies",
    "summary": "shop.example betreibt eine Web-App, eine API und eine Admin-App hinter einer öffentlichen Adresse: Ein Reverse Proxy beendet TLS, routet nach Host und Pfad, cacht, begrenzt die Rate und sagt den Apps, wer der Client wirklich ist.",
    "nodes": {
      "ana": { "label": "Anas Browser", "sub": "198.51.100.7" },
      "mallory": { "label": "Mallory", "sub": "900 Requests/s", "tag": "Angreifer" },
      "rp": { "label": "Reverse Proxy", "sub": "203.0.113.10" },
      "web": { "label": "Web-App", "sub": "10.0.1.11" },
      "api": { "label": "API-Service", "sub": "10.0.1.12" },
      "admin": { "label": "Admin-App", "sub": "10.0.1.13" }
    },
    "edges": { "a-r": "HTTPS", "m-r": "Flut", "r-w": "/", "r-a": "/api", "r-d": "admin.shop.example" },
    "steps": [
      {
        "title": "Eine öffentliche Adresse, viele Apps",
        "text": [
          "shop.example sind drei Apps auf privaten 10.0.1.x-Adressen. Das Internet sieht nur eine: 203.0.113.10, einen <b>Reverse Proxy</b>.",
          "Ein Forward Proxy handelt für Clients; dieser hier für die Server. Ana spricht mit ihm und erfährt nie, was dahinter steckt."
        ],
        "metrics": [
          { "label": "Öffentliche IPs", "value": "1" },
          { "label": "Apps dahinter", "value": "3" }
        ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TLS endet am Proxy",
        "text": [
          "Zertifikat und privater Schlüssel für shop.example liegen auf dem Proxy. Er schließt den TLS-Handshake mit Ana ab und entschlüsselt den Request: Er <b>terminiert TLS</b>.",
          "Die Apps müssen nicht mehr jede ihre Zertifikate verwalten; drinnen kann der Proxy reines HTTP sprechen oder eine neue TLS-Verbindung öffnen."
        ],
        "flows": [ "TLS hello", "Zertifikat" ],
        "callout": "Zert.: shop.example, *.shop.example"
      },
      {
        "title": "Nach Host und Pfad routen",
        "text": [
          "Jetzt kann der Proxy den Request lesen, also wählt er die App. <code>/api/cart</code> geht an die API, alles andere unter <code>/</code> an die Web-App.",
          "Requests mit <b>Host</b>: admin.shop.example gehen an die Admin-App, und nur von Büroadressen."
        ],
        "flows": [ "GET /", "GET /api/cart", "Host: admin" ]
      },
      {
        "title": "Cachen, komprimieren, Rate begrenzen",
        "text": [
          "Der Proxy liefert das Logo aus seinem Cache und gzippt Seiten, 120 KB auf 30 KB. Und er setzt ein <b>Rate Limit</b> von 50 Requests pro Sekunde und Adresse durch.",
          "Mallory schickt 900 pro Sekunde. Über dem Limit bekommt sie <code>429 Too Many Requests</code>, und die Apps sehen ihren Traffic nie."
        ],
        "metrics": [
          { "label": "Seitengröße", "value": "120 → 30 KB" },
          { "label": "Limit", "value": "50 / s pro IP" }
        ],
        "flows": [ "Logo (Cache)", "Flut", "429" ]
      },
      {
        "title": "Der App sagen, wer der Client ist",
        "text": [
          "Jeder Request erreicht die API jetzt von der Adresse des Proxys, also würde die App den Proxy protokollieren, nicht Ana. Der Proxy fügt <b>X-Forwarded-For</b> hinzu: 198.51.100.7 (oder den Standard-Header <code>Forwarded</code>).",
          "Dieselbe Box kann Requests auf viele Kopien jeder App verteilen: siehe <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Die Last verteilen</a> in System Design."
        ],
        "takeaway": "Ein Reverse Proxy handelt für Server: eine Adresse, TLS, Routing, Caching und Limits an einem Ort.",
        "flows": [ "GET /api/cart", "+ X-Forwarded-For" ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Eine App hinter einem Reverse Proxy protokolliert jeden Besucher als 10.0.0.2. Was ist die übliche Lösung?",
        "options": [
          "Jeder App eine eigene öffentliche IP geben",
          "Die Client-Adresse aus dem Header X-Forwarded-For (oder Forwarded) lesen, den der Proxy hinzufügt",
          "TLS auf dem Proxy abschalten",
          "Stattdessen einen Forward Proxy nutzen"
        ],
        "why": "Die TCP-Verbindung der App kommt vom Proxy. Der Proxy schreibt die echte Client-Adresse in einen Header, dem die App vertrauen kann, solange nur der Proxy die App erreicht."
      },
      {
        "q": "Welche Aufgabe passt zu einem Reverse Proxy, nicht zu einem Forward Proxy?",
        "options": [
          "Mitarbeiter von Spieleseiten fernhalten",
          "/api an einen Service und / an einen anderen routen",
          "Software-Updates für ein Büro cachen",
          "Verbergen, welche Websites ein Laptop besucht"
        ],
        "why": "Ein Reverse Proxy steht vor Servern und entscheidet, welcher von ihnen einen Request bearbeitet. Die anderen sind Aufgaben auf Client-Seite."
      }
    ]
  }
});
