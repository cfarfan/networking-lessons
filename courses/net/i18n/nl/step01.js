// Nederlands: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Frames en MAC-adressen",
    "summary": "Drie apparaten delen één link: elk frame bereikt ze allemaal, en elk houdt alleen frames voor zijn eigen MAC-adres (of voor het broadcastadres).",
    "nodes": {
      "ana": { "label": "Ana", "sub": "a4:5e:60:01:02:03" },
      "ben": { "label": "Ben", "sub": "f0:18:98:0b:0c:0d" },
      "prn": { "label": "Printer", "sub": "00:1b:a9:44:55:66" },
      "seg": { "label": "Gedeelde link", "sub": "één segment" },
      "fmt": { "label": "Frameheader", "sub": "naar MAC · van MAC · type" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Drie buren op één link",
        "text": [
          "Ana's laptop, Ben's laptop en een printer delen één link: één wifikanaal, of een oude Ethernet-hub. Wat één van hen stuurt, ontvangen ze allemaal.",
          "Elke netwerkkaart heeft een hardwarenaam van 48 bits, zijn <b>MAC-adres</b>, geschreven als zes hexparen."
        ],
        "metrics": [
          { "label": "MAC-grootte", "value": "48 bits" },
          { "label": "Mogelijke MAC's", "value": "≈ 281 biljoen" }
        ]
      },
      {
        "title": "Een frame zegt voor wie het is",
        "text": [
          "Ana stuurt Ben een bericht. Haar kaart stopt het in een <b>frame</b> waarvan de header begint met de doel-MAC (die van Ben), dan de bron-MAC (die van haar).",
          "IP-adressen worden hier niet gebruikt: op één link zijn MAC's de namen."
        ],
        "flows": [ "naar f0:18:98…" ],
        "callout": "naar f0:18:98:0b:0c:0d · van a4:5e:60:01:02:03"
      },
      {
        "title": "Iedereen hoort het, alleen Ben houdt het",
        "text": [
          "Het frame bereikt zowel Ben als de printer. Elke kaart vergelijkt de doel-MAC met de eigen MAC.",
          "Die van Ben klopt, dus zijn kaart geeft het frame door naar boven. Die van de printer niet, dus die laat het frame stil <b>vallen</b>."
        ],
        "takeaway": "Op een gedeelde link ontvangt iedereen elk frame; de MAC bepaalt wie het houdt.",
        "subs": { "prn": "niet voor mij · weg" },
        "flows": [ "klopt", "niet voor mij" ]
      },
      {
        "title": "Ben antwoordt",
        "text": [
          "Ben antwoordt met de twee adressen omgedraaid: naar Ana's MAC, van de zijne. De printer gooit ook deze weg.",
          "Een link verbindt alleen <b>buren</b>: om iets buiten deze link te bereiken gaan frames naar een router, en dat komt later."
        ],
        "subs": { "prn": "00:1b:a9:44:55:66" },
        "flows": [ "naar a4:5e:60…", null ],
        "callout": "naar a4:5e:60:01:02:03 · van f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: een frame voor iedereen",
        "text": [
          "Soms weet Ana niet wie ze moet vragen, dus stuurt ze naar de <b>broadcast</b>-MAC <code>ff:ff:ff:ff:ff:ff</code>.",
          "Elke kaart op de link houdt dat frame. Het MAC-adres van de router vinden (ARP) en een adres krijgen (DHCP) beginnen allebei zo."
        ],
        "takeaway": "Unicast-MAC: één kaart houdt het. Broadcast ff:ff:ff:ff:ff:ff: elke kaart houdt het.",
        "subs": { "prn": "broadcast · gehouden" },
        "flows": [ "naar ff:ff:ff:ff:ff:ff", null, null ],
        "callout": "naar ff:ff:ff:ff:ff:ff · van a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Op een gedeeld wifikanaal bereikt een frame voor Ben's MAC de printer. Wat doet de kaart van de printer?",
        "options": [
          "Stuurt het door naar Ben",
          "Vergelijkt de doel-MAC, ziet dat het niet de eigen is, en gooit het weg",
          "Antwoordt met een foutframe",
          "Houdt het, want elk apparaat houdt elk frame"
        ],
        "why": "Elke kaart op een gedeelde link ontvangt elk frame, maar geeft alleen frames door voor de eigen MAC of voor broadcast."
      },
      {
        "q": "Welke doel-MAC laat elk apparaat op de link het frame houden?",
        "options": [
          "00:00:00:00:00:00",
          "De eigen MAC van de zender",
          "ff:ff:ff:ff:ff:ff"
        ],
        "why": "Allemaal enen, ff:ff:ff:ff:ff:ff, is het broadcastadres: elke kaart op de link accepteert het."
      }
    ]
  },
  "error-detection": {
    "title": "Bitfouten opvangen",
    "summary": "Ruis draait een bit om in Ana's frame; de CRC-32 aan het eind van het frame klopt niet meer, dus Ben's kaart gooit het weg en TCP stuurt het opnieuw.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "stuurt 1.500 B" },
      "wire": { "label": "Kabel", "sub": "draagt bits" },
      "ben": { "label": "Ben", "sub": "checkt elk frame" },
      "noise": { "label": "Ruis", "sub": "een motor vlakbij" },
      "tcp": { "label": "TCP", "sub": "Ana's transport" },
      "par": { "label": "Pariteitsbit (speelgoed)", "sub": "1011 0010 → 4 enen → pariteit 0" }
    },
    "edges": {
      "a-w": "frame",
      "w-b": "frame",
      "n-w": "draait 1 bit om",
      "t-a": "opnieuw"
    },
    "steps": [
      {
        "title": "Bits kunnen fout aankomen",
        "text": [
          "Ana stuurt Ben een frame van 1.500 bytes: 12.000 bits als spanningen of radiogolven. Storing kan onderweg een 1 in een 0 veranderen.",
          "De ontvanger heeft een goedkope manier nodig om dat te merken: <b>foutdetectie</b>."
        ],
        "metrics": [
          { "label": "Frame", "value": "12.000 bits" }
        ],
        "flows": [ "frame", null ]
      },
      {
        "title": "De zender voegt een CRC toe",
        "text": [
          "Voor het versturen haalt Ana's kaart het hele frame door een vaste formule, een <b>CRC-32</b>, en plakt het resultaat van 4 bytes erachter als laatste veld van het frame (de FCS).",
          "Ben's kaart draait dezelfde formule op wat hij ontvangt."
        ],
        "metrics": [
          { "label": "Controleveld", "value": "4 B" },
          { "label": "Overhead", "value": "0,3%" }
        ],
        "flows": [ "data + CRC" ],
        "callout": "CRC-32 = 8f3a21c4 (voorbeeld)"
      },
      {
        "title": "Ruis draait één bit om",
        "text": [
          "Halverwege de kabel draait een vlaag elektrische <b>ruis</b> bit 6.341 om van 1 naar 0.",
          "Niets op de kabel kan dat zien. Het frame ziet er nog steeds uit als een normaal frame."
        ],
        "flows": [ "frame", "zap", "beschadigd" ]
      },
      {
        "title": "De check faalt: weggooien",
        "text": [
          "Ben's kaart berekent de CRC over het frame dat hij kreeg: <code>1b07e95d</code>, niet <code>8f3a21c4</code>. Geen match.",
          "De kaart probeert het niet te repareren; hij <b>gooit het frame gewoon weg</b>. Ethernet stuurt geen klacht terug."
        ],
        "takeaway": "Links detecteren fouten en gooien het frame weg; ze repareren het niet.",
        "subs": { "ben": "CRC fout · weg" },
        "metrics": [
          { "label": "Frame", "value": "weggegooid" }
        ],
        "flows": [ "beschadigd" ],
        "callout": "kreeg 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Een hogere laag stuurt het opnieuw",
        "text": [
          "Ana's TCP krijgt nooit een bevestiging voor die data. Na een timeout <b>stuurt hij het opnieuw</b>, in een gloednieuw frame met een verse CRC.",
          "Deze kopie komt schoon aan en slaagt voor de check."
        ],
        "subs": { "ben": "CRC ok · gehouden" },
        "metrics": [
          { "label": "Frame", "value": "bezorgd" }
        ],
        "flows": [ "opnieuw", "frame", "CRC ok" ]
      },
      {
        "title": "Waarom niet één pariteitsbit?",
        "text": [
          "De simpelste check is een <b>pariteitsbit</b>: tel de enen. Draai twee bits om, zeg een 0→1 en een 1→0, en het aantal is nog steeds vier, dus pariteit zegt \"prima\".",
          "Een CRC-32 vangt elke foutburst tot 32 bits lang, en bijna alle andere."
        ],
        "takeaway": "Een CRC is goedkoop, vangt de gewone fouten en kost maar 4 bytes per frame.",
        "subs": { "par": "1011 0010 → 1101 0010: nog 4 enen → slaagt!" },
        "metrics": [
          { "label": "Pariteit", "value": "mist 2 flips" },
          { "label": "CRC-32", "value": "vangt ze" }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ben's Ethernet-kaart krijgt een frame waarvan de CRC niet klopt. Wat gebeurt er daarna op de linklaag?",
        "options": [
          "Hij draait bits om tot de CRC klopt",
          "Hij gooit het frame weg; een hogere laag (zoals TCP) moet het merken en opnieuw sturen",
          "Hij vraagt Ana's kaart dat frame opnieuw te sturen",
          "Hij geeft het frame door met een waarschuwing"
        ],
        "why": "Ethernet detecteert alleen fouten: een slecht frame wordt weggegooid. Herstel is aan de protocollen erboven, zoals TCP."
      },
      {
        "q": "Ruis draait precies twee bits om in één byte. Welke check merkt het gegarandeerd?",
        "options": [
          "Een even-pariteitsbit",
          "Een CRC-32",
          "Geen van beide"
        ],
        "why": "Twee flips houden het aantal enen even of oneven zoals ervoor, dus pariteit mist ze. CRC-32 detecteert alle bursts tot 32 bits."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi: om de beurt in de lucht",
    "summary": "Een café vol laptops deelt één wifikanaal: elke radio luistert, wacht een willekeurige backoff en verwacht een ACK, en hoe meer laptops praten, hoe minder elk krijgt.",
    "nodes": {
      "ap": { "label": "Access point café", "sub": "één kanaal" },
      "ana": { "label": "Ana", "sub": "wil sturen" },
      "ben": { "label": "Ben", "sub": "wil sturen" },
      "crowd": { "label": "Nog 18 laptops", "sub": "allemaal op één kanaal" },
      "wall": { "label": "Dikke muur", "sub": "Ana en Ben horen elkaar niet" }
    },
    "edges": {
      "a-ap": "frame",
      "ap-a": "ACK",
      "b-ap": "frame",
      "c-ap": "frames"
    },
    "steps": [
      {
        "title": "Eén kanaal, één spreker tegelijk",
        "text": [
          "Twintig laptops in een café delen één wifikanaal. Als er twee tegelijk sturen, overlappen de signalen bij het access point en zijn beide frames onbruikbaar: een <b>collision</b>.",
          "Dus moeten de radio's om de beurt."
        ],
        "metrics": [
          { "label": "Laptops", "value": "20" },
          { "label": "Kanalen", "value": "1 gedeeld" }
        ],
        "flows": [ "frame", "frame" ],
        "callout": "twee signalen tegelijk → rommel"
      },
      {
        "title": "Luister voor je praat",
        "text": [
          "Het eigen signaal van een radio is veel luider dan dat van ieder ander, dus tijdens het sturen hoort hij geen collision. Wi-Fi probeert er daarom een te voorkomen.",
          "Eerste regel: <b>carrier sense</b>. Ben stuurt, dus Ana hoort een bezet kanaal en wacht."
        ],
        "subs": {
          "ana": "kanaal bezet · wacht",
          "ben": "stuurt"
        },
        "flows": [ "Ben's frame" ]
      },
      {
        "title": "Wacht dan een willekeurige backoff",
        "text": [
          "Als het kanaal stil wordt, zou iedereen die wachtte tegelijk instappen. Dus kiest elk een <b>willekeurige backoff</b>: een aantal slots van 9 µs om af te tellen.",
          "Ana trekt 3 slots, Ben trekt 7. Ana's aftelling eindigt eerst, dus zij stuurt; Ben hoort haar en pauzeert de zijne."
        ],
        "subs": {
          "ana": "backoff 3 slots · stuurt",
          "ben": "backoff 7 slots · pauze"
        },
        "metrics": [
          { "label": "Ana", "value": "3 × 9 µs" },
          { "label": "Ben", "value": "7 × 9 µs" }
        ],
        "flows": [ "Ana's frame" ]
      },
      {
        "title": "Een ACK bevestigt dat het aankwam",
        "text": [
          "Omdat niemand collisions kan horen, antwoordt het access point op elk goed frame met een korte <b>ACK</b>.",
          "Geen ACK betekent \"waarschijnlijk gebotst\": Ana stuurt opnieuw na een langere willekeurige wachttijd (het backoff-venster verdubbelt, 15 → 31 → 63 slots)."
        ],
        "takeaway": "CSMA/CA: luister, wacht een willekeurige backoff, stuur, verwacht een ACK.",
        "subs": { "ana": "ACK binnen · klaar" },
        "flows": [ "frame", "ACK" ]
      },
      {
        "title": "Het hidden-node-probleem",
        "text": [
          "Ana en Ben zitten aan weerszijden van een dikke muur. Allebei horen ze het access point, maar niet elkaar.",
          "Elk hoort een stil kanaal en stuurt; de frames botsen bij het access point. Dit is het <b>hidden-node-probleem</b>. Een optionele RTS/CTS-uitwisseling vraagt het access point eerst de lucht te reserveren."
        ],
        "subs": {
          "ana": "hoort stilte · stuurt",
          "ben": "hoort stilte · stuurt"
        },
        "flows": [ "frame", "frame" ],
        "callout": "collision: geen ACK voor wie dan ook"
      },
      {
        "title": "Meer sprekers, minder voor elk",
        "text": [
          "Als alle 20 laptops bezig zijn, gaat meer lucht op aan backoff, collisions en retries. Een link van 300 Mbit/s levert misschien ~150 Mbit/s in totaal, dus zo'n 7 Mbit/s per laptop (ruwe cijfers).",
          "De lucht is <b>gedeeld</b>: elke nieuwe spreker vertraagt de anderen."
        ],
        "takeaway": "Wifisnelheid is gedeelde zendtijd: hoe meer radio's praten, hoe kleiner ieders deel.",
        "subs": {
          "ana": "wacht op beurt",
          "ben": "wacht op beurt"
        },
        "metrics": [
          { "label": "Linksnelheid", "value": "300 Mbit/s" },
          { "label": "Echt totaal", "value": "~150 Mbit/s" },
          { "label": "Per laptop", "value": "~7 Mbit/s" }
        ],
        "flows": [ "frames", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Waarom heeft Wi-Fi een ACK nodig voor elk frame, terwijl klassiek bekabeld Ethernet dat niet had?",
        "options": [
          "Radioframes hebben geen CRC",
          "Een zendende radio hoort geen collision, dus de ontvanger moet bevestigen",
          "ACK's maken Wi-Fi sneller",
          "Bekabeld Ethernet heeft nooit fouten"
        ],
        "why": "Het eigen signaal van een radio overstemt de anderen tijdens het zenden, dus hij kan geen collisions detecteren. De ACK (of het ontbreken ervan) is hoe hij het leert."
      },
      {
        "q": "Twee laptops wachtten allebei op een bezet kanaal. Waarom tellen ze elk een willekeurig aantal slots af voor ze sturen?",
        "options": [
          "Zodat ze niet allebei starten zodra het kanaal stil wordt",
          "Om batterij te sparen",
          "Om het access point een kanaal te laten kiezen"
        ],
        "why": "Zonder willekeurige backoff zou elke wachtende radio op hetzelfde moment zenden en botsen. Verschillende willekeurige wachttijden spreiden ze."
      }
    ]
  }
});
