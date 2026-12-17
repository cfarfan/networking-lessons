// Nederlands: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Als de server nieuws heeft: polling, long polling, SSE",
    "summary": "Een track-and-tracepagina met 10.000 kijkers gaat van elke 5 seconden vragen naar één open stream waarin de server schrijft.",
    "nodes": {
      "ana": { "label": "Ana's browser", "sub": "volgt bestelling #881" },
      "server": { "label": "Trackingserver", "sub": "10.000 kijkers" },
      "courier": { "label": "Koeriersapp", "sub": "elke minuut nieuwe positie" }
    },
    "edges": {
      "a-s": "GET /status",
      "s-a": "niets nieuws",
      "c-s": "positie"
    },
    "steps": [
      {
        "title": "Polling: elke 5 s \"iets nieuws?\"",
        "text": [
          "Ana volgt haar pakket. De pagina gebruikt <b>polling</b>: elke 5 seconden stuurt hij een nieuw request en vraagt de status op.",
          "De koerier verplaatst de pin maar één keer per minuut, dus 11 van elke 12 antwoorden zeggen \"niets nieuws\". Met 10.000 kijkers is dat 2.000 requests per seconde, grotendeels verspild."
        ],
        "metrics": [
          { "label": "Requests", "value": "2.000 / s" },
          { "label": "Met nieuws", "value": "1 op 12" }
        ],
        "flows": [ "GET", "niets nieuws" ]
      },
      {
        "title": "Nieuws wacht op de volgende poll",
        "text": [
          "Als de koerier wel een positie stuurt, kan de server het Ana niet vertellen. Hij moet wachten tot haar volgende request binnenkomt, tot 5 s later (gemiddeld 2,5 s).",
          "Elke seconde pollen zou het wachten verkorten, maar de belasting vervijfvoudigen: 10.000 requests per seconde. Die afweging is de <b>polling-belasting</b>."
        ],
        "labels": { "s-a": "nieuwe pos" },
        "metrics": [
          { "label": "Vertraging", "value": "tot 5 s" },
          { "label": "Poll elke 1 s", "value": "10.000 / s" }
        ],
        "flows": [ "pos", "GET", "nieuwe pos" ]
      },
      {
        "title": "Long polling: houd het request open",
        "text": [
          "Bij <b>long polling</b> antwoordt de server niet \"niets nieuws\". Hij houdt het request open tot er nieuws is, of tot een timeout van bijvoorbeeld 30 s.",
          "Zodra Ana een antwoord krijgt, vraagt haar pagina opnieuw. Nieuws komt bijna meteen aan, en requests zakken naar zo'n 330 per seconde."
        ],
        "labels": { "a-s": "GET, vastgehouden" },
        "metrics": [
          { "label": "Requests", "value": "~330 / s" },
          { "label": "Vertraging", "value": "~0 s" }
        ],
        "flows": [ "GET (wacht)", "pos", "nieuwe pos" ],
        "callout": "10.000 requests wachten · antwoord bij nieuws of na 30 s"
      },
      {
        "title": "Server-Sent Events: één response die nooit eindigt",
        "text": [
          "Bij <b>Server-Sent Events</b> (SSE) stuurt de browser één GET en antwoordt de server met <code>text/event-stream</code>, waarna hij blijft schrijven.",
          "Elk event is een paar regels tekst met een <code>id</code> en <code>data</code>. Eén request per kijker, zo lang de pagina openstaat."
        ],
        "labels": {
          "a-s": "GET, één keer",
          "s-a": "event stream"
        },
        "metrics": [
          { "label": "Requests", "value": "1 per kijker" },
          { "label": "Open streams", "value": "10.000" }
        ],
        "flows": [ "pos", "id: 41", "id: 42" ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "De verbinding valt weg: ga verder waar je was",
        "text": [
          "Ana's trein rijdt een tunnel in en de stream breekt. De EventSource van de browser verbindt een paar seconden later vanzelf opnieuw.",
          "Hij stuurt <b>Last-Event-ID</b>: 42, dus de server speelt event 43, dat Ana miste, opnieuw af en gaat dan verder."
        ],
        "takeaway": "Polling vraagt, long polling wacht, SSE streamt. Voor nieuws van server naar browser is SSE de simpelste optie die live is.",
        "labels": { "a-s": "opnieuw verbinden" },
        "metrics": [
          { "label": "Gemiste events", "value": "0" }
        ],
        "flows": [ "Last-Event-ID: 42", "id: 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Een beurspagina pollt elke 2 s voor 6.000 kijkers, maar koersen veranderen één keer per 20 s. Hoeveel requests per seconde brengen ongeveer geen nieuws?",
        "options": [ "300", "2.700", "3.000", "6.000" ],
        "why": "6.000 kijkers / 2 s = 3.000 requests per seconde. Maar 1 op de 10 polls ziet een verandering, dus zo'n 2.700 per seconde komen leeg terug."
      },
      {
        "q": "Een SSE-stream valt weg na event 118. Waardoor hoeft de server events 119 en 120 niet kwijt te raken?",
        "options": [
          "De browser stuurt de body van zijn laatste GET opnieuw",
          "De browser verbindt opnieuw met Last-Event-ID: 118",
          "TCP retransmit de verloren events na het opnieuw verbinden",
          "De server schakelt over op long polling"
        ],
        "why": "EventSource verbindt zelf opnieuw en stuurt de laatste id die hij zag; de server speelt alles daarna opnieuw af. Een nieuwe TCP-verbinding kan geen data van de oude retransmitten."
      }
    ]
  },
  "websockets": {
    "title": "WebSockets",
    "summary": "Een team-chatapp houdt 50.000 verbindingen in twee richtingen open: één HTTP-upgrade, dan frames heen en weer, pings om in leven te blijven, en zorgvuldig opnieuw verbinden als een server vervangen wordt.",
    "nodes": {
      "ben": { "label": "Ben's laptop", "sub": "chattab open" },
      "ana": { "label": "Ana's telefoon", "sub": "zelfde kanaal" },
      "lb": { "label": "Load balancer", "sub": "één socket, één server" },
      "ws1": { "label": "Chatserver A", "sub": "25.000 open sockets" },
      "ws2": { "label": "Chatserver A'", "sub": "nieuwe versie, leeg" }
    },
    "edges": {
      "b-l": "GET + Upgrade",
      "a-l": "socket",
      "l-1": "zelfde socket",
      "l-2": "opnieuw verbinden"
    },
    "steps": [
      {
        "title": "Het begint als een HTTP-request",
        "text": [
          "Ben opent de chat. Zijn browser stuurt een gewone GET met <code>Upgrade: websocket</code>, met de vraag om op deze verbinding van protocol te wisselen.",
          "De server stemt in met <b>101 Switching Protocols</b>. Vanaf nu is de TCP-verbinding geen HTTP meer: ze draagt WebSocket-frames."
        ],
        "metrics": [
          { "label": "Open sockets", "value": "50.000" },
          { "label": "Per server", "value": "25.000" }
        ],
        "flows": [ "Upgrade", "Upgrade", "101", "101" ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Nu kunnen beide kanten altijd praten",
        "text": [
          "Ben typt \"deploy klaar?\". Het reist als één klein <b>frame</b>, met maar 2–14 bytes header, zonder nieuw request.",
          "De server duwt het meteen door Ana's open socket. Geen van beide kanten hoeft eerst te vragen: het kanaal werkt in twee richtingen."
        ],
        "labels": { "b-l": "frames" },
        "flows": [ "frame", "frame", "push", "push" ],
        "callout": "Ben: deploy klaar?"
      },
      {
        "title": "Stille sockets worden gekapt, dus ping",
        "text": [
          "Ana leest mee maar zegt minutenlang niets. NAT-dozen en proxies kappen verbindingen die stil lijken, vaak na zo'n 60 s, en geen van beide kanten hoort het.",
          "Dus stuurt de server elke 30 s een <b>ping</b>-frame en antwoordt de telefoon met een pong. Het verkeer houdt het pad open en bewijst dat de andere kant leeft."
        ],
        "metrics": [
          { "label": "Ping elke", "value": "30 s" },
          { "label": "Idle-grens", "value": "~60 s" }
        ],
        "flows": [ "ping", "ping", "pong", "pong" ]
      },
      {
        "title": "Elke socket zit vast aan één server",
        "text": [
          "Tijd om server A te deployen. Zijn 25.000 sockets leven op die machine; de load balancer kan ze niet naar een andere verhuizen.",
          "Dus A <b>draint</b>: hij neemt geen nieuwe sockets meer aan en stuurt elke client een Close-frame (code 1001, \"going away\"). Een nieuwe kopie, A', staat klaar."
        ],
        "subs": { "ws1": "draint" },
        "metrics": [
          { "label": "Te verhuizen clients", "value": "25.000" }
        ],
        "flows": [ "Close 1001", "Close", "Close" ]
      },
      {
        "title": "Opnieuw verbinden met backoff en jitter",
        "text": [
          "Als 25.000 clients in dezelfde seconde opnieuw verbinden, wordt A' overspoeld. Elke client wacht een willekeurige 0–5 s voor hij opnieuw verbindt, en verdubbelt die grens na elke mislukking: 10 s, 20 s…",
          "Dat is <b>exponential backoff met jitter</b>. Het opnieuw verbinden spreidt zich en A' vult zich rustig."
        ],
        "takeaway": "Langlevende sockets hebben keepalives, nette drains en opnieuw verbinden met jitter nodig.",
        "subs": {
          "ws2": "25.000 open sockets",
          "ws1": "leeg, veilig te stoppen"
        },
        "labels": {
          "a-l": "opnieuw",
          "b-l": "opnieuw"
        },
        "metrics": [
          { "label": "Allemaal tegelijk", "value": "25.000 / s" },
          { "label": "Met jitter", "value": "~5.000 / s" }
        ],
        "flows": [ "retry +0,4 s", "retry +1,7 s", "Upgrade" ]
      }
    ],
    "quiz": [
      {
        "q": "Een WebSocket-chat werkt op kantoor, maar telefoons op mobiele data krijgen na een minuut stilte ongemerkt geen berichten meer. Wat is de meest waarschijnlijke oplossing?",
        "options": [
          "De server overzetten naar HTTP/2",
          "Elke 20–30 s ping/pong-frames sturen",
          "Een groter TCP-window gebruiken",
          "Voor elk bericht een nieuwe socket openen"
        ],
        "why": "Een middlebox kapte de stille verbinding zonder iemand te waarschuwen. Regelmatige pings houden hem actief en onthullen dode tegenpartijen snel."
      },
      {
        "q": "Waarom voegen clients willekeurige jitter toe aan hun wachttijd voor opnieuw verbinden?",
        "options": [
          "Om de WebSocket-handshake veiliger te maken",
          "Zodat duizenden clients die tegelijk afgesneden werden niet allemaal op hetzelfde moment opnieuw verbinden",
          "Omdat browsers opnieuw verbinden binnen 5 s blokkeren",
          "Om de verbinding vast te houden aan de oude server"
        ],
        "why": "Clients die samen afgesneden werden, zouden het ook samen opnieuw proberen. Willekeur spreidt de kudde in de tijd, zodat de nieuwe server niet omvergeblazen wordt."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Een response streamen, en backpressure",
    "summary": "Een server streamt een bestand van 4 GB naar een telefoon die 2 MB/s leest; zonder backpressure loopt zijn geheugen op tot 2 GB, met backpressure blijft het vlak.",
    "nodes": {
      "file": { "label": "Backupbestand", "sub": "4 GB · schijf 500 MB/s" },
      "app": { "label": "Downloadserver", "sub": "geheugen: 50 MB" },
      "buf": { "label": "Socketbuffer", "sub": "kernel · ~4 MB" },
      "ana": { "label": "Ana's telefoon", "sub": "leest 2 MB/s op 4G" }
    },
    "edges": {
      "f-a": "lees 64 KB",
      "a-b": "schrijf",
      "b-p": "data",
      "p-b": "ACK's",
      "b-a": "vol: wacht"
    },
    "steps": [
      {
        "title": "Stuur de body stukje voor stukje",
        "text": [
          "Ana downloadt een backup van 4 GB. De server laadt hem nooit helemaal: hij leest 64 KB, schrijft dat naar de socket, leest het volgende stuk. Dat is <b>streaming</b>.",
          "HTTP/1.1 gebruikt chunked transfer als de grootte nog niet bekend is (de tokens van een AI-model); HTTP/2 stuurt DATA-frames. Zelfde idee."
        ],
        "metrics": [
          { "label": "Bestand", "value": "4 GB" },
          { "label": "Servergeheugen", "value": "50 MB" }
        ],
        "flows": [ "chunk", "chunk", "chunk" ]
      },
      {
        "title": "De lezer is 250× trager",
        "text": [
          "De schijf levert 500 MB/s; Ana's telefoon op 4G neemt 2 MB/s. Het <b>receive window</b> van TCP vertelt de server hoeveel de telefoon nog kan aannemen.",
          "Al snel is het window vol en is de socketbuffer van de kernel, een paar MB, ook vol. Data kan alleen zo snel weg als Ana leest."
        ],
        "subs": { "buf": "kernel · 4 MB, vol" },
        "metrics": [
          { "label": "Schijf", "value": "500 MB/s" },
          { "label": "Telefoon", "value": "2 MB/s" }
        ],
        "flows": [ "segment", "window: 0" ]
      },
      {
        "title": "Negeer het, en het geheugen ontploft",
        "text": [
          "Een naïeve server blijft het bestand toch lezen en stopt elke chunk die hij niet kwijt kan in een <b>onbegrensde queue</b> in zijn eigen geheugen.",
          "Vier seconden later wacht er 2 GB in het RAM. Tien trage downloads zoals die van Ana en het proces heeft geen geheugen meer en wordt afgeschoten."
        ],
        "subs": { "app": "geheugen: 2 GB in queue" },
        "metrics": [
          { "label": "Servergeheugen", "value": "2 GB" },
          { "label": "10 zulke users", "value": "geheugen op" }
        ],
        "flows": [ "chunk", "geblokkeerd" ],
        "callout": "queue: 32.000 chunks en groeiend"
      },
      {
        "title": "Backpressure: de volle buffer zegt \"wacht\"",
        "text": [
          "De oplossing is <b>backpressure</b>. Als de socketbuffer vol is, blokkeert een write of geeft hij \"nu niet\" terug (in Node geeft <code>write()</code> false terug).",
          "De server luistert: hij stopt met het bestand lezen tot de buffer leegloopt. Er stapelt zich niets op in zijn geheugen."
        ],
        "subs": { "app": "geheugen: 50 MB, pauze" },
        "metrics": [
          { "label": "Servergeheugen", "value": "50 MB" }
        ],
        "flows": [ "pauze" ]
      },
      {
        "title": "De traagste lezer bepaalt het tempo",
        "text": [
          "Ana's telefoon leest, ACK's openen het window, de buffer loopt leeg en de server leest de volgende 64 KB. De hele keten draait op 2 MB/s, <b>end-to-end</b>.",
          "Dezelfde keten geldt voor een AI-tokenstream: een trage client vertraagt de writes van de server in plaats van zijn geheugen te vullen."
        ],
        "takeaway": "Buffer nooit zonder grens: als de lezer traag is, pauzeer dan de schrijver.",
        "subs": {
          "app": "geheugen: 50 MB, vlak",
          "buf": "kernel · ~4 MB"
        },
        "labels": { "b-a": "leeg: ga" },
        "metrics": [
          { "label": "Servergeheugen", "value": "50 MB, vlak" },
          { "label": "Snelheid", "value": "2 MB/s end-to-end" }
        ],
        "flows": [ "window open", "leeg", "chunk", "chunk" ]
      }
    ],
    "quiz": [
      {
        "q": "Een proxy leest van een snelle backend en schrijft naar trage clients. Zijn geheugen groeit tot hij crasht. Wat ontbreekt er?",
        "options": [
          "Een groter initieel TCP-window",
          "Backpressure: stop met lezen van de backend zolang de clientsocket vol is",
          "Chunked transfer encoding",
          "Meer worker threads"
        ],
        "why": "De proxy blijft data aannemen die hij niet kan doorgeven. De leeskant pauzeren als de schrijfkant vol is, houdt het geheugen begrensd."
      }
    ]
  }
});
