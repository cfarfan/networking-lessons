// Deutsch: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Ein Switch lernt, wo Geräte sind",
    "summary": "Ein Switch mit 4 Ports startet mit leerer Tabelle, lernt MAC-Adresse und Port jedes Senders, flutet nur, wenn er etwas nicht weiß, und schickt bald jeden Frame an genau einen Port.",
    "nodes": {
      "sw": { "label": "Switch", "sub": "4 Ports" },
      "tbl": { "label": "MAC-Tabelle", "sub": "(leer)" },
      "ana": { "label": "Ana", "sub": "a4:5e… · Port 1" },
      "ben": { "label": "Ben", "sub": "f0:18… · Port 2" },
      "prn": { "label": "Drucker", "sub": "00:1b… · Port 3" },
      "nas": { "label": "Dateiserver", "sub": "3c:7d… · Port 4" }
    },
    "edges": { "a-s": "Port 1", "s-b": "Port 2", "s-p": "Port 3", "s-n": "Port 4" },
    "steps": [
      {
        "title": "Ein neuer Switch weiß nichts",
        "text": [
          "Ein Büro steckt vier Geräte in einen <b>Switch</b> mit 4 Ports. Anders als ein geteilter Link kann der Switch einen Frame über nur einen Port hinausschicken.",
          "Dafür muss er wissen, welche MAC-Adresse hinter welchem Port sitzt. Seine Tabelle ist anfangs leer."
        ],
        "metrics": [
          { "label": "Einträge", "value": "0" }
        ]
      },
      {
        "title": "Vom Sender lernen",
        "text": [
          "Ana schickt Ben einen Frame. Er kommt an Port 1 herein, von MAC <code>a4:5e…</code>.",
          "Der Switch notiert sich: <b>Quell-MAC → Port</b>. Jetzt weiß er, wo Ana ist, nur weil er ihr beim Senden zusieht."
        ],
        "subs": { "tbl": "a4:5e… → Port 1" },
        "metrics": [
          { "label": "Einträge", "value": "1" }
        ],
        "flows": [ "an f0:18…", "lernen" ]
      },
      {
        "title": "Unbekanntes Ziel: fluten",
        "text": [
          "Wo ist Bens <code>f0:18…</code>? Noch nicht in der Tabelle. Also <b>flutet</b> der Switch: Er kopiert den Frame auf jeden Port außer dem, über den er hereinkam.",
          "Ben behält ihn; Drucker und Dateiserver verwerfen ihn."
        ],
        "metrics": [
          { "label": "Kopien", "value": "3" }
        ],
        "flows": [ "Kopie", "Kopie", "Kopie" ]
      },
      {
        "title": "Die Antwort lehrt ihn die andere Seite",
        "text": [
          "Ben antwortet. Sein Frame kommt an Port 2 herein, also lernt der Switch <code>f0:18…</code> → Port 2.",
          "Das Ziel, Ana, steht schon in der Tabelle, also geht dieser Frame nur über Port 1 hinaus: <b>Forwarding</b>."
        ],
        "subs": { "tbl": "a4:5e… → Port 1 · f0:18… → Port 2" },
        "metrics": [
          { "label": "Einträge", "value": "2" },
          { "label": "Kopien", "value": "1" }
        ],
        "flows": [ "an a4:5e…", "lernen", "nur Port 1" ]
      },
      {
        "title": "Jetzt gehen Frames an einen Port",
        "text": [
          "Ab jetzt geht Ana → Ben an Port 1 hinein und an Port 2 hinaus, sonst nirgendwohin. Drucker und Dateiserver sehen es nicht einmal.",
          "Jeder Port bekommt <b>nur seinen eigenen Traffic</b>, also können zwei Paare gleichzeitig mit voller Geschwindigkeit reden."
        ],
        "takeaway": "Quelle lernen, Ziel nachschlagen, an einen Port weiterleiten; nur fluten, wenn du es nicht weißt.",
        "metrics": [
          { "label": "Kopien", "value": "1 (vorher 3)" }
        ],
        "flows": [ "an Ben", "nur Port 2" ]
      },
      {
        "title": "Einträge laufen ab",
        "text": [
          "Geräte ziehen um und werden abgesteckt, also hat jeder Eintrag einen Timer, typischerweise 300 Sekunden. Eine MAC, die so lange still bleibt, <b>läuft ab</b>.",
          "Danach wird der nächste Frame für sie wieder geflutet, und der Switch lernt sie ein paar Frames später neu."
        ],
        "takeaway": "Die Tabelle eines Switches ist ein Cache, den er durch Zuhören füllt.",
        "subs": { "tbl": "jeder Eintrag: 300 s Idle-Timer" },
        "metrics": [
          { "label": "Aging Time", "value": "300 s" }
        ],
        "flows": [ "abgelaufen" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Switch hat MAC 3c:7d… noch nie senden sehen. Ein Frame für 3c:7d… kommt an Port 1 an. Was macht der Switch?",
        "options": [
          "Er verwirft ihn",
          "Er schickt ihn über jeden Port außer Port 1",
          "Er schickt ihn über Port 1 zurück",
          "Er fragt den Router, wo 3c:7d… ist"
        ],
        "why": "Ein unbekanntes Ziel wird über alle anderen Ports geflutet. Den Port von 3c:7d… lernt der Switch, sobald dieses Gerät zum ersten Mal sendet."
      },
      {
        "q": "Wie lernt ein Switch, an welchem Port Ana hängt?",
        "options": [
          "Aus der Ziel-MAC von Frames an Ana",
          "Aus der Quell-MAC von Frames, die Ana sendet",
          "Aus Anas IP-Adresse",
          "Ein Admin tippt es ein"
        ],
        "why": "Jeder Frame trägt die MAC seines Senders, und der Switch weiß, über welchen Port er hereinkam: Dieses Paar kommt in die Tabelle."
      }
    ]
  },
  "vlans": {
    "title": "VLANs: ein Switch, getrennte Netzwerke",
    "summary": "Ein kleines Büro teilt einen Switch in ein Mitarbeiter-VLAN und ein Gäste-VLAN, damit Gäste-Broadcasts draußen bleiben und Mallory den Dateiserver nur über einen Router erreichen kann.",
    "nodes": {
      "sw": { "label": "Büro-Switch", "sub": "Ports 1–5" },
      "ana": { "label": "Ana", "sub": "Team · Port 1" },
      "files": { "label": "Dateiserver", "sub": "Team · Port 2" },
      "phone": { "label": "Gast-Handy", "sub": "Gast · Port 3" },
      "mal": { "label": "Mallory", "sub": "Gast · Port 4", "tag": "Angreifer" },
      "rtr": { "label": "Router", "sub": "Regeln zw. VLANs" }
    },
    "edges": { "s-r": "Trunk · Port 5" },
    "groups": { "g10": "VLAN 10 · Team", "g20": "VLAN 20 · Gäste" },
    "steps": [
      {
        "title": "Team und Gäste auf einem Switch",
        "text": [
          "Ein kleines Büro hat einen Switch. Die Laptops des Teams und der Dateiserver hängen daran, und das Gäste-WLAN auch.",
          "Als ein einziges Netzwerk erreicht jeder Gäste-Broadcast die Rechner des Teams, und Mallory, ein Gast, kann Frames direkt an den Dateiserver schicken. Ein Switch bedeutet eine <b>Broadcast-Domäne</b>."
        ],
        "metrics": [
          { "label": "Netzwerke", "value": "1" }
        ],
        "flows": [ "an Dateiserver", null ]
      },
      {
        "title": "Jeden Port in ein VLAN stecken",
        "text": [
          "Der Admin weist Ports einem <b>VLAN</b> (virtuellen LAN) zu: Ports 1–2 an VLAN 10 fürs Team, Ports 3–4 an VLAN 20 für Gäste.",
          "Der Switch verhält sich jetzt wie zwei getrennte Switches. Ein Frame von einem VLAN-20-Port verlässt ihn nur über VLAN-20-Ports."
        ],
        "subs": { "sw": "VLAN 10: 1–2 · VLAN 20: 3–4" },
        "metrics": [
          { "label": "Netzwerke", "value": "2" }
        ],
        "flows": [ "an Dateiserver" ],
        "callout": "Port 2 ist VLAN 10: nicht für dich"
      },
      {
        "title": "Broadcasts bleiben drinnen",
        "text": [
          "Das Gast-Handy sendet einen Broadcast. Der Switch flutet ihn nur an den anderen VLAN-20-Port, Mallorys.",
          "Ana und der Dateiserver sehen ihn nie. Jedes VLAN ist seine eigene <b>Broadcast-Domäne</b>."
        ],
        "takeaway": "Ein VLAN teilt einen physischen Switch in getrennte Netzwerke.",
        "flows": [ "Broadcast", null ]
      },
      {
        "title": "Ein Trunk trägt getaggte Frames",
        "text": [
          "Um sein VLAN zu verlassen, muss ein Frame durch einen Router. Ein Kabel zum Router trägt beide VLANs: ein <b>Trunk</b>.",
          "Auf einem Trunk bekommt jeder Frame ein 4 Byte großes 802.1Q-Tag mit seiner VLAN-Nummer (12 Bits, also bis zu 4.094 VLANs)."
        ],
        "metrics": [
          { "label": "Tag-Größe", "value": "4 B" },
          { "label": "VLAN-IDs", "value": "1–4094" }
        ],
        "flows": [ "Frame", "Tag 10" ],
        "callout": "802.1Q-Tag: VLAN 10"
      },
      {
        "title": "Der Router entscheidet, wer rüber darf",
        "text": [
          "Mallory versucht es erneut. Ihr Frame erreicht den Router mit Tag 20. Der Router hat eine Regel: Gäste dürfen ins Internet, nicht in VLAN 10.",
          "Er verwirft ihr Paket. Der Wechsel zwischen VLANs ist jetzt eine <b>Routing-Entscheidung</b> mit Regeln, kein Zufall."
        ],
        "takeaway": "Gleiches VLAN: Der Switch stellt zu. Anderes VLAN: nur über einen Router, nach seinen Regeln.",
        "subs": { "rtr": "Gäste → Team: verboten" },
        "metrics": [
          { "label": "Mallory → Dateien", "value": "blockiert" }
        ],
        "flows": [ "an Dateiserver", "Tag 20" ]
      }
    ],
    "quiz": [
      {
        "q": "Ports 1–2 sind VLAN 10 und Ports 3–4 sind VLAN 20 auf einem Switch ohne Trunk. Ein Gerät an Port 3 sendet einen Broadcast. Welche Ports bekommen ihn?",
        "options": [
          "1, 2 und 4",
          "Nur 4",
          "Keiner",
          "Alle, weil Broadcasts überall hingehen"
        ],
        "why": "Ein Broadcast wird nur innerhalb seines eigenen VLANs geflutet. (Würde ein Trunk auch VLAN 20 tragen, bekäme der Router ebenfalls eine getaggte Kopie.)"
      },
      {
        "q": "Warum fügt ein Trunk-Link jedem Frame ein 802.1Q-Tag hinzu?",
        "options": [
          "Um den Frame zu verschlüsseln",
          "Damit die andere Seite weiß, zu welchem VLAN der Frame gehört",
          "Damit der Frame in die MTU passt",
          "Um die MAC-Adressen zu ersetzen"
        ],
        "why": "Ein Kabel trägt mehrere VLANs; die 12-Bit-VLAN-ID im Tag sagt dem Empfänger, in welchem Netzwerk jeder Frame ist."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning Tree: warum eine Schleife ein Netzwerk lahmlegt",
    "summary": "Drei Switches, im Dreieck verkabelt, fangen einen Broadcast in einer endlosen Schleife; Spanning Tree blockiert einen Port, um die Schleife zu brechen, und öffnet ihn wieder, wenn ein Link ausfällt.",
    "nodes": {
      "s1": { "label": "Switch 1", "sub": "ID 4096" },
      "s2": { "label": "Switch 2", "sub": "ID 8192" },
      "s3": { "label": "Switch 3", "sub": "ID 32768" },
      "ana": { "label": "Ana", "sub": "an Switch 2" },
      "ben": { "label": "Ben", "sub": "an Switch 3" }
    },
    "edges": { "2-1": "Kabel A", "1-3": "Kabel B", "3-2": "Reservekabel" },
    "steps": [
      {
        "title": "Ein Reservekabel macht ein Dreieck",
        "text": [
          "Ein Büro verbindet drei Switches. Um einen Kabelausfall zu überstehen, legt jemand ein drittes Kabel zwischen Switch 2 und 3.",
          "Jetzt gibt es zwischen je zwei Switches zwei Wege: eine <b>Schleife</b>."
        ],
        "metrics": [
          { "label": "Wege zw. Switches", "value": "2" }
        ]
      },
      {
        "title": "Ein Broadcast dreht Runde um Runde",
        "text": [
          "Ana sendet einen Broadcast. Switch 2 flutet ihn an Switch 1 und 3. Jeder flutet ihn an den anderen weiter, der ihn zurück an Switch 2 flutet.",
          "Ethernet-Frames haben keinen Hop-Zähler, also stoppt sie nichts: eine <b>Broadcast-Schleife</b>."
        ],
        "flows": [ "Broadcast", null, null, null ]
      },
      {
        "title": "Broadcast Storm",
        "text": [
          "Jede Runde erzeugt mehr Kopien, und jede Kopie wird erneut geflutet. Innerhalb einer Sekunde sind die Links voll: ein <b>Broadcast Storm</b>.",
          "Die Switches sehen Anas MAC an verschiedenen Ports ankommen und schreiben ihre Tabellen ständig um. Bens Traffic kommt nicht mehr durch."
        ],
        "metrics": [
          { "label": "Link-Auslastung", "value": "100 %" },
          { "label": "Frames verloren", "value": "die meisten" }
        ],
        "flows": [ "Kopien", null, null ]
      },
      {
        "title": "Spanning Tree blockiert einen Port",
        "text": [
          "Mit dem <b>Spanning Tree Protocol</b> tauschen Switches kleine Nachrichten (BPDUs) aus und wählen eine Root: die niedrigste ID, Switch 1.",
          "Jeder Switch behält seinen besten Weg zur Root. Am Reservekabel verliert der Port von Switch 3 und wird blockiert: Keine Daten-Frames passieren. Die Schleife ist weg."
        ],
        "takeaway": "Spanning Tree macht aus einer Schleife einen Baum, indem er gerade genug Ports abschaltet.",
        "subs": { "s1": "ID 4096 · Root", "s3": "ID 32768 · 1 Port blockiert" },
        "labels": { "3-2": "blockiert" },
        "callout": "niedrigste ID gewinnt: Ich bin Root"
      },
      {
        "title": "Jeder Broadcast quert jeden Link einmal",
        "text": [
          "Anas Broadcast geht jetzt Switch 2 → Switch 1 → Switch 3 → Ben und hört auf. Nichts kommt zurück.",
          "Das Reservekabel liegt brach, ein <b>Standby</b>-Weg."
        ],
        "metrics": [
          { "label": "Kopien pro Broadcast", "value": "1 pro Link" }
        ],
        "flows": [ "Broadcast", null, null, null ]
      },
      {
        "title": "Ein Kabel fällt aus: die Reserve öffnet",
        "text": [
          "Kabel A wird durchtrennt. Die Switches bemerken die fehlenden BPDUs, berechnen den Baum neu, und Switch 3 <b>entsperrt</b> seinen Port.",
          "Rapid Spanning Tree schafft das in etwa einer Sekunde; das ursprüngliche Protokoll brauchte 30–50 Sekunden."
        ],
        "takeaway": "Redundante Kabel sind nur mit Spanning Tree sicher: ein Weg in Benutzung, die anderen in Reserve.",
        "subs": { "s3": "ID 32768 · alle leiten weiter" },
        "labels": { "3-2": "leitet jetzt weiter" },
        "metrics": [
          { "label": "Erholung (RSTP)", "value": "~1 s" },
          { "label": "Klassisches STP", "value": "30–50 s" }
        ],
        "flows": [ "Broadcast", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Warum kann ein Broadcast ewig in einer Switch-Schleife kreisen, während ein IP-Paket in einer Routing-Schleife irgendwann stirbt?",
        "options": [
          "Switches sind schneller als Router",
          "Ethernet-Frames haben keine TTL und keinen Hop-Zähler; IP-Pakete schon",
          "Broadcasts sind größer",
          "Router verwerfen alle Broadcasts"
        ],
        "why": "Jeder Router senkt die TTL eines IP-Pakets und verwirft es bei 0. Ein Switch leitet Frames unverändert weiter, also läuft ein kreisender Frame nie ab."
      },
      {
        "q": "Vier Switches sind im Ring verkabelt (vier Kabel). Wie viele Kabel tragen mit Spanning Tree normalerweise Daten?",
        "options": [ "4", "3", "2", "1" ],
        "why": "Ein Baum, der 4 Switches verbindet, hat 3 Links. Spanning Tree blockiert einen Port, um das vierte Kabel abzuschalten, das als Reserve wartet."
      }
    ]
  }
});
