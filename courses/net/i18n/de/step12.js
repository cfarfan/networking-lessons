// Deutsch: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC vs. REST, und was das Netzwerk hinzufügt",
    "summary": "Ein Checkout-Service belastet über den Payments-Service eine Karte; eine verlorene Antwort und ein blinder Retry belasten den Kunden doppelt, bis ein Idempotency Key Retries sicher macht.",
    "nodes": {
      "style": { "label": "RPC: payments.Charge(881, 40)", "sub": "REST: POST /charges {order: 881}" },
      "checkout": { "label": "Checkout-Service", "sub": "Bestellung 881 · $40" },
      "pay": { "label": "Payments-Service", "sub": "belastet Karten" },
      "db": { "label": "Tabelle charges", "sub": "leer" }
    },
    "edges": { "c-p": "Charge", "p-c": "Ergebnis", "p-d": "insert" },
    "steps": [
      {
        "title": "Ein Aufruf, der lokal aussieht",
        "text": [
          "Checkout muss für Bestellung 881 $40 abbuchen. Mit <b>RPC</b> (Remote Procedure Call) steht im Code <code>payments.Charge(881, 40)</code>, als läge die Funktion im selben Programm.",
          "REST sagt dasselbe als Ressource: <code>POST /charges</code>. So oder so geht der Request über ein Netzwerk."
        ],
        "metrics": [
          { "label": "Lokaler Aufruf", "value": "~50 ns" },
          { "label": "Netzwerkaufruf", "value": "~2 ms" }
        ],
        "flows": [ "Charge", "ok" ]
      },
      {
        "title": "Die Antwort geht verloren",
        "text": [
          "Diesmal belastet Payments die Karte und speichert es, aber die Antwort geht auf dem Rückweg verloren. Nach seinem <b>Timeout</b> von 2 s hört Checkout auf zu warten.",
          "Ging der Request verloren, ist Payments langsam, oder ist die Antwort verschwunden? Aus Sicht von Checkout sehen alle drei genau gleich aus."
        ],
        "subs": { "db": "Bestellung 881: $40" },
        "metrics": [
          { "label": "Timeout", "value": "2 s" }
        ],
        "flows": [ "Charge", "$40", "ok (verloren)" ],
        "callout": "Timeout nach 2 s: belastet oder nicht?"
      },
      {
        "title": "Ein blinder Retry bucht doppelt ab",
        "text": [
          "Checkout wiederholt denselben Aufruf. Payments kann nicht wissen, dass es eine Wiederholung ist, also belastet es die Karte erneut.",
          "Eine lokale Funktion läuft einmal; eine entfernte kann <b>null-, ein- oder zweimal</b> laufen. Der Kunde zahlt jetzt $80."
        ],
        "subs": { "db": "Bestellung 881: $40, $40" },
        "metrics": [
          { "label": "Abgebucht", "value": "$80" }
        ],
        "flows": [ "Retry", "nochmal $40", "ok" ]
      },
      {
        "title": "Ein Idempotency Key macht den Retry sicher",
        "text": [
          "Jetzt erzeugt Checkout einen eindeutigen <b>Idempotency Key</b>, 7f3c, einmal pro Bestellung, und schickt ihn bei jedem Versuch mit.",
          "Payments speichert den Key mit dem Ergebnis. Kommt der Retry wieder mit 7f3c, liefert es das gespeicherte Ergebnis und bucht nichts ab."
        ],
        "subs": { "db": "7f3c → Bestellung 881: $40" },
        "labels": { "c-p": "Charge + Key" },
        "metrics": [
          { "label": "Abgebucht", "value": "$40" }
        ],
        "flows": [ "Retry · Key 7f3c", "7f3c bekannt?", "selbes Ergebnis" ]
      },
      {
        "title": "Retry mit Backoff, in einem Budget",
        "text": [
          "Retries sollten jedes Mal länger warten, etwa 100 ms, 200 ms, dann 400 ms mit etwas Zufall, und nach 3 Retries aufhören. Das ist <b>Backoff</b>.",
          "So bekommt ein angeschlagener Service Luft zum Erholen, statt weiter bombardiert zu werden."
        ],
        "takeaway": "Ein entfernter Aufruf kann in den Timeout laufen, mittendrin scheitern oder doppelt laufen: Timeouts setzen, mit Backoff wiederholen und Retries idempotent machen.",
        "metrics": [
          { "label": "Backoff", "value": "100 → 200 → 400 ms" },
          { "label": "Max. Retries", "value": "3" }
        ],
        "flows": [ "Versuch 1", "Versuch 2 (+100 ms)", "ok" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Aufruf \"Versandetikett senden\" läuft in den Timeout. Was weiß der Aufrufer tatsächlich?",
        "options": [
          "Das Etikett wurde nicht gesendet",
          "Das Etikett wurde gesendet",
          "Nichts sicher: Es kann gelaufen sein oder nicht",
          "Das Netzwerk ist down"
        ],
        "why": "Ein Timeout sagt nur, dass keine Antwort rechtzeitig kam. Der Request kann verloren sein, noch laufen oder fertig sein, während seine Antwort verloren ging."
      },
      {
        "q": "Welchen Request kann man ohne Idempotency Key blind wiederholen?",
        "options": [
          "POST /charges ($40 abbuchen)",
          "GET /orders/881",
          "POST /emails (Quittung senden)",
          "POST /transfers ($100 an Ben)"
        ],
        "why": "Eine Bestellung zu lesen ändert nichts, also schadet doppeltes Ausführen nicht. Abbuchungen, E-Mails und Überweisungen wiederholen ihre Wirkung bei jedem Lauf."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Ein Order-Service ruft Inventory auf, das Pricing aufruft: ein .proto-Vertrag, generierter Code, kompakte binäre Nachrichten über HTTP/2 und eine Deadline von 300 ms, die mit dem Aufruf reist.",
    "nodes": {
      "proto": { "label": "inventory.proto", "sub": "service Inventory { rpc Reserve }", "tag": "Vertrag" },
      "order": { "label": "Order-Service", "sub": "in Go geschrieben" },
      "inv": { "label": "Inventory", "sub": "in Java geschrieben" },
      "price": { "label": "Pricing", "sub": "in Python geschrieben" },
      "shapes": { "label": "unary · Server-Stream", "sub": "Client-Stream · bidi-Stream" },
      "browser": { "label": "Anas Browser", "sub": "shop.example" },
      "proxy": { "label": "gRPC-Web-Proxy", "sub": "übersetzt für Browser" }
    },
    "edges": {
      "pr-o": "Client-Stub",
      "pr-i": "Server-Code",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "Beim Vertrag anfangen",
        "text": [
          "Die Teams schreiben eine <b>.proto-Datei</b>: den Inventory-Service, seine Methode <code>Reserve</code> und die genauen Felder von Request und Antwort.",
          "Ein Compiler, <code>protoc</code>, erzeugt einen Client-Stub in Go und ein Server-Gerüst in Java. Niemand schreibt den Netzwerkcode von Hand."
        ],
        "metrics": [
          { "label": "Sprachen", "value": "Go, Java, Python" }
        ],
        "flows": [ "generieren", "generieren" ]
      },
      {
        "title": "Ein unärer Aufruf: binär über HTTP/2",
        "text": [
          "Order ruft <code>Reserve(sku \"A-42\", qty 2)</code> auf. Der Request wird als <b>Protobuf</b> kodiert: 8 Bytes, wo dasselbe JSON 22 wären.",
          "Er reist als ein Stream auf einer langlebigen HTTP/2-Verbindung, also teilen sich Hunderte Aufrufe gleichzeitig diese Verbindung."
        ],
        "metrics": [
          { "label": "Protobuf", "value": "8 Bytes" },
          { "label": "JSON", "value": "22 Bytes" }
        ],
        "flows": [ "Reserve", "Antwort" ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 Bytes)"
      },
      {
        "title": "Vier Formen von Aufrufen",
        "text": [
          "Nicht jeder Aufruf ist ein Request, eine Antwort. Pricing bietet <code>WatchPrice</code>, einen <b>Server-Stream</b>: ein Request, dann bei jeder Preisänderung eine neue Nachricht.",
          "gRPC hat auch Client-Streams (viele Nachrichten hoch, eine Antwort) und bidirektionale Streams, alle auf derselben HTTP/2-Verbindung."
        ],
        "labels": { "i-p": "WatchPrice" },
        "flows": [ "WatchPrice", "$19.90", "$18.50" ]
      },
      {
        "title": "Die Deadline reist mit dem Aufruf",
        "text": [
          "Order gibt der ganzen Kette eine <b>Deadline</b> von 300 ms. Inventory braucht 120 ms und ruft Pricing dann mit den nur noch 180 ms auf, die übrig sind.",
          "Pricing ist heute langsam. Bei 300 ms bekommt jeder Hop DEADLINE_EXCEEDED und hört auf, an einer Antwort zu arbeiten, auf die niemand mehr wartet."
        ],
        "subs": { "price": "langsam: 250 ms" },
        "labels": { "i-p": "GetPrice" },
        "metrics": [
          { "label": "Deadline", "value": "300 ms" },
          { "label": "Rest für Pricing", "value": "180 ms" }
        ],
        "flows": [ "300 ms", "noch 180 ms", "DEADLINE_EXCEEDED", "DEADLINE_EXCEEDED" ]
      },
      {
        "title": "Browser brauchen einen Übersetzer",
        "text": [
          "Browser-Code kann HTTP/2-Frames und Trailer nicht so steuern, wie gRPC es braucht. Also spricht Anas Browser <b>gRPC-Web</b> mit einem Proxy, der daraus echtes gRPC macht.",
          "gRPC-Web hat keine Client- oder Zwei-Wege-Streams; für einen Zwei-Wege-Kanal im Browser bleiben WebSockets die übliche Wahl."
        ],
        "takeaway": "gRPC: ein .proto-Vertrag, generierter Code, binäre Nachrichten über HTTP/2, Deadlines, die weitergereicht werden.",
        "flows": [ "gRPC-Web", "gRPC", "Antwort" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Gateway ruft Service A mit einer Deadline von 500 ms auf. A arbeitet 350 ms und ruft dann B auf. Wie lange darf B brauchen, bevor die Deadline überschritten ist?",
        "options": [ "500 ms", "Etwa 150 ms", "350 ms", "Unbegrenzt: B hat seine eigene Deadline" ],
        "why": "Die Deadline ist ein Zeitpunkt, den die ganze Kette teilt. Beim Aufruf von B bleiben nur noch 150 ms."
      },
      {
        "q": "Warum nutzt eine Webseite gRPC-Web über einen Proxy, statt einen gRPC-Server direkt aufzurufen?",
        "options": [
          "Browser können keine binären Daten senden",
          "Browser-APIs geben nicht die Low-Level-Kontrolle über HTTP/2 (Frames, Trailer), die gRPC braucht",
          "gRPC funktioniert nur über UDP",
          "Protobuf lässt sich in JavaScript nicht parsen"
        ],
        "why": "fetch und XHR verbergen HTTP/2-Framing und Trailer. Der Proxy verbindet ein browserfreundliches Format mit nativem gRPC."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Schemas, die sich weiterentwickeln: Protobuf vs. Thrift",
    "summary": "Während eines Rolling Deploys tauschen v1 und v2 zweier Services Bestellnachrichten aus; nummerierte Felder lassen alten und neuen Code einander lesen, bis jemand eine Nummer wiederverwendet.",
    "nodes": {
      "schema": { "label": "order.proto", "sub": "id = 1 · qty = 2", "tag": "Schema" },
      "cart": { "label": "Cart-Service", "sub": "v1" },
      "ship": { "label": "Shipping", "sub": "v1" },
      "cartOld": { "label": "Cart-Service", "sub": "v1, alte Instanz" },
      "shipNew": { "label": "Shipping", "sub": "v2, frisch deployt" },
      "thrift": { "label": "Thrift: 1: string id", "sub": "Kodierung und Transport getrennt wählen" }
    },
    "edges": { "c-s": "Order-Nachricht", "o-n": "Order (v1)" },
    "steps": [
      {
        "title": "Auf der Leitung stehen Nummern, keine Namen",
        "text": [
          "Cart schickt Shipping eine Bestellung. Ihr Schema, geschrieben in einer <b>IDL</b> (Interface Definition Language), gibt jedem Feld eine Nummer: id = 1, qty = 2.",
          "Diese Nummern, nicht die Namen, gehen mit jedem Wert über die Leitung. Dieses kleine Detail lässt ein Schema sicher ändern."
        ],
        "flows": [ "1:\"881\" 2:3" ],
        "callout": "Feld 1 = id \"881\", Feld 2 = qty 3"
      },
      {
        "title": "Neuer Schreiber, alter Leser: Unbekanntes überspringen",
        "text": [
          "Der Rolling Deploy erreicht zuerst Cart. v2 fügt <code>gift_note = 3</code> hinzu und sendet es.",
          "Shipping ist noch v1 und hat nie von Feld 3 gehört. Jedes Feld trägt Typ und Länge, also überspringt v1 es einfach: ein <b>unbekanntes Feld</b>, kein Fehler."
        ],
        "subs": { "schema": "id = 1 · qty = 2 · gift_note = 3", "cart": "v2" },
        "metrics": [
          { "label": "v2 → v1", "value": "klappt" }
        ],
        "flows": [ "1 · 2 · 3:\"Happy b-day\"" ],
        "callout": "Feld 3? unbekannt: 13 Bytes überspringen"
      },
      {
        "title": "Alter Schreiber, neuer Leser: den Default nehmen",
        "text": [
          "Derweil schickt eine noch nicht aktualisierte Cart-Instanz eine v1-Bestellung an das neue Shipping v2.",
          "Feld 3 fehlt, also liest v2 den <b>Default</b>, eine leere Geschenknotiz. Beide Richtungen funktionieren, also können beide Versionen den ganzen Deploy über nebeneinander laufen."
        ],
        "metrics": [
          { "label": "v2 → v1", "value": "klappt" },
          { "label": "v1 → v2", "value": "klappt" }
        ],
        "flows": [ "1 · 2" ],
        "callout": "gift_note fehlt → \"\""
      },
      {
        "title": "Nie eine Nummer wiederverwenden",
        "text": [
          "Später löscht jemand qty und gibt dessen Nummer 2 einem neuen Textfeld, coupon. Das alte Shipping hält Feld 2 immer noch für qty.",
          "Jetzt kommt \"SAVE10\" an, wo eine Zahl hingehört: Das Parsen scheitert oder die Daten sind stillschweigend falsch. Die Lösung ist <code>reserved 2;</code> und eine frische Nummer, <b>coupon = 4</b>."
        ],
        "subs": { "schema": "id = 1 · coupon = 2 (wiederverwendet!)" },
        "metrics": [
          { "label": "Nummer wiederverwendet", "value": "kaputt" }
        ],
        "flows": [ "2:\"SAVE10\"" ],
        "callout": "Feld 2 sollte qty sein: falscher Typ"
      },
      {
        "title": "Thrift: gleiche Regeln, mehr Stellschrauben",
        "text": [
          "Apache Thrift folgt derselben Idee: <code>1: string id</code>, <code>2: i32 qty</code>. Felder frei hinzufügen, nie umnummerieren oder wiederverwenden.",
          "Der Unterschied: Bei Thrift wählst du die <b>Kodierung</b> (binary, compact, JSON) und den Transport getrennt. Protobuf hat ein binäres Format, meist von gRPC getragen."
        ],
        "takeaway": "Nummerierte Felder lassen alten und neuen Code miteinander reden: Felder hinzufügen, nie wiederverwenden oder umnummerieren.",
        "subs": { "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4" },
        "labels": { "c-s": "Thrift compact" },
        "flows": [ "compact" ]
      }
    ],
    "quiz": [
      {
        "q": "Feld 5 \"discount\" wird nicht mehr gebraucht. Was ist die sichere Änderung am Schema?",
        "options": [
          "Es löschen und Nummer 5 dem nächsten neuen Feld geben",
          "Es löschen und 5 als reserved markieren",
          "Die späteren Felder umnummerieren, um die Lücke zu schließen",
          "Es umbenennen und Nummer 5 für eine neue Bedeutung weiterverwenden"
        ],
        "why": "Alter Code, der noch läuft, kann Feld 5 senden oder erwarten. Es zu reservieren verhindert, dass jemand der Nummer eine neue Bedeutung gibt."
      },
      {
        "q": "Ein v1-Service bekommt eine Nachricht mit Feld 9, das in v2 hinzukam. Was passiert?",
        "options": [
          "Das Parsen scheitert mit einem Fehler",
          "v1 überspringt Feld 9 und liest den Rest",
          "v1 liest Feld 9 als sein letztes bekanntes Feld",
          "Der Sender wird gebeten, im v1-Format erneut zu senden"
        ],
        "why": "Jedes Feld trägt seine Nummer und seinen Wire Type, also weiß ein Leser, wie lang ein unbekanntes Feld ist, und überspringt es."
      }
    ]
  }
});
