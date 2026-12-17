// Nederlands: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Wat er gebeurt als je een URL opent",
    "summary": "Ana opent shop.example op café-wifi: een DNS-lookup, een TCP-handshake, een TLS-handshake en een HTTP-request, elk een ronde packets via dezelfde paar hops.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "café-wifi"
      },
      "router": {
        "label": "Café-router",
        "sub": "wifi naar kabel"
      },
      "isp": {
        "label": "ISP",
        "sub": "provider"
      },
      "dns": {
        "label": "DNS-resolver",
        "sub": "namen → adressen"
      },
      "shop": {
        "label": "shop.example",
        "sub": "webserver"
      }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "kabel",
      "i-s": "internet",
      "i-d": "lookup"
    },
    "steps": [
      {
        "title": "Eén klik, veel packets",
        "text": [
          "Ana zit in een café en typt <code>shop.example</code>. De pagina verschijnt een fractie van een seconde later.",
          "Onder de motorkap stuurt haar laptop kleine stukjes data, <b>packets</b> genoemd. Elk packet springt van haar laptop naar de café-router, naar de ISP, over het internet, naar de shop."
        ],
        "metrics": [
          {
            "label": "Hops naar de shop",
            "value": "3 links"
          }
        ],
        "flows": [
          "packet",
          "packet",
          "packet"
        ]
      },
      {
        "title": "Eerst: wat is het adres van shop.example?",
        "text": [
          "Packets dragen nummers, geen namen. Dus vraagt de laptop eerst aan een <b>DNS-resolver</b>: \"Wat is het adres van shop.example?\"",
          "De resolver heeft het in de cache en antwoordt <code>203.0.113.10</code>. Eén kleine vraag, één klein antwoord: ongeveer 20 ms."
        ],
        "subs": {
          "ana": "heeft het adres"
        },
        "metrics": [
          {
            "label": "DNS",
            "value": "20 ms"
          },
          {
            "label": "Totaal tot nu",
            "value": "20 ms"
          }
        ],
        "flows": [
          "shop.example?",
          null,
          null,
          "203.0.113.10",
          null,
          null
        ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Dan: open een verbinding (TCP)",
        "text": [
          "Nu weet de laptop waar hij heen moet. Hij opent een <b>TCP-verbinding</b> met een handshake: SYN heen, SYN-ACK terug, en dan een ACK die vlak voor het volgende bericht vertrekt.",
          "Dat kost één round trip, of RTT: 40 ms van het café naar de shop en terug."
        ],
        "metrics": [
          {
            "label": "TCP-handshake",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Totaal tot nu",
            "value": "60 ms"
          }
        ],
        "flows": [
          "SYN",
          null,
          null,
          "SYN-ACK",
          null,
          null
        ]
      },
      {
        "title": "Dan: spreek encryptie af (TLS)",
        "text": [
          "De shop gebruikt HTTPS, dus doen beide kanten een <b>TLS-handshake</b>: ze controleren het certificaat van de shop en spreken sleutels af.",
          "Met TLS 1.3 is dat nog één round trip: weer 40 ms voordat er pagina-data beweegt."
        ],
        "subs": {
          "shop": "TLS klaar"
        },
        "metrics": [
          {
            "label": "TLS 1.3",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Totaal tot nu",
            "value": "100 ms"
          }
        ],
        "flows": [
          "ClientHello",
          null,
          null,
          "ServerHello + cert",
          null,
          null
        ]
      },
      {
        "title": "Eindelijk: vraag de pagina op (HTTP)",
        "text": [
          "Pas nu stuurt de browser het <b>HTTP-request</b>: <code>GET /</code>. De shop bouwt de pagina en stuurt hem terug in een stroom packets.",
          "Servertijd plus overdracht: ongeveer 120 ms."
        ],
        "subs": {
          "ana": "pagina geladen"
        },
        "metrics": [
          {
            "label": "HTTP",
            "value": "120 ms"
          },
          {
            "label": "Totaal",
            "value": "220 ms"
          }
        ],
        "flows": [
          "GET /",
          null,
          null,
          "200 OK + HTML",
          null,
          null
        ]
      },
      {
        "title": "Vier rondes, één keten",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Bijna de helft van het wachten, 100 van de 220 ms, zijn <b>round trips</b> voordat de pagina zelfs maar begint.",
          "Deze cursus opent elk onderdeel: de links, de routers, de adressen en de protocollen erbovenop."
        ],
        "takeaway": "Een URL openen = DNS-lookup → TCP-handshake → TLS-handshake → HTTP-request, allemaal als packets over dezelfde hops.",
        "metrics": [
          {
            "label": "Setup (DNS+TCP+TLS)",
            "value": "100 ms"
          },
          {
            "label": "Totaal",
            "value": "220 ms"
          }
        ],
        "flows": [
          "packets",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ana's round trip naar een verre shop is 150 ms in plaats van 40 ms. Welk deel van het laden groeit het meest?",
        "options": [
          "Alleen de DNS-lookup",
          "Alles wat een round trip nodig heeft: TCP, TLS en HTTP",
          "Niets: round trips hangen niet af van afstand",
          "Alleen de tijd die de server aan de pagina bouwt"
        ],
        "why": "Elke handshake en het request zelf kosten minstens één round trip, dus een langere RTT betaal je bij elke ronde opnieuw."
      },
      {
        "q": "Waarom praat de laptop met een DNS-resolver voordat hij contact zoekt met shop.example?",
        "options": [
          "Om het certificaat van de shop te controleren",
          "Om het IP-adres van de shop te vinden, want packets worden op nummer geadresseerd",
          "Om de TCP-verbinding sneller te openen"
        ],
        "why": "Routers sturen packets door op IP-adres. DNS zet de naam eerst om in dat adres."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Lagen: elke laag voegt een eigen header toe",
    "summary": "Ana's HTTP-request krijgt een TCP-header, een IP-header en een frame eromheen; elke router vervangt alleen het buitenste frame.",
    "nodes": {
      "app": {
        "label": "Applicatie",
        "sub": "browser · HTTP"
      },
      "tcp": {
        "label": "Transport",
        "sub": "TCP · ports"
      },
      "ip": {
        "label": "Netwerk",
        "sub": "IP · adressen"
      },
      "link": {
        "label": "Link",
        "sub": "Wi-Fi / Ethernet"
      },
      "hana": {
        "label": "Ana",
        "sub": "laptop"
      },
      "r1": {
        "label": "Router A",
        "sub": "wifi → glasvezel"
      },
      "r2": {
        "label": "Router B",
        "sub": "volgende hop"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      },
      "eth": {
        "label": "Frame-hdr",
        "sub": "14 B",
        "tag": "link"
      },
      "iph": {
        "label": "IP-hdr",
        "sub": "20 B",
        "tag": "netwerk"
      },
      "tcph": {
        "label": "TCP-hdr",
        "sub": "20 B",
        "tag": "transport"
      },
      "data": {
        "label": "GET /",
        "sub": "HTTP · 400 B",
        "tag": "data"
      },
      "fcs": {
        "label": "FCS",
        "sub": "4 B",
        "tag": "link"
      }
    },
    "edges": {
      "app-data": "schrijft",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "glasvezel",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "De browser schrijft een request",
        "text": [
          "Ana's browser wil de homepage van de shop. Hij schrijft een HTTP-request van 400 bytes: <code>GET /</code> plus wat headers.",
          "De browser geeft alleen om deze tekst. Hem daar krijgen is het werk van de <b>lagen</b> eronder."
        ],
        "metrics": [
          {
            "label": "Grootte",
            "value": "400 B"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "TCP voegt ports toe",
        "text": [
          "De transportlaag zet er een <b>TCP-header</b> van 20 bytes voor: bronport 51000, doelport 443, plus volgnummers zodat verloren data opnieuw verstuurd kan worden.",
          "Hij leest de HTTP-tekst niet. Hij pakt hem alleen in."
        ],
        "metrics": [
          {
            "label": "Grootte",
            "value": "420 B"
          }
        ],
        "flows": [
          "data",
          "+20 B"
        ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "IP voegt adressen toe",
        "text": [
          "De netwerklaag voegt een <b>IP-header</b> van 20 bytes toe: wie het stuurde, waar het heen gaat (203.0.113.10) en een hopteller (TTL).",
          "Header + inhoud is nu een IP-packet. Routers lezen deze header om de volgende hop te kiezen."
        ],
        "metrics": [
          {
            "label": "Grootte",
            "value": "440 B"
          }
        ],
        "flows": [
          "segment",
          "+20 B"
        ],
        "callout": "naar 203.0.113.10 · TTL 64"
      },
      {
        "title": "De link pakt het in een frame",
        "text": [
          "Als laatste stopt de linklaag het packet in een <b>frame</b>: vooraan een header met het hardwareadres van het volgende apparaat, achteraan een checksum van 4 bytes (FCS).",
          "Hier met de groottes van Ethernet: 14 + 4 bytes. Dit is wat echt door de lucht of over de draad gaat."
        ],
        "takeaway": "Elke laag pakt in wat hij van boven kreeg en kijkt er nooit in.",
        "metrics": [
          {
            "label": "Op de draad",
            "value": "458 B"
          },
          {
            "label": "Headers",
            "value": "58 B"
          }
        ],
        "flows": [
          "packet",
          "+18 B"
        ]
      },
      {
        "title": "Elke router vervangt alleen het frame",
        "text": [
          "Een frame leeft maar één link lang. Router A haalt het wifi-frame eraf, leest de IP-header en stopt hetzelfde packet in een nieuw frame voor de glasvezel.",
          "De IP- en TCP-headers reizen helemaal mee; alleen de TTL gaat bij elke router met één omlaag. Dit is <b>encapsulatie</b>."
        ],
        "subs": {
          "eth": "nieuw per link",
          "iph": "TTL 64 → 63"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "vervangen"
          },
          {
            "label": "IP-packet",
            "value": "behouden"
          }
        ],
        "flows": [
          "wifi-frame",
          "nieuw frame"
        ]
      },
      {
        "title": "De grens van 1.500 bytes",
        "text": [
          "Ethernet draagt maximaal 1.500 bytes packet per frame: de <b>MTU</b>. De IP- en TCP-headers nemen er 40 van in.",
          "Eén packet van volle grootte bevat dus hooguit 1.460 bytes pagina-data. Een foto van 1 MB heeft ongeveer 700 packets nodig."
        ],
        "takeaway": "Data in TCP in IP in een frame; routers herschrijven het frame, het packet reist end-to-end.",
        "subs": {
          "data": "tot 1.460 B"
        },
        "metrics": [
          {
            "label": "MTU",
            "value": "1.500 B"
          },
          {
            "label": "Max. data",
            "value": "1.460 B"
          },
          {
            "label": "Headerkosten",
            "value": "2,7%"
          }
        ],
        "flows": [
          "vol packet",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een packet passeert 6 routers tussen Ana en de shop. Hoe vaak wordt het IP-doeladres herschreven?",
        "options": [
          "6 keer, één keer per router",
          "Nooit; alleen het frame (linkheader) wordt bij elke hop vervangen",
          "Twee keer: bij de eerste en de laatste router",
          "Alleen als de link van wifi naar glasvezel wisselt"
        ],
        "why": "Routers halen het linklaag-frame eraf en bouwen het opnieuw, maar het IP-doel blijft end-to-end hetzelfde (alleen de TTL verandert). NAT is de uitzondering, die komt later."
      },
      {
        "q": "Hoeveel TCP-data past er bij een MTU van 1.500 bytes in één packet met IP- en TCP-headers van 20 bytes?",
        "options": [
          "1.500 bytes",
          "1.480 bytes",
          "1.460 bytes",
          "1.442 bytes"
        ],
        "why": "De MTU telt het IP-packet: 1.500 − 20 (IP) − 20 (TCP) = 1.460 bytes. De Ethernet-header en FCS vallen buiten de MTU."
      }
    ]
  }
});
