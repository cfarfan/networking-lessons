// Deutsch: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Verlorene Pakete und Retransmission",
    "summary": "Anas Laptop sendet fünf Segmente und das dritte wird verworfen: Der Empfänger fragt immer wieder nach 3, ein Timer läuft ab, und ein erneutes Senden füllt die Lücke.",
    "nodes": {
      "snd": { "label": "Anas Laptop", "sub": "lädt eine Datei hoch" },
      "rcv": { "label": "Server", "sub": "198.51.100.20", "tag": "Server" },
      "s1": { "label": "1" },
      "s2": { "label": "2" },
      "s3": { "label": "3" },
      "s4": { "label": "4" },
      "s5": { "label": "5" },
      "r1": { "label": "1" },
      "r2": { "label": "2" },
      "r3": { "label": "3" },
      "r4": { "label": "4" },
      "r5": { "label": "5" }
    },
    "edges": { "data": "Segmente", "ack": "ACKs" },
    "groups": { "sbuf": "Sender: Kopien bis zum ACK", "rbuf": "Empfänger: was angekommen ist" },
    "steps": [
      {
        "title": "Senden, Kopie behalten, auf ACK warten",
        "text": [
          "Ana lädt eine Datei als fünf Segmente hoch (Spielzeuggröße). TCP behält eine Kopie von jedem, bis der Empfänger es mit einer <b>Bestätigung</b> (ACK) quittiert.",
          "In unserer vereinfachten Nummerierung heißt \"ACK n\": \"Ich habe alles vor n; schick als Nächstes n\"."
        ],
        "metrics": [
          { "label": "Gesendet", "value": "5 Segmente" },
          { "label": "RTT", "value": "100 ms" }
        ],
        "flows": [ "1–5" ]
      },
      {
        "title": "Segment 3 wird verworfen",
        "text": [
          "Ein überlasteter Router unterwegs verwirft Segment 3. Segmente 1, 2, 4 und 5 kommen an.",
          "Der Empfänger hat jetzt eine <b>Lücke</b>: Er kann 4 und 5 nicht vor 3 an die App geben, also hält er sie fest."
        ],
        "metrics": [
          { "label": "Fehlt", "value": "Segment 3" }
        ],
        "flows": [ "1", "2", "3 verloren", "4", "5" ]
      },
      {
        "title": "Der Empfänger fragt immer wieder nach 3",
        "text": [
          "Nach 1 und 2 antwortet der Empfänger ACK 2, dann ACK 3. Kommen 4 und 5 an, kann er nur ACK 3 wiederholen: zwei <b>doppelte ACKs</b>.",
          "Der Sender kann jetzt seine Kopien von 1 und 2 löschen. 3, 4 und 5 hält er weiter."
        ],
        "flows": [ "ACK 2", "ACK 3", "ACK 3 (dup)", "ACK 3 (dup)" ],
        "callout": "ACK 3, ACK 3, ACK 3… wo ist 3?"
      },
      {
        "title": "Der Timer läuft ab",
        "text": [
          "Jedes gesendete Segment startet einen <b>Retransmission Timeout</b> (RTO). TCP setzt ihn aus der gemessenen RTT plus einem Puffer für ihre Schwankung; hier vereinfacht 300 ms bei 100 ms RTT.",
          "Kein ACK über 3 hinaus kommt rechtzeitig, also läuft der Timer ab."
        ],
        "subs": { "snd": "Timer für 3 abgelaufen" },
        "metrics": [
          { "label": "Gemessene RTT", "value": "100 ms" },
          { "label": "RTO (Beispiel)", "value": "300 ms" }
        ]
      },
      {
        "title": "3 erneut senden; ein ACK deckt alles ab",
        "text": [
          "Der Sender schickt Segment 3 aus seiner Kopie erneut. Der Empfänger füllt die Lücke, gibt 1 bis 5 an die App und antwortet mit ACK 6.",
          "Dieses eine <b>kumulative ACK</b> bestätigt 3, 4 und 5 auf einmal."
        ],
        "subs": { "snd": "alle 5 bestätigt" },
        "labels": { "data": "3 erneut" },
        "metrics": [
          { "label": "Zugestellt", "value": "5 von 5" },
          { "label": "Neu gesendet", "value": "1" }
        ],
        "flows": [ "3 nochmal", "ACK 6" ]
      },
      {
        "title": "Schneller: drei Duplikate, sofort neu senden",
        "text": [
          "Bei einer längeren Übertragung würden Segmente 6 und 7 folgen und zwei weitere ACK 3 bringen. Nach <b>drei doppelten ACKs</b> sendet TCP sofort erneut, ohne auf den Timer zu warten: Fast Retransmit.",
          "Bei nur fünf Segmenten gab es bloß zwei Duplikate, also musste der Timer es erledigen."
        ],
        "takeaway": "Kopien behalten, auf ACKs warten, bei Timeout oder 3 doppelten ACKs erneut senden.",
        "flows": [ "dup ACK 3", "3 erneut" ],
        "callout": "3 doppelte ACKs → jetzt neu senden, Timeout überspringen"
      }
    ],
    "quiz": [
      {
        "q": "Ein Sender schickt Segmente 1–10 und Segment 4 geht verloren. Alles andere kommt an. Was schickt der Empfänger nach Ankunft von Segment 7 zurück (vereinfacht \"ACK n = schick als Nächstes n\")?",
        "options": [ "ACK 8", "ACK 4", "ACK 7", "Nichts, bis 4 ankommt" ],
        "why": "ACKs sind kumulativ: Der Empfänger kann nur bis zur ersten Lücke bestätigen, also löst jedes Segment nach dem Verlust ein weiteres ACK 4 aus."
      },
      {
        "q": "Warum stützt TCP seinen Retransmission Timeout auf die gemessene RTT statt auf feste 1 Sekunde?",
        "options": [
          "Ein fester Wert ist auf kurzen Wegen zu langsam und sendet auf langen zu früh erneut",
          "Der RFC verbietet runde Zahlen",
          "Damit der Empfänger dem Sender sagen kann, wie lange er warten soll"
        ],
        "why": "Wege reichen von 1 ms bis zu Hunderten ms. Ein Timeout, der der echten RTT folgt, reagiert schnell, ohne auszulösen, während ACKs noch unterwegs sind."
      }
    ]
  },
  "sliding-window": {
    "title": "Sliding Windows",
    "summary": "Ein Segment pro Round Trip lässt einen 100-Mbit/s-Link fast ungenutzt; ein Fenster von Segmenten unterwegs löst das, und Fenster ÷ RTT setzt das Tempolimit.",
    "nodes": {
      "snd": { "label": "Sender", "sub": "große Datei", "tag": "Server" },
      "rcv": { "label": "Empfänger", "sub": "Anas Laptop" },
      "c1": { "label": "1" },
      "c2": { "label": "2" },
      "c3": { "label": "3" },
      "c4": { "label": "4" },
      "c5": { "label": "5" },
      "c6": { "label": "6" },
      "c7": { "label": "7" },
      "c8": { "label": "8" }
    },
    "edges": { "data": "Link 100 Mbit/s", "ack": "ACKs" },
    "groups": { "w1": "Fenster = 4", "w2": "Fenster = 4, um 2 verschoben" },
    "steps": [
      {
        "title": "Stop-and-Wait: ein Segment pro Round Trip",
        "text": [
          "Der einfachste zuverlässige Sender schickt ein Segment (1.460 Bytes) und wartet dann auf dessen ACK, bevor das nächste geht. Das ist <b>Stop-and-Wait</b>.",
          "Bei 100 ms RTT bewegt er 1.460 Bytes alle 100 ms: etwa 0,12 Mbit/s."
        ],
        "metrics": [
          { "label": "RTT", "value": "100 ms" },
          { "label": "Durchsatz", "value": "0,12 Mbit/s" }
        ],
        "flows": [ "1", "ACK" ]
      },
      {
        "title": "Der Link ist zu 99,9 % untätig",
        "text": [
          "1.460 Bytes auf einen 100-Mbit/s-Link zu legen dauert etwa 0,12 ms. Dann ist der Link für den Rest des 100-ms-Round-Trips <b>untätig</b>.",
          "Der Engpass ist nicht der Link. Es ist das Warten."
        ],
        "subs": { "snd": "wartet auf ACK…" },
        "metrics": [
          { "label": "Link belegt", "value": "0,1 %" },
          { "label": "Link frei", "value": "99,9 %" }
        ],
        "flows": [ "2" ]
      },
      {
        "title": "Ein Fenster: viele Segmente unterwegs",
        "text": [
          "Ein <b>Sliding Window</b> erlaubt dem Sender mehrere unbestätigte Segmente gleichzeitig unterwegs. Mit einem Fenster von 4 (Beispiel) gehen Segmente 1–4 direkt hintereinander raus.",
          "Der Sender wartet nur, wenn alle 4 draußen sind und noch keins bestätigt ist."
        ],
        "subs": { "snd": "4 unterwegs" },
        "metrics": [
          { "label": "Unterwegs", "value": "4 Segmente" }
        ],
        "flows": [ "1–4" ]
      },
      {
        "title": "Jedes ACK schiebt das Fenster",
        "text": [
          "ACKs für 1 und 2 kommen zurück, also <b>gleitet</b> das Fenster um zwei weiter: Segmente 5 und 6 dürfen sofort los.",
          "Das Fenster umfasst immer das älteste unbestätigte Segment plus die nächsten paar."
        ],
        "subs": { "snd": "3–6 unterwegs" },
        "flows": [ "ACK 1, 2", "5, 6" ]
      },
      {
        "title": "Tempolimit: Fenster ÷ RTT",
        "text": [
          "Pro Round Trip geht höchstens ein Fenster raus, also gilt <b>Durchsatz ≤ Fenster ÷ RTT</b>. Ein klassisches 64-KB-Fenster bei 100 ms ergibt 640 KB/s, etwa 5 Mbit/s.",
          "Das ist die Obergrenze, selbst auf einem 100-Mbit/s-Link."
        ],
        "takeaway": "Durchsatz ≤ Fenster ÷ RTT, egal wie schnell der Link ist.",
        "subs": { "snd": "Fenster 64 KB" },
        "metrics": [
          { "label": "Fenster", "value": "64 KB" },
          { "label": "Durchsatz", "value": "~5 Mbit/s" }
        ],
        "flows": [ "64 KB", "ACKs" ]
      },
      {
        "title": "Den Link füllen braucht ein größeres Fenster",
        "text": [
          "Um 100 Mbit/s bei 100 ms RTT zu füllen, müssen 1,25 MB unterwegs sein. Das Fensterfeld von TCP hat 16 Bits (max. 64 KB), also multipliziert die Option <b>Window Scale</b> es, bis etwa 1 GB.",
          "Moderne Systeme schalten sie standardmäßig ein."
        ],
        "takeaway": "Fenster ≥ Link-Tempo × RTT, sonst wartet der Link.",
        "subs": { "snd": "Fenster 1,25 MB" },
        "metrics": [
          { "label": "Fenster", "value": "1,25 MB" },
          { "label": "Durchsatz", "value": "100 Mbit/s" }
        ],
        "flows": [ "1,25 MB", "ACKs" ]
      }
    ],
    "quiz": [
      {
        "q": "Eine Übertragung nutzt ein 32-KB-Fenster über einen Weg mit 200 ms RTT. Wie hoch ist ungefähr ihr Spitzentempo?",
        "options": [ "160 KB/s (etwa 1,3 Mbit/s)", "32 KB/s", "6,4 MB/s", "So schnell wie der Link" ],
        "why": "Ein Fenster pro Round Trip: 32 KB ÷ 0,2 s = 160 KB/s, egal wie schnell der Link ist."
      },
      {
        "q": "Was macht Stop-and-Wait auf einem langen Weg langsam?",
        "options": [
          "Die Segmente sind zu groß",
          "Der Sender ist nach jedem Segment eine volle RTT untätig",
          "ACKs sind größer als Daten"
        ],
        "why": "Das Senden dauert einen Bruchteil einer Millisekunde; den Rest jedes Round Trips wird gewartet. Ein Fenster füllt diese Wartezeit mit weiteren Segmenten."
      }
    ]
  },
  "flow-control": {
    "title": "Flow Control: den Empfänger nicht überfluten",
    "summary": "Ein schneller Server schickt einer langsamen Handy-App einen großen Download: Das Handy meldet, wie viel Puffer frei ist, und bei null hört der Server auf und fragt per Probe nach.",
    "nodes": {
      "srv": { "label": "Server", "sub": "kann 50 MB/s", "tag": "Server" },
      "buf": { "label": "Empfangspuffer", "sub": "0 von 64 KB belegt", "tag": "TCP" },
      "app": { "label": "Podcast-App", "sub": "liest langsam" },
      "probe": { "label": "Window Probe", "sub": "1 Byte: \"noch null?\"" }
    },
    "edges": { "data": "Daten", "ack": "ACK", "read": "App liest" },
    "groups": { "ph": "Anas Handy" },
    "steps": [
      {
        "title": "Schneller Sender, langsamer Leser",
        "text": [
          "Ein Server schickt Anas Handy einen Podcast mit 200 MB. Ankommende Daten warten im <b>Empfangspuffer</b> des Handys, bis die App sie liest.",
          "Die App ist beschäftigt und liest nur 16 KB auf einmal. Der Puffer fasst 64 KB."
        ],
        "metrics": [
          { "label": "Puffer", "value": "64 KB" },
          { "label": "Frei", "value": "64 KB" }
        ],
        "flows": [ "Daten", "16 KB" ]
      },
      {
        "title": "Jedes ACK sagt, wie viel Platz bleibt",
        "text": [
          "Jedes ACK trägt das <b>Receive Window</b> (rwnd): den freien Platz im Puffer. Der Sender hat nie mehr unbestätigte Daten unterwegs als das.",
          "Daten stauen sich: 40 KB belegt, also rwnd = 24 KB."
        ],
        "subs": { "buf": "40 von 64 KB belegt" },
        "labels": { "ack": "ACK, rwnd" },
        "metrics": [
          { "label": "Frei", "value": "24 KB" }
        ],
        "flows": [ "Daten", "rwnd 24 KB" ]
      },
      {
        "title": "Puffer voll: rwnd = 0",
        "text": [
          "Der Puffer läuft voll. Das Handy bestätigt mit rwnd = 0, einem <b>Zero Window</b>: \"Stopp, ich habe keinen Platz\".",
          "Der Server pausiert. Nichts geht verloren; die Bytes warten einfach beim Sender."
        ],
        "subs": { "buf": "64 von 64 KB belegt", "srv": "pausiert" },
        "metrics": [
          { "label": "Frei", "value": "0 KB" },
          { "label": "Senden", "value": "pausiert" }
        ],
        "flows": [ "rwnd 0" ]
      },
      {
        "title": "Die App liest; das Fenster öffnet sich",
        "text": [
          "Die App liest 16 KB. Das Handy schickt ein <b>Window Update</b>: rwnd = 16 KB.",
          "Der Server schickt genau 16 KB mehr, nicht schneller, als die App den Puffer leert."
        ],
        "subs": { "buf": "48 → 64 von 64 KB", "srv": "sendet 16 KB" },
        "metrics": [
          { "label": "Frei", "value": "16 KB → 0" }
        ],
        "flows": [ "16 KB", "rwnd 16 KB", "16 KB" ]
      },
      {
        "title": "Geht das Update verloren: nachfragen",
        "text": [
          "Ginge dieses Window Update verloren, könnten beide Seiten ewig warten. Also hält der Sender bei rwnd 0 einen Timer und schickt eine winzige <b>Window Probe</b>; die Antwort trägt das aktuelle rwnd.",
          "Probes wiederholen sich mit wachsendem Abstand, bis das Fenster aufgeht."
        ],
        "takeaway": "Flow Control: Der Empfänger bestimmt das Tempo, indem er seinen freien Puffer meldet.",
        "subs": { "buf": "32 von 64 KB belegt", "srv": "fragt nach" },
        "flows": [ "Probe", "rwnd 32 KB" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Empfänger meldet rwnd = 8 KB. Der Sender hat 1 MB in der Warteschlange und einen schnellen Link. Wie viele neue Daten darf er unterwegs haben?",
        "options": [ "1 MB", "8 KB", "64 KB", "Nichts, bis rwnd 0 ist" ],
        "why": "Der Sender begrenzt unbestätigte Daten auf das gemeldete Fenster des Empfängers, egal wie viel er in der Warteschlange hat."
      },
      {
        "q": "Warum fragt ein Sender bei rwnd 0 immer wieder per Probe nach?",
        "options": [
          "Um die RTT zu messen",
          "Weil das Update, das das Fenster öffnet, verloren gehen könnte und sonst nichts eine Antwort auslösen würde",
          "Um den Empfangspuffer warm zu halten"
        ],
        "why": "Ein Window Update ist ein reines ACK ohne Daten, also sendet es niemand erneut, wenn es verloren geht. Probes bringen den Empfänger dazu, sein aktuelles Fenster zu wiederholen."
      }
    ]
  }
});
