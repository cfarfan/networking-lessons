// Deutsch: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "DNS-Lookup, Schritt für Schritt",
    "summary": "Ana tippt shop.example: Ihr Laptop fragt einen Resolver, der sich von der Root über die TLD bis zum eigenen Nameserver des Shops vorarbeitet und eine Adresse zurückbringt.",
    "nodes": {
      "ana": { "label": "Anas Laptop", "sub": "Stub Resolver" },
      "res": { "label": "Rekursiver Resolver", "sub": "198.51.100.53", "tag": "ISP" },
      "root": { "label": "Root-Server", "sub": "kennt jede TLD", "tag": "DNS" },
      "tld": { "label": ".example-TLD", "sub": "weiß, wer shop.example betreibt", "tag": "DNS" },
      "auth": { "label": "ns1.shop.example", "sub": "autoritativ", "tag": "DNS" }
    },
    "edges": {
      "a-r": "Frage",
      "r-a": "Antwort",
      "r-root": "fragen",
      "root-r": "Verweis",
      "r-tld": "fragen",
      "tld-r": "Verweis",
      "r-auth": "fragen",
      "auth-r": "Antwort"
    },
    "steps": [
      {
        "title": "Eine Frage an einen Resolver",
        "text": [
          "Ana tippt shop.example. Auf ihrem Laptop läuft nur ein winziger <b>Stub Resolver</b>: Er schickt eine Frage an den rekursiven Resolver, den ihr Netzwerk ihr gegeben hat, und wartet.",
          "Noch ist nirgends etwas gecacht."
        ],
        "metrics": [
          { "label": "Cache", "value": "leer" },
          { "label": "Vergangen", "value": "5 ms" }
        ],
        "flows": [ "shop.example A?" ]
      },
      {
        "title": "Die Root verweist auf die TLD",
        "text": [
          "Der Resolver beginnt ganz oben. Ein <b>Root-Server</b> kennt shop.example nicht, weiß aber, wer jede Top-Level-Domain betreibt.",
          "Er antwortet mit einem Verweis: \"Frag die .example-Server, hier sind ihre Namen und Adressen\"."
        ],
        "metrics": [
          { "label": "Vergangen", "value": "35 ms" }
        ],
        "flows": [ "shop.example?", "geh zu .example" ]
      },
      {
        "title": "Die TLD verweist auf den Server des Shops",
        "text": [
          "Der <b>TLD-Server</b> für .example kennt die Adresse des Shops auch nicht. Er weiß, welche Nameserver der Shop registriert hat: ns1.shop.example, unter 203.0.113.53.",
          "Noch ein Verweis, eine Ebene tiefer."
        ],
        "metrics": [
          { "label": "Vergangen", "value": "65 ms" }
        ],
        "flows": [ "shop.example?", "frag ns1" ]
      },
      {
        "title": "Der autoritative Server antwortet",
        "text": [
          "ns1.shop.example ist <b>autoritativ</b>: Er hält die Records des Shops selbst. Er liefert einen A-Record (IPv4) 203.0.113.10 und auf Nachfrage einen AAAA-Record (IPv6) 2001:db8::10.",
          "Das ist die erste echte Antwort."
        ],
        "metrics": [
          { "label": "Vergangen", "value": "95 ms" }
        ],
        "flows": [ "shop.example A?", "203.0.113.10" ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Vier Server, eine Antwort",
        "text": [
          "Der Resolver gibt Ana die Adresse und behält eine Kopie. Ihr Laptop kann jetzt eine Verbindung zu 203.0.113.10 öffnen.",
          "Der Resolver hat den ganzen Weg gemacht: Das bedeutet <b>rekursiv</b>. Ana hat einmal gefragt."
        ],
        "takeaway": "Root → TLD → autoritativ: Jeder verweist auf den nächsten, bis einer es weiß.",
        "subs": { "res": "198.51.100.53 · gecacht" },
        "metrics": [
          { "label": "Gesamt", "value": "~100 ms" },
          { "label": "Beteiligte Server", "value": "4" }
        ],
        "flows": [ "203.0.113.10" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Resolver mit leerem Cache schlägt api.bank.example nach. Welcher Server liefert tatsächlich die IP-Adresse?",
        "options": [
          "Ein Root-Server",
          "Der .example-TLD-Server",
          "Der autoritative Nameserver für bank.example",
          "Anas Laptop"
        ],
        "why": "Root- und TLD-Server verweisen den Resolver nur nach unten. Der autoritative Server der Zone hält den Record selbst."
      },
      {
        "q": "Was enthält ein Verweis von einem Root-Server?",
        "options": [
          "Die endgültige IP-Adresse",
          "Namen und Adressen der Server für die nächste Ebene",
          "Einen Fehler, weil die Root den Namen nicht kennt"
        ],
        "why": "Ein Verweis heißt \"Ich weiß es nicht, aber diese Server sind für diesen Teil des Namens zuständig\". Der Resolver folgt ihm."
      }
    ]
  },
  "dns-ttl": {
    "title": "Caching und TTLs",
    "summary": "shop.example zieht auf einen neuen Server um: Mit einer TTL von einem Tag landen manche Besucher noch einen Tag lang bei der alten Adresse; senkst du die TTL vorher auf 300 s, dauert der Wechsel Minuten.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "fragt zuerst" },
      "ben": { "label": "Ben", "sub": "eine Stunde später" },
      "res": { "label": "Resolver-Cache", "sub": "leer", "tag": "Resolver" },
      "auth": { "label": "ns1.shop.example", "sub": "A 203.0.113.10 · TTL 86.400", "tag": "DNS" },
      "old": { "label": "Alter Server", "sub": "203.0.113.10", "tag": "Server" },
      "new": { "label": "Neuer Server", "sub": "198.51.100.20", "tag": "Server" }
    },
    "edges": { "ana-r": "Lookup", "ben-r": "Lookup", "r-auth": "fragen", "ana-old": "HTTPS", "ben-new": "HTTPS" },
    "steps": [
      {
        "title": "Jede Antwort kommt mit einer TTL",
        "text": [
          "Ana schlägt shop.example nach. Der autoritative Server antwortet 203.0.113.10 mit einer <b>TTL</b> (Time to Live) von 86.400 Sekunden: einem Tag.",
          "Die TTL sagt jedem Resolver, wie lange er diese Antwort wiederverwenden darf, ohne erneut zu fragen."
        ],
        "subs": { "res": "A 203.0.113.10 · noch 86.400 s" },
        "metrics": [
          { "label": "TTL", "value": "86.400 s = 1 Tag" }
        ],
        "flows": [ "shop.example?", "fragen", "A + TTL" ]
      },
      {
        "title": "Ein Cache Hit: kein Weg nach oben",
        "text": [
          "Eine Stunde später fragt Ben denselben Resolver. Der hat die Antwort noch, mit 82.800 s Rest, und antwortet in etwa 2 ms.",
          "Dieser <b>Cache Hit</b> erreicht den autoritativen Server nie. Caching ist der Grund, warum DNS Milliarden Lookups am Tag beantworten kann."
        ],
        "subs": { "res": "A 203.0.113.10 · noch 82.800 s" },
        "metrics": [
          { "label": "Antwortzeit", "value": "2 ms" },
          { "label": "Anfragen nach oben", "value": "0" }
        ],
        "flows": [ "shop.example?", "aus dem Cache" ]
      },
      {
        "title": "Der Shop zieht um; der Cache weiß nichts",
        "text": [
          "Der Shop zieht auf einen neuen Server um, 198.51.100.20, und aktualisiert seinen Record. Der Resolver hält die alte Antwort noch bis zu 23 Stunden und gibt sie weiter heraus.",
          "Diese langsame Verbreitung nennt man <b>DNS-Propagation</b>: Eigentlich laufen nur Caches ab."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 86.400", "res": "A 203.0.113.10 (veraltet)" },
        "metrics": [
          { "label": "Veraltet bis zu", "value": "24 h" }
        ],
        "flows": [ "alte IP", "an alte IP" ]
      },
      {
        "title": "Die Lösung: zuerst die TTL senken",
        "text": [
          "Mach es in der richtigen Reihenfolge. Einen Tag vor dem Umzug setzt du die TTL auf 300 s und <b>wartest die alte TTL ab</b>, damit jeder Cache die kurze hält.",
          "Dann wechselst du die Adresse. Jeder Cache hinkt höchstens 5 Minuten hinterher, und Ben landet auf dem neuen Server."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 300", "res": "A 198.51.100.20 · noch 300 s" },
        "metrics": [
          { "label": "TTL", "value": "300 s" },
          { "label": "Veraltet bis zu", "value": "5 min" }
        ],
        "flows": [ "auffrischen", "neue IP", "an neue IP" ]
      },
      {
        "title": "Kurze TTLs kosten Anfragen",
        "text": [
          "Bei 300 s fragt jeder ausgelastete Resolver alle 5 Minuten erneut: bis zu 288-mal am Tag statt einmal, und manche Besucher warten auf einen frischen Lookup.",
          "Der übliche Plan ist also eine <b>vorübergehend</b> niedrige TTL rund um eine Änderung, danach wieder Stunden."
        ],
        "takeaway": "Eine Änderung braucht bis zur alten TTL, um alle zu erreichen. Senk sie vor dem Umzug.",
        "metrics": [
          { "label": "TTL 86.400", "value": "1 Anfrage/Tag" },
          { "label": "TTL 300", "value": "288 Anfragen/Tag" }
        ],
        "flows": [ "alle 5 min" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Record hat TTL 3.600 s. Du änderst die IP um 10:00. Ein Resolver hat die alte Antwort um 09:50 gecacht. Bis wann kann er noch die alte IP liefern?",
        "options": [ "10:00", "10:50", "11:00", "Für immer, bis zum Neustart" ],
        "why": "Die gecachte Kopie lebt eine TTL ab dem Abruf: 09:50 + 1 Stunde = 10:50."
      },
      {
        "q": "Du senkst eine TTL von 1 Tag auf 300 s und ziehst den Server 10 Minuten später um. Warum erreichen manche Nutzer noch stundenlang den alten Server?",
        "options": [
          "Browser ignorieren TTLs",
          "Caches, die den Record vor der Änderung geholt haben, halten noch die alte TTL von 1 Tag",
          "300 s ist zu kurz, um gültig zu sein"
        ],
        "why": "Die neue kurze TTL gilt erst, wenn ein Cache neu abruft. Du musst die alte TTL abwarten, bevor die niedrige überall ist."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS Spoofing und DNSSEC",
    "summary": "Mallory fälscht im Café-WLAN eine DNS-Antwort für shop.example; mit DNSSEC kann ein Resolver gefälschte Records ablehnen, und DNS over HTTPS schützt den Weg von Anas Laptop.",
    "nodes": {
      "ana": { "label": "Anas Laptop", "sub": "Café-WLAN" },
      "wifi": { "label": "Café-WLAN", "sub": "geteilt, offen", "tag": "Netzwerk" },
      "res": { "label": "Resolver", "sub": "198.51.100.53", "tag": "DNS" },
      "auth": { "label": "shop.example DNS", "sub": "echt: 203.0.113.10", "tag": "DNS" },
      "mal": { "label": "Mallory", "sub": "selbes Café-WLAN", "tag": "Angreifer" },
      "chain": { "label": "DNSSEC-Kette", "sub": "Root → .example → Shop" }
    },
    "edges": {
      "a-w": "Anfrage",
      "w-r": "Anfrage",
      "r-auth": "Anfrage",
      "m-a": "falsche Antwort",
      "m-r": "falsche Antworten",
      "c-r": "prüfen"
    },
    "steps": [
      {
        "title": "Eine einfache DNS-Anfrage, offen lesbar",
        "text": [
          "Ana ist im Café-WLAN und schlägt shop.example nach. Klassisches DNS ist ein unverschlüsseltes UDP-Paket pro Richtung.",
          "Ihr Laptop wählt eine zufällige 16-Bit-<b>Transaction ID</b> und einen Quellport und nimmt die erste Antwort an, die dazu passt."
        ],
        "metrics": [
          { "label": "Verschlüsselt", "value": "nein" },
          { "label": "Transaction ID", "value": "16 Bits" }
        ],
        "flows": [ "id 0x5c21", "id 0x5c21", "A?" ]
      },
      {
        "title": "Mallory antwortet zuerst",
        "text": [
          "Mallory, im selben WLAN, sieht die Anfrage samt ID. Sie antwortet sofort mit shop.example = 192.0.2.66, ihrem eigenen Server, und ist zig Millisekunden schneller als die echte Antwort.",
          "Anas Laptop nimmt sie an. Das ist <b>DNS Spoofing</b>."
        ],
        "subs": { "ana": "shop.example = 192.0.2.66 ✗" },
        "flows": [ "id 0x5c21", "192.0.2.66" ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Einen ganzen Cache vergiften",
        "text": [
          "Mallory kann auch auf den Resolver zielen: ihm eine Flut gefälschter Antworten schicken, ID und Port ratend, während er auf die echte wartet. Ein Treffer, und die Fälschung sitzt die volle TTL in seinem Cache.",
          "Diese <b>Cache Poisoning</b> führt jeden in die Irre, der den Resolver nutzt."
        ],
        "subs": { "res": "gecacht: 192.0.2.66 ✗" },
        "metrics": [
          { "label": "Rateversuche", "value": "Tausende" },
          { "label": "Opfer", "value": "alle Nutzer" }
        ],
        "flows": [ "raten" ]
      },
      {
        "title": "DNSSEC: signierte Records",
        "text": [
          "Mit <b>DNSSEC</b> signiert der Shop seine Records. Die Zone .example bürgt für den Schlüssel des Shops, und die Root bürgt für .example.",
          "Ein validierender Resolver prüft diese Kette bis zum Root-Schlüssel, dem er vertraut. Mallorys Record hat keine gültige Signatur, also fliegt er raus."
        ],
        "takeaway": "DNSSEC beweist, dass eine Antwort echt ist. Es versteckt sie nicht.",
        "subs": { "res": "validiert · 203.0.113.10 ✓" },
        "flows": [ "gefälscht", "Sig. prüfen" ],
        "callout": "keine gültige Signatur → abgelehnt"
      },
      {
        "title": "Der Weg im Café: DNS over HTTPS",
        "text": [
          "Der Resolver validiert jetzt, aber der Weg von Anas Laptop ist noch reines UDP. <b>DNS over HTTPS</b> steckt ihre Anfragen in eine TLS-Verbindung zum Resolver.",
          "Mallory kann sie weder lesen noch fälschen, und das Café sieht nicht, welche Namen Ana nachschlägt."
        ],
        "takeaway": "DNSSEC: Ist die Antwort echt? DoH: Kann das Netzwerk sie sehen oder ändern? Verschiedene Probleme.",
        "subs": { "ana": "shop.example = 203.0.113.10 ✓", "wifi": "sieht nur TLS" },
        "labels": { "a-w": "HTTPS :443", "w-r": "HTTPS :443" },
        "flows": [ "verschlüsselt", "verschlüsselt", "gefälscht ✗" ],
        "callout": "TLS nicht lesbar oder fälschbar"
      }
    ],
    "quiz": [
      {
        "q": "Eine Firma führt DNSSEC für ihre Zone ein. Was verhindert das?",
        "options": [
          "Dass das Café-WLAN sieht, welche Namen Mitarbeiter nachschlagen",
          "Dass validierende Resolver gefälschte Records für diese Zone annehmen",
          "Alle Phishing-Seiten",
          "Langsame DNS-Lookups"
        ],
        "why": "DNSSEC fügt Signaturen hinzu, die validierende Resolver prüfen. Es verschlüsselt keine Anfragen; dafür gibt es DoH oder DoT."
      },
      {
        "q": "Warum erschweren zufällige Transaction ID + zufälliger Quellport Cache Poisoning von außerhalb des Pfads?",
        "options": [
          "Der Angreifer muss beide Werte erraten, um zur echten Anfrage zu passen",
          "Es verschlüsselt die Antwort",
          "Es verkürzt die TTL"
        ],
        "why": "Eine gefälschte Antwort zählt nur, wenn sie zu ID und Port der Anfrage passt. Beide zufällig zu wählen vervielfacht die nötigen Rateversuche."
      }
    ]
  }
});
