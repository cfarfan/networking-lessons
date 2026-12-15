// Deutsch: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Frames und MAC-Adressen",
    "summary": "Drei Geräte teilen sich einen Link: Jeder Frame erreicht alle, und jedes behält nur Frames an seine eigene MAC-Adresse (oder an die Broadcast-Adresse).",
    "nodes": {
      "ana": { "label": "Ana", "sub": "a4:5e:60:01:02:03" },
      "ben": { "label": "Ben", "sub": "f0:18:98:0b:0c:0d" },
      "prn": { "label": "Drucker", "sub": "00:1b:a9:44:55:66" },
      "seg": { "label": "Geteilter Link", "sub": "ein Segment" },
      "fmt": { "label": "Frame-Header", "sub": "an MAC · von MAC · Typ" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Drei Nachbarn auf einem Link",
        "text": [
          "Anas Laptop, Bens Laptop und ein Drucker teilen sich einen Link: einen WLAN-Kanal oder einen alten Ethernet-Hub. Was einer sendet, empfangen alle.",
          "Jede Netzwerkkarte hat einen 48-Bit-Hardwarenamen, ihre <b>MAC-Adresse</b>, geschrieben als sechs Hex-Paare."
        ],
        "metrics": [
          { "label": "MAC-Größe", "value": "48 Bits" },
          { "label": "Mögliche MACs", "value": "≈ 281 Billionen" }
        ]
      },
      {
        "title": "Ein Frame nennt seinen Empfänger",
        "text": [
          "Ana schickt Ben eine Nachricht. Ihre Karte steckt sie in einen <b>Frame</b>, dessen Header mit der Ziel-MAC (Bens) beginnt, dann folgt die Quell-MAC (ihre).",
          "IP-Adressen spielen hier keine Rolle: Auf einem Link sind MACs die Namen."
        ],
        "flows": [ "an f0:18:98…" ],
        "callout": "an f0:18:98:0b:0c:0d · von a4:5e:60:01:02:03"
      },
      {
        "title": "Alle hören ihn, nur Ben behält ihn",
        "text": [
          "Der Frame erreicht Ben und den Drucker. Jede Karte vergleicht die Ziel-MAC mit ihrer eigenen.",
          "Bens passt, also reicht seine Karte den Frame nach oben. Die des Druckers nicht, also <b>verwirft</b> sie den Frame stillschweigend."
        ],
        "takeaway": "Auf einem geteilten Link empfängt jeder jeden Frame; die MAC entscheidet, wer ihn behält.",
        "subs": { "prn": "nicht meiner · verworfen" },
        "flows": [ "passt", "nicht meiner" ]
      },
      {
        "title": "Ben antwortet",
        "text": [
          "Ben antwortet mit vertauschten Adressen: an Anas MAC, von seiner. Der Drucker verwirft auch diesen.",
          "Ein Link verbindet nur <b>Nachbarn</b>: Um etwas außerhalb dieses Links zu erreichen, gehen Frames an einen Router, und das kommt später."
        ],
        "subs": { "prn": "00:1b:a9:44:55:66" },
        "flows": [ "an a4:5e:60…", null ],
        "callout": "an a4:5e:60:01:02:03 · von f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: ein Frame für alle",
        "text": [
          "Manchmal weiß Ana nicht, wen sie fragen soll, also sendet sie an die <b>Broadcast</b>-MAC <code>ff:ff:ff:ff:ff:ff</code>.",
          "Jede Karte auf dem Link behält diesen Frame. Die MAC des Routers finden (ARP) und eine Adresse bekommen (DHCP) beginnen beide so."
        ],
        "takeaway": "Unicast-MAC: Eine Karte behält ihn. Broadcast ff:ff:ff:ff:ff:ff: Jede Karte behält ihn.",
        "subs": { "prn": "Broadcast · behalten" },
        "flows": [ "an ff:ff:ff:ff:ff:ff", null, null ],
        "callout": "an ff:ff:ff:ff:ff:ff · von a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Auf einem geteilten WLAN-Kanal erreicht ein Frame an Bens MAC auch den Drucker. Was macht die Karte des Druckers?",
        "options": [
          "Sie leitet ihn an Ben weiter",
          "Sie vergleicht die Ziel-MAC, sieht, dass es nicht ihre ist, und verwirft ihn",
          "Sie antwortet mit einem Fehler-Frame",
          "Sie behält ihn, weil jedes Gerät jeden Frame behält"
        ],
        "why": "Jede Karte auf einem geteilten Link empfängt jeden Frame, reicht aber nur Frames für ihre eigene MAC oder für Broadcast nach oben."
      },
      {
        "q": "Bei welcher Ziel-MAC behält jedes Gerät auf dem Link den Frame?",
        "options": [ "00:00:00:00:00:00", "Die eigene MAC des Senders", "ff:ff:ff:ff:ff:ff" ],
        "why": "Lauter Einsen, ff:ff:ff:ff:ff:ff, ist die Broadcast-Adresse: Jede Karte auf dem Link nimmt sie an."
      }
    ]
  },
  "error-detection": {
    "title": "Bitfehler erkennen",
    "summary": "Rauschen kippt ein Bit in Anas Frame; die CRC-32 am Ende des Frames passt nicht mehr, also verwirft Bens Karte ihn und TCP sendet ihn erneut.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "sendet 1.500 B" },
      "wire": { "label": "Kabel", "sub": "trägt Bits" },
      "ben": { "label": "Ben", "sub": "prüft jeden Frame" },
      "noise": { "label": "Rauschen", "sub": "ein Motor nebenan" },
      "tcp": { "label": "TCP", "sub": "Anas Transport" },
      "par": { "label": "Paritätsbit (Spielzeug)", "sub": "1011 0010 → 4 Einsen → Parität 0" }
    },
    "edges": { "a-w": "Frame", "w-b": "Frame", "n-w": "kippt 1 Bit", "t-a": "erneut" },
    "steps": [
      {
        "title": "Bits können falsch ankommen",
        "text": [
          "Ana schickt Ben einen Frame mit 1.500 Bytes: 12.000 Bits als Spannungen oder Funkwellen. Störungen können unterwegs aus einer 1 eine 0 machen.",
          "Der Empfänger braucht einen billigen Weg, das zu bemerken: <b>Fehlererkennung</b>."
        ],
        "metrics": [
          { "label": "Frame", "value": "12.000 Bits" }
        ],
        "flows": [ "Frame", null ]
      },
      {
        "title": "Der Sender fügt eine CRC hinzu",
        "text": [
          "Vor dem Senden jagt Anas Karte den ganzen Frame durch eine feste Formel, eine <b>CRC-32</b>, und hängt das 4-Byte-Ergebnis als letztes Feld an (die FCS).",
          "Bens Karte wendet dieselbe Formel auf das an, was sie empfängt."
        ],
        "metrics": [
          { "label": "Prüffeld", "value": "4 B" },
          { "label": "Overhead", "value": "0,3 %" }
        ],
        "flows": [ "Daten + CRC" ],
        "callout": "CRC-32 = 8f3a21c4 (Beispiel)"
      },
      {
        "title": "Rauschen kippt ein Bit",
        "text": [
          "Auf halber Strecke kippt ein Stoß elektrisches <b>Rauschen</b> Bit 6.341 von 1 auf 0.",
          "Auf dem Kabel merkt das niemand. Der Frame sieht immer noch wie ein normaler Frame aus."
        ],
        "flows": [ "Frame", "zap", "beschädigt" ]
      },
      {
        "title": "Die Prüfung schlägt fehl: weg damit",
        "text": [
          "Bens Karte berechnet die CRC über den empfangenen Frame: <code>1b07e95d</code>, nicht <code>8f3a21c4</code>. Passt nicht.",
          "Die Karte versucht nicht, ihn zu reparieren; sie <b>verwirft</b> den Frame einfach. Ethernet schickt keine Beschwerde zurück."
        ],
        "takeaway": "Links erkennen Fehler und werfen den Frame weg; sie reparieren ihn nicht.",
        "subs": { "ben": "CRC falsch · verworfen" },
        "metrics": [
          { "label": "Frame", "value": "verworfen" }
        ],
        "flows": [ "beschädigt" ],
        "callout": "erhalten 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Eine höhere Schicht sendet erneut",
        "text": [
          "Anas TCP bekommt für diese Daten nie eine Bestätigung. Nach einem Timeout <b>sendet</b> es sie erneut, in einem brandneuen Frame mit frischer CRC.",
          "Diese Kopie kommt sauber an und besteht die Prüfung."
        ],
        "subs": { "ben": "CRC ok · behalten" },
        "metrics": [
          { "label": "Frame", "value": "zugestellt" }
        ],
        "flows": [ "erneut", "Frame", "CRC ok" ]
      },
      {
        "title": "Warum nicht ein einzelnes Paritätsbit?",
        "text": [
          "Die einfachste Prüfung ist ein <b>Paritätsbit</b>: Zähl die Einsen. Kipp zwei Bits, etwa eine 0→1 und eine 1→0, und die Zahl ist immer noch vier, also sagt die Parität \"passt\".",
          "Eine CRC-32 erkennt jeden Fehler-Burst bis 32 Bits Länge und fast alle anderen."
        ],
        "takeaway": "Eine CRC ist billig, erkennt die üblichen Fehler und kostet nur 4 Bytes pro Frame.",
        "subs": { "par": "1011 0010 → 1101 0010: immer noch 4 Einsen → besteht!" },
        "metrics": [
          { "label": "Parität", "value": "übersieht 2 Flips" },
          { "label": "CRC-32", "value": "erkennt sie" }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bens Ethernet-Karte bekommt einen Frame, dessen CRC nicht passt. Was passiert als Nächstes in der Link-Schicht?",
        "options": [
          "Sie kippt Bits, bis die CRC passt",
          "Sie verwirft den Frame; eine höhere Schicht (wie TCP) muss es merken und erneut senden",
          "Sie bittet Anas Karte, den Frame erneut zu senden",
          "Sie reicht den Frame mit einer Warnung nach oben"
        ],
        "why": "Ethernet erkennt Fehler nur: Ein kaputter Frame wird verworfen. Die Wiederherstellung bleibt Protokollen darüber überlassen, etwa TCP."
      },
      {
        "q": "Rauschen kippt genau zwei Bits in einem Byte. Welche Prüfung bemerkt das garantiert?",
        "options": [ "Ein Even-Parity-Bit", "Eine CRC-32", "Keine von beiden" ],
        "why": "Zwei Flips lassen die Anzahl der Einsen gerade oder ungerade wie zuvor, also übersieht die Parität sie. CRC-32 erkennt alle Bursts bis 32 Bits."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "WLAN: abwechselnd durch die Luft",
    "summary": "Ein Café voller Laptops teilt sich einen WLAN-Kanal: Jedes Funkmodul horcht, wartet einen zufälligen Backoff und erwartet ein ACK, und je mehr Laptops reden, desto weniger bekommt jeder.",
    "nodes": {
      "ap": { "label": "Café-Access-Point", "sub": "ein Kanal" },
      "ana": { "label": "Ana", "sub": "will senden" },
      "ben": { "label": "Ben", "sub": "will senden" },
      "crowd": { "label": "18 weitere Laptops", "sub": "alle auf einem Kanal" },
      "wall": { "label": "Dicke Wand", "sub": "Ana und Ben hören sich nicht" }
    },
    "edges": { "a-ap": "Frame", "ap-a": "ACK", "b-ap": "Frame", "c-ap": "Frames" },
    "steps": [
      {
        "title": "Ein Kanal, immer nur einer spricht",
        "text": [
          "Zwanzig Laptops in einem Café teilen sich einen WLAN-Kanal. Senden zwei gleichzeitig, überlagern sich die Signale am Access Point und beide Frames sind Müll: eine <b>Kollision</b>.",
          "Also müssen sich die Funkmodule abwechseln."
        ],
        "metrics": [
          { "label": "Laptops", "value": "20" },
          { "label": "Kanäle", "value": "1 geteilt" }
        ],
        "flows": [ "Frame", "Frame" ],
        "callout": "zwei Signale zugleich → Müll"
      },
      {
        "title": "Erst horchen, dann reden",
        "text": [
          "Das eigene Signal eines Funkmoduls ist viel lauter als alle anderen, also kann es beim Senden keine Kollision hören. WLAN versucht stattdessen, sie zu vermeiden.",
          "Erste Regel: <b>Carrier Sense</b>. Ben sendet, also hört Ana einen belegten Kanal und wartet."
        ],
        "subs": { "ana": "Kanal belegt · wartet", "ben": "sendet" },
        "flows": [ "Bens Frame" ]
      },
      {
        "title": "Dann einen zufälligen Backoff warten",
        "text": [
          "Wenn der Kanal still wird, würden alle Wartenden gleichzeitig loslegen. Also wählt jeder einen <b>zufälligen Backoff</b>: eine Anzahl 9-µs-Slots zum Herunterzählen.",
          "Ana zieht 3 Slots, Ben zieht 7. Anas Countdown endet zuerst, also sendet sie; Ben hört sie und pausiert seinen."
        ],
        "subs": { "ana": "Backoff 3 Slots · sendet", "ben": "Backoff 7 Slots · pausiert" },
        "metrics": [
          { "label": "Ana", "value": "3 × 9 µs" },
          { "label": "Ben", "value": "7 × 9 µs" }
        ],
        "flows": [ "Anas Frame" ]
      },
      {
        "title": "Ein ACK bestätigt die Ankunft",
        "text": [
          "Da niemand Kollisionen hören kann, beantwortet der Access Point jeden guten Frame mit einem kurzen <b>ACK</b>.",
          "Kein ACK heißt \"vermutlich kollidiert\": Ana sendet nach einer längeren zufälligen Wartezeit erneut (das Backoff-Fenster verdoppelt sich, 15 → 31 → 63 Slots)."
        ],
        "takeaway": "CSMA/CA: horchen, zufälligen Backoff warten, senden, ACK erwarten.",
        "subs": { "ana": "ACK erhalten · fertig" },
        "flows": [ "Frame", "ACK" ]
      },
      {
        "title": "Das Hidden-Node-Problem",
        "text": [
          "Ana und Ben sitzen auf gegenüberliegenden Seiten einer dicken Wand. Beide hören den Access Point, aber nicht einander.",
          "Jeder hört einen stillen Kanal und sendet; die Frames kollidieren am Access Point. Das ist das <b>Hidden-Node-Problem</b>. Ein optionaler RTS/CTS-Austausch bittet den Access Point, die Luft vorher zu reservieren."
        ],
        "subs": { "ana": "hört Stille · sendet", "ben": "hört Stille · sendet" },
        "flows": [ "Frame", "Frame" ],
        "callout": "Kollision: kein ACK für beide"
      },
      {
        "title": "Mehr Sprecher, weniger für jeden",
        "text": [
          "Wenn alle 20 Laptops aktiv sind, geht mehr Sendezeit an Backoff, Kollisionen und Wiederholungen. Ein Link mit 300 Mbit/s liefert vielleicht ~150 Mbit/s insgesamt, also etwa 7 Mbit/s pro Laptop (grobe Werte).",
          "Die Luft ist <b>geteilt</b>: Jeder neue Sprecher bremst die anderen."
        ],
        "takeaway": "WLAN-Tempo ist geteilte Sendezeit: Je mehr Funkmodule reden, desto kleiner der Anteil jedes Einzelnen.",
        "subs": { "ana": "wartet, bis sie dran ist", "ben": "wartet, bis er dran ist" },
        "metrics": [
          { "label": "Link-Rate", "value": "300 Mbit/s" },
          { "label": "Real gesamt", "value": "~150 Mbit/s" },
          { "label": "Pro Laptop", "value": "~7 Mbit/s" }
        ],
        "flows": [ "Frames", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Warum braucht WLAN für jeden Frame ein ACK, klassisches kabelgebundenes Ethernet aber nicht?",
        "options": [
          "Funk-Frames haben keine CRC",
          "Ein sendendes Funkmodul kann keine Kollision hören, also muss der Empfänger bestätigen",
          "ACKs machen WLAN schneller",
          "Kabel-Ethernet hat nie Fehler"
        ],
        "why": "Das eigene Signal eines Funkmoduls übertönt beim Senden alle anderen, also kann es keine Kollisionen erkennen. Das ACK (oder sein Fehlen) ist, woran es das merkt."
      },
      {
        "q": "Zwei Laptops haben beide auf einen belegten Kanal gewartet. Warum zählt jeder vor dem Senden eine zufällige Anzahl Slots herunter?",
        "options": [
          "Damit nicht beide in dem Moment starten, in dem der Kanal still wird",
          "Um Akku zu sparen",
          "Damit der Access Point einen Kanal wählen kann"
        ],
        "why": "Ohne zufälligen Backoff würde jedes wartende Funkmodul im selben Augenblick senden und kollidieren. Unterschiedliche Wartezeiten verteilen sie."
      }
    ]
  }
});
