// Deutsch: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Firewalls, die Verbindungen verfolgen",
    "summary": "Ein Heimrouter lässt Antworten auf Verbindungen herein, die Ana gestartet hat, verwirft den Scan eines Fremden auf Port 22 und öffnet SSH nur für eine vertrauenswürdige Adresse.",
    "nodes": {
      "laptop": { "label": "Anas Laptop", "sub": "192.168.1.20" },
      "nas": { "label": "Heim-NAS", "sub": "SSH auf Port 22" },
      "fw": { "label": "Heimrouter", "sub": "raus: erlaubt · rein: verboten", "tag": "Firewall" },
      "table": { "label": "Verbindungstabelle", "sub": "(leer)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "office": { "label": "Ana auf Arbeit", "sub": "192.0.2.10" },
      "mallory": { "label": "Mallory", "sub": "198.51.100.66", "tag": "Angreifer" }
    },
    "edges": {
      "l-f": "raus",
      "f-s": "TCP :443",
      "f-t": "notieren",
      "m-f": "SYN :22",
      "o-f": "SSH :22",
      "f-n": "erlaubt"
    },
    "groups": { "home": "Heimnetz" },
    "steps": [
      {
        "title": "Mit \"verboten\" anfangen",
        "text": [
          "Anas Heimrouter ist auch eine Firewall. Ihre Policy passt in eine Zeile: Alles von drinnen darf raus, nichts von draußen darf rein.",
          "Die zweite Hälfte ist <b>Default Deny</b>: Ein Paket wird verworfen, außer eine Regel erlaubt es."
        ],
        "metrics": [
          { "label": "Ausgehend", "value": "erlaubt" },
          { "label": "Eingehend", "value": "verboten" }
        ],
        "flows": [ "SYN" ]
      },
      {
        "title": "Rausgehen notiert die Verbindung",
        "text": [
          "Ana öffnet shop.example. Während ihr SYN hinausgeht, trägt die Firewall die Verbindung in ihre <b>Verbindungstabelle</b> ein: ihre Adresse und ihren Port, Adresse und Port der Seite, das Protokoll, den Zustand."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 TCP" },
        "flows": [ "SYN", "SYN", "neuer Eintrag" ]
      },
      {
        "title": "Antworten passen zu einem Eintrag, also kommen sie rein",
        "text": [
          "Das SYN-ACK der Seite und jedes Paket danach kommen von draußen. Eingehendes ist standardmäßig verboten, aber diese passen genau zum Eintrag, also dürfen sie durch.",
          "Das macht die Firewall <b>stateful</b>: Sie entscheidet anhand dessen, was sie sich merkt, nicht nur anhand des Pakets vor ihr."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED" },
        "flows": [ "SYN-ACK", "Treffer", "SYN-ACK" ]
      },
      {
        "title": "Ein Scan findet nichts",
        "text": [
          "Mallory scannt das Internet nach SSH und schickt ein SYN an Anas öffentliche Adresse auf Port 22. Kein Eintrag passt: Niemand drinnen hat das gestartet.",
          "Auch keine Regel erlaubt es, also <b>verwirft</b> die Firewall es ohne Antwort. Für Mallory sieht die Adresse leer aus."
        ],
        "metrics": [
          { "label": "Scan-Ergebnis", "value": "keine Antwort" }
        ],
        "flows": [ "SYN :22", "kein Treffer" ],
        "callout": "→ :22 · kein Eintrag, keine Regel: verworfen"
      },
      {
        "title": "Eine Tür öffnen, für eine Adresse",
        "text": [
          "Ana will von der Arbeit per SSH auf ihr NAS. Sie fügt eine <b>Regel</b> nach Port und Adresse hinzu: TCP 22 nur von 192.0.2.10 erlauben, weitergeleitet an das NAS.",
          "Ihr Büro kommt durch. Mallory, von jeder anderen Adresse, wird weiter verworfen."
        ],
        "takeaway": "Eine Stateful Firewall lässt Antworten auf das herein, was du gestartet hast, plus nur das, was eine Regel nennt. Alles andere wird verworfen.",
        "subs": { "fw": "tcp/22 von 192.0.2.10 erlaubt" },
        "flows": [ "SSH", "SSH", "SYN :22" ]
      }
    ],
    "quiz": [
      {
        "q": "Bens Laptop hinter einer Stateful Firewall streamt Musik über UDP. Warum kommen die Musikpakete herein, obwohl Eingehendes verboten ist?",
        "options": [
          "UDP wird nie gefiltert",
          "Die Firewall hat seinen ausgehenden UDP-Flow notiert und lässt passende Pakete herein",
          "Der Musikserver steht standardmäßig auf einer Allow-Liste",
          "Die Firewall filtert nur TCP-Port 22"
        ],
        "why": "Stateful Firewalls verfolgen auch UDP-Flows: Ein ausgehendes Paket erzeugt einen Eintrag, und Antworten von dieser Adresse und diesem Port passen dazu, bis er abläuft."
      },
      {
        "q": "Eine Regel erlaubt TCP 443 von überall an einen Webserver, Default Deny deckt den Rest ab. Welches eingehende Paket wird verworfen?",
        "options": [
          "Ein SYN an Port 443 von 198.51.100.5",
          "Ein SYN an Port 3306 (MySQL) von 198.51.100.5",
          "Eine Antwort auf eine Verbindung, die der Webserver gestartet hat",
          "Ein SYN an Port 443 von 203.0.113.9"
        ],
        "why": "Port 3306 passt zu keiner Regel und keiner bestehenden Verbindung, also verwirft Default Deny ihn."
      }
    ]
  },
  "dos-floods": {
    "title": "Denial-of-Service-Floods",
    "summary": "Ein Spielserver wird zweimal umgeworfen: Eine SYN Flood füllt seine Tabelle halboffener Verbindungen, bis SYN Cookies das lösen, dann füllt ein DNS-Amplification-Angriff seinen Link, bis Scrubbing vorgelagert ihn schluckt.",
    "nodes": {
      "players": { "label": "Spieler", "sub": "5.000 online" },
      "bots": { "label": "Botnet", "sub": "20.000 Hosts", "tag": "Angreifer" },
      "server": { "label": "Spielserver", "sub": "203.0.113.40" },
      "table": { "label": "Halboffen-Tabelle", "sub": "12 / 1.024 Plätze" },
      "dns": { "label": "Offene DNS-Resolver", "sub": "antworten jedem" },
      "scrub": { "label": "Scrubbing-Netz", "sub": "Anycast, viele Standorte" }
    },
    "edges": {
      "p-s": "spielen",
      "b-s": "SYN Flood",
      "s-t": "halboffen",
      "b-d": "winzige Anfragen",
      "d-s": "riesige Antworten",
      "d-x": "riesige Antworten",
      "p-x": "spielen",
      "x-s": "nur sauber"
    },
    "steps": [
      {
        "title": "Ein normaler Abend",
        "text": [
          "Ein Spielserver hat 5.000 Spieler. Jeder meldet sich per TCP an, also beginnt jede neue Verbindung mit dem üblichen SYN, SYN-ACK, ACK.",
          "Zwischen SYN-ACK und letztem ACK merkt sich der Server die <b>halboffene</b> Verbindung. Er hat Platz für 1.024 davon."
        ],
        "metrics": [
          { "label": "Spieler", "value": "5.000" },
          { "label": "Halboffen", "value": "12 / 1.024" },
          { "label": "Link", "value": "10 Gbit/s" }
        ],
        "flows": [ "SYN", "Notiz" ]
      },
      {
        "title": "SYN Flood: die Tabelle mit Geistern füllen",
        "text": [
          "Mallorys Botnet schickt 100.000 SYNs pro Sekunde von gefälschten Adressen. Der Server beantwortet jedes und wartet auf ein ACK, das nie kommt.",
          "In einem Bruchteil einer Sekunde sind alle 1.024 Plätze voll. Die SYNs echter Spieler finden keinen Platz und werden verworfen. Das ist eine <b>SYN Flood</b>."
        ],
        "subs": { "table": "1.024 / 1.024 Plätze" },
        "metrics": [
          { "label": "Flood", "value": "100.000 SYN/s" },
          { "label": "Halboffen", "value": "1.024 / 1.024" }
        ],
        "flows": [ "SYN (gefälscht)", "voll", "SYN" ]
      },
      {
        "title": "SYN Cookies: sich nichts merken",
        "text": [
          "Mit <b>SYN Cookies</b> merkt sich der Server gar nichts. Er packt die Details der Verbindung, mit einem Geheimnis signiert, in die Sequenznummer seines SYN-ACK.",
          "Das ACK eines echten Spielers bringt diese Nummer zurück, also kann der Server die Verbindung dann rekonstruieren. Gefälschte SYNs kosten ihn keinen Speicher."
        ],
        "subs": { "table": "0 gespeichert · Zustand im Cookie" },
        "metrics": [
          { "label": "Halboffen gespeichert", "value": "0" },
          { "label": "Spieler", "value": "melden sich an" }
        ],
        "flows": [ "SYN (gefälscht)", "ACK + Cookie" ]
      },
      {
        "title": "Amplification: fremde Bandbreite leihen",
        "text": [
          "Als Nächstes schickt Mallory kleine DNS-Anfragen, etwa 60 Bytes, an offene Resolver, mit der Absenderadresse des Spielservers gefälscht.",
          "Jeder Resolver schickt eine 3.000-Byte-Antwort an den Server: rund 50× mehr. Das ist <b>Amplification</b>. Missbrauchte memcached-Server haben Zehntausende × erreicht."
        ],
        "subs": { "server": "Link 100 % voll" },
        "metrics": [
          { "label": "Mallory sendet", "value": "1 Gbit/s" },
          { "label": "Kommt an", "value": "~50 Gbit/s" }
        ],
        "flows": [ "60 B, von .40", "3 KB" ]
      },
      {
        "title": "Vorgelagert schlucken",
        "text": [
          "Der Link ist voll, bevor der Server ein einziges Paket sieht, also muss die Abwehr davor sitzen. Ein <b>Scrubbing-Netz</b> kündigt die Adresse des Servers per Anycast von vielen Standorten an.",
          "Jeder Standort nimmt einen Teil der Flut, verwirft DNS-Antworten, nach denen niemand gefragt hat, und leitet nur sauberen Spiel-Traffic weiter."
        ],
        "takeaway": "Floods erschöpfen eine Tabelle oder einen Link. Speichere keinen Zustand für Fremde (SYN Cookies) und schluck die Menge vorgelagert.",
        "subs": { "server": "Link 3 % belegt" },
        "metrics": [
          { "label": "Geschluckt", "value": "50 Gbit/s" },
          { "label": "Erreicht Server", "value": "0,3 Gbit/s" }
        ],
        "flows": [ "3 KB", "spielen", "sauber" ]
      }
    ],
    "quiz": [
      {
        "q": "Warum müssen Amplification-Angriffe die Absenderadresse fälschen?",
        "options": [
          "Um das Botnet vor Antivirus zu verstecken",
          "Damit die großen Antworten zum Opfer gehen statt zurück zum Angreifer",
          "Weil DNS echte Adressen ablehnt",
          "Um die Pakete kleiner zu machen"
        ],
        "why": "UDP hat keinen Handshake, also antwortet ein Resolver an jede Absenderadresse, die die Anfrage behauptet. Fälscht man die Adresse des Opfers, gehen die verstärkten Antworten dorthin."
      },
      {
        "q": "Ein Server unter SYN Flood hat noch reichlich CPU und Bandbreite, aber neue Nutzer kommen nicht rein. Was ist voll?",
        "options": [ "Die Platte", "Die Tabelle halboffener Verbindungen", "Der DNS-Cache", "Der TLS-Session-Cache" ],
        "why": "Jedes gefälschte SYN reserviert einen Platz, während der Server auf ein ACK wartet, das nie kommt. SYN Cookies sparen sich das Speichern dieser Plätze ganz."
      }
    ]
  }
});
