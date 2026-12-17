// Nederlands: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Firewalls die verbindingen bijhouden",
    "summary": "Een thuisrouter laat antwoorden binnen op verbindingen die Ana startte, gooit de scan van een vreemde op port 22 weg, en zet SSH alleen open voor één vertrouwd adres.",
    "nodes": {
      "laptop": { "label": "Ana's laptop", "sub": "192.168.1.20" },
      "nas": { "label": "NAS thuis", "sub": "SSH op port 22" },
      "fw": { "label": "Thuisrouter", "sub": "uit: toestaan · in: weigeren", "tag": "firewall" },
      "table": { "label": "Verbindingstabel", "sub": "(leeg)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "office": { "label": "Ana op werk", "sub": "192.0.2.10" },
      "mallory": { "label": "Mallory", "sub": "198.51.100.66", "tag": "aanvaller" }
    },
    "edges": {
      "l-f": "uit",
      "f-s": "TCP :443",
      "f-t": "noteer",
      "m-f": "SYN :22",
      "o-f": "SSH :22",
      "f-n": "toegestaan"
    },
    "groups": {
      "home": "Thuisnetwerk"
    },
    "steps": [
      {
        "title": "Begin bij \"weigeren\"",
        "text": [
          "Ana's thuisrouter is ook een firewall. Het beleid past op één regel: alles van binnen mag naar buiten, niets van buiten mag naar binnen.",
          "Die tweede helft is <b>default deny</b>: een packet wordt weggegooid tenzij een regel het toestaat."
        ],
        "metrics": [
          { "label": "Uitgaand", "value": "toestaan" },
          { "label": "Inkomend", "value": "weigeren" }
        ],
        "flows": [ "SYN" ]
      },
      {
        "title": "Naar buiten gaan noteert de verbinding",
        "text": [
          "Ana opent shop.example. Als haar SYN vertrekt, noteert de firewall de verbinding in zijn <b>verbindingstabel</b>: haar adres en port, het adres en de port van de site, het protocol, de status."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 TCP" },
        "flows": [ "SYN", "SYN", "nieuwe regel" ]
      },
      {
        "title": "Antwoorden passen op een regel, dus ze mogen erin",
        "text": [
          "De SYN-ACK van de site en elk packet daarna komen van buiten. Inkomend is standaard geweigerd, maar deze passen precies op de regel, dus ze mogen erdoor.",
          "Dat maakt de firewall <b>stateful</b>: hij beslist op basis van wat hij onthoudt, niet alleen op het packet voor zijn neus."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED" },
        "flows": [ "SYN-ACK", "match", "SYN-ACK" ]
      },
      {
        "title": "Een scan vindt niets",
        "text": [
          "Mallory scant het internet op SSH en stuurt een SYN naar Ana's publieke adres op port 22. Geen regel in de tabel past: niemand binnen begon dit.",
          "Geen regel staat het ook toe, dus de firewall <b>dropt</b> het zonder antwoord. Voor Mallory lijkt het adres leeg."
        ],
        "metrics": [
          { "label": "Scanresultaat", "value": "geen antwoord" }
        ],
        "flows": [ "SYN :22", "geen match" ],
        "callout": "→ :22 · niet in tabel, geen regel: weg"
      },
      {
        "title": "Zet één deur open, voor één adres",
        "text": [
          "Ana wil vanaf haar werk SSH naar haar NAS. Ze voegt een <b>regel</b> toe op port en adres: sta TCP 22 alleen toe vanaf 192.0.2.10, doorgestuurd naar de NAS.",
          "Haar kantoor komt erdoor. Mallory wordt vanaf elk ander adres nog steeds weggegooid."
        ],
        "takeaway": "Een stateful firewall laat antwoorden binnen op wat jij startte, plus alleen wat een regel noemt. Al het andere wordt weggegooid.",
        "subs": { "fw": "allow tcp/22 from 192.0.2.10" },
        "flows": [ "SSH", "SSH", "SYN :22" ]
      }
    ],
    "quiz": [
      {
        "q": "Ben's laptop achter een stateful firewall streamt muziek via UDP. Waarom komen de muziekpackets binnen, terwijl inkomend geweigerd wordt?",
        "options": [
          "UDP wordt nooit gefilterd",
          "De firewall noteerde zijn uitgaande UDP-flow en laat packets binnen die daarop passen",
          "De muziekserver staat standaard op een allowlist",
          "De firewall filtert alleen TCP-port 22"
        ],
        "why": "Stateful firewalls houden ook UDP-flows bij: een uitgaand packet maakt een regel, en antwoorden van dat adres en die port passen erop tot hij verloopt."
      },
      {
        "q": "Een regel staat TCP 443 van overal naar een webserver toe, en default deny dekt de rest. Welk inkomend packet wordt weggegooid?",
        "options": [
          "Een SYN naar port 443 van 198.51.100.5",
          "Een SYN naar port 3306 (MySQL) van 198.51.100.5",
          "Een antwoord op een verbinding die de webserver startte",
          "Een SYN naar port 443 van 203.0.113.9"
        ],
        "why": "Port 3306 past op geen regel en geen bestaande verbinding, dus default deny gooit het weg."
      }
    ]
  },
  "dos-floods": {
    "title": "Denial-of-service-floods",
    "summary": "Een gameserver gaat twee keer onderuit: een SYN flood vult zijn tabel met half-open verbindingen tot SYN cookies dat oplossen, en daarna vult een DNS-amplificatieaanval zijn link tot scrubbing upstream het opvangt.",
    "nodes": {
      "players": { "label": "Spelers", "sub": "5.000 online" },
      "bots": { "label": "Botnet", "sub": "20.000 hosts", "tag": "aanvaller" },
      "server": { "label": "Gameserver", "sub": "203.0.113.40" },
      "table": { "label": "Half-open tabel", "sub": "12 / 1.024 slots" },
      "dns": { "label": "Open DNS-resolvers", "sub": "antwoorden iedereen" },
      "scrub": { "label": "Scrubbing-netwerk", "sub": "anycast, veel locaties" }
    },
    "edges": {
      "p-s": "spelen",
      "b-s": "SYN flood",
      "s-t": "half-open",
      "b-d": "kleine queries",
      "d-s": "enorme antwoorden",
      "d-x": "enorme antwoorden",
      "p-x": "spelen",
      "x-s": "alleen schoon"
    },
    "steps": [
      {
        "title": "Een gewone avond",
        "text": [
          "Een gameserver host 5.000 spelers. Elk logt in via TCP, dus elke nieuwe verbinding begint met de gebruikelijke SYN, SYN-ACK, ACK.",
          "Tussen de SYN-ACK en de laatste ACK houdt de server een notitie bij over de <b>half-open</b> verbinding. Hij heeft ruimte voor 1.024 daarvan."
        ],
        "metrics": [
          { "label": "Spelers", "value": "5.000" },
          { "label": "Half-open", "value": "12 / 1.024" },
          { "label": "Link", "value": "10 Gbit/s" }
        ],
        "flows": [ "SYN", "notitie" ]
      },
      {
        "title": "SYN flood: vul de tabel met spoken",
        "text": [
          "Mallory's botnet stuurt 100.000 SYN's per seconde vanaf valse adressen. De server beantwoordt elk en wacht op een ACK die nooit komt.",
          "Binnen een fractie van een seconde zijn alle 1.024 slots vol. De SYN's van echte spelers vinden geen ruimte en worden weggegooid. Dat is een <b>SYN flood</b>."
        ],
        "subs": { "table": "1.024 / 1.024 slots" },
        "metrics": [
          { "label": "Flood", "value": "100.000 SYN/s" },
          { "label": "Half-open", "value": "1.024 / 1.024" }
        ],
        "flows": [ "SYN (vals)", "vol", "SYN" ]
      },
      {
        "title": "SYN cookies: onthoud niets",
        "text": [
          "Met <b>SYN cookies</b> houdt de server helemaal geen notitie bij. Hij stopt de details van de verbinding, ondertekend met een geheim, in het volgnummer van zijn SYN-ACK.",
          "De ACK van een echte speler brengt dat nummer terug, dus kan de server de verbinding dan opnieuw opbouwen. Valse SYN's kosten hem niets om te onthouden."
        ],
        "subs": { "table": "0 opgeslagen · status in cookie" },
        "metrics": [
          { "label": "Half-open opgeslagen", "value": "0" },
          { "label": "Spelers", "value": "loggen in" }
        ],
        "flows": [ "SYN (vals)", "ACK + cookie" ]
      },
      {
        "title": "Amplificatie: leen andermans bandbreedte",
        "text": [
          "Daarna stuurt Mallory kleine DNS-queries, zo'n 60 bytes, naar open resolvers, met als vervalst bronadres dat van de gameserver.",
          "Elke resolver stuurt een antwoord van 3.000 bytes naar de server: zo'n 50× meer. Dat is <b>amplificatie</b>. Misbruikte memcached-servers haalden tienduizenden keren."
        ],
        "subs": { "server": "link 100% vol" },
        "metrics": [
          { "label": "Mallory stuurt", "value": "1 Gbit/s" },
          { "label": "Komt aan", "value": "~50 Gbit/s" }
        ],
        "flows": [ "60 B, van .40", "3 KB" ]
      },
      {
        "title": "Vang het upstream op",
        "text": [
          "De link is vol voordat de server ook maar één packet ziet, dus de verdediging moet upstream zitten. Een <b>scrubbing-netwerk</b> kondigt het adres van de server via anycast aan vanaf veel locaties.",
          "Elke locatie neemt een plak van de flood, gooit DNS-antwoorden weg waar niemand om vroeg, en stuurt alleen schoon gameverkeer door."
        ],
        "takeaway": "Floods putten een tabel of een link uit. Houd geen status bij voor vreemden (SYN cookies) en vang volume upstream op.",
        "subs": { "server": "link 3% gebruikt" },
        "metrics": [
          { "label": "Opgevangen", "value": "50 Gbit/s" },
          { "label": "Bereikt server", "value": "0,3 Gbit/s" }
        ],
        "flows": [ "3 KB", "spelen", "schoon" ]
      }
    ],
    "quiz": [
      {
        "q": "Waarom moeten amplificatieaanvallen het bronadres vervalsen?",
        "options": [
          "Om het botnet voor antivirus te verbergen",
          "Zodat de grote antwoorden naar het slachtoffer gaan in plaats van terug naar de aanvaller",
          "Omdat DNS echte adressen weigert",
          "Om de packets kleiner te maken"
        ],
        "why": "UDP heeft geen handshake, dus een resolver antwoordt aan welk bronadres de query ook claimt. Het adres van het slachtoffer vervalsen stuurt de versterkte antwoorden daarheen."
      },
      {
        "q": "Een server onder een SYN flood heeft nog genoeg CPU en bandbreedte, maar nieuwe gebruikers kunnen niet verbinden. Wat zit er vol?",
        "options": [
          "De schijf",
          "De tabel met half-open verbindingen",
          "De DNS-cache",
          "De TLS-sessiecache"
        ],
        "why": "Elke vervalste SYN reserveert een slot terwijl de server wacht op een ACK die nooit komt. SYN cookies vermijden dat die slots überhaupt opgeslagen worden."
      }
    ]
  }
});
