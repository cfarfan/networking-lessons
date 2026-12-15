// Deutsch: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Adressen und Subnetze",
    "summary": "Anas Laptop mit 192.168.1.20/24 teilt jede Adresse in einen Netzwerk- und einen Host-Teil und entscheidet damit: direkt zustellen oder das Paket dem Router übergeben.",
    "nodes": {
      "o1": { "label": "192", "sub": "8 Bits" },
      "o2": { "label": "168", "sub": "8 Bits" },
      "o3": { "label": "1", "sub": "8 Bits" },
      "o4": { "label": "20", "sub": "8 Bits" },
      "mask": { "label": "/24 = Maske 255.255.255.0", "sub": "erste 24 Bits: Netzwerk" },
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "tv": { "label": "Smart-TV", "sub": "192.168.1.30" },
      "rtr": { "label": "Heimrouter", "sub": "192.168.1.1 · Gateway" },
      "srv": { "label": "shop.example", "sub": "203.0.113.10" }
    },
    "edges": { "a-t": "direkt", "a-r": "ans Gateway", "r-s": "Internet" },
    "groups": { "home": "Heimnetz 192.168.1.0/24" },
    "steps": [
      {
        "title": "Eine IPv4-Adresse hat 32 Bits",
        "text": [
          "Anas Laptop hat die Adresse <code>192.168.1.20</code>. Sie ist eine 32-Bit-Zahl, geschrieben als vier 8-Bit-Stücke (0–255) mit Punkten.",
          "Das ergibt etwa 4,3 Milliarden mögliche <b>IPv4-Adressen</b>."
        ],
        "metrics": [
          { "label": "Bits", "value": "32" },
          { "label": "Adressen", "value": "≈ 4,3 Mrd." }
        ]
      },
      {
        "title": "/24: Netzwerkteil und Host-Teil",
        "text": [
          "Zur Adresse gehört eine <b>Präfixlänge</b>: <code>/24</code>. Die ersten 24 Bits (<code>192.168.1</code>) benennen das Netzwerk; die letzten 8 Bits (<code>20</code>) das Gerät darin.",
          "Dieselbe Aufteilung schreibt man manchmal als Maske, 255.255.255.0."
        ],
        "subs": { "o1": "Netzwerk", "o2": "Netzwerk", "o3": "Netzwerk", "o4": "Host" }
      },
      {
        "title": "Ein /24 = 256 Adressen",
        "text": [
          "Mit 8 Host-Bits gibt es 2⁸ = 256 Adressen, <code>.0</code> bis <code>.255</code>. Dieser Block ist ein <b>Subnetz</b>.",
          "<code>.0</code> benennt das Netzwerk selbst und <code>.255</code> ist der Broadcast des Subnetzes, also bleiben 254 für Geräte."
        ],
        "subs": { "o4": ".0 – .255" },
        "metrics": [
          { "label": "Adressen", "value": "256" },
          { "label": "Nutzbare Hosts", "value": "254" }
        ]
      },
      {
        "title": "Gleiches Subnetz: direkt zustellen",
        "text": [
          "Ana streamt ein Video auf den Fernseher unter <code>192.168.1.30</code>. Ihr Laptop vergleicht die ersten 24 Bits: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Gleiches Subnetz, also ein <b>Nachbar</b>: Das Paket geht direkt über den lokalen Link, ganz ohne Router."
        ],
        "subs": { "o1": "vs. 192", "o2": "vs. 168", "o3": "vs. 1", "o4": "vs. 30" },
        "flows": [ "an .30" ],
        "callout": "192.168.1 = 192.168.1 → lokal"
      },
      {
        "title": "Anderes Subnetz: ab ans Gateway",
        "text": [
          "Jetzt öffnet Ana shop.example unter <code>203.0.113.10</code>. Die ersten 24 Bits unterscheiden sich, also ist es nicht auf ihrem Link.",
          "Ihr Laptop übergibt das Paket seinem <b>Default Gateway</b>, dem Router unter <code>192.168.1.1</code>, der es Richtung Internet weiterleitet."
        ],
        "takeaway": "Vergleiche die Netzwerk-Bits: gleiches Subnetz → direkt senden; anderes → ans Default Gateway.",
        "subs": { "o1": "vs. 203", "o2": "vs. 0", "o3": "vs. 113", "o4": "vs. 10" },
        "flows": [ "an 203.0.113.10", null ],
        "callout": "203.0.113 ≠ 192.168.1 → Gateway"
      }
    ],
    "quiz": [
      {
        "q": "Ein Laptop hat 10.20.30.40/24. Welche Adresse liegt im selben Subnetz?",
        "options": [ "10.20.31.40", "10.20.30.200", "10.21.30.40", "10.20.40.30" ],
        "why": "Bei /24 müssen die ersten drei Zahlen übereinstimmen: 10.20.30.x. Das trifft nur auf 10.20.30.200 zu."
      },
      {
        "q": "Wie viele Geräte können in einem /24-Subnetz eine Adresse bekommen?",
        "options": [ "256", "255", "254", "24" ],
        "why": "8 Host-Bits ergeben 256 Adressen, minus Netzwerkadresse (.0) und Broadcast (.255): 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: von der IP-Adresse zur MAC-Adresse",
    "summary": "Anas Laptop kennt die IP-Adresse des Routers, braucht aber seine MAC-Adresse; ARP fragt den ganzen Link, cacht die Antwort und lässt sich von Mallory täuschen.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "sw": { "label": "Heim-Switch", "sub": "ein Link" },
      "rtr": { "label": "Router", "sub": "192.168.1.1 · 58:ef:68:00:00:01" },
      "mal": { "label": "Mallory", "sub": "192.168.1.66 · 02:66:66:66:66:66", "tag": "Angreifer" },
      "cache": { "label": "Anas ARP-Cache", "sub": "(leer)" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Eine IP-Adresse, aber keine MAC",
        "text": [
          "Anas Laptop will ein Paket ins Internet schicken, also geht es ans Gateway <code>192.168.1.1</code>.",
          "Aber auf dem Link werden Frames per MAC adressiert. Der Laptop braucht die <b>MAC-Adresse</b> des Routers, und sein Cache ist leer."
        ],
        "callout": "nächster Hop 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"Wer hat 192.168.1.1?\"",
        "text": [
          "Der Laptop sendet einen <b>ARP-Request</b> als Broadcast an <code>ff:ff:ff:ff:ff:ff</code>: \"Wer hat 192.168.1.1? Sag es 192.168.1.20.\"",
          "Jedes Gerät auf dem Link empfängt ihn, auch Mallory."
        ],
        "flows": [ "wer hat .1?", null, null ]
      },
      {
        "title": "Der Besitzer antwortet",
        "text": [
          "Nur der Router besitzt <code>192.168.1.1</code>, also antwortet nur er, direkt an Ana: ein <b>ARP-Reply</b> mit \"192.168.1.1 ist bei 58:ef:68:00:00:01\".",
          "Mallory ignoriert den Request."
        ],
        "flows": [ ".1 ist bei 58:ef…", null ]
      },
      {
        "title": "Cachen, dann senden",
        "text": [
          "Der Laptop speichert das Paar in seinem <b>ARP-Cache</b>, meist für ein paar Minuten, damit er nicht vor jedem Paket fragt.",
          "Jetzt geht jedes Paket fürs Internet in einem Frame an die MAC des Routers."
        ],
        "takeaway": "ARP: Frage per Broadcast, Unicast-Antwort cachen.",
        "subs": { "cache": "192.168.1.1 → 58:ef:68:00:00:01" },
        "flows": [ "speichern", "Frame an 58:ef…", null ]
      },
      {
        "title": "ARP glaubt jedem",
        "text": [
          "ARP hat keinen Beweis dafür, wer spricht. Mallory schickt Ana eine unaufgeforderte Antwort: \"192.168.1.1 ist bei 02:66:66:66:66:66\", und wiederholt sie alle paar Sekunden.",
          "Anas Laptop überschreibt seinen Cache. Das ist <b>ARP Spoofing</b>."
        ],
        "subs": { "cache": "192.168.1.1 → 02:66:66:66:66:66" },
        "flows": [ ".1 ist bei 02:66…", null, "überschreiben" ]
      },
      {
        "title": "Mallory in der Mitte",
        "text": [
          "Anas Frames gehen jetzt an Mallory, die sie liest und an den echten Router weiterreicht, sodass nichts kaputt wirkt: ein <b>Man-in-the-Middle</b>.",
          "Abwehr: Switches, die ARP-Replies gegen DHCP-Einträge prüfen, und Verschlüsselung (HTTPS, VPN), damit sie nichts lesen kann."
        ],
        "takeaway": "ARP vertraut jeder Antwort auf dem Link, also kann jeder dort deinen Traffic umleiten.",
        "metrics": [
          { "label": "Ana merkt", "value": "nichts" }
        ],
        "flows": [ "an 02:66…", null, "weitergereicht" ]
      }
    ],
    "quiz": [
      {
        "q": "Anas Laptop schickt ein Paket an shop.example unter 203.0.113.10. Wessen MAC-Adresse fragt er per ARP an?",
        "options": [ "Die von 203.0.113.10", "Die des Default Gateways", "Die des DNS-Servers", "Seine eigene" ],
        "why": "203.0.113.10 liegt nicht in ihrem Subnetz, also geht der Frame an den nächsten Hop, das Gateway. ARP löst nur Adressen auf dem lokalen Link auf."
      },
      {
        "q": "Warum kann Mallory Anas ARP-Cache vergiften?",
        "options": [
          "ARP-Replies sind mit einem schwachen Schlüssel verschlüsselt",
          "ARP hat keine Authentifizierung: Hosts akzeptieren Antworten von jedem auf dem Link",
          "Mallory kontrolliert den DNS-Server",
          "Der Router leitet ARP ins Internet weiter"
        ],
        "why": "ARP wurde für vertrauenswürdige Links entworfen. Jedes Gerät kann jede IP-Adresse beanspruchen, und die meisten Hosts aktualisieren ihren Cache, wenn man es ihnen sagt."
      }
    ]
  },
  "longest-prefix": {
    "title": "Longest-Prefix-Match",
    "summary": "Ein ISP-Router hat drei überlappende Routen; für jedes Paket wählt er die spezifischste passende und senkt die TTL des Pakets um eins.",
    "nodes": {
      "in": { "label": "Kunden", "sub": "Pakete kommen an" },
      "rtr": { "label": "ISP-Router", "sub": "prüft jedes Paket" },
      "up": { "label": "Upstream", "sub": "Rest des Internets" },
      "ca": { "label": "Core A", "sub": "ganz 10.x" },
      "br": { "label": "Filiale B", "sub": "ein Büro" },
      "r0": { "label": "0.0.0.0/0 → Upstream", "sub": "Default Route" },
      "r8": { "label": "10.0.0.0/8 → Core A", "sub": "8 Bits müssen passen" },
      "r24": { "label": "10.1.2.0/24 → Filiale B", "sub": "24 Bits müssen passen" }
    },
    "edges": { "i-r": "Paket" },
    "steps": [
      {
        "title": "Eine Tabelle mit überlappenden Routen",
        "text": [
          "Ein ISP-Router hat eine <b>Forwarding-Tabelle</b>: Adressblöcke und wohin sie gehen. Diese drei überlappen: 10.1.2.0/24 liegt in 10.0.0.0/8, und /0 deckt alles ab.",
          "Eine Adresse kann also mehrere Zeilen treffen. Welche gewinnt?"
        ],
        "metrics": [
          { "label": "Routen", "value": "3" }
        ]
      },
      {
        "title": "Paket 1: nur die Default Route passt",
        "text": [
          "Ein Paket für <code>198.51.100.7</code> kommt an. Es ist nicht in 10.x, also passt nur <code>0.0.0.0/0</code>: die <b>Default Route</b>, \"alles andere\".",
          "Es geht raus an Upstream. Der Router senkt außerdem seine TTL von 64 auf 63."
        ],
        "metrics": [
          { "label": "Treffer", "value": "/0" }
        ],
        "flows": [ "198.51.100.7", "TTL 63" ]
      },
      {
        "title": "Paket 2: /8 schlägt /0",
        "text": [
          "Als Nächstes <code>10.9.8.7</code>. Zwei Zeilen passen: /0 und 10.0.0.0/8. Der Router nimmt die mit dem längeren Präfix, /8, weil sie mehr darüber sagt, wo diese Adresse liegt.",
          "Diese Regel heißt <b>Longest-Prefix-Match</b>."
        ],
        "metrics": [
          { "label": "Treffer", "value": "/0, /8" },
          { "label": "Gewählt", "value": "/8" }
        ],
        "flows": [ "10.9.8.7", "TTL 63" ]
      },
      {
        "title": "Paket 3: die spezifischste gewinnt",
        "text": [
          "Zuletzt <code>10.1.2.50</code>. Alle drei Zeilen passen. Das /24 ist am <b>spezifischsten</b>: 24 Bits stimmen mit der Adresse überein.",
          "Es geht an Filiale B, obwohl das /8 auch \"funktionieren\" würde. So kann man ein Büro aus einem größeren Block herausschneiden."
        ],
        "takeaway": "Von allen passenden Routen nimm die mit dem längsten Präfix.",
        "metrics": [
          { "label": "Treffer", "value": "/0, /8, /24" },
          { "label": "Gewählt", "value": "/24" }
        ],
        "flows": [ "10.1.2.50", "TTL 63" ]
      },
      {
        "title": "TTL: der Hop-Zähler",
        "text": [
          "Jeder Router senkt die <b>TTL</b> um eins. Ein Paket, das mit TTL 1 ankommt, würde 0 erreichen, also verwirft der Router es und schickt dem Sender eine ICMP-Nachricht \"time exceeded\".",
          "Das tötet Pakete, die in einer Routing-Schleife festhängen. Traceroute nutzt das absichtlich, um jeden Hop aufzulisten."
        ],
        "takeaway": "Jeder Hop: Longest-Prefix-Lookup, TTL − 1, weiterleiten (oder bei 0 verwerfen).",
        "subs": { "rtr": "TTL 1 → 0: verwerfen" },
        "metrics": [
          { "label": "Ankunft mit", "value": "TTL 1" },
          { "label": "Ergebnis", "value": "verworfen" }
        ],
        "flows": [ "TTL 1", "time exceeded" ]
      }
    ],
    "quiz": [
      {
        "q": "Routen: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. Wohin geht ein Paket an 172.16.9.1?",
        "options": [ "X", "Y", "Z", "Es wird verworfen" ],
        "why": "172.16.9.1 liegt nicht in 172.16.5.0/24, aber in 172.16.0.0/12. Von den zwei Treffern (/0 und /12) ist /12 länger."
      },
      {
        "q": "Ein Paket startet mit TTL 3. Es steckt in einer Routing-Schleife. Was passiert?",
        "options": [
          "Es kreist ewig",
          "Nach 3 Routern erreicht seine TTL 0; dieser Router verwirft es und schickt ICMP time exceeded",
          "Das TCP des Senders stoppt es",
          "Der erste Router verwirft es"
        ],
        "why": "Jeder Router zieht 1 ab; der, der sie auf 0 bringt, verwirft das Paket, also können Schleifen ein Paket nicht am Leben halten."
      }
    ]
  }
});
