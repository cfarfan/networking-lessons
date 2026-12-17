// Nederlands: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start en AIMD",
    "summary": "Tien zenders delen één link van 100 Mbit/s en niemand hoort wat zijn deel is: elk tast af met slow start, telt er dan een beetje bij op en halveert bij verlies.",
    "nodes": {
      "you": { "label": "Jouw upload", "sub": "RTT 50 ms" },
      "others": { "label": "9 andere zenders", "sub": "zelfde link" },
      "rtr": { "label": "Bottleneck", "sub": "100 Mbit/s · queue leeg", "tag": "router" },
      "srv": { "label": "Server", "sub": "203.0.113.80", "tag": "server" },
      "cwnd": { "label": "Jouw cwnd", "sub": "10 segmenten" },
      "rule": { "label": "window = min(cwnd, rwnd)", "sub": "rwnd: wat de ontvanger toestaat" }
    },
    "edges": {
      "y-r": "jouw data",
      "o-r": "hun data",
      "r-s": "100 Mbit/s"
    },
    "steps": [
      {
        "title": "Tien zenders, één link, geen scheidsrechter",
        "text": [
          "Jij en 9 anderen uploaden via één link van 100 Mbit/s. Een eerlijk deel is 10 Mbit/s per persoon, maar niemand vertelt je dat.",
          "Elke TCP-zender houdt een <b>congestion window</b> (cwnd) bij: zijn eigen schatting van hoeveel data hij onderweg mag hebben."
        ],
        "metrics": [
          { "label": "Link", "value": "100 Mbit/s" },
          { "label": "Eerlijk deel", "value": "10 Mbit/s" }
        ],
        "flows": [ "jij", "anderen", "mix" ]
      },
      {
        "title": "Slow start: verdubbel elke round trip",
        "text": [
          "Een nieuwe verbinding begint met een kleine cwnd, meestal 10 segmenten, en verdubbelt die elke RTT: 10, 20, 40, 80.",
          "Deze <b>slow start</b> is alleen helemaal aan het begin traag; hij groeit exponentieel en vindt de grens in een paar round trips."
        ],
        "subs": { "cwnd": "10 → 20 → 40 → 80" },
        "metrics": [
          { "label": "Na 3 RTT's", "value": "80 segmenten" },
          { "label": "Tijd", "value": "150 ms" }
        ],
        "flows": [ "cwnd ×2" ]
      },
      {
        "title": "De queue loopt over: halveren",
        "text": [
          "Bij 80 segmenten (zo'n 19 Mbit/s) gaan jij en de anderen samen over de link heen. De queue van de router loopt vol en gooit je packet weg.",
          "TCP leest het verlies als congestie en halveert cwnd, naar 40: <b>multiplicative decrease</b>. (Reno halveert; CUBIC, de standaard in Linux, gaat naar 70%.)"
        ],
        "subs": {
          "rtr": "100 Mbit/s · queue vol",
          "cwnd": "80 → 40"
        },
        "metrics": [
          { "label": "Verlies", "value": "1 packet" },
          { "label": "cwnd", "value": "40" }
        ],
        "flows": [ "segment", "weg" ]
      },
      {
        "title": "Groei dan met één per round trip",
        "text": [
          "Na een verlies tast TCP voorzichtig af: <b>additive increase</b>, één segment extra per RTT. 40, 41, 42…",
          "60 halen kost 20 round trips, een hele seconde, in plaats van één verdubbeling."
        ],
        "subs": {
          "rtr": "100 Mbit/s · queue kort",
          "cwnd": "40 → 41 → … → 60"
        },
        "metrics": [
          { "label": "Groei", "value": "+1 / RTT" },
          { "label": "40 → 60", "value": "1 s" }
        ],
        "flows": [ "+1", "data" ]
      },
      {
        "title": "De zaagtand deelt de link",
        "text": [
          "Eén erbij, halveren bij verlies, herhalen: cwnd tekent een zaagtand tussen zo'n 30 en 60 segmenten, wat bij 50 ms RTT gemiddeld dicht bij 10 Mbit/s uitkomt.",
          "Alle tien zenders volgen deze <b>AIMD</b>-regel, dus hun delen groeien naar gelijk toe zonder enige coördinatie."
        ],
        "takeaway": "AIMD: tel 1 op per RTT, halveer bij verlies. Veel zenders komen uit rond een eerlijk deel.",
        "subs": {
          "cwnd": "zaagtand 30 ↔ 60",
          "rtr": "100 Mbit/s · gedeeld"
        },
        "metrics": [
          { "label": "Jouw deel", "value": "≈10 Mbit/s" },
          { "label": "Linkgebruik", "value": "hoog" }
        ],
        "flows": [ "≈10 Mbit/s", "≈10 per stuk", "100 Mbit/s" ]
      },
      {
        "title": "Twee grenzen, de kleinste wint",
        "text": [
          "cwnd beschermt het netwerk; de rwnd van de ontvanger beschermt de ontvanger. TCP stuurt niet meer dan de kleinste: het <b>effectieve window</b>.",
          "Als de server maar 30 segmenten meldt, is je window 30, ook als cwnd 60 is."
        ],
        "takeaway": "Window = min(cwnd, rwnd): het netwerk en de ontvanger hebben allebei een stem.",
        "subs": { "cwnd": "cwnd 60, rwnd 30 → 30" },
        "callout": "rwnd = 30 segmenten"
      }
    ],
    "quiz": [
      {
        "q": "De cwnd van een zender is 64 segmenten als hij een verlies ziet via duplicate ACK's. Wat is cwnd met klassieke AIMD één RTT na de verlaging?",
        "options": [ "33", "1", "65", "128" ],
        "why": "Multiplicative decrease halveert naar 32, daarna telt additive increase één segment per RTT op: 33."
      },
      {
        "q": "Waarom heet het \"slow\" start als het elke round trip verdubbelt?",
        "options": [
          "Omdat het echt trager is dan AIMD",
          "Het is traag vergeleken met in één keer een heel window sturen, wat vroege TCP deed",
          "Omdat het voor elke verdubbeling een seconde wacht"
        ],
        "why": "Vóór slow start knalden zenders meteen een vol window eruit en veroorzaakten ze een ineenstorting. Klein beginnen is in vergelijking \"traag\", ook al is de groei exponentieel."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: als grote queues pijn doen",
    "summary": "Een foto-upload vult een te grote buffer in de thuisrouter: de upload wordt niet sneller, maar elk packet wacht 600 ms en het videogesprek valt uit elkaar, tot AQM de queue kort houdt.",
    "nodes": {
      "lap": { "label": "Laptop", "sub": "uploadt 2 GB foto's" },
      "ph": { "label": "Ana's telefoon", "sub": "videogesprek" },
      "rtr": { "label": "Thuisrouter", "sub": "queue: leeg", "tag": "router" },
      "net": { "label": "Internet", "sub": "cloud · gesprekspartner" },
      "aqm": { "label": "AQM: CoDel", "sub": "drop als packets > 5 ms wachten" }
    },
    "edges": {
      "l-r": "foto's",
      "p-r": "gesprek",
      "r-n": "uplink 10 Mbit/s"
    },
    "steps": [
      {
        "title": "Een rustig netwerk: 20 ms",
        "text": [
          "Ana zit in een videogesprek via haar thuisverbinding, die uploadt met 10 Mbit/s. Packets gaan meteen door de <b>queue</b> van de router, want die is leeg.",
          "Round trip time: 20 ms. Het gesprek loopt soepel."
        ],
        "metrics": [
          { "label": "RTT", "value": "20 ms" },
          { "label": "Uplink", "value": "10 Mbit/s" }
        ],
        "flows": [ "video", "video" ]
      },
      {
        "title": "Een upload vult de link",
        "text": [
          "Iemand begint 2 GB aan foto's te uploaden. TCP laat zijn window groeien tot er meer data onderweg is dan de uplink kan dragen.",
          "Het teveel wacht in de router: er ontstaat een <b>standing queue</b>."
        ],
        "subs": { "rtr": "queue: groeit" },
        "metrics": [
          { "label": "Upload", "value": "10 Mbit/s" }
        ],
        "flows": [ "foto's", "foto's" ]
      },
      {
        "title": "Een enorme buffer: 600 ms wachten",
        "text": [
          "Deze router kan zo'n 725 KB bufferen. Bij 10 Mbit/s duurt het 580 ms om dat leeg te krijgen, en TCP remt pas af als de buffer vol is en er een packet wegvalt.",
          "Dus blijft de queue vol: de RTT springt van 20 ms naar 600 ms. Dat is <b>bufferbloat</b>."
        ],
        "subs": { "rtr": "queue: 725 KB = 580 ms" },
        "metrics": [
          { "label": "RTT", "value": "600 ms" },
          { "label": "Upload", "value": "10 Mbit/s" }
        ],
        "flows": [ "foto's", "foto's" ]
      },
      {
        "title": "Het gesprek wacht achter de foto's",
        "text": [
          "Ana's videopackets sluiten aan in dezelfde queue, achter 580 ms aan foto's. Haar stem bereikt de andere kant meer dan een halve seconde te laat en het beeld bevriest.",
          "De upload werd <b>niet sneller</b>; de grote buffer voegde alleen vertraging toe voor iedereen."
        ],
        "subs": { "ph": "videogesprek · bevroren" },
        "metrics": [
          { "label": "Gespreksvertraging", "value": "+580 ms" }
        ],
        "flows": [ "foto's", "video", "video (laat)" ],
        "callout": "\"Hoor je me? …hallo?\""
      },
      {
        "title": "AQM: vroeg droppen, queue kort houden",
        "text": [
          "<b>Active queue management</b> dropt (of markeert) packets voordat de buffer vol is. CoDel grijpt in zodra packets langer dan 100 ms achter elkaar meer dan 5 ms hebben gewacht.",
          "De upload remt iets af, de queue blijft een paar ms diep, en het gesprek is weer soepel bij volle uploadsnelheid."
        ],
        "takeaway": "Een volle queue voegt vertraging toe, geen snelheid. Houd queues kort en drop vroeg.",
        "subs": {
          "rtr": "queue: ~5 ms",
          "ph": "videogesprek · soepel"
        },
        "metrics": [
          { "label": "RTT", "value": "~25 ms" },
          { "label": "Upload", "value": "10 Mbit/s" }
        ],
        "flows": [ "foto's", "video", "gemengd" ]
      }
    ],
    "quiz": [
      {
        "q": "Een uplink van 20 Mbit/s zit achter een router die 2,5 MB data in de queue houdt. Hoeveel vertraging voegt een volle queue ongeveer toe?",
        "options": [
          "Zo'n 1 seconde",
          "Zo'n 125 ms",
          "Zo'n 10 ms",
          "Geen, de link is snel"
        ],
        "why": "2,5 MB = 20 Mbit; bij 20 Mbit/s duurt leeglopen 1 s. Elk packet in de rij wacht zo lang."
      },
      {
        "q": "Waarom maakt een grotere routerbuffer de upload niet sneller?",
        "options": [
          "De linksnelheid begrenst de doorvoer; extra buffer houdt packets alleen langer vast",
          "Grotere buffers droppen meer packets",
          "TCP negeert buffers"
        ],
        "why": "Zodra de link de hele tijd bezig is, is de doorvoer gelijk aan de linksnelheid. Een diepere queue maakt het wachten alleen langer."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Bandbreedte × vertraging: waarom een snelle link traag kan voelen",
    "summary": "Een link van 1 Gbit/s met een round trip van 150 ms heeft 18,75 MB onderweg nodig om bezig te blijven; een window van 64 KB gebruikt er 0,35% van, en kleine overdrachten worden bepaald door round trips, niet door bandbreedte.",
    "nodes": {
      "a": { "label": "Datacenter A", "sub": "198.51.100.0/24", "tag": "server" },
      "b": { "label": "Datacenter B", "sub": "203.0.113.0/24", "tag": "server" },
      "fl": { "label": "Data onderweg", "sub": "nodig: ?" },
      "ana": { "label": "Ana", "sub": "laadt een pagina van 50 KB" },
      "near": { "label": "Server dichtbij", "sub": "zelfde pagina · 15 ms RTT", "tag": "server" }
    },
    "edges": {
      "a-b": "1 Gbit/s",
      "b-a": "ACK's",
      "ana-b": "pagina",
      "ana-n": "pagina"
    },
    "steps": [
      {
        "title": "Een snelle, lange pijp",
        "text": [
          "Twee datacenters met een oceaan ertussen: 1 Gbit/s tussen hen en een round trip van 150 ms. Zie de link als een pijp: bandbreedte is de breedte, vertraging de lengte.",
          "De data die erin past is het <b>bandwidth-delay product</b> (BDP)."
        ],
        "metrics": [
          { "label": "Bandbreedte", "value": "1 Gbit/s" },
          { "label": "RTT", "value": "150 ms" }
        ],
        "flows": [ "data", "ACK" ]
      },
      {
        "title": "Er moet 18,75 MB onderweg zijn",
        "text": [
          "Om de pijp vol te houden moet de zender een hele round trip aan data weg hebben voordat de eerste ACK terugkomt: 1 Gbit/s × 0,15 s = 150 Mbit = <b>18,75 MB</b>.",
          "Elk kleiner window laat de pijp deels leeg."
        ],
        "takeaway": "BDP = bandbreedte × RTT: de bytes die tegelijk onbevestigd moeten zijn.",
        "subs": { "fl": "nodig: 18,75 MB" },
        "metrics": [
          { "label": "BDP", "value": "18,75 MB" }
        ],
        "flows": [ "18,75 MB" ]
      },
      {
        "title": "Een window van 64 KB: 0,35% van de link",
        "text": [
          "Met een ouderwets window van 64 KB stopt de zender na 64 KB en wacht hij 150 ms op ACK's. 64 KB ÷ 0,15 s ≈ 3,5 Mbit/s.",
          "Dit is een <b>long fat network</b>: het heeft window scaling en grote socketbuffers nodig, anders staat de gigabit stil."
        ],
        "subs": { "fl": "64 KB van 18,75 MB" },
        "metrics": [
          { "label": "Doorvoer", "value": "3,5 Mbit/s" },
          { "label": "Link gebruikt", "value": "0,35%" }
        ],
        "flows": [ "64 KB", "ACK" ]
      },
      {
        "title": "Kleine overdrachten: latency wint",
        "text": [
          "Ana laadt een pagina van 50 KB uit datacenter B, ook 150 ms ver. 50 KB versturen bij 1 Gbit/s kost 0,4 ms, maar de TCP-handshake en het request kosten twee round trips: 300 ms.",
          "Kleine overdrachten zijn <b>latency-bound</b>."
        ],
        "subs": { "ana": "50 KB · 300 ms" },
        "metrics": [
          { "label": "50 KB versturen", "value": "0,4 ms" },
          { "label": "Round trips", "value": "300 ms" }
        ],
        "flows": [ "SYN…", "GET" ]
      },
      {
        "title": "Snellere link of kortere reis?",
        "text": [
          "Upgrade naar 10 Gbit/s en Ana wint zo'n 0,36 ms. Serveer de pagina vanaf 15 ms afstand en ze wint zo'n 270 ms.",
          "Grote overdrachten hebben een window nodig dat minstens zo groot is als de BDP; kleine hebben <b>minder, kortere</b> round trips nodig."
        ],
        "takeaway": "Bulkdata wordt begrensd door window ÷ RTT; kleine requests door het aantal round trips.",
        "subs": {
          "fl": "window ≥ 18,75 MB",
          "ana": "50 KB · 30 ms"
        },
        "metrics": [
          { "label": "10× bandbreedte", "value": "−0,36 ms" },
          { "label": "10× dichterbij", "value": "−270 ms" }
        ],
        "flows": [ "30 ms", "18,75 MB" ]
      }
    ],
    "quiz": [
      {
        "q": "Een pad van 100 Mbit/s heeft een RTT van 80 ms. Wat is het bandwidth-delay product?",
        "options": [ "1 MB", "8 MB", "100 KB", "12,5 MB" ],
        "why": "100 Mbit/s × 0,08 s = 8 Mbit = 1 MB. Zoveel moet er onderweg zijn om het pad bezig te houden."
      },
      {
        "q": "Een API-response van 20 KB doet er 400 ms over via een link van 1 Gbit/s met 200 ms RTT. Wat helpt het meest?",
        "options": [
          "Een link van 10 Gbit/s",
          "Een groter TCP-window",
          "Een open verbinding hergebruiken of een server dichter bij de client"
        ],
        "why": "De 20 KB zelf versturen kost microseconden. De tijd zit in twee round trips; er één weghalen of ze korter maken is de enige grote winst."
      }
    ]
  }
});
