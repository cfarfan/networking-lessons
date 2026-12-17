// Nederlands: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Adressen en subnets",
    "summary": "Ana's laptop op 192.168.1.20/24 splitst elk adres in een netwerkdeel en een hostdeel, en beslist daarmee: direct bezorgen, of het packet aan de router geven.",
    "nodes": {
      "o1": { "label": "192", "sub": "8 bits" },
      "o2": { "label": "168", "sub": "8 bits" },
      "o3": { "label": "1", "sub": "8 bits" },
      "o4": { "label": "20", "sub": "8 bits" },
      "mask": { "label": "/24 = masker 255.255.255.0", "sub": "eerste 24 bits: netwerk" },
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "tv": { "label": "Smart-tv", "sub": "192.168.1.30" },
      "rtr": { "label": "Thuisrouter", "sub": "192.168.1.1 · gateway" },
      "srv": { "label": "shop.example", "sub": "203.0.113.10" }
    },
    "edges": {
      "a-t": "direct",
      "a-r": "naar gateway",
      "r-s": "internet"
    },
    "groups": {
      "home": "Thuisnetwerk 192.168.1.0/24"
    },
    "steps": [
      {
        "title": "Een IPv4-adres is 32 bits",
        "text": [
          "Ana's laptop heeft het adres <code>192.168.1.20</code>. Het is één getal van 32 bits, geschreven als vier stukken van 8 bits (0–255) met punten.",
          "Dat geeft zo'n 4,3 miljard mogelijke <b>IPv4-adressen</b>."
        ],
        "metrics": [
          { "label": "Bits", "value": "32" },
          { "label": "Adressen", "value": "≈ 4,3 miljard" }
        ]
      },
      {
        "title": "/24: het netwerkdeel en het hostdeel",
        "text": [
          "Het adres komt met een <b>prefixlengte</b>: <code>/24</code>. De eerste 24 bits (<code>192.168.1</code>) noemen het netwerk; de laatste 8 bits (<code>20</code>) noemen het apparaat erop.",
          "Dezelfde splitsing schrijf je soms als masker, 255.255.255.0."
        ],
        "subs": {
          "o1": "netwerk",
          "o2": "netwerk",
          "o3": "netwerk",
          "o4": "host"
        }
      },
      {
        "title": "Eén /24 = 256 adressen",
        "text": [
          "Met 8 hostbits zijn er 2⁸ = 256 adressen, <code>.0</code> tot <code>.255</code>. Dat blok is een <b>subnet</b>.",
          "<code>.0</code> noemt het netwerk zelf en <code>.255</code> is de broadcast van het subnet, dus blijven er 254 over voor apparaten."
        ],
        "subs": { "o4": ".0 – .255" },
        "metrics": [
          { "label": "Adressen", "value": "256" },
          { "label": "Bruikbare hosts", "value": "254" }
        ]
      },
      {
        "title": "Zelfde subnet: direct bezorgen",
        "text": [
          "Ana cast een video naar de tv op <code>192.168.1.30</code>. Haar laptop vergelijkt de eerste 24 bits: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Zelfde subnet, dus het is een <b>buur</b>: het packet gaat rechtstreeks over de lokale link, zonder router."
        ],
        "subs": {
          "o1": "vs 192",
          "o2": "vs 168",
          "o3": "vs 1",
          "o4": "vs 30"
        },
        "flows": [ "naar .30" ],
        "callout": "192.168.1 = 192.168.1 → lokaal"
      },
      {
        "title": "Ander subnet: stuur het naar de gateway",
        "text": [
          "Nu opent Ana shop.example op <code>203.0.113.10</code>. De eerste 24 bits verschillen, dus het zit niet op haar link.",
          "Haar laptop geeft het packet aan zijn <b>default gateway</b>, de router op <code>192.168.1.1</code>, die het richting internet doorstuurt."
        ],
        "takeaway": "Vergelijk de netwerkbits: zelfde subnet → direct sturen; anders → naar de default gateway.",
        "subs": {
          "o1": "vs 203",
          "o2": "vs 0",
          "o3": "vs 113",
          "o4": "vs 10"
        },
        "flows": [ "naar 203.0.113.10", null ],
        "callout": "203.0.113 ≠ 192.168.1 → gateway"
      }
    ],
    "quiz": [
      {
        "q": "Een laptop is 10.20.30.40/24. Welk adres zit in hetzelfde subnet?",
        "options": [ "10.20.31.40", "10.20.30.200", "10.21.30.40", "10.20.40.30" ],
        "why": "Bij /24 moeten de eerste drie getallen gelijk zijn: 10.20.30.x. Alleen 10.20.30.200 voldoet."
      },
      {
        "q": "Hoeveel apparaten kunnen een adres krijgen in een /24-subnet?",
        "options": [ "256", "255", "254", "24" ],
        "why": "8 hostbits geven 256 adressen, min het netwerkadres (.0) en de broadcast (.255): 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: van een IP-adres naar een MAC-adres",
    "summary": "Ana's laptop kent het IP-adres van de router maar heeft zijn MAC-adres nodig; ARP vraagt het aan de hele link, cachet het antwoord, en kan door Mallory voor de gek worden gehouden.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "sw": { "label": "Thuisswitch", "sub": "één link" },
      "rtr": { "label": "Router", "sub": "192.168.1.1 · 58:ef:68:00:00:01" },
      "mal": { "label": "Mallory", "sub": "192.168.1.66 · 02:66:66:66:66:66", "tag": "aanvaller" },
      "cache": { "label": "Ana's ARP-cache", "sub": "(leeg)" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Een IP-adres, maar geen MAC",
        "text": [
          "Ana's laptop wil een packet naar het internet sturen, dus het gaat naar de gateway <code>192.168.1.1</code>.",
          "Maar op de link worden frames op MAC geadresseerd. De laptop heeft het <b>MAC-adres</b> van de router nodig, en zijn cache is leeg."
        ],
        "callout": "volgende hop 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"Wie heeft 192.168.1.1?\"",
        "text": [
          "De laptop broadcast een <b>ARP-request</b> naar <code>ff:ff:ff:ff:ff:ff</code>: \"Wie heeft 192.168.1.1? Zeg het tegen 192.168.1.20.\"",
          "Elk apparaat op de link ontvangt het, Mallory ook."
        ],
        "flows": [ "wie heeft .1?", null, null ]
      },
      {
        "title": "De eigenaar antwoordt",
        "text": [
          "Alleen de router heeft <code>192.168.1.1</code>, dus alleen hij antwoordt, rechtstreeks aan Ana: een <b>ARP-reply</b> die zegt \"192.168.1.1 is at 58:ef:68:00:00:01\".",
          "Mallory negeert het request."
        ],
        "flows": [ ".1 is at 58:ef…", null ]
      },
      {
        "title": "Cachen, dan sturen",
        "text": [
          "De laptop bewaart het paar in zijn <b>ARP-cache</b>, meestal een paar minuten, zodat hij niet voor elk packet hoeft te vragen.",
          "Nu gaat elk packet voor het internet in een frame geadresseerd aan de MAC van de router."
        ],
        "takeaway": "ARP: broadcast de vraag, cache het unicast-antwoord.",
        "subs": { "cache": "192.168.1.1 → 58:ef:68:00:00:01" },
        "flows": [ "opslaan", "frame naar 58:ef…", null ]
      },
      {
        "title": "ARP gelooft iedereen",
        "text": [
          "ARP heeft geen bewijs van wie er praat. Mallory stuurt Ana een ongevraagd antwoord: \"192.168.1.1 is at 02:66:66:66:66:66\", en herhaalt het om de paar seconden.",
          "Ana's laptop overschrijft zijn cache. Dit is <b>ARP-spoofing</b>."
        ],
        "subs": { "cache": "192.168.1.1 → 02:66:66:66:66:66" },
        "flows": [ ".1 is at 02:66…", null, "overschrijf" ]
      },
      {
        "title": "Mallory in het midden",
        "text": [
          "Ana's frames gaan nu naar Mallory, die ze leest en doorgeeft aan de echte router, zodat niets kapot lijkt: een <b>man-in-the-middle</b>.",
          "Verdediging: switches die ARP-replies checken tegen DHCP-gegevens, en encryptie (HTTPS, VPN) zodat wat zij ziet onleesbaar is."
        ],
        "takeaway": "ARP vertrouwt elk antwoord op de link, dus iedereen erop kan je verkeer omleiden.",
        "metrics": [
          { "label": "Ana merkt", "value": "niets" }
        ],
        "flows": [ "naar 02:66…", null, "doorgegeven" ]
      }
    ],
    "quiz": [
      {
        "q": "Ana's laptop stuurt een packet naar shop.example op 203.0.113.10. Naar wiens MAC-adres doet hij een ARP?",
        "options": [
          "Dat van 203.0.113.10",
          "Dat van de default gateway",
          "Dat van de DNS-server",
          "Zijn eigen"
        ],
        "why": "203.0.113.10 zit niet in haar subnet, dus het frame gaat naar de volgende hop, de gateway. ARP lost alleen adressen op de lokale link op."
      },
      {
        "q": "Waarom kan Mallory Ana's ARP-cache vergiftigen?",
        "options": [
          "ARP-replies zijn versleuteld met een zwakke sleutel",
          "ARP heeft geen authenticatie: hosts accepteren replies van iedereen op de link",
          "Mallory beheert de DNS-server",
          "De router stuurt ARP door naar het internet"
        ],
        "why": "ARP is ontworpen voor vertrouwde links. Elk apparaat kan elk IP-adres claimen, en de meeste hosts werken hun cache bij als ze iets te horen krijgen."
      }
    ]
  },
  "longest-prefix": {
    "title": "Longest-prefix match",
    "summary": "Een ISP-router heeft drie overlappende routes; voor elk packet kiest hij de meest specifieke die past, en verlaagt hij de TTL van het packet met één.",
    "nodes": {
      "in": { "label": "Klanten", "sub": "packets komen binnen" },
      "rtr": { "label": "ISP-router", "sub": "zoekt elk packet op" },
      "up": { "label": "Upstream", "sub": "rest van het internet" },
      "ca": { "label": "Core A", "sub": "heel 10.x" },
      "br": { "label": "Filiaal B", "sub": "één kantoor" },
      "r0": { "label": "0.0.0.0/0 → Upstream", "sub": "default route" },
      "r8": { "label": "10.0.0.0/8 → Core A", "sub": "8 bits moeten kloppen" },
      "r24": { "label": "10.1.2.0/24 → Filiaal B", "sub": "24 bits moeten kloppen" }
    },
    "edges": {
      "i-r": "packet"
    },
    "steps": [
      {
        "title": "Een tabel met overlappende routes",
        "text": [
          "Een ISP-router heeft een <b>forwarding table</b>: adresblokken en waar ze heen moeten. Deze drie overlappen: 10.1.2.0/24 ligt binnen 10.0.0.0/8, en /0 dekt alles.",
          "Eén adres kan dus op meerdere regels passen. Welke wint?"
        ],
        "metrics": [
          { "label": "Routes", "value": "3" }
        ]
      },
      {
        "title": "Packet 1: alleen de default past",
        "text": [
          "Er komt een packet binnen voor <code>198.51.100.7</code>. Het zit niet in 10.x, dus alleen <code>0.0.0.0/0</code> past: de <b>default route</b>, \"al het andere\".",
          "Het gaat naar Upstream. De router verlaagt ook zijn TTL van 64 naar 63."
        ],
        "metrics": [
          { "label": "Match", "value": "/0" }
        ],
        "flows": [ "198.51.100.7", "TTL 63" ]
      },
      {
        "title": "Packet 2: /8 wint van /0",
        "text": [
          "Dan <code>10.9.8.7</code>. Twee regels passen: /0 en 10.0.0.0/8. De router neemt die met de langere prefix, /8, omdat die meer zegt over waar dit adres woont.",
          "Die regel heet <b>longest-prefix match</b>."
        ],
        "metrics": [
          { "label": "Matches", "value": "/0, /8" },
          { "label": "Gekozen", "value": "/8" }
        ],
        "flows": [ "10.9.8.7", "TTL 63" ]
      },
      {
        "title": "Packet 3: de meest specifieke wint",
        "text": [
          "Als laatste <code>10.1.2.50</code>. Alle drie de regels passen. De /24 is de <b>meest specifieke</b>: 24 bits komen overeen met het adres.",
          "Het gaat naar Filiaal B, ook al zou de /8 ook \"werken\". Zo kun je één kantoor uit een groter blok knippen."
        ],
        "takeaway": "Gebruik van alle passende routes die met de langste prefix.",
        "metrics": [
          { "label": "Matches", "value": "/0, /8, /24" },
          { "label": "Gekozen", "value": "/24" }
        ],
        "flows": [ "10.1.2.50", "TTL 63" ]
      },
      {
        "title": "TTL: de hopteller",
        "text": [
          "Elke router verlaagt de <b>TTL</b> met één. Een packet dat met TTL 1 binnenkomt zou op 0 uitkomen, dus de router gooit het weg en stuurt de zender een ICMP-bericht \"time exceeded\".",
          "Dat doodt packets die vastzitten in een routinglus. Traceroute gebruikt het expres om elke hop op te sommen."
        ],
        "takeaway": "Elke hop: longest-prefix lookup, TTL − 1, doorsturen (of weggooien bij 0).",
        "subs": { "rtr": "TTL 1 → 0: weg" },
        "metrics": [
          { "label": "Kwam binnen met", "value": "TTL 1" },
          { "label": "Resultaat", "value": "weggegooid" }
        ],
        "flows": [ "TTL 1", "time exceeded" ]
      }
    ],
    "quiz": [
      {
        "q": "Routes: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. Waar gaat een packet naar 172.16.9.1 heen?",
        "options": [ "X", "Y", "Z", "Het wordt weggegooid" ],
        "why": "172.16.9.1 zit niet in 172.16.5.0/24, maar wel in 172.16.0.0/12. Van de twee matches (/0 en /12) is /12 langer."
      },
      {
        "q": "Een packet vertrekt met TTL 3. Het zit in een routinglus. Wat gebeurt er?",
        "options": [
          "Het blijft eeuwig rondgaan",
          "Na 3 routers is zijn TTL 0; die router gooit het weg en stuurt ICMP time exceeded",
          "De TCP van de zender stopt het",
          "De eerste router gooit het weg"
        ],
        "why": "Elke router trekt er 1 af; die het op 0 brengt gooit het weg, dus lussen kunnen een packet niet in leven houden."
      }
    ]
  }
});
