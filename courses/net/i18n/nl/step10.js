// Nederlands: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: request en response",
    "summary": "Ana's browser vraagt shop.example om /products: een request line en headers gaan heen, een statuscode, headers en een body komen terug, en één traag antwoord houdt het volgende op.",
    "nodes": {
      "br": { "label": "Ana's browser", "sub": "shop.example" },
      "srv": { "label": "shop.example", "sub": "webserver · :443" },
      "codes": { "label": "Statuscodes", "sub": "2xx ok · 3xx kijk elders · 4xx fout client · 5xx fout server" }
    },
    "edges": {
      "req": "request",
      "res": "response"
    },
    "steps": [
      {
        "title": "Het request: een regel tekst en headers",
        "text": [
          "HTTP/1.1 is gewone tekst. De browser stuurt een <b>request line</b> (methode, pad, versie), dan headers zoals Host, dan een lege regel.",
          "Een GET heeft geen body; een POST zou er een dragen na de lege regel."
        ],
        "metrics": [
          { "label": "Methode", "value": "GET" }
        ],
        "flows": [ "GET /products" ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "De response: status, headers, body",
        "text": [
          "De server antwoordt met een statusregel, headers, een lege regel en de <b>body</b>: hier 18.240 bytes HTML.",
          "Content-Type zegt wat de body is; Content-Length zegt waar hij eindigt."
        ],
        "metrics": [
          { "label": "Status", "value": "200 OK" },
          { "label": "Body", "value": "18.240 B" }
        ],
        "flows": [ "200 OK" ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Statuscodes vertellen het verhaal",
        "text": [
          "De <b>statuscode</b> van drie cijfers is het eerste wat een client leest. 301 Moved Permanently komt met een Location-header om te volgen; 404 Not Found betekent dat het pad niet bestaat; 503 Service Unavailable betekent: probeer het later."
        ],
        "metrics": [
          { "label": "301", "value": "verhuisd" },
          { "label": "404", "value": "niet gevonden" },
          { "label": "503", "value": "niet beschikbaar" }
        ],
        "flows": [ "301", "404", "503" ]
      },
      {
        "title": "Keep-alive: hergebruik de verbinding",
        "text": [
          "Een TCP-verbinding openen kost een round trip, dus HTTP/1.1 houdt hem standaard open: een <b>persistent connection</b>.",
          "Het volgende request, GET /logo.png, gaat over dezelfde verbinding zonder nieuwe handshake."
        ],
        "subs": { "br": "1 verbinding, hergebruikt" },
        "metrics": [
          { "label": "Bespaarde handshakes", "value": "1 RTT per stuk" }
        ],
        "flows": [ "GET /logo.png", "200 OK" ]
      },
      {
        "title": "Eén traag antwoord blokkeert de rij",
        "text": [
          "Ook als de browser beide requests direct na elkaar stuurt (<em>pipelining</em>), moet HTTP/1.1 op volgorde antwoorden. /products kost 800 ms om te bouwen, dus het logo wacht erachter, ook al is het klaar.",
          "Dat is <b>head-of-line blocking</b>."
        ],
        "subs": { "srv": "bouwt /products…" },
        "metrics": [
          { "label": "Vertraging logo", "value": "+800 ms" }
        ],
        "flows": [ "/products", "/logo.png", "products (800 ms)", "logo wacht" ],
        "callout": "logo klaar, maar vast achter /products"
      },
      {
        "title": "De omweg: zes verbindingen",
        "text": [
          "Browsers omzeilen het door tot zo'n <b>zes verbindingen</b> per host te openen en requests daarover te verdelen.",
          "Het helpt, maar elke verbinding heeft een eigen handshake en een eigen congestion window nodig."
        ],
        "takeaway": "HTTP/1.1: één request tegelijk per verbinding, dus browsers openen er meerdere.",
        "subs": {
          "br": "tot 6 verbindingen",
          "srv": "webserver · :443"
        },
        "labels": { "req": "6 verbindingen" },
        "flows": [ "verb. 1", "verb. 2", "verb. 3", "antwoorden" ]
      }
    ],
    "quiz": [
      {
        "q": "Een client vraagt /old-page op en krijgt \"301 Moved Permanently\" met \"Location: /new-page\". Wat moet hij doen?",
        "options": [
          "Een foutpagina tonen",
          "In plaats daarvan /new-page opvragen",
          "/old-page later opnieuw proberen",
          "De verbinding sluiten"
        ],
        "why": "3xx-codes betekenen \"kijk elders\"; de Location-header zegt waar. Browsers volgen hem automatisch."
      },
      {
        "q": "Twee requests gaan over dezelfde HTTP/1.1-verbinding. Het eerste heeft 2 s nodig op de server, het tweede 10 ms. Wanneer kan de tweede response aankomen?",
        "options": [
          "Na zo'n 10 ms",
          "Pas nadat de eerste response verstuurd is",
          "Nooit; HTTP/1.1 staat één request per verbinding toe"
        ],
        "why": "Responses op één HTTP/1.1-verbinding komen terug in de volgorde van de requests, dus de snelle wacht achter de trage."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Round trips tellen bij het laden van een pagina",
    "summary": "Een koude load van shop.example bij 100 ms RTT besteedt 400 ms aan DNS, TCP, TLS en het HTML-request voordat er inhoud aankomt; een CDN-edge dichtbij brengt de TCP-, TLS- en HTML-trips van 300 ms naar 30 ms.",
    "nodes": {
      "ana": { "label": "Ana's browser", "sub": "koud: geen cache" },
      "dns": { "label": "DNS-resolver", "sub": "shop.example?", "tag": "DNS" },
      "orig": { "label": "Originserver", "sub": "RTT 100 ms", "tag": "server" },
      "cdn": { "label": "CDN-edge", "sub": "RTT 10 ms", "tag": "CDN" }
    },
    "edges": {
      "a-d": "lookup",
      "a-o": "naar origin",
      "o-a": "terug",
      "a-c": "alles"
    },
    "steps": [
      {
        "title": "Een koude page load",
        "text": [
          "Ana opent shop.example voor het eerst vandaag. Niets staat in de cache: geen adres, geen verbinding, geen sleutels.",
          "Om de som zichtbaar te houden telt elke <b>round trip</b> als 100 ms (speelgoed: de server is ver weg)."
        ],
        "metrics": [
          { "label": "RTT", "value": "100 ms" },
          { "label": "Verstreken", "value": "0 ms" }
        ]
      },
      {
        "title": "Round trip 1: DNS",
        "text": [
          "Eerst de naam: één <b>DNS-lookup</b> om te leren dat shop.example op 203.0.113.10 zit.",
          "Er is nog geen enkele byte van de pagina bewogen."
        ],
        "subs": { "dns": "→ 203.0.113.10" },
        "metrics": [
          { "label": "Round trips", "value": "1" },
          { "label": "Verstreken", "value": "100 ms" }
        ],
        "flows": [ "A?", "203.0.113.10" ]
      },
      {
        "title": "Round trip 2: TCP-handshake",
        "text": [
          "Dan een <b>TCP-handshake</b>: SYN heen, SYN-ACK terug. Ana's ACK kan met het volgende bericht meereizen, dus het kost één round trip."
        ],
        "labels": {
          "a-o": "SYN",
          "o-a": "SYN-ACK"
        },
        "metrics": [
          { "label": "Round trips", "value": "2" },
          { "label": "Verstreken", "value": "200 ms" }
        ],
        "flows": [ "SYN", "SYN-ACK" ]
      },
      {
        "title": "Round trip 3: TLS 1.3",
        "text": [
          "HTTPS heeft sleutels nodig. Een <b>TLS 1.3</b>-handshake kost één round trip: ClientHello heen, ServerHello en certificaat terug. (TLS 1.2 had er twee nodig.)"
        ],
        "subs": { "ana": "TLS klaar" },
        "labels": {
          "a-o": "ClientHello",
          "o-a": "ServerHello"
        },
        "metrics": [
          { "label": "Round trips", "value": "3" },
          { "label": "Verstreken", "value": "300 ms" }
        ],
        "flows": [ "ClientHello", "ServerHello + cert" ]
      },
      {
        "title": "Round trip 4: de HTML, en er komt meer",
        "text": [
          "Pas nu gaat GET / de deur uit. De eerste byte HTML komt aan op 400 ms: de <b>time to first byte</b>.",
          "De HTML noemt dan CSS, scripts en afbeeldingen, die minstens nog één round trip kosten, dus inhoud verschijnt na 500 ms of meer."
        ],
        "labels": {
          "a-o": "GET",
          "o-a": "HTML"
        },
        "metrics": [
          { "label": "Eerste HTML-byte", "value": "400 ms" },
          { "label": "Opgemaakte pagina", "value": "500+ ms" }
        ],
        "flows": [ "GET /", "HTML", "CSS, JS…" ]
      },
      {
        "title": "Kortere trips: een CDN-edge",
        "text": [
          "Een <b>CDN</b> draait servers dicht bij gebruikers. Ana's TCP-, TLS- en HTML-trips gaan nu naar een edge op 10 ms: 30 ms in plaats van 300, en gecachete CSS en afbeeldingen komen van dezelfde plek.",
          "Minder, kortere round trips winnen van een dikkere pijp."
        ],
        "takeaway": "Tel eerst de round trips: DNS, TCP, TLS, HTML. Elk kost een volle RTT.",
        "metrics": [
          { "label": "Origin", "value": "400 ms" },
          { "label": "CDN-edge", "value": "~130 ms" }
        ],
        "flows": [ "TCP", "TLS", "HTML" ]
      }
    ],
    "quiz": [
      {
        "q": "Een koude HTTPS-load (TLS 1.3) over een pad met 60 ms RTT, waarbij DNS ook 60 ms kost. Wanneer komt de eerste HTML-byte aan, zonder servertijd?",
        "options": [ "60 ms", "180 ms", "240 ms", "360 ms" ],
        "why": "Vier round trips: DNS, TCP, TLS 1.3 en het HTML-request. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Welke wijziging verkort een koude load het meest voor gebruikers ver van de origin?",
        "options": [
          "De bandbreedte van de server verdubbelen",
          "Serveren vanaf een CDN-edge dicht bij de gebruikers",
          "De HTML 10% comprimeren"
        ],
        "why": "De handshakes en requests kosten round trips. Een edge dichtbij maakt elk ervan kort; bandbreedte doet er bij een kleine pagina nauwelijks toe."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: veel requests op één verbinding",
    "summary": "Een productpagina heeft 40 kleine afbeeldingen nodig: HTTP/2 stuurt alle 40 requests tegelijk als streams op één TCP-verbinding en comprimeert herhaalde headers, maar zet elke stream stil als er één TCP-packet kwijtraakt.",
    "nodes": {
      "br": { "label": "Ana's browser", "sub": "heeft 40 plaatjes nodig" },
      "srv": { "label": "shop.example", "sub": "HTTP/2-server" },
      "hp": { "label": "HPACK-tabel", "sub": "user-agent, cookie, accept… (één keer opgeslagen)" }
    },
    "edges": {
      "req": "6 verbindingen",
      "res": "plaatjes"
    },
    "steps": [
      {
        "title": "HTTP/1.1: 40 plaatjes, 7 rondes",
        "text": [
          "Een productpagina toont 40 kleine afbeeldingen. Via HTTP/1.1 kan de browser 6 requests onderweg hebben, één per verbinding, dus heeft hij 7 rondes nodig.",
          "Bij 100 ms RTT is dat zo'n 700 ms, vooral <b>wachten</b> (speelgoed: piepkleine plaatjes, geen servertijd)."
        ],
        "metrics": [
          { "label": "Rondes", "value": "7" },
          { "label": "Tijd", "value": "~700 ms" }
        ],
        "flows": [ "6 requests", "6 plaatjes" ]
      },
      {
        "title": "Eén verbinding, veel streams",
        "text": [
          "HTTP/2 gebruikt één TCP-verbinding en geeft elk request een eigen <b>stream</b>, genummerd 1, 3, 5… (oneven nummers voor de client).",
          "Alle 40 requests gaan tegelijk weg, zonder op een antwoord te wachten."
        ],
        "subs": { "br": "40 streams open" },
        "labels": { "req": "1 verbinding" },
        "metrics": [
          { "label": "Verbindingen", "value": "1" },
          { "label": "Requests onderweg", "value": "40" }
        ],
        "flows": [ "stream 1", "stream 3", "stream 5", "… stream 79" ]
      },
      {
        "title": "Binaire frames, door elkaar",
        "text": [
          "Alles reist als binaire <b>frames</b>: HEADERS en DATA, elk gelabeld met zijn streamnummer. De server mengt frames van veel plaatjes op dezelfde verbinding.",
          "Alle 40 komen aan in zo'n één round trip plus overdrachtstijd."
        ],
        "subs": { "br": "40 plaatjes geladen" },
        "metrics": [
          { "label": "Tijd", "value": "~100 ms + overdracht" }
        ],
        "flows": [ "DATA s1", "DATA s7", "DATA s3", "DATA s5" ]
      },
      {
        "title": "HPACK: herhaalde headers één keer sturen",
        "text": [
          "Elk request herhaalt dezelfde headers: user-agent, cookies, accept. Dat kan 700 bytes zijn, 40 keer.",
          "<b>HPACK</b> houdt aan beide kanten een tabel bij: een header die al eerder langskwam wordt als korte index gestuurd, dus de meeste requests krimpen tot een paar dozijn bytes."
        ],
        "metrics": [
          { "label": "Eerste request", "value": "~700 B" },
          { "label": "Latere", "value": "~30 B" }
        ],
        "flows": [ "700 B (eerste)", "~30 B" ]
      },
      {
        "title": "Eén verloren packet zet elke stream stil",
        "text": [
          "Het addertje: onder HTTP/2 zit nog steeds één TCP-bytestroom. Als één packet van plaatje 4 (stream 7) kwijtraakt, houdt TCP elke byte erna vast tot de resend aankomt.",
          "Frames voor andere plaatjes die al binnen zijn blijven onbezorgd: TCP-<b>head-of-line blocking</b>."
        ],
        "takeaway": "HTTP/2 loste head-of-line blocking op in HTTP, niet in de TCP eronder.",
        "subs": { "br": "wacht op 1 resend" },
        "metrics": [
          { "label": "Streams geblokkeerd", "value": "alle" },
          { "label": "Extra wachten", "value": "≥ 1 RTT" }
        ],
        "flows": [ "s7 kwijt", "s9 vast", "s11 vast" ],
        "callout": "TCP: bytes na het gat wachten"
      }
    ],
    "quiz": [
      {
        "q": "Waarom kan HTTP/2 40 requests tegelijk op één verbinding sturen en HTTP/1.1 niet?",
        "options": [
          "HTTP/2 gebruikt UDP",
          "Elk request is een aparte stream waarvan de frames een stream-ID dragen, dus antwoorden kunnen door elkaar lopen",
          "HTTP/2-servers zijn sneller"
        ],
        "why": "Met stream-ID's kunnen beide kanten frames van veel requests op één verbinding mengen en ze toch uit elkaar houden."
      },
      {
        "q": "Op een mobiele link met veel verlies doet HTTP/2 het soms slechter dan HTTP/1.1 met 6 verbindingen. Waarom?",
        "options": [
          "HPACK gaat stuk bij verlies",
          "Eén verloren packet blokkeert alle streams op de ene TCP-verbinding; met 6 verbindingen blokkeert het er maar één",
          "HTTP/2 schakelt retransmissie uit"
        ],
        "why": "TCP bezorgt bytes op volgorde. Met alles op één verbinding zet één verlies elke stream stil."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 en QUIC",
    "summary": "Ana's telefoon laadt shop.example via QUIC: één round trip om te verbinden (nul bij hervatten), een verloren packet vertraagt alleen zijn eigen stream, en de verbinding overleeft de overstap van café-wifi naar 4G.",
    "nodes": {
      "ph": { "label": "Ana's telefoon", "sub": "HTTP/3" },
      "wifi": { "label": "Café-wifi", "sub": "telefoon is 192.0.2.44", "tag": "netwerk" },
      "lte": { "label": "4G-netwerk", "sub": "telefoon is 198.51.100.77", "tag": "netwerk" },
      "srv": { "label": "shop.example", "sub": "QUIC · UDP 443" }
    },
    "edges": {
      "p-w": "UDP",
      "w-s": "UDP",
      "p-l": "UDP",
      "l-s": "UDP"
    },
    "steps": [
      {
        "title": "QUIC: transport herbouwd op UDP",
        "text": [
          "<b>QUIC</b> draait over UDP-port 443 en doet het transportwerk zelf: betrouwbare levering, streams en congestion control, allemaal versleuteld. HTTP/3 is HTTP daarbovenop.",
          "Door het op UDP te bouwen kon het in apps en browsers landen zonder elke router en kernel aan te passen."
        ],
        "metrics": [
          { "label": "Draait op", "value": "UDP 443" },
          { "label": "Versleuteld", "value": "altijd" }
        ],
        "flows": [ "QUIC", "QUIC" ]
      },
      {
        "title": "Eén handshake in plaats van twee",
        "text": [
          "TCP + TLS 1.3 heeft twee round trips nodig voor een request: één voor TCP, één voor TLS. QUIC draagt de TLS 1.3-berichten in zijn eigen handshake, dus verbinding en sleutels kosten <b>één round trip</b>."
        ],
        "metrics": [
          { "label": "TCP + TLS 1.3", "value": "2 RTT" },
          { "label": "QUIC", "value": "1 RTT" }
        ],
        "flows": [ "Initial + ClientHello", "Initial + ClientHello", "ServerHello" ]
      },
      {
        "title": "0-RTT bij een volgend bezoek",
        "text": [
          "Ana was er gisteren, dus haar telefoon bewaarde een resumption ticket. Hij stuurt de GET in zijn allereerste packet: <b>0-RTT</b>.",
          "Het addertje: een aanvaller kan die vroege data opnieuw afspelen, dus servers accepteren het alleen voor veilige requests zoals GET."
        ],
        "subs": { "ph": "hervat · 0-RTT" },
        "metrics": [
          { "label": "Wachten vóór request", "value": "0 RTT" }
        ],
        "flows": [ "hello + GET", "hello + GET", "pagina" ]
      },
      {
        "title": "Verlies zet alleen de eigen stream stil",
        "text": [
          "De pagina haalt CSS op via stream 0, een script via stream 4 en een plaatje via stream 8. Eén packet van het plaatje raakt kwijt.",
          "QUIC nummert en resendt per stream, dus streams 0 en 4 worden meteen bezorgd: elke stream is <b>onafhankelijk</b>. Alleen het plaatje wacht."
        ],
        "subs": { "ph": "CSS ✓ JS ✓ plaatje…" },
        "metrics": [
          { "label": "Streams geblokkeerd", "value": "1 van 3" }
        ],
        "flows": [ "stream 0", "stream 4", "stream 8 kwijt", "CSS, JS ✓" ]
      },
      {
        "title": "Het café uit: de verbinding overleeft",
        "text": [
          "Ana loopt naar buiten; haar telefoon schakelt naar 4G en krijgt een nieuw IP-adres. Een TCP-verbinding, vastgeknoopt aan het oude adres en de port, zou breken.",
          "QUIC-packets dragen een <b>connection ID</b>, dus na een snelle check van het nieuwe pad gaat de server door op dezelfde verbinding."
        ],
        "takeaway": "QUIC: setup in 1 RTT, herstel per stream, verbindingen die een netwerkwissel overleven.",
        "subs": {
          "wifi": "buiten bereik",
          "ph": "zelfde verbinding"
        },
        "metrics": [
          { "label": "Nieuw IP", "value": "198.51.100.77" },
          { "label": "Opnieuw verbinden", "value": "niet nodig" }
        ],
        "flows": [ "conn ID 7f3a", "conn ID 7f3a" ]
      }
    ],
    "quiz": [
      {
        "q": "Hoe lang duurt het over een pad met 100 ms RTT voordat het eerste HTTP-request op een gloednieuwe verbinding kan vertrekken?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "Allebei: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "TCP heeft één round trip nodig en TLS 1.3 nog een. QUIC combineert ze tot één. 0-RTT geldt alleen bij het hervatten van een eerdere sessie."
      },
      {
        "q": "Waarom overleeft een QUIC-verbinding een overstap van wifi naar 4G en een TCP-verbinding niet?",
        "options": [
          "QUIC-packets dragen een connection ID in plaats van te leunen op de IP/port-tuple",
          "Het 4G-netwerk stuurt het oude IP door",
          "QUIC verbindt zo snel opnieuw dat niemand het merkt"
        ],
        "why": "TCP herkent een verbinding aan adressen en ports, en die veranderen. QUIC vindt de verbinding aan zijn ID en valideert het nieuwe pad."
      }
    ]
  }
});
