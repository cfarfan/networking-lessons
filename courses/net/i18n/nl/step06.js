// Nederlands: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Ports en sockets",
    "summary": "Ana's laptop draait tegelijk een browser, een game en een mailapp: het IP-adres brengt packets naar de laptop, het portnummer brengt elk packet naar het juiste programma.",
    "nodes": {
      "web": { "label": "Browser", "sub": "shop.example" },
      "game": { "label": "Game", "sub": "live potje" },
      "mail": { "label": "Mailapp", "sub": "checkt inbox" },
      "os": { "label": "Netwerkstack OS", "sub": "één IP-adres", "tag": "kernel" },
      "shop": { "label": "Webserver", "sub": "203.0.113.10", "tag": "server" },
      "gsrv": { "label": "Gameserver", "sub": "198.51.100.7", "tag": "server" },
      "msrv": { "label": "Mailserver", "sub": "203.0.113.25", "tag": "server" }
    },
    "edges": {
      "o-s": "TCP",
      "o-g": "UDP",
      "o-m": "TCP"
    },
    "groups": {
      "lap": "Ana's laptop · 192.0.2.10"
    },
    "steps": [
      {
        "title": "Drie programma's, één adres",
        "text": [
          "Ana's laptop heeft één IP-adres, 192.0.2.10. Op dit moment praten een browser, een game en een mailapp tegelijk met het internet.",
          "IP brengt elk packet naar de laptop. Maar welk <b>programma</b> moet elk packet krijgen?"
        ],
        "metrics": [
          { "label": "IP-adressen", "value": "1" },
          { "label": "Programma's online", "value": "3" }
        ],
        "flows": [ "packet", "packet", "packet" ]
      },
      {
        "title": "Servers wachten op bekende ports",
        "text": [
          "Een <b>port</b> is een getal van 16 bits (0–65535) dat één programma op een machine aanwijst. Servers luisteren op afgesproken nummers.",
          "HTTPS gebruikt 443 en beveiligde IMAP-mail gebruikt 993. De server van deze game koos gewoon 27015."
        ],
        "subs": {
          "shop": "203.0.113.10 :443",
          "gsrv": "198.51.100.7 :27015",
          "msrv": "203.0.113.25 :993"
        },
        "labels": {
          "o-s": "TCP :443",
          "o-g": "UDP :27015",
          "o-m": "TCP :993"
        },
        "metrics": [
          { "label": "Portgrootte", "value": "16 bits" },
          { "label": "HTTPS", "value": ":443" }
        ]
      },
      {
        "title": "Elke app krijgt een tijdelijke port",
        "text": [
          "Als een app een verbinding opent, geeft het OS hem een vrije <b>ephemeral port</b> uit een hoog bereik (49152–65535 volgens de IANA-regel).",
          "De browser krijgt 51000, de game 51001, de mailapp 51002. Elk packet dat Ana stuurt draagt dat nummer als bronport."
        ],
        "subs": {
          "web": "port 51000",
          "game": "port 51001",
          "mail": "port 51002"
        },
        "flows": [ ":51000", ":51001", ":51002" ]
      },
      {
        "title": "De port kiest het programma",
        "text": [
          "Een antwoord van de mailserver komt binnen voor 192.0.2.10, port 51002. Het OS leest de port en geeft de data alleen aan de mailapp.",
          "Inkomende packets op port naar programma's sorteren heet <b>demultiplexing</b>."
        ],
        "takeaway": "IP vindt de machine; de port vindt het programma.",
        "flows": [ "naar :51002", "nieuwe mail" ],
        "callout": "dst port 51002 → Mailapp"
      },
      {
        "title": "Een socket en zijn 5-tuple",
        "text": [
          "Het uiteinde van een gesprek aan de kant van het programma is een <b>socket</b>. Het OS onderscheidt sockets aan vijf waarden: bron-IP, bronport, doel-IP, doelport en protocol.",
          "Open een tweede browsertab naar dezelfde shop en alleen de bronport verschilt (51003), en dat is genoeg."
        ],
        "takeaway": "Verander één van de vijf waarden en het is een andere verbinding.",
        "subs": { "web": "ports 51000, 51003" },
        "metrics": [
          { "label": "Waarden per verbinding", "value": "5" }
        ],
        "flows": [ "tab 1", "tab 2", ":51000", ":51003" ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "Ben's laptop voert twee videogesprekken met dezelfde server, allebei via UDP naar port 3478. Hoe houdt zijn OS de twee gesprekken uit elkaar?",
        "options": [
          "Aan de doelport",
          "Aan de bronport die elk gesprek kreeg",
          "Aan het IP-adres van de server",
          "Dat kan niet: maar één gesprek per server werkt"
        ],
        "why": "Doel-IP, doelport en protocol zijn gelijk, dus de bronport is wat de twee 5-tuples verschillend maakt."
      },
      {
        "q": "Een packet bereikt 192.0.2.10 met doelport 993. Wat bepaalt welk programma het leest?",
        "options": [
          "De router vóór de laptop",
          "Het IP-adres",
          "Het OS, dat de socket opzoekt die aan port 993 gebonden is (en de rest van de 5-tuple)"
        ],
        "why": "Routers gebruiken alleen het IP-adres. Zodra het packet op de machine is, koppelt het OS de port (en de andere tuple-waarden) aan een socket."
      }
    ]
  },
  "udp": {
    "title": "UDP: sturen en hopen",
    "summary": "Ana's spraakgesprek en haar game sturen via UDP: geen handshake, geen resend, geen volgorde, en een verloren packet wordt gewoon overgeslagen omdat een laat packet toch nutteloos zou zijn.",
    "nodes": {
      "ana": { "label": "Ana's telefoon", "sub": "spraakgesprek" },
      "net": { "label": "Internet", "sub": "best effort" },
      "ben": { "label": "Ben's telefoon", "sub": "speelt de audio" },
      "hdr": { "label": "UDP-header · 8 bytes", "sub": "src port · dst port · lengte · checksum" },
      "game": { "label": "Gameserver", "sub": "30 updates / s", "tag": "server" }
    },
    "edges": {
      "a-n": "UDP",
      "n-b": "UDP",
      "g-a": "posities"
    },
    "steps": [
      {
        "title": "Geen handshake: gewoon sturen",
        "text": [
          "Ana belt Ben. Haar telefoon maakt van elke 20 ms geluid één <b>datagram</b> en stuurt het meteen via UDP.",
          "Er is geen setup en geen verbinding: het eerste packet draagt al spraak."
        ],
        "metrics": [
          { "label": "Packets", "value": "50 / s" },
          { "label": "Setuptijd", "value": "0 ms" }
        ],
        "flows": [ "#1", "#1" ]
      },
      {
        "title": "Een piepkleine header",
        "text": [
          "De <b>UDP-header</b> is maar 8 bytes: bronport, doelport, lengte en checksum, elk 2 bytes.",
          "De header van TCP is minstens 20 bytes. UDP voegt ports en een checksum aan IP toe, en verder niets."
        ],
        "metrics": [
          { "label": "UDP-header", "value": "8 bytes" },
          { "label": "TCP-header", "value": "≥ 20 bytes" }
        ],
        "flows": [ "8 B + spraak" ]
      },
      {
        "title": "2% van de packets komt nooit aan",
        "text": [
          "Het netwerk is <b>best effort</b>: het mag packets laten vallen. In dit gesprek raakt 2% kwijt, één packet op vijftig.",
          "UDP merkt het niet en stuurt niets opnieuw. Ben's app verbergt elk gat van 20 ms door eroverheen te strijken."
        ],
        "subs": { "ben": "gat: 20 ms overgeslagen" },
        "metrics": [
          { "label": "Verlies", "value": "2%" },
          { "label": "Resends", "value": "0" }
        ],
        "flows": [ "#7", "#8 kwijt", "#7" ]
      },
      {
        "title": "Te laat is nutteloos",
        "text": [
          "Waarom niet opnieuw sturen? Ben's telefoon speelt geluid af met maar zo'n 60 ms buffer. Een resend kost een round trip plus een timeout, dus hij zou aankomen nadat zijn moment al gespeeld was.",
          "Voor live audio is een packet dat <b>te laat</b> komt net zo erg als een verloren packet."
        ],
        "takeaway": "Als oude data geen waarde heeft, voegt opnieuw sturen alleen vertraging toe.",
        "flows": [ "#8 nog eens?" ],
        "callout": "#8 moest 100 ms geleden: weg ermee"
      },
      {
        "title": "Ook geen volgorde: de app beslist",
        "text": [
          "UDP geeft datagrammen aan de app in welke volgorde ze ook aankomen. Een gameserver stuurt 30 positie-updates per seconde; als update 41 kwijtraakt, vervangt update 42 hem 33 ms later.",
          "Apps die erom geven voegen hun eigen <b>volgnummers</b> toe en negeren gewoon alles wat ouder is dan wat ze al hebben."
        ],
        "subs": { "ana": "spraak + game" },
        "metrics": [
          { "label": "Update elke", "value": "33 ms" }
        ],
        "flows": [ "pos 41", "pos 42" ]
      },
      {
        "title": "Waar UDP wint",
        "text": [
          "UDP past bij korte vragen en live data: een <b>DNS</b>-query is één datagram heen en één terug, en de app vraagt gewoon opnieuw bij een timeout. Spraak, videobellen en games gebruiken het omdat vers belangrijker is dan compleet."
        ],
        "takeaway": "UDP: ports en een checksum. Volgorde, resends en tempo zijn aan de app.",
        "flows": [ "spraak", "spraak", "pos 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Een live sportstream via UDP verliest frame 900. De kijker ziet nu frame 960. Wat moet de speler doen?",
        "options": [
          "De server vragen frame 900 opnieuw te sturen",
          "Pauzeren tot frame 900 aankomt",
          "Het overslaan en de nieuwste frames blijven afspelen",
          "Overstappen op een grotere UDP-header"
        ],
        "why": "Frame 900 ligt al in het verleden. Bij live data kost een gat overslaan minder dan wachten op een resend."
      },
      {
        "q": "Hoe groot is een UDP-header?",
        "options": [ "8 bytes", "20 bytes", "40 bytes" ],
        "why": "Vier velden van 2 bytes: bronport, doelport, lengte, checksum. TCP heeft minstens 20 bytes nodig."
      }
    ]
  },
  "tcp-handshake": {
    "title": "De three-way handshake van TCP",
    "summary": "Ana's laptop in Lima opent een TCP-verbinding met een server in Virginia, 120 ms verderop: drie segmenten, één round trip, voor er ook maar één byte data gaat.",
    "nodes": {
      "ana": { "label": "Ana's laptop", "sub": "Lima" },
      "srv": { "label": "shop.example", "sub": "Virginia · :443" },
      "tl": { "label": "Tijdlijn", "sub": "t = 0 ms" }
    },
    "edges": {
      "a-s": "naar server",
      "s-a": "naar Ana"
    },
    "steps": [
      {
        "title": "Lima naar Virginia: 120 ms round trip",
        "text": [
          "Ana wil een pagina van een server in Virginia. Een packet doet er zo'n 60 ms over per richting, dus één <b>round trip time</b> (RTT) is 120 ms.",
          "TCP stuurt geen data tot beide kanten het erover eens zijn dat er een verbinding is."
        ],
        "metrics": [
          { "label": "RTT", "value": "120 ms" },
          { "label": "Enkele reis", "value": "60 ms" }
        ]
      },
      {
        "title": "SYN: \"laten we praten, ik begin bij 8152\"",
        "text": [
          "Ana's laptop stuurt een <b>SYN</b>-segment. Het draagt haar initiële volgnummer, een willekeurige waarde van 32 bits; hier een speelgoedwaarde 8152.",
          "Willekeurige startnummers voorkomen dat verdwaalde segmenten van een oude verbinding, of een blinde aanvaller, ertussen passen."
        ],
        "subs": { "tl": "t = 60 ms: SYN komt aan" },
        "labels": { "a-s": "SYN" },
        "flows": [ "SYN seq=8152" ],
        "callout": "SYN, seq = 8152 (speelgoed; echte zijn willekeurig)"
      },
      {
        "title": "SYN-ACK: \"binnen, ik begin bij 30117\"",
        "text": [
          "De server antwoordt met één <b>SYN-ACK</b>-segment: zijn eigen willekeurige start (speelgoed 30117) en ack = 8153, wat betekent \"ik heb je SYN, stuur hierna byte 8153\".",
          "Het bereikt Ana 120 ms nadat ze begon."
        ],
        "subs": { "tl": "t = 120 ms: SYN-ACK komt aan" },
        "labels": { "s-a": "SYN-ACK" },
        "flows": [ "SYN-ACK" ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, en data er direct achteraan",
        "text": [
          "Ana stuurt de laatste <b>ACK</b> (ack = 30118) en kan haar request in dezelfde vlucht meesturen. De handshake kostte één volle RTT voordat er data bewoog.",
          "Het request komt aan op 180 ms; de eerste byte van het antwoord bereikt Ana op 240 ms."
        ],
        "takeaway": "Een nieuwe TCP-verbinding kost één round trip voor de data.",
        "subs": { "tl": "t = 240 ms: eerste antwoordbyte" },
        "labels": {
          "a-s": "ACK + request",
          "s-a": "data"
        },
        "metrics": [
          { "label": "Handshake", "value": "120 ms" },
          { "label": "Eerste antwoordbyte", "value": "240 ms" }
        ],
        "flows": [ "ACK + GET", "pagina" ]
      },
      {
        "title": "Sluiten: één FIN per richting",
        "text": [
          "Als Ana klaar is, stuurt elke kant een <b>FIN</b> (\"geen data meer van mij\") en de ander ACKt die: tot vier segmenten, vaak drie als een ACK met een FIN meerijdt.",
          "De kant die eerst sloot wacht even in TIME-WAIT, zodat late verdwaalde segmenten uitsterven."
        ],
        "takeaway": "Openen: SYN, SYN-ACK, ACK. Sluiten: een FIN en een ACK per richting.",
        "subs": { "tl": "dicht · Ana in TIME-WAIT" },
        "labels": {
          "a-s": "FIN",
          "s-a": "ACK, FIN"
        },
        "flows": [ "FIN", "ACK + FIN" ]
      }
    ],
    "quiz": [
      {
        "q": "Een telefoon in Madrid opent een nieuwe TCP-verbinding met een server op 80 ms (round trip) en stuurt direct na de handshake een request. Wanneer komt op zijn vroegst de eerste byte van het antwoord aan?",
        "options": [ "80 ms", "160 ms", "240 ms", "40 ms" ],
        "why": "Eén RTT voor SYN/SYN-ACK, dan één RTT voor request en antwoord: 2 × 80 ms = 160 ms (zonder servertijd)."
      },
      {
        "q": "Waarom kiest elke kant een willekeurig initieel volgnummer in plaats van bij 0 te beginnen?",
        "options": [
          "Om de header te comprimeren",
          "Zodat segmenten van een oude verbinding of een blinde aanvaller vrijwel nooit in de nieuwe passen",
          "Om de handshake sneller te maken"
        ],
        "why": "Een segment wordt alleen geaccepteerd als zijn volgnummer in het verwachte venster valt. Willekeurige startpunten zorgen dat oude of vervalste segmenten bijna altijd missen."
      }
    ]
  }
});
