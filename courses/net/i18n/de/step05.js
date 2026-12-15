// Deutsch: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP gibt dir eine Adresse",
    "summary": "Anas Laptop kommt ohne Adresse ins Café-WLAN; vier DHCP-Nachrichten (Discover, Offer, Request, Ack) geben ihm IP-Adresse, Maske, Gateway und DNS-Server für 24 Stunden.",
    "nodes": {
      "ana": { "label": "Anas Laptop", "sub": "IP: keine (0.0.0.0)" },
      "srv": { "label": "Café-Router", "sub": "DHCP-Server · 192.168.50.1" },
      "lease": { "label": "Lease", "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 h" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Im WLAN, aber ohne Adresse",
        "text": [
          "Ana verbindet sich mit dem Café-WLAN. Ihr Laptop kann jetzt Frames senden, hat aber keine IP-Adresse, kein Gateway und keinen DNS-Server.",
          "All das bekommt er per <b>DHCP</b> (Dynamic Host Configuration Protocol), meist vom Café-Router betrieben."
        ],
        "metrics": [
          { "label": "IP-Adresse", "value": "keine" },
          { "label": "Gateway / DNS", "value": "unbekannt" }
        ]
      },
      {
        "title": "1. Discover: \"Gibt es einen DHCP-Server?\"",
        "text": [
          "Der Laptop weiß nicht, wen er fragen soll, also sendet er ein <b>DHCPDISCOVER</b> als Broadcast von 0.0.0.0 Port 68 an 255.255.255.255 Port 67.",
          "Er fügt seine MAC-Adresse bei, damit die Antwort zurückfindet."
        ],
        "flows": [ "DISCOVER" ],
        "callout": "von 0.0.0.0:68 an 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Du kannst .23 haben\"",
        "text": [
          "Der Router wählt eine freie Adresse aus seinem Pool und schickt ein <b>DHCPOFFER</b>: 192.168.50.23, Maske /24, Gateway 192.168.50.1, DNS 192.168.50.1, Lease 24 Stunden."
        ],
        "metrics": [
          { "label": "Pool", "value": ".20 – .200" }
        ],
        "flows": [ "OFFER .23" ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 h"
      },
      {
        "title": "3. Request: \"Ich nehme sie\"",
        "text": [
          "Der Laptop antwortet mit einem <b>DHCPREQUEST</b> für 192.168.50.23, immer noch als Broadcast.",
          "Der Broadcast ist wichtig, wenn mehrere DHCP-Server Angebote gemacht haben: Die nicht gewählten hören es und legen ihre Angebote zurück in den Pool."
        ],
        "flows": [ "REQUEST .23" ]
      },
      {
        "title": "4. Ack: \"Sie gehört dir für 24 Stunden\"",
        "text": [
          "Der Router speichert die <b>Lease</b> und bestätigt mit einem DHCPACK.",
          "Der Laptop konfiguriert sich: Adresse 192.168.50.23/24, Default Gateway .1, DNS .1. Vier Nachrichten, deutlich unter einer Sekunde."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": { "ana": "IP: 192.168.50.23/24" },
        "metrics": [
          { "label": "IP-Adresse", "value": "192.168.50.23" },
          { "label": "Lease", "value": "24 h" }
        ],
        "flows": [ "speichern", "ACK" ]
      },
      {
        "title": "Leases werden verlängert oder laufen ab",
        "text": [
          "Eine Adresse wird <b>geliehen</b>, nicht besessen. Nach 12 Stunden (der halben Lease) bittet der Laptop den Router direkt um Verlängerung: ein Request, ein Ack.",
          "Geht Ana und verlängert nie, läuft die Lease ab und .23 kommt für den nächsten Gast zurück in den Pool."
        ],
        "takeaway": "DHCP verteilt Adresse, Maske, Gateway und DNS, mit Ablaufzeit.",
        "subs": { "lease": "192.168.50.23 · verlängert · wieder 24 h" },
        "metrics": [
          { "label": "Verlängern nach", "value": "12 h (50 %)" }
        ],
        "flows": [ "REQUEST (renew)", "ACK" ]
      }
    ],
    "quiz": [
      {
        "q": "Warum ist die erste DHCP-Nachricht ein Broadcast?",
        "options": [
          "Um Akku zu sparen",
          "Der Laptop hat noch keine Adresse und kennt die Adresse des Servers nicht",
          "Broadcasts sind verschlüsselt",
          "Router antworten nur auf Broadcasts"
        ],
        "why": "Ohne IP-Konfiguration ist der einzige Weg, einen unbekannten Server auf dem Link zu erreichen, an alle zu senden."
      },
      {
        "q": "Was davon gibt DHCP einem Laptop normalerweise NICHT?",
        "options": [ "Seine IP-Adresse und Maske", "Sein Default Gateway", "Seinen DNS-Server", "Seine MAC-Adresse" ],
        "why": "Die MAC-Adresse steckt in der Netzwerkkarte. DHCP liefert die Einstellungen auf IP-Ebene: Adresse, Maske, Gateway und DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: viele Geräte hinter einer Adresse",
    "summary": "Die fünf Geräte einer Familie teilen sich eine öffentliche IPv4-Adresse: Der Heimrouter schreibt ausgehende Quelladressen und Ports um, führt eine Tabelle, um Antworten zurückzuordnen, und verwirft alles ohne Eintrag.",
    "nodes": {
      "ana": { "label": "Anas Laptop", "sub": "192.168.1.20" },
      "fam": { "label": "4 weitere Geräte", "sub": "Handys, TV, NAS .50" },
      "rtr": { "label": "Heimrouter", "sub": "öffentlich 203.0.113.7" },
      "tbl": { "label": "NAT-Tabelle", "sub": "(leer)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "scan": { "label": "Jemand draußen", "sub": "ein Fremder scannt" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Fünf Geräte, eine öffentliche Adresse",
        "text": [
          "Eine Familie hat fünf Geräte online. Ihr ISP gibt ihnen eine öffentliche IPv4-Adresse, 203.0.113.7.",
          "Drinnen nutzen die Geräte <b>private Adressen</b> wie 192.168.1.20. Die werden in Millionen Haushalten wiederverwendet, also routet das Internet sie nicht."
        ],
        "metrics": [
          { "label": "Geräte", "value": "5" },
          { "label": "Öffentl. IPv4", "value": "1" }
        ]
      },
      {
        "title": "Ausgehend: Quelle umschreiben",
        "text": [
          "Anas Laptop sendet von 192.168.1.20:51000 an den Shop. Der Router ersetzt die Quelle durch seine eigene: 203.0.113.7:40001.",
          "Er notiert das Paar in seiner <b>NAT-Tabelle</b>. Das ist Network Address (and Port) Translation."
        ],
        "subs": { "tbl": "40001 ↔ 192.168.1.20:51000" },
        "flows": [ "von .20:51000", "notieren", "von 203.0.113.7:40001" ]
      },
      {
        "title": "Antworten werden zurückgeordnet",
        "text": [
          "Der Shop antwortet an 203.0.113.7:40001; Anas private Adresse sieht er nie. Der Router schlägt Port 40001 in der Tabelle nach.",
          "Er schreibt das Ziel zurück auf 192.168.1.20:51000 und reicht es hinein. Für beide Seiten <b>funktioniert</b> es einfach."
        ],
        "flows": [ "an 203.0.113.7:40001", "nachschlagen", "an .20:51000" ]
      },
      {
        "title": "Alle teilen die Adresse per Port",
        "text": [
          "Handys und TV gehen genauso raus, jede Verbindung bekommt ihren eigenen öffentlichen Port: 40002, 40003 und so weiter.",
          "Eine Adresse bietet etwa 64.000 Ports, reichlich für einen Haushalt. Die Tabelle hält einen Eintrag pro <b>Verbindung</b>."
        ],
        "subs": { "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311" },
        "metrics": [
          { "label": "Einträge", "value": "3" },
          { "label": "Ports pro IP", "value": "~64.000" }
        ],
        "flows": [ "Ana", "TV, Handys", "alle von 203.0.113.7" ]
      },
      {
        "title": "Ungefragt eingehend: kein Eintrag, verworfen",
        "text": [
          "Ein Fremder schickt ein Paket an 203.0.113.7 Port 22. Niemand drinnen hat dieses Gespräch begonnen, also hat die Tabelle <b>keinen Eintrag</b>.",
          "Der Router weiß nicht, für welches Gerät es ist, also verwirft er es. NAT blockiert neue eingehende Verbindungen als Nebeneffekt."
        ],
        "flows": [ "an :22", "kein Treffer" ],
        "callout": "Port 22? kein Eintrag → verwerfen"
      },
      {
        "title": "Port Forwarding: ein fester Eintrag",
        "text": [
          "Um das Familien-NAS von außen zu erreichen, richten sie ein <b>Port Forwarding</b> ein: Alles, was an 203.0.113.7:8080 ankommt, geht an 192.168.1.50:80.",
          "Jetzt haben eingehende Pakete an Port 8080 einen Eintrag und kommen hinein."
        ],
        "takeaway": "NAT schreibt Adressen auf dem Weg nach draußen um und führt eine Tabelle für Antworten; Eingehendes braucht einen passenden Eintrag.",
        "subs": { "tbl": "fest: 8080 → 192.168.1.50:80", "scan": "Ana, von der Arbeit" },
        "flows": [ "an :8080", "an .50:80" ]
      }
    ],
    "quiz": [
      {
        "q": "Eine Antwort an 203.0.113.7:40002 erreicht den Heimrouter. Woher weiß der Router, welches Gerät sie bekommt?",
        "options": [
          "Er schickt sie als Broadcast an alle Geräte",
          "Er schlägt Port 40002 in seiner NAT-Tabelle nach",
          "Das Paket trägt die private Adresse in sich",
          "Er fragt den ISP"
        ],
        "why": "Der öffentliche Port wurde vergeben, als das Gerät sein erstes Paket schickte; die Tabelle ordnet ihn der privaten Adresse und dem Port zu."
      },
      {
        "q": "Warum kann ein Fremder im Internet keine Verbindung zu einem Laptop hinter NAT öffnen (ohne Port Forwarding)?",
        "options": [
          "Private Adressen sind verschlüsselt",
          "Der Router hat keinen Eintrag für eine eingehende Verbindung, die niemand drinnen begonnen hat",
          "Laptops lehnen alle Verbindungen ab",
          "Der ISP blockiert Port 22 überall"
        ],
        "why": "NAT-Einträge entstehen durch ausgehenden Traffic. Ein neues eingehendes Paket passt auf nichts, also kann der Router es nicht zustellen."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, und warum du deinen Heimserver nicht erreichst",
    "summary": "Anas Port Forwarding zu ihrer Heimkamera bewirkt nichts, weil ihr ISP ein zweites NAT hinzufügt; STUN und Hole Punching lassen Kamera und Handy trotzdem direkt verbinden.",
    "nodes": {
      "cam": { "label": "Heimkamera", "sub": "192.168.1.50" },
      "home": { "label": "Heimrouter", "sub": "WAN 100.64.12.34" },
      "cg": { "label": "ISP-CGNAT", "sub": "öffentlich 203.0.113.7" },
      "ana": { "label": "Anas Handy", "sub": "auf Arbeit, 4G" },
      "stun": { "label": "STUN-Server", "sub": "sagt, was er sieht" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Das Port Forwarding, das nichts tut",
        "text": [
          "Ana hat auf ihrem Heimrouter ein <b>Port Forwarding</b> eingerichtet: Port 8080 → die Kamera. Von der Arbeit aus versucht ihr Handy, sich mit der Adresse ihres Zuhauses zu verbinden.",
          "Nichts antwortet. Die Regel des Heimrouters stimmt, also wo stirbt das Paket?"
        ],
        "metrics": [
          { "label": "Kamera erreichbar", "value": "nein" }
        ],
        "flows": [ "verbinden?" ]
      },
      {
        "title": "Die \"öffentliche\" Adresse deines Routers ist nicht öffentlich",
        "text": [
          "Die Außenadresse des Heimrouters ist 100.64.12.34. Die liegt in 100.64.0.0/10, einem Block, der für den internen Gebrauch von ISPs reserviert ist.",
          "Dem ISP sind die IPv4-Adressen ausgegangen, also stellt er Tausende Haushalte hinter ein eigenes zweites NAT: <b>Carrier-Grade NAT</b> (CGNAT)."
        ],
        "metrics": [
          { "label": "Haushalte pro IP", "value": "Dutzende" }
        ],
        "callout": "100.64.12.34: geteilter Bereich, nicht routbar"
      },
      {
        "title": "Eingehendes stirbt am ersten NAT",
        "text": [
          "Das Paket des Handys erreicht die öffentliche Adresse des CGNAT. Dort gibt es keinen Eintrag dafür, und Ana kann keinen anlegen: Die Box gehört dem ISP.",
          "Das Paket wird ein NAT vor ihrem Heimrouter verworfen. Ihr Forwarding sitzt <b>eine Ebene zu tief</b>."
        ],
        "flows": [ "an 203.0.113.7:8080" ],
        "callout": "kein Eintrag → verwerfen"
      },
      {
        "title": "Ausgehend klappt es, durch beide NATs",
        "text": [
          "Rausgehen ist kein Problem. Sendet die Kamera ein Paket, legt jedes NAT einen Eintrag an: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Antworten an <b>diese</b> öffentliche Adresse und diesen Port kommen wieder herein. Der Trick ist, von innen anzufangen."
        ],
        "subs": { "cg": "203.0.113.7:62001 → Zuhause" },
        "flows": [ "von :5000", "von :41000" ]
      },
      {
        "title": "STUN: \"Wie sehe ich von außen aus?\"",
        "text": [
          "Die Kamera fragt einen <b>STUN</b>-Server im Internet: \"Unter welcher Adresse und welchem Port siehst du mich?\" Antwort: 203.0.113.7:62001.",
          "Das Handy macht dasselbe durch das NAT seines eigenen Mobilfunkanbieters. Der Server der Kamera-App gibt jeder Seite öffentliche Adresse und Port der anderen."
        ],
        "flows": [ "wer bin ich?", "203.0.113.7:62001", "wer bin ich?" ]
      },
      {
        "title": "Hole Punching: beide senden gleichzeitig",
        "text": [
          "Jetzt schicken Kamera und Handy einander Pakete an die öffentliche Adresse, <b>im selben Moment</b>. Jedes ausgehende Paket öffnet einen Eintrag im eigenen NAT.",
          "Kommt dann das Paket der anderen Seite an, passt es und kommt herein: eine direkte Verbindung. Sind die NATs zu streng, weichen Apps auf einen Relay-Server aus (TURN)."
        ],
        "takeaway": "Hinter CGNAT kann sich niemand einwählen; stattdessen wählen sich beide Seiten gleichzeitig nach außen.",
        "metrics": [
          { "label": "Kamera erreichbar", "value": "ja, direkt" }
        ],
        "flows": [ "Punch", null, "Video", "Punch" ]
      }
    ],
    "quiz": [
      {
        "q": "Dein Router zeigt als WAN-Adresse 100.72.5.9. Was sagt dir das?",
        "options": [
          "Du hast eine öffentliche IPv4-Adresse",
          "Dein ISP nutzt CGNAT: Du sitzt hinter einem zweiten NAT",
          "Dein Router ist falsch konfiguriert",
          "Du bist auf IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) ist geteilter Adressraum für Carrier-Grade NAT, also übersetzt der ISP vor dem Internet noch einmal."
      },
      {
        "q": "Warum müssen beim Hole Punching beide Seiten ungefähr gleichzeitig senden?",
        "options": [
          "Um das Tempo zu verdoppeln",
          "Das ausgehende Paket jeder Seite erzeugt den NAT-Eintrag, der das Paket der anderen Seite hereinlässt",
          "STUN-Server antworten nur Paaren",
          "Um die Verbindung zu verschlüsseln"
        ],
        "why": "NATs nehmen nur eingehende Pakete an, die zu einem durch ausgehenden Traffic erzeugten Eintrag passen, also muss jede Seite zuerst senden, um ihre eigene Tür zu öffnen."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: warum, und was sich ändert",
    "summary": "Ein ISP gibt einem Haushalt ein /56 an IPv6; jedes Gerät konfiguriert per SLAAC seine eigene globale Adresse, NAT verschwindet, und die Firewall des Routers muss trotzdem ungebetenen Traffic blockieren.",
    "nodes": {
      "isp": { "label": "ISP", "sub": "vergibt /56er" },
      "rtr": { "label": "Heimrouter", "sub": "wartet auf Präfix" },
      "ana": { "label": "Anas Laptop", "sub": "noch kein IPv6" },
      "srv": { "label": "shop.example", "sub": "2001:db8:5::10" },
      "scan": { "label": "Fremder", "sub": "will hinein" }
    },
    "edges": { "i-r": "Präfix" },
    "steps": [
      {
        "title": "IPv4 ist ausgegangen",
        "text": [
          "IPv4 hat 32-Bit-Adressen, etwa 4,3 Milliarden, und die regionalen Registries haben ihre letzten freien Blöcke zwischen 2011 und 2019 vergeben. NAT und CGNAT sind die Notlösungen.",
          "<b>IPv6</b> nutzt 128-Bit-Adressen: etwa 3,4 × 10³⁸, genug, um nie wieder rationieren zu müssen."
        ],
        "metrics": [
          { "label": "IPv4", "value": "2³² ≈ 4,3 × 10⁹" },
          { "label": "IPv6", "value": "2¹²⁸ ≈ 3,4 × 10³⁸" }
        ]
      },
      {
        "title": "Der ISP gibt dem Haushalt ein /56",
        "text": [
          "Statt einer Adresse delegiert der ISP einen ganzen Block an den Heimrouter: <code>2001:db8:4a00:1200::/56</code>.",
          "Der Router kann ihn in 256 <b>/64-Subnetze</b> zerlegen, eins pro Netz im Haus. Jedes /64 allein hat 2⁶⁴ Adressen."
        ],
        "subs": { "rtr": "2001:db8:4a00:1200::/56" },
        "metrics": [
          { "label": "Subnetze fürs Haus", "value": "256 × /64" }
        ],
        "flows": [ "/56" ]
      },
      {
        "title": "SLAAC: Geräte konfigurieren sich selbst",
        "text": [
          "Der Router verkündet in einem Router Advertisement \"dieser Link ist <code>2001:db8:4a00:1201::/64</code>\". Anas Laptop hängt seine eigene 64-Bit-Interface-ID an, meist zufällig.",
          "Das ist <b>SLAAC</b> (Stateless Address Autoconfiguration): kein DHCP-Server nötig."
        ],
        "subs": { "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14" },
        "flows": [ "Präfix …:1201::/64" ]
      },
      {
        "title": "Jedes Gerät ist global adressierbar",
        "text": [
          "Die Adresse des Laptops ist <b>global</b>: Der Shop sieht genau diese Adresse, und Antworten kommen direkt zurück. Keine Übersetzung, keine NAT-Tabelle.",
          "Zwei Geräte können sich direkt verbinden, ohne STUN oder Hole-Punching-Tricks."
        ],
        "metrics": [
          { "label": "NAT", "value": "keins" }
        ],
        "flows": [ "von …:7b14", "gleiche Adresse", "Antwort" ]
      },
      {
        "title": "Aber du brauchst trotzdem eine Firewall",
        "text": [
          "Ohne NAT hindert nichts einen Fremden daran, an die Adresse des Laptops zu senden. Also betreiben Heimrouter eine <b>Stateful Firewall</b>: Antworten auf drinnen begonnene Verbindungen sind erlaubt, neue eingehende Verbindungen standardmäßig blockiert."
        ],
        "takeaway": "NAT war nie ein Sicherheitsfeature; die Firewall ist es.",
        "subs": { "rtr": "Firewall: Eingehendes blockiert" },
        "flows": [ "an …:7b14" ],
        "callout": "keine Antwort auf irgendwas → blocken"
      },
      {
        "title": "Dual Stack: beides gleichzeitig",
        "text": [
          "Der Umstieg geht schrittweise. Die meisten Geräte laufen mit <b>Dual Stack</b>: eine IPv4- und eine IPv6-Adresse nebeneinander.",
          "DNS liefert beide (A- und AAAA-Records), und das Gerät bevorzugt IPv6, wenn es funktioniert. Heute läuft schon ein großer Teil des Traffics zu großen Seiten, fast die Hälfte, über IPv6."
        ],
        "takeaway": "IPv6: riesige Adressen, Selbstkonfiguration, kein NAT; Firewall behalten; vorerst beides betreiben.",
        "subs": { "rtr": "IPv6 /56 + IPv4 NAT", "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20" },
        "flows": [ "IPv6", "IPv4 (NAT)" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Haushalt bekommt ein IPv6-Präfix /56. Wie viele /64-Subnetze kann er bilden?",
        "options": [ "8", "56", "256", "65.536" ],
        "why": "Von /56 bis /64 sind es 8 Bits mehr: 2⁸ = 256 Subnetze."
      },
      {
        "q": "Was hindert Fremde mit IPv6 und ohne NAT daran, sich mit deinem Laptop zu verbinden?",
        "options": [
          "Nichts; IPv6-Adressen sind geheim",
          "Die Stateful Firewall des Routers, die neue eingehende Verbindungen standardmäßig blockiert",
          "SLAAC lehnt sie ab",
          "IPv6-Adressen sind zu lang zum Scannen, also braucht es keinen Schutz"
        ],
        "why": "Jedes Gerät ist im Prinzip erreichbar; eine Firewall, die nur Antworten auf ausgehende Verbindungen zulässt, hält ungebetenen Traffic draußen."
      }
    ]
  }
});
