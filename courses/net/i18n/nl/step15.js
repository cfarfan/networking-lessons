// Nederlands: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping en traceroute",
    "summary": "Vanuit Lima checkt Ana met ping dat een server in Virginia antwoordt, brengt dan met traceroute de 9 hops ertussen in kaart, en leert dat * * * geen storing is.",
    "nodes": {
      "ana": { "label": "Ana's laptop", "sub": "Lima" },
      "h1": { "label": "Thuisrouter", "sub": "hop 1" },
      "isp": { "label": "ISP, Lima", "sub": "hops 2–4" },
      "mia": { "label": "Miami", "sub": "hops 5–7" },
      "srv": { "label": "shop.example", "sub": "hop 9 · Virginia" }
    },
    "edges": {
      "e3": "onderzeekabel"
    },
    "steps": [
      {
        "title": "ping: ben je er, en hoe ver?",
        "text": [
          "<code>ping shop.example</code> stuurt een ICMP <b>Echo Request</b>; de server stuurt een Echo Reply terug. De tijd daartussen is de round-trip time.",
          "Vier antwoorden, elk 118 ms, niets kwijt: de server is bereikbaar. ping zegt niets over het pad ertussen."
        ],
        "metrics": [
          { "label": "RTT", "value": "118 ms" },
          { "label": "Verlies", "value": "0%" }
        ],
        "flows": [ "echo", "echo", "echo", "echo", "reply", "reply", "reply", "reply" ]
      },
      {
        "title": "TTL 1: de eerste router verraadt zichzelf",
        "text": [
          "Elk packet draagt een <b>TTL</b> (time to live). Elke router verlaagt die met één en gooit het packet weg als hij nul bereikt, waarna hij een ICMP Time Exceeded terugstuurt.",
          "traceroute stuurt zijn eerste probe met TTL 1. De thuisrouter gooit hem weg en antwoordt, en verraadt zo zichzelf: hop 1, 1 ms."
        ],
        "subs": { "h1": "hop 1 · 1 ms" },
        "flows": [ "TTL 1", "Time Exceeded" ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: elke keer één hop verder",
        "text": [
          "Volgende probes gaan uit met TTL 2, dan 3, enzovoort. Elk sterft één router verder, en die router meldt zich.",
          "TTL 5 bereikt Miami. De tijd springt van 8 ms naar 85 ms: dat is de <b>onderzeekabel</b> vanuit Peru, duizenden kilometers glasvezel."
        ],
        "subs": {
          "isp": "hops 2–4 · 8 ms",
          "mia": "hops 5–7 · 85 ms"
        },
        "metrics": [
          { "label": "Lima", "value": "8 ms" },
          { "label": "Miami", "value": "85 ms" }
        ],
        "flows": [ "TTL 5", "TTL 4", "TTL 1", "Time Exceeded" ]
      },
      {
        "title": "* * * betekent \"geen antwoord\", niet \"plat\"",
        "text": [
          "Hop 7 toont <code>* * *</code>: geen van zijn drie probes kreeg antwoord. Veel routers begrenzen of negeren deze ICMP-berichten om zichzelf te beschermen.",
          "Hops 8 en 9 antwoorden wel, dus verkeer gaat duidelijk door hop 7. Een <b>stille hop</b> is alleen een probleem als elke hop erna ook stil is."
        ],
        "flows": [ "TTL 7", "TTL 8 → 9" ],
        "callout": "hop 7: * * *  ·  hop 8: 112 ms"
      },
      {
        "title": "Het hele pad, hop voor hop",
        "text": [
          "De probe met TTL 9 bereikt de server zelf, die antwoordt. traceroute stopt: 9 hops, 118 ms.",
          "Nu weet je waar de tijd heen gaat: 8 ms binnen Peru, zo'n 77 ms op de kabel, de rest dwars door de VS. Lees een <b>traceroute</b> op sprongen die hoog blijven, niet op losse trage hops."
        ],
        "takeaway": "ping: is hij up en hoe ver? traceroute: welke routers zitten ertussen, en waar gaat de tijd heen.",
        "subs": { "srv": "hop 9 · 118 ms" },
        "metrics": [
          { "label": "Hops", "value": "9" },
          { "label": "Grootste sprong", "value": "+77 ms (kabel)" }
        ],
        "flows": [ "TTL 9", "TTL 9", "TTL 9", "TTL 9", "reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Een traceroute toont hop 4 als * * *, en hops 5 tot 12 antwoorden normaal met stabiele tijden. Wat concludeer je?",
        "options": [
          "Hop 4 ligt plat",
          "Het pad is in orde; hop 4 antwoordt gewoon niet op deze probes",
          "Bij hop 4 raken packets kwijt",
          "De bestemming is onbereikbaar"
        ],
        "why": "Latere hops kunnen alleen antwoorden als packets door hop 4 gaan. Hij stuurt verkeer door, maar stuurt niet de ICMP-antwoorden waar traceroute op luistert."
      },
      {
        "q": "Hoe laat traceroute elke router op het pad zichzelf bekendmaken?",
        "options": [
          "Hij vraagt elke router via DNS om zijn naam",
          "Hij stuurt probes met TTL 1, 2, 3…, zodat elke router om de beurt er een weggooit en antwoordt met Time Exceeded",
          "Hij leest de route uit het antwoord van de server",
          "Hij pingt elke router op het internet"
        ],
        "why": "Een router die een packet met verlopen TTL weggooit, stuurt ICMP Time Exceeded terug, wat zijn adres en de round-trip time ernaartoe onthult."
      }
    ]
  },
  "packet-capture": {
    "title": "Een packet capture lezen",
    "summary": "Een API-call die 0,2 s zou moeten duren kost 1,6 s; een capture regel voor regel toont een gezonde handshake, een snelle server, en drie retransmissies op een link met verlies.",
    "nodes": {
      "app": { "label": "Ana's app", "sub": "198.51.100.7" },
      "net": { "label": "Netwerkpad", "sub": "35 ms round trip" },
      "api": { "label": "api.shop.example", "sub": "203.0.113.20:443" },
      "cap": { "label": "tcpdump op de router · port 443", "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Regels 1–3: de handshake",
        "text": [
          "Ana legt haar trage call vast met tcpdump op haar thuisrouter, aan de bekabelde kant van de wifi. Elke regel is één packet: een tijdstempel, een richting, en wat het droeg.",
          "SYN heen, SYN-ACK 35 ms later terug, ACK heen. Dat gat is de <b>round-trip time</b>: het pad werkt en is niet traag."
        ],
        "metrics": [
          { "label": "RTT", "value": "35 ms" }
        ],
        "flows": [ "SYN", "SYN", "SYN-ACK", "SYN-ACK" ]
      },
      {
        "title": "Regels 4–6: TLS, dan verzegelde data",
        "text": [
          "Dan komen ClientHello en ServerHello: de TLS-handshake, nog een round trip.",
          "Daarna reist de GET als <b>Application Data</b>. De capture toont de grootte en timing, nooit het pad of de headers, tenzij je Wireshark de sessiesleutels geeft."
        ],
        "subs": { "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B" },
        "flows": [ "ClientHello", "ClientHello", "ServerHello", "ServerHello" ]
      },
      {
        "title": "Regel 7: de server kreeg het request",
        "text": [
          "Op 0,145 s komt de <b>ACK</b> van de server voor de GET binnen. Dat bewijst dat het request de server bereikte; het netwerk raakte het niet kwijt.",
          "De server begint op 0,180 s zijn antwoord te sturen. Hij had maar zo'n 50 ms nodig om het uit te rekenen."
        ],
        "subs": { "cap": "0.145 ← ACK · 0.180 ← App Data 1380 B (response)" },
        "metrics": [
          { "label": "Servertijd", "value": "~50 ms" }
        ],
        "flows": [ "GET (verzegeld)", "GET (verzegeld)", "ACK", "ACK" ]
      },
      {
        "title": "Regels 8–10: hetzelfde packet, nog drie keer",
        "text": [
          "Het antwoord bereikt Ana nooit: de wifi laat het vallen. Zonder ACK wacht de server en stuurt het opnieuw, en nog eens. Wireshark markeert elk als <b>[TCP Retransmission]</b>.",
          "De wachttijden verdubbelen, 200, 400, 800 ms: de retransmissietimer van TCP die terugschakelt. De vierde kopie komt eindelijk aan op 1,58 s."
        ],
        "subs": {
          "net": "wifi laat packets vallen",
          "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]"
        },
        "metrics": [
          { "label": "Retransmissies", "value": "3" },
          { "label": "Tijd verloren", "value": "1,4 s" }
        ],
        "flows": [ "data (kwijt)", "retransmit", "retransmit", "eindelijk" ]
      },
      {
        "title": "Oordeel: de link, niet de server",
        "text": [
          "Samen gelezen vertellen de regels het verhaal: snelle handshake, snelle server, een antwoord dat op de terugweg drie keer kwijtraakte.",
          "De oplossing is de wifi, niet de code. Met een <b>packet capture</b> bewijs je welke laag schuldig is in plaats van te gokken."
        ],
        "takeaway": "Zoek in een capture naar de gaten: RTT bij de handshake, servertijd na het request, retransmissies daartussen.",
        "subs": { "cap": "totaal 1,6 s = 0,2 s werk + 1,4 s retransmissie-timeouts" },
        "metrics": [
          { "label": "Verwacht", "value": "0,2 s" },
          { "label": "Gemeten", "value": "1,6 s" }
        ],
        "flows": [ "antwoord", "antwoord" ]
      }
    ],
    "quiz": [
      {
        "q": "In een capture ACKt de server het request 30 ms nadat het verstuurd is, maar de eerste antwoordbyte komt 4 s later aan, zonder retransmissies. Waar zit het probleem?",
        "options": [
          "Packetverlies op het netwerk",
          "De server of wat hij aanroept (database, andere services)",
          "De TLS-handshake",
          "DNS"
        ],
        "why": "De snelle ACK toont dat het request aankwam; de lange stilte zonder retransmissies betekent dat de server aan het werk was, niet dat er packets kwijtraakten."
      },
      {
        "q": "Waarom zie je de URL van een HTTPS-request niet in een gewone packet capture?",
        "options": [
          "tcpdump gooit HTTP-headers weg",
          "Hij reist binnen TLS als versleutelde Application Data",
          "URL's worden via UDP verstuurd",
          "De URL staat alleen in de DNS-query"
        ],
        "why": "Na de TLS-handshake is alles versleuteld, ook methode, pad en headers. Je ziet alleen groottes en timing, tenzij je de sessiesleutels laadt."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Interview: \"de site is traag\", vind de laag",
    "summary": "Gevraagd waarom shop.example traag is, splits je één request met curl op in DNS, connect, TLS, wachten op de server en download, en de cijfers wijzen naar de backend, niet het netwerk.",
    "nodes": {
      "curl": { "label": "Jouw laptop", "sub": "curl -w timings" },
      "dns": { "label": "DNS-lookup", "sub": "naam → adres" },
      "tcp": { "label": "TCP connect", "sub": "één round trip" },
      "tls": { "label": "TLS-handshake", "sub": "sleutels en certificaat" },
      "ttfb": { "label": "Wacht op 1e byte", "sub": "server werkt" },
      "dl": { "label": "Download", "sub": "body komt aan" },
      "app": { "label": "Appserver", "sub": "requestlog" },
      "db": { "label": "Database", "sub": "tabel orders" }
    },
    "edges": {
      "w-a": "kijk binnen",
      "a-db": "query"
    },
    "steps": [
      {
        "title": "\"De site is traag.\" Meet voor je gokt",
        "text": [
          "De interviewer zegt dat shop.example traag aanvoelt. Gok niet. Eén request gaat op volgorde door lagen: naam, verbinding, encryptie, server, overdracht.",
          "Meet elke laag. <code>curl -w</code> print het moment waarop elke fase eindigde; dit zijn <b>cumulatieve</b> tijden, dus trek ze af voor het aandeel van elke laag."
        ],
        "metrics": [
          { "label": "Totaal", "value": "2,6 s" }
        ],
        "flows": [ "1", "2", "3", "4", "5" ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "De naamlookup kostte 2 ms: het antwoord kwam uit een cache dichtbij. DNS is niet het probleem.",
          "Was het 1–2 s geweest, dan kijk je naar de <b>resolver</b>: timeouts, een trage upstream, een ontbrekende cache."
        ],
        "subs": { "dns": "2 ms · in cache" },
        "flows": [ "2 ms" ]
      },
      {
        "title": "Connect 35 ms, TLS 73 ms: het netwerk is in orde",
        "text": [
          "Connect eindigde op 37 ms, dus de TCP-handshake kostte 35 ms: dat is één <b>round trip</b> naar de server. TLS eindigde op 110 ms: nog twee round trips, want deze server draait nog TLS 1.2 (TLS 1.3 heeft er één nodig).",
          "Beide passen bij een gezond pad van 35 ms. Geen verlies, geen omweg: het netwerk is niet het probleem."
        ],
        "subs": {
          "tcp": "35 ms = 1 RTT",
          "tls": "73 ms ≈ 2 RTT"
        },
        "metrics": [
          { "label": "RTT", "value": "35 ms" }
        ],
        "flows": [ "35 ms", "73 ms" ]
      },
      {
        "title": "Eerste byte op 2,51 s: de server zat erop",
        "text": [
          "Het request ging weg op 0,110 s; de eerste byte van het antwoord kwam terug op 2,510 s. Dat is 2,4 s <b>time to first byte</b>, min één round trip voor de reis zelf.",
          "Zo'n 2,36 s lang stond er niets op de draad. De server, of iets waar hij op wacht, was bezig."
        ],
        "subs": { "ttfb": "2,4 s" },
        "metrics": [
          { "label": "Time to first byte", "value": "2,4 s" }
        ],
        "flows": [ "2,4 s" ]
      },
      {
        "title": "Download 90 ms: overdracht is in orde",
        "text": [
          "De pagina van 120 KB kwam daarna in 90 ms binnen. Bandbreedte is niet de bottleneck, en een CDN zou weinig helpen: dat bespaart round trips, geen 2,4 s serverwerk.",
          "Optelsom: 0,2 s <b>netwerk</b>, 2,4 s server. Je hebt de laag gevonden."
        ],
        "subs": { "dl": "90 ms · 120 KB" },
        "metrics": [
          { "label": "Netwerk", "value": "0,2 s" },
          { "label": "Server", "value": "2,4 s" }
        ],
        "flows": [ "90 ms" ]
      },
      {
        "title": "Graaf nu in de backend",
        "text": [
          "De volgende stap is binnen de app: zijn logs en traces voor dit request. Die tonen 2,3 s in één databasequery die elke rij van de tabel orders scant.",
          "Een index lost het op. Je antwoord in het interview: meet elke laag, vind de <b>trage laag</b>, en ga alleen daar dieper."
        ],
        "takeaway": "Trage site? Splits het request: DNS, connect, TLS, eerste byte, download. Het grootste gat wijst de laag aan.",
        "subs": { "db": "full scan: 2,3 s" },
        "flows": [ "trace", "query 2,3 s" ]
      }
    ],
    "quiz": [
      {
        "q": "curl meldt: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (seconden). Waar zit de meeste tijd?",
        "options": [
          "De server",
          "DNS-resolutie",
          "De TLS-handshake",
          "De download"
        ],
        "why": "De tijden zijn cumulatief: DNS eindigde op 0,9 s, en elke latere fase voegde minder dan 0,1 s toe. Kijk naar de resolver."
      },
      {
        "q": "De TCP-connectfase kost 1,03 s naar een server die op 30 ms pingt. Wat vermoed je?",
        "options": [
          "De database",
          "Het netwerkpad: verlies of retransmissies tijdens de handshake",
          "De browsercache",
          "DNS"
        ],
        "why": "Een handshake hoort één round trip te kosten. Een extra seconde past bij een verloren SYN die opnieuw verstuurd werd na de initiële timeout van 1 s van TCP: een netwerkprobleem."
      }
    ]
  }
});
