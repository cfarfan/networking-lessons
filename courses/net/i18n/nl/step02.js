// Nederlands: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Een switch leert waar apparaten zitten",
    "summary": "Een switch met 4 ports begint met een lege tabel, leert van elke zender het MAC-adres en de port, floodt alleen als hij het niet weet, en stuurt elk frame al snel naar één port.",
    "nodes": {
      "sw": { "label": "Switch", "sub": "4 ports" },
      "tbl": { "label": "MAC-tabel", "sub": "(leeg)" },
      "ana": { "label": "Ana", "sub": "a4:5e… · port 1" },
      "ben": { "label": "Ben", "sub": "f0:18… · port 2" },
      "prn": { "label": "Printer", "sub": "00:1b… · port 3" },
      "nas": { "label": "Fileserver", "sub": "3c:7d… · port 4" }
    },
    "edges": {
      "a-s": "port 1",
      "s-b": "port 2",
      "s-p": "port 3",
      "s-n": "port 4"
    },
    "steps": [
      {
        "title": "Een nieuwe switch weet niets",
        "text": [
          "Een kantoor sluit vier apparaten aan op een <b>switch</b> met 4 ports. Anders dan een gedeelde link kan de switch een frame via maar één port naar buiten sturen.",
          "Daarvoor moet hij weten welk MAC-adres achter welke port zit. Zijn tabel begint leeg."
        ],
        "metrics": [
          { "label": "Tabelregels", "value": "0" }
        ]
      },
      {
        "title": "Leer van de zender",
        "text": [
          "Ana stuurt een frame naar Ben. Het komt binnen op port 1, van MAC <code>a4:5e…</code>.",
          "De switch noteert: <b>bron-MAC → port</b>. Nu weet hij waar Ana zit, alleen door haar te zien sturen."
        ],
        "subs": { "tbl": "a4:5e… → port 1" },
        "metrics": [
          { "label": "Tabelregels", "value": "1" }
        ],
        "flows": [ "naar f0:18…", "leer" ]
      },
      {
        "title": "Onbekend doel: flooden",
        "text": [
          "Waar is Ben's <code>f0:18…</code>? Nog niet in de tabel. Dus de switch <b>floodt</b>: hij kopieert het frame naar elke port behalve die waar het binnenkwam.",
          "Ben houdt het; de printer en de fileserver gooien het weg."
        ],
        "metrics": [
          { "label": "Kopieën", "value": "3" }
        ],
        "flows": [ "kopie", "kopie", "kopie" ]
      },
      {
        "title": "Het antwoord leert hem de andere kant",
        "text": [
          "Ben antwoordt. Zijn frame komt binnen op port 2, dus de switch leert <code>f0:18…</code> → port 2.",
          "Het doel, Ana, staat al in de tabel, dus dit frame gaat alleen via port 1 naar buiten: <b>forwarding</b>."
        ],
        "subs": { "tbl": "a4:5e… → port 1 · f0:18… → port 2" },
        "metrics": [
          { "label": "Tabelregels", "value": "2" },
          { "label": "Kopieën", "value": "1" }
        ],
        "flows": [ "naar a4:5e…", "leer", "alleen port 1" ]
      },
      {
        "title": "Nu gaan frames naar één port",
        "text": [
          "Vanaf nu gaat Ana → Ben port 1 in en port 2 uit, nergens anders. De printer en fileserver zien het niet eens.",
          "Elke port krijgt <b>alleen zijn eigen verkeer</b>, dus twee paren kunnen tegelijk op volle snelheid praten."
        ],
        "takeaway": "Leer de bron, zoek het doel op, stuur naar één port; flood alleen als je het niet weet.",
        "metrics": [
          { "label": "Kopieën", "value": "1 (was 3)" }
        ],
        "flows": [ "naar Ben", "alleen port 2" ]
      },
      {
        "title": "Regels verlopen",
        "text": [
          "Apparaten verhuizen en worden losgekoppeld, dus elke regel heeft een timer, meestal 300 seconden. Een MAC die zo lang stil blijft, <b>verloopt</b>.",
          "Daarna wordt het volgende frame ervoor weer geflood en leert de switch het opnieuw, een paar frames later."
        ],
        "takeaway": "De tabel van een switch is een cache die hij vult door te luisteren.",
        "subs": { "tbl": "elke regel: 300 s idle-timer" },
        "metrics": [
          { "label": "Verlooptijd", "value": "300 s" }
        ],
        "flows": [ "verloopt" ]
      }
    ],
    "quiz": [
      {
        "q": "Een switch heeft MAC 3c:7d… nog nooit iets zien sturen. Een frame voor 3c:7d… komt binnen op port 1. Wat doet de switch?",
        "options": [
          "Gooit het weg",
          "Stuurt het naar elke port behalve port 1",
          "Stuurt het terug via port 1",
          "Vraagt de router waar 3c:7d… is"
        ],
        "why": "Een onbekend doel wordt naar alle andere ports geflood. De switch leert de port van 3c:7d… zodra dat apparaat voor het eerst stuurt."
      },
      {
        "q": "Hoe leert een switch op welke port Ana zit?",
        "options": [
          "Uit de doel-MAC van frames naar Ana",
          "Uit de bron-MAC van frames die Ana stuurt",
          "Uit Ana's IP-adres",
          "Een beheerder typt het in"
        ],
        "why": "Elk frame draagt de MAC van zijn zender, en de switch weet op welke port het binnenkwam: dat paar gaat de tabel in."
      }
    ]
  },
  "vlans": {
    "title": "VLAN's: één switch, aparte netwerken",
    "summary": "Een klein kantoor splitst één switch in een VLAN voor personeel en een VLAN voor gasten, zodat gastbroadcasts buiten blijven en Mallory de fileserver alleen via een router kan bereiken.",
    "nodes": {
      "sw": { "label": "Kantoorswitch", "sub": "ports 1–5" },
      "ana": { "label": "Ana", "sub": "personeel · port 1" },
      "files": { "label": "Fileserver", "sub": "personeel · port 2" },
      "phone": { "label": "Gasttelefoon", "sub": "gast · port 3" },
      "mal": { "label": "Mallory", "sub": "gast · port 4", "tag": "aanvaller" },
      "rtr": { "label": "Router", "sub": "regels tussen VLAN's" }
    },
    "edges": {
      "s-r": "trunk · port 5"
    },
    "groups": {
      "g10": "VLAN 10 · personeel",
      "g20": "VLAN 20 · gasten"
    },
    "steps": [
      {
        "title": "Personeel en gasten op één switch",
        "text": [
          "Een klein kantoor heeft één switch. De laptops van het personeel en de fileserver hangen eraan, en de gastwifi ook.",
          "Als één netwerk bereikt elke gastbroadcast de machines van het personeel, en Mallory, een gast, kan frames rechtstreeks naar de fileserver sturen. Eén switch betekent één <b>broadcastdomein</b>."
        ],
        "metrics": [
          { "label": "Netwerken", "value": "1" }
        ],
        "flows": [ "naar fileserver", null ]
      },
      {
        "title": "Zet elke port in een VLAN",
        "text": [
          "De beheerder wijst ports toe aan een <b>VLAN</b> (virtueel LAN): ports 1–2 aan VLAN 10 voor personeel, ports 3–4 aan VLAN 20 voor gasten.",
          "De switch gedraagt zich nu als twee aparte switches. Een frame van een VLAN 20-port verlaat de switch alleen via VLAN 20-ports."
        ],
        "subs": { "sw": "VLAN 10: 1–2 · VLAN 20: 3–4" },
        "metrics": [
          { "label": "Netwerken", "value": "2" }
        ],
        "flows": [ "naar fileserver" ],
        "callout": "port 2 is VLAN 10: niet voor jou"
      },
      {
        "title": "Broadcasts blijven binnen",
        "text": [
          "De gasttelefoon stuurt een broadcast. De switch floodt hem alleen naar de andere VLAN 20-port, die van Mallory.",
          "Ana en de fileserver zien hem nooit. Elk VLAN is een eigen <b>broadcastdomein</b>."
        ],
        "takeaway": "Een VLAN splitst één fysieke switch in aparte netwerken.",
        "flows": [ "broadcast", null ]
      },
      {
        "title": "Een trunk draagt getagde frames",
        "text": [
          "Om zijn VLAN te verlaten moet een frame door een router. Eén kabel naar de router draagt beide VLAN's: een <b>trunk</b>.",
          "Op een trunk krijgt elk frame een 802.1Q-tag van 4 bytes met zijn VLAN-nummer (12 bits, dus tot 4.094 VLAN's)."
        ],
        "metrics": [
          { "label": "Taggrootte", "value": "4 B" },
          { "label": "VLAN-ID's", "value": "1–4094" }
        ],
        "flows": [ "frame", "tag 10" ],
        "callout": "802.1Q-tag: VLAN 10"
      },
      {
        "title": "De router beslist wie over mag",
        "text": [
          "Mallory probeert het opnieuw. Haar frame bereikt de router met tag 20. De router heeft een regel: gasten mogen het internet op, niet naar VLAN 10.",
          "Hij gooit haar packet weg. VLAN's oversteken is nu een <b>routingbeslissing</b> met regels, geen ongelukje."
        ],
        "takeaway": "Zelfde VLAN: de switch bezorgt. Ander VLAN: alleen via een router, onder zijn regels.",
        "subs": { "rtr": "gasten → personeel: nee" },
        "metrics": [
          { "label": "Mallory → files", "value": "geblokkeerd" }
        ],
        "flows": [ "naar fileserver", "tag 20" ]
      }
    ],
    "quiz": [
      {
        "q": "Ports 1–2 zijn VLAN 10 en ports 3–4 zijn VLAN 20 op één switch zonder trunk. Een apparaat op port 3 stuurt een broadcast. Welke ports krijgen hem?",
        "options": [
          "1, 2 en 4",
          "Alleen 4",
          "Geen",
          "Allemaal, want broadcasts gaan overal heen"
        ],
        "why": "Een broadcast wordt alleen binnen zijn eigen VLAN geflood. (Als een trunk ook VLAN 20 droeg, kreeg de router ook een getagde kopie.)"
      },
      {
        "q": "Waarom voegt een trunklink een 802.1Q-tag toe aan elk frame?",
        "options": [
          "Om het frame te versleutelen",
          "Zodat de andere kant weet bij welk VLAN het frame hoort",
          "Om het frame in de MTU te laten passen",
          "Om de MAC-adressen te vervangen"
        ],
        "why": "Eén kabel draagt meerdere VLAN's; de VLAN-ID van 12 bits in de tag vertelt de ontvanger in welk netwerk elk frame zit."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: waarom een lus een netwerk smelt",
    "summary": "Drie switches in een driehoek bekabeld houden één broadcast gevangen in een eindeloze lus; spanning tree blokkeert één port om de lus te breken en opent hem weer als een link uitvalt.",
    "nodes": {
      "s1": { "label": "Switch 1", "sub": "ID 4096" },
      "s2": { "label": "Switch 2", "sub": "ID 8192" },
      "s3": { "label": "Switch 3", "sub": "ID 32768" },
      "ana": { "label": "Ana", "sub": "op switch 2" },
      "ben": { "label": "Ben", "sub": "op switch 3" }
    },
    "edges": {
      "2-1": "kabel A",
      "1-3": "kabel B",
      "3-2": "reservekabel"
    },
    "steps": [
      {
        "title": "Een reservekabel maakt een driehoek",
        "text": [
          "Een kantoor verbindt drie switches. Om een kabelbreuk te overleven, legt iemand een derde kabel tussen switch 2 en 3.",
          "Nu zijn er twee paden tussen elke twee switches: een <b>lus</b>."
        ],
        "metrics": [
          { "label": "Paden tussen switches", "value": "2" }
        ]
      },
      {
        "title": "Eén broadcast gaat rond en rond",
        "text": [
          "Ana stuurt één broadcast. Switch 2 floodt hem naar switch 1 en 3. Elk floodt hem door naar de ander, die hem terug floodt naar switch 2.",
          "Ethernet-frames hebben geen hopteller, dus niets stopt ze ooit: een <b>broadcastlus</b>."
        ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Broadcast storm",
        "text": [
          "Elke ronde maakt meer kopieën, en elke kopie wordt weer geflood. Binnen een seconde zitten de links vol: een <b>broadcast storm</b>.",
          "Switches zien Ana's MAC op verschillende ports binnenkomen en herschrijven steeds hun tabellen. Ben's verkeer komt er niet meer door."
        ],
        "metrics": [
          { "label": "Linkgebruik", "value": "100%" },
          { "label": "Frames kwijt", "value": "de meeste" }
        ],
        "flows": [ "kopieën", null, null ]
      },
      {
        "title": "Spanning tree blokkeert één port",
        "text": [
          "Met het <b>spanning tree protocol</b> wisselen switches kleine berichten uit (BPDU's) en kiezen ze een root: de laagste ID, switch 1.",
          "Elke switch houdt zijn beste pad naar de root. Op de reservekabel verliest de port van switch 3 en wordt geblokkeerd: er gaan geen dataframes doorheen. De lus is weg."
        ],
        "takeaway": "Spanning tree maakt van een lus een boom door net genoeg ports uit te zetten.",
        "subs": {
          "s1": "ID 4096 · root",
          "s3": "ID 32768 · 1 port dicht"
        },
        "labels": { "3-2": "geblokkeerd" },
        "callout": "laagste ID wint: ik ben root"
      },
      {
        "title": "Elke broadcast gaat één keer over elke link",
        "text": [
          "Ana's broadcast gaat nu switch 2 → switch 1 → switch 3 → Ben, en stopt. Er komt niets terug.",
          "De reservekabel ligt stil, een pad in <b>standby</b>."
        ],
        "metrics": [
          { "label": "Kopieën per broadcast", "value": "1 per link" }
        ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Een kabel valt uit: de reserve gaat open",
        "text": [
          "Kabel A wordt doorgeknipt. De switches merken dat de BPDU's wegblijven, berekenen de boom opnieuw, en switch 3 <b>deblokkeert</b> zijn port.",
          "Rapid spanning tree doet dat in zo'n seconde; het oorspronkelijke protocol deed er 30–50 seconden over."
        ],
        "takeaway": "Reservekabels zijn alleen veilig met spanning tree: één pad in gebruik, de rest in standby.",
        "subs": { "s3": "ID 32768 · alles stuurt door" },
        "labels": { "3-2": "stuurt nu door" },
        "metrics": [
          { "label": "Herstel (RSTP)", "value": "~1 s" },
          { "label": "Klassiek STP", "value": "30–50 s" }
        ],
        "flows": [ "broadcast", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Waarom kan een broadcast eeuwig rondjes draaien in een switchlus, terwijl een IP-packet in een routinglus uiteindelijk sterft?",
        "options": [
          "Switches zijn sneller dan routers",
          "Ethernet-frames hebben geen TTL of hopteller; IP-packets wel",
          "Broadcasts zijn groter",
          "Routers gooien alle broadcasts weg"
        ],
        "why": "Elke router verlaagt de TTL van een IP-packet en gooit het weg bij 0. Een switch stuurt frames ongewijzigd door, dus een rondgaand frame verloopt nooit."
      },
      {
        "q": "Vier switches zijn in een ring bekabeld (vier kabels). Hoeveel kabels dragen normaal data als spanning tree draait?",
        "options": [ "4", "3", "2", "1" ],
        "why": "Een boom die 4 switches verbindt heeft 3 links. Spanning tree blokkeert één port om de vierde kabel af te snijden, die als reserve wacht."
      }
    ]
  }
});
