// Deutsch: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping und traceroute",
    "summary": "Von Lima aus prüft Ana mit ping, ob ein Server in Virginia antwortet, kartiert dann mit traceroute die 9 Hops dazwischen und lernt, dass * * * kein Ausfall ist.",
    "nodes": {
      "ana": { "label": "Anas Laptop", "sub": "Lima" },
      "h1": { "label": "Heimrouter", "sub": "Hop 1" },
      "isp": { "label": "ISP, Lima", "sub": "Hops 2–4" },
      "mia": { "label": "Miami", "sub": "Hops 5–7" },
      "srv": { "label": "shop.example", "sub": "Hop 9 · Virginia" }
    },
    "edges": { "e3": "Unterseekabel" },
    "steps": [
      {
        "title": "ping: Bist du da, und wie weit weg?",
        "text": [
          "<code>ping shop.example</code> schickt einen ICMP <b>Echo Request</b>; der Server antwortet mit einem Echo Reply. Die Zeit dazwischen ist die Round Trip Time.",
          "Vier Antworten, je 118 ms, keine verloren: Der Server ist erreichbar. Über den Weg dazwischen sagt ping nichts."
        ],
        "metrics": [
          { "label": "RTT", "value": "118 ms" },
          { "label": "Verlust", "value": "0 %" }
        ],
        "flows": [ "Echo", "Echo", "Echo", "Echo", "Reply", "Reply", "Reply", "Reply" ]
      },
      {
        "title": "TTL 1: Der erste Router verrät sich",
        "text": [
          "Jedes Paket trägt eine <b>TTL</b> (Time to Live). Jeder Router senkt sie um eins und verwirft das Paket bei null, wobei er ein ICMP Time Exceeded zurückschickt.",
          "traceroute schickt seine erste Probe mit TTL 1. Der Heimrouter verwirft sie und antwortet, womit er sich verrät: Hop 1, 1 ms."
        ],
        "subs": { "h1": "Hop 1 · 1 ms" },
        "flows": [ "TTL 1", "Time Exceeded" ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: jedes Mal einen Hop weiter",
        "text": [
          "Die nächsten Probes gehen mit TTL 2, dann 3 und so weiter raus. Jede stirbt einen Router weiter, und dieser Router meldet sich zurück.",
          "TTL 5 erreicht Miami. Die Zeit springt von 8 ms auf 85 ms: Das ist das <b>Unterseekabel</b> von Peru, Tausende Kilometer Glasfaser."
        ],
        "subs": { "isp": "Hops 2–4 · 8 ms", "mia": "Hops 5–7 · 85 ms" },
        "metrics": [
          { "label": "Lima", "value": "8 ms" },
          { "label": "Miami", "value": "85 ms" }
        ],
        "flows": [ "TTL 5", "TTL 4", "TTL 1", "Time Exceeded" ]
      },
      {
        "title": "* * * heißt \"keine Antwort\", nicht \"down\"",
        "text": [
          "Hop 7 zeigt <code>* * *</code>: Keine seiner drei Probes bekam eine Antwort. Viele Router begrenzen oder ignorieren diese ICMP-Nachrichten, um sich zu schützen.",
          "Hops 8 und 9 antworten, also läuft der Traffic eindeutig durch Hop 7. Ein <b>stummer Hop</b> ist nur ein Problem, wenn auch jeder Hop danach stumm ist."
        ],
        "flows": [ "TTL 7", "TTL 8 → 9" ],
        "callout": "Hop 7: * * *  ·  Hop 8: 112 ms"
      },
      {
        "title": "Der ganze Weg, Hop für Hop",
        "text": [
          "Die Probe mit TTL 9 erreicht den Server selbst, der antwortet. traceroute hört auf: 9 Hops, 118 ms.",
          "Jetzt weißt du, wohin die Zeit geht: 8 ms in Peru, etwa 54 ms auf dem Kabel, der Rest quer durch die USA. Lies einen <b>Traceroute</b> auf Sprünge, die hoch bleiben, nicht auf einzelne langsame Hops."
        ],
        "takeaway": "ping: Läuft es und wie weit? traceroute: Welche Router liegen dazwischen, und wo geht die Zeit hin?",
        "subs": { "srv": "Hop 9 · 118 ms" },
        "metrics": [
          { "label": "Hops", "value": "9" },
          { "label": "Größter Sprung", "value": "+54 ms (Kabel)" }
        ],
        "flows": [ "TTL 9", "TTL 9", "TTL 9", "TTL 9", "Reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Traceroute zeigt Hop 4 als * * *, und Hops 5 bis 12 antworten normal mit stabilen Zeiten. Was schließt du daraus?",
        "options": [
          "Hop 4 ist down",
          "Der Weg ist in Ordnung; Hop 4 antwortet nur nicht auf diese Probes",
          "An Hop 4 gehen Pakete verloren",
          "Das Ziel ist unerreichbar"
        ],
        "why": "Spätere Hops können nur antworten, wenn Pakete durch Hop 4 kommen. Er leitet Traffic weiter, schickt aber nicht die ICMP-Antworten, auf die traceroute horcht."
      },
      {
        "q": "Wie bringt traceroute jeden Router auf dem Weg dazu, sich zu zeigen?",
        "options": [
          "Es fragt jeden Router per DNS nach seinem Namen",
          "Es schickt Probes mit TTL 1, 2, 3…, sodass jeder Router der Reihe nach eine verwirft und mit Time Exceeded antwortet",
          "Es liest die Route aus der Antwort des Servers",
          "Es pingt jeden Router im Internet"
        ],
        "why": "Ein Router, der ein Paket mit abgelaufener TTL verwirft, schickt ICMP Time Exceeded zurück, was seine Adresse und die Round Trip Time zu ihm verrät."
      }
    ]
  },
  "packet-capture": {
    "title": "Einen Packet Capture lesen",
    "summary": "Ein API-Aufruf, der 0,2 s dauern sollte, dauert 1,6 s; ein Capture zeigt Zeile für Zeile einen gesunden Handshake, einen schnellen Server und drei Retransmissions auf einem verlustreichen Link.",
    "nodes": {
      "app": { "label": "Anas App", "sub": "198.51.100.7" },
      "net": { "label": "Netzwerkpfad", "sub": "35 ms Round Trip" },
      "api": { "label": "api.shop.example", "sub": "203.0.113.20:443" },
      "cap": { "label": "tcpdump am Router · Port 443", "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Zeilen 1–3: der Handshake",
        "text": [
          "Ana zeichnet ihren langsamen Aufruf mit tcpdump auf ihrem Heimrouter auf, auf der kabelgebundenen Seite des WLANs. Jede Zeile ist ein Paket: ein Zeitstempel, eine Richtung und was es trug.",
          "SYN raus, SYN-ACK 35 ms später zurück, ACK raus. Diese Lücke ist die <b>Round Trip Time</b>: Der Weg funktioniert und ist nicht langsam."
        ],
        "metrics": [
          { "label": "RTT", "value": "35 ms" }
        ],
        "flows": [ "SYN", "SYN", "SYN-ACK", "SYN-ACK" ]
      },
      {
        "title": "Zeilen 4–6: TLS, dann versiegelte Daten",
        "text": [
          "Als Nächstes kommen ClientHello und ServerHello: der TLS-Handshake, ein weiterer Round Trip.",
          "Danach reist das GET als <b>Application Data</b>. Der Capture zeigt Größe und Zeitpunkt, nie Pfad oder Header, außer du gibst Wireshark die Session Keys."
        ],
        "subs": { "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B" },
        "flows": [ "ClientHello", "ClientHello", "ServerHello", "ServerHello" ]
      },
      {
        "title": "Zeile 7: Der Server hat den Request",
        "text": [
          "Bei 0,145 s kommt das <b>ACK</b> des Servers für das GET an. Das beweist, dass der Request den Server erreicht hat; das Netzwerk hat ihn nicht verloren.",
          "Der Server beginnt bei 0,180 s mit seiner Antwort. Er hat nur etwa 50 ms dafür gebraucht."
        ],
        "subs": { "cap": "0.145 ← ACK · 0.180 ← App Data 1.380 B (Antwort)" },
        "metrics": [
          { "label": "Serverzeit", "value": "~50 ms" }
        ],
        "flows": [ "GET (versiegelt)", "GET (versiegelt)", "ACK", "ACK" ]
      },
      {
        "title": "Zeilen 8–10: dasselbe Paket, noch dreimal",
        "text": [
          "Die Antwort erreicht Ana nie: Das WLAN verwirft sie. Ohne ACK wartet der Server und sendet sie erneut, und noch einmal. Wireshark markiert jede als <b>[TCP Retransmission]</b>.",
          "Die Wartezeiten verdoppeln sich, 200, 400, 800 ms: Der Retransmission-Timer von TCP weicht zurück. Die vierte Kopie kommt schließlich bei 1,58 s an."
        ],
        "subs": { "net": "WLAN verwirft Pakete", "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]" },
        "metrics": [
          { "label": "Retransmissions", "value": "3" },
          { "label": "Verlorene Zeit", "value": "1,4 s" }
        ],
        "flows": [ "Daten (verloren)", "erneut", "erneut", "endlich" ]
      },
      {
        "title": "Urteil: der Link, nicht der Server",
        "text": [
          "Zusammen gelesen erzählen die Zeilen die Geschichte: schneller Handshake, schneller Server, eine Antwort, die auf dem Rückweg dreimal verloren ging.",
          "Die Lösung ist das WLAN, nicht der Code. Mit einem <b>Packet Capture</b> beweist du, welche Schicht schuld ist, statt zu raten."
        ],
        "takeaway": "Such im Capture nach den Lücken: RTT beim Handshake, Serverzeit nach dem Request, Retransmissions dazwischen.",
        "subs": { "cap": "gesamt 1,6 s = 0,2 s Arbeit + 1,4 s Retransmission-Timeouts" },
        "metrics": [
          { "label": "Erwartet", "value": "0,2 s" },
          { "label": "Gemessen", "value": "1,6 s" }
        ],
        "flows": [ "Antwort", "Antwort" ]
      }
    ],
    "quiz": [
      {
        "q": "In einem Capture bestätigt der Server den Request 30 ms nach dem Senden, aber das erste Antwort-Byte kommt 4 s später, ohne Retransmissions. Wo liegt das Problem?",
        "options": [
          "Paketverlust im Netzwerk",
          "Der Server oder das, was er aufruft (Datenbank, andere Services)",
          "Der TLS-Handshake",
          "DNS"
        ],
        "why": "Das schnelle ACK zeigt, dass der Request ankam; die lange Stille ohne Retransmissions heißt, dass der Server beschäftigt war, nicht dass Pakete verloren gingen."
      },
      {
        "q": "Warum siehst du die URL eines HTTPS-Requests in einem einfachen Packet Capture nicht?",
        "options": [
          "tcpdump verwirft HTTP-Header",
          "Sie reist in TLS als verschlüsselte Application Data",
          "URLs werden über UDP gesendet",
          "Die URL steht nur in der DNS-Anfrage"
        ],
        "why": "Nach dem TLS-Handshake ist alles verschlüsselt, auch Methode, Pfad und Header. Du siehst nur Größen und Zeitpunkte, außer du lädst die Session Keys."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Interview: \"Die Seite ist langsam\", finde die Schicht",
    "summary": "Gefragt, warum shop.example langsam ist, zerlegst du einen Request mit curl in DNS, Connect, TLS, Warten auf den Server und Download, und die Zahlen zeigen aufs Backend, nicht aufs Netzwerk.",
    "nodes": {
      "curl": { "label": "Dein Laptop", "sub": "curl -w timings" },
      "dns": { "label": "DNS-Lookup", "sub": "Name → Adresse" },
      "tcp": { "label": "TCP-Connect", "sub": "ein Round Trip" },
      "tls": { "label": "TLS-Handshake", "sub": "Schlüssel, Zertifikat" },
      "ttfb": { "label": "Warten aufs 1. Byte", "sub": "Server arbeitet" },
      "dl": { "label": "Download", "sub": "Body kommt an" },
      "app": { "label": "App-Server", "sub": "Request-Log" },
      "db": { "label": "Datenbank", "sub": "Tabelle orders" }
    },
    "edges": { "w-a": "reinschauen", "a-db": "Query" },
    "steps": [
      {
        "title": "\"Die Seite ist langsam.\" Messen statt raten",
        "text": [
          "Der Interviewer sagt, shop.example fühlt sich langsam an. Rate nicht. Ein Request durchläuft Schichten der Reihe nach: Name, Verbindung, Verschlüsselung, Server, Übertragung.",
          "Miss jede einzeln. <code>curl -w</code> gibt aus, wann jede Phase endete; das sind <b>kumulative</b> Zeiten, also zieh ab, um den Anteil jeder Schicht zu bekommen."
        ],
        "metrics": [
          { "label": "Gesamt", "value": "2,6 s" }
        ],
        "flows": [ "1", "2", "3", "4", "5" ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "Der Name-Lookup dauerte 2 ms: Die Antwort kam aus einem nahen Cache. DNS ist nicht das Problem.",
          "Wären es 1–2 s gewesen, würdest du dir den <b>Resolver</b> ansehen: Timeouts, ein langsamer Upstream, ein fehlender Cache."
        ],
        "subs": { "dns": "2 ms · gecacht" },
        "flows": [ "2 ms" ]
      },
      {
        "title": "Connect 35 ms, TLS 73 ms: Das Netzwerk ist in Ordnung",
        "text": [
          "Connect endete bei 37 ms, also dauerte der TCP-Handshake 35 ms: genau ein <b>Round Trip</b> zum Server. TLS endete bei 110 ms: zwei weitere Round Trips, weil dieser Server noch TLS 1.2 nutzt (TLS 1.3 braucht einen).",
          "Beides passt zu einem gesunden 35-ms-Pfad. Kein Verlust, kein Umweg: Das Netzwerk ist nicht das Problem."
        ],
        "subs": { "tcp": "35 ms = 1 RTT", "tls": "73 ms ≈ 2 RTT" },
        "metrics": [
          { "label": "RTT", "value": "35 ms" }
        ],
        "flows": [ "35 ms", "73 ms" ]
      },
      {
        "title": "Erstes Byte bei 2,51 s: Der Server saß darauf",
        "text": [
          "Der Request ging bei 0,110 s raus; das erste Byte der Antwort kam bei 2,510 s zurück. Das sind 2,4 s <b>Time to First Byte</b>, minus einen Round Trip für den Weg selbst.",
          "Etwa 2,36 s lang war nichts auf der Leitung. Der Server, oder etwas, worauf er wartet, war beschäftigt."
        ],
        "subs": { "ttfb": "2,4 s" },
        "metrics": [
          { "label": "Time to First Byte", "value": "2,4 s" }
        ],
        "flows": [ "2,4 s" ]
      },
      {
        "title": "Download 90 ms: Die Übertragung ist in Ordnung",
        "text": [
          "Die 120-KB-Seite kam dann in 90 ms an. Bandbreite ist nicht der Engpass, und ein CDN würde kaum helfen: Es spart Round Trips, nicht 2,4 s Serverarbeit.",
          "Bilanz: 0,2 s <b>Netzwerk</b>, 2,4 s Server. Du hast die Schicht gefunden."
        ],
        "subs": { "dl": "90 ms · 120 KB" },
        "metrics": [
          { "label": "Netzwerk", "value": "0,2 s" },
          { "label": "Server", "value": "2,4 s" }
        ],
        "flows": [ "90 ms" ]
      },
      {
        "title": "Jetzt ins Backend graben",
        "text": [
          "Der nächste Schritt ist in der App: ihre Logs und Traces für diesen Request. Sie zeigen 2,3 s in einer einzigen Datenbank-Query, die jede Zeile der Tabelle orders durchsucht.",
          "Ein Index löst das. Deine Antwort im Interview: jede Schicht messen, die <b>langsame Schicht</b> finden und nur dort tiefer gehen."
        ],
        "takeaway": "Langsame Seite? Zerleg den Request: DNS, Connect, TLS, erstes Byte, Download. Die größte Lücke benennt die Schicht.",
        "subs": { "db": "Full Scan: 2,3 s" },
        "flows": [ "Trace", "Query 2,3 s" ]
      }
    ],
    "quiz": [
      {
        "q": "curl meldet: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (Sekunden). Wo steckt die meiste Zeit?",
        "options": [ "Im Server", "In der DNS-Auflösung", "Im TLS-Handshake", "Im Download" ],
        "why": "Die Zeiten sind kumulativ: DNS endete bei 0,9 s, und jede spätere Phase fügte unter 0,1 s hinzu. Schau dir den Resolver an."
      },
      {
        "q": "Die TCP-Connect-Phase dauert 1,03 s zu einem Server, der bei 30 ms pingt. Was vermutest du?",
        "options": [
          "Die Datenbank",
          "Den Netzwerkpfad: Verlust oder Retransmissions beim Handshake",
          "Den Browser-Cache",
          "DNS"
        ],
        "why": "Ein Handshake sollte einen Round Trip kosten. Eine zusätzliche Sekunde passt zu einem verlorenen SYN, das nach dem initialen 1-s-Timeout von TCP erneut gesendet wurde: ein Netzwerkproblem."
      }
    ]
  }
});
