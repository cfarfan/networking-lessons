// Nederlands: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance vector en count to infinity",
    "summary": "Vier routers op een rij delen \"ik bereik X in N hops\" met hun buren; als de link van X uitvalt, kaatsen twee van hen oud nieuws heen en weer tot de telling 16 bereikt.",
    "nodes": {
      "x": { "label": "Netwerk X", "sub": "10.1.0.0/16" },
      "r1": { "label": "R1", "sub": "X: 1 hop (direct)" },
      "r2": { "label": "R2", "sub": "X: ?" },
      "r3": { "label": "R3", "sub": "X: ?" },
      "r4": { "label": "R4", "sub": "X: ?" },
      "rule": { "label": "Split horizon", "sub": "vertel een buur nooit over een route die je van hem leerde" }
    },
    "edges": {
      "x-1": "link"
    },
    "steps": [
      {
        "title": "Elke router kent alleen zijn buren",
        "text": [
          "Vier routers staan op een rij. R1 is aangesloten op Netwerk X; de anderen hebben er nooit van gehoord.",
          "Bij <b>distance vector</b>-routing (RIP is het klassieke voorbeeld) vertelt elke router zijn buren regelmatig: \"Ik bereik X in N hops\"."
        ],
        "metrics": [
          { "label": "Update elke", "value": "30 s (RIP)" }
        ]
      },
      {
        "title": "Het nieuws verspreidt zich één hop per ronde",
        "text": [
          "R1 vertelt R2 \"X in 1\". R2 telt één hop voor zichzelf op: \"X in 2, via R1\", en vertelt het R3, die het R4 vertelt.",
          "Geen router ziet het hele netwerk. Elk vertrouwt de <b>afstand van zijn buur</b> en telt er 1 bij op."
        ],
        "subs": {
          "r2": "X: 2 via R1",
          "r3": "X: 3 via R2",
          "r4": "X: 4 via R3"
        },
        "flows": [ "X in 1", "X in 2", "X in 3" ]
      },
      {
        "title": "De link naar X valt uit",
        "text": [
          "De kabel tussen R1 en X wordt doorgeknipt. R1 markeert X als onbereikbaar.",
          "Maar voordat R1 dat kan melden, komt de gewone update van R2 binnen: \"X in 2\". R1 weet niet dat die route via R1 zelf loopt, dus gelooft hij het: X in 3, via R2. Er is een <b>routinglus</b> geboren."
        ],
        "subs": { "r1": "X: 3 via R2 (fout)" },
        "flows": [ "X in 2" ],
        "callout": "X is weg… o, R2 heeft het in 2!"
      },
      {
        "title": "Slecht nieuws loopt op: 3, 4, 5…",
        "text": [
          "R1 vertelt R2 \"X in 3\". De route van R2 liep via R1, dus hij werkt bij: X in 4. R1 hoort 4 en gaat naar 5, enzovoort.",
          "Packets voor X pingpongen al die tijd tussen R1 en R2. Dit is <b>count to infinity</b>."
        ],
        "subs": {
          "r1": "X: 5 via R2",
          "r2": "X: 6 via R1",
          "r3": "X: 7 via R2",
          "r4": "X: 8 via R3"
        },
        "metrics": [
          { "label": "Hopteller", "value": "3 → 4 → 5 …" }
        ],
        "flows": [ "X in 3", "X in 4", "X in 5" ]
      },
      {
        "title": "16 betekent \"onbereikbaar\"",
        "text": [
          "RIP stopt het oplopen met een plafond: 16 hops telt als <b>oneindig</b>. Als de telling 16 haalt, laat iedereen de route eindelijk vallen.",
          "Met updates om de 30 seconden kan dat minuten duren. Daarom past RIP ook alleen bij netwerken van minder dan 16 hops breed."
        ],
        "subs": {
          "r1": "X: 16 = onbereikbaar",
          "r2": "X: 16 = onbereikbaar",
          "r3": "X: 16 = onbereikbaar",
          "r4": "X: 16 = onbereikbaar"
        },
        "metrics": [
          { "label": "Oneindig (RIP)", "value": "16" },
          { "label": "Tijd tot akkoord", "value": "minuten" }
        ],
        "flows": [ "X in 16", null, null ]
      },
      {
        "title": "Split horizon stopt het pingpongen",
        "text": [
          "De oplossing voor dit geval: <b>split horizon</b>. R2 leerde X van R1, dus hij adverteert X nooit terug aan R1 (of stuurt, met poison reverse, \"X in 16\").",
          "Als de link uitvalt, hoort R1 niets terug, houdt X onbereikbaar, en het slechte nieuws stroomt in één keer naar buiten."
        ],
        "takeaway": "Distance vector is simpel maar hoort slecht nieuws traag; split horizon en een max van 16 houden lussen kort.",
        "subs": {
          "r1": "X: onbereikbaar",
          "r2": "X: onbereikbaar",
          "r3": "X: onbereikbaar",
          "r4": "X: onbereikbaar"
        },
        "flows": [ "X onbereikbaar", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Wat stuurt een router bij distance vector-routing naar zijn buren?",
        "options": [
          "Een kaart van elke link in het netwerk",
          "Zijn lijst met bestemmingen en hoeveel hops hij voor elk nodig heeft",
          "Alleen de gewijzigde routes, geflood naar elke router",
          "De packets die hij niet kon bezorgen"
        ],
        "why": "Elke router deelt zijn eigen afstand tot elke bestemming (zijn \"vector\") alleen met directe buren."
      },
      {
        "q": "R2 leerde zijn route naar X van R1. Wat vertelt R2 onder split horizon aan R1 over X?",
        "options": [
          "Zijn volledige afstand tot X",
          "Niets (of \"X in 16\" met poison reverse)",
          "R1's eigen afstand plus één",
          "Dat X verhuisd is"
        ],
        "why": "Een route terug adverteren aan de router waarvan je hem leerde, is precies wat de twee oud nieuws laat kaatsen; split horizon onderdrukt dat."
      }
    ]
  },
  "link-state": {
    "title": "Link state: iedereen krijgt de kaart",
    "summary": "Vijf routers flooden de kosten van hun eigen links tot elk dezelfde kaart heeft, waarna elk Dijkstra draait; als een link uitvalt, flooden ze opnieuw en rekenen ze binnen enkele ogenblikken opnieuw.",
    "nodes": {
      "a": { "label": "Router A", "sub": "kent: B 2, C 5" },
      "b": { "label": "Router B", "sub": "kent: A, C, D" },
      "c": { "label": "Router C", "sub": "kent: A, B, E" },
      "d": { "label": "Router D", "sub": "kent: B, E" },
      "e": { "label": "Router E", "sub": "kent: C, D" }
    },
    "edges": {
      "ab": "2",
      "ac": "5",
      "bc": "1",
      "bd": "3",
      "de": "2",
      "ce": "6"
    },
    "steps": [
      {
        "title": "Elke router kent zijn eigen links",
        "text": [
          "Vijf routers in één bedrijfsnetwerk. Elke link heeft <b>kosten</b>, ingesteld door de beheerder: lager betekent sneller of goedkoper.",
          "In het begin kent elke router alleen zijn eigen links. Router A weet: B tegen kosten 2, C tegen kosten 5."
        ],
        "metrics": [
          { "label": "Routers", "value": "5" },
          { "label": "Links", "value": "6" }
        ]
      },
      {
        "title": "Flood je links naar iedereen",
        "text": [
          "Elke router pakt zijn links in een <b>link-state advertisement</b> (LSA) en stuurt die naar zijn buren, die hem ongewijzigd aan de hunne doorgeven.",
          "A's LSA \"A–B 2, A–C 5\" bereikt binnen milliseconden elke router."
        ],
        "flows": [ "A's LSA", null, null, null ]
      },
      {
        "title": "Iedereen heeft dezelfde kaart",
        "text": [
          "Zodra de LSA van elke router rond is, hebben alle vijf dezelfde <b>link-state database</b>: 5 routers, 6 links, alle kosten.",
          "Anders dan bij distance vector leunt niemand op de mening van een buur; elk ziet het hele plaatje."
        ],
        "takeaway": "Link state: deel feiten over je links en laat iedereen zelf rekenen.",
        "subs": {
          "a": "kaart: 5 routers, 6 links",
          "b": "kaart: 5 routers, 6 links",
          "c": "kaart: 5 routers, 6 links",
          "d": "kaart: 5 routers, 6 links",
          "e": "kaart: 5 routers, 6 links"
        }
      },
      {
        "title": "Elk draait Dijkstra op de kaart",
        "text": [
          "Router A draait het <b>algoritme van Dijkstra</b>: laat de goedkoopste paden vanaf zichzelf naar buiten groeien. Naar E: A–B–D–E kost 2 + 3 + 2 = 7, goedkoper dan A–B–C–E (9) of A–C–E (11).",
          "A stuurt packets voor E naar B. Elke router berekent zijn eigen boom op dezelfde manier."
        ],
        "subs": { "a": "naar E: via B · kosten 7" },
        "metrics": [
          { "label": "A → E", "value": "kosten 7" }
        ],
        "flows": [ "naar E", null, null ]
      },
      {
        "title": "Een link valt uit: opnieuw flooden",
        "text": [
          "De link B–D gaat plat. B en D merken het binnen een seconde en flooden nieuwe LSA's zonder die link.",
          "Elke router werkt zijn kaart bij en draait Dijkstra opnieuw. Geen traag heen-en-weer: de feiten komen binnen en de som wordt opnieuw gemaakt. Dit snelle herstel heet <b>convergentie</b>."
        ],
        "subs": {
          "a": "kaart: 5 routers, 5 links",
          "b": "kaart: 5 routers, 5 links",
          "c": "kaart: 5 routers, 5 links",
          "d": "kaart: 5 routers, 5 links",
          "e": "kaart: 5 routers, 5 links"
        },
        "flows": [ "B–D plat", null, "B–D plat", null ]
      },
      {
        "title": "Een nieuw beste pad, in een oogwenk",
        "text": [
          "A's nieuwe kortste pad naar E is A–B–C–E: 2 + 1 + 6 = 9. Het verkeer schuift over zodra de nieuwe LSA's binnen zijn.",
          "Zo werkt <b>OSPF</b> in de meeste bedrijfs- en ISP-netwerken."
        ],
        "takeaway": "Flood linkfeiten, bereken kortste paden lokaal, flood opnieuw bij wijzigingen: snel en lusvrij zodra de kaarten kloppen.",
        "subs": { "a": "naar E: via B · kosten 9" },
        "metrics": [
          { "label": "A → E", "value": "kosten 9" },
          { "label": "Herstel", "value": "meestal < 1 s" }
        ],
        "flows": [ "naar E", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Wat stuurt een link-state-router in zijn advertisements?",
        "options": [
          "Zijn afstand tot elke bestemming",
          "De kosten van elk van zijn eigen links, geflood naar elke router",
          "Zijn volledige routingtabel, alleen naar buren",
          "Alleen het kortste pad dat hij berekende"
        ],
        "why": "Elke router beschrijft alleen zijn eigen links; flooding brengt dat bij iedereen, en elk bouwt de volledige kaart en draait zelf Dijkstra."
      },
      {
        "q": "Links: A–B 1, B–E 8, A–C 4, C–E 3. Wat is A's goedkoopste pad naar E?",
        "options": [
          "A–B–E, kosten 9",
          "A–C–E, kosten 7",
          "A–B–C–E",
          "Ze kosten hetzelfde"
        ],
        "why": "A–C–E = 4 + 3 = 7 wint van A–B–E = 1 + 8 = 9. Dijkstra vergelijkt de totale padkosten, niet de eerste hop."
      }
    ]
  },
  "bgp": {
    "title": "BGP: hoe netwerken elkaar bereiken",
    "summary": "Een bank kondigt zijn /24 aan met BGP, Ana's ISP kiest een pad via een transitnetwerk, Mallory trekt het verkeer weg met een specifiekere /25, en RPKI laat de ISP die weigeren.",
    "nodes": {
      "isp": { "label": "Ana's ISP", "sub": "AS64500" },
      "tr": { "label": "Transit", "sub": "AS64503" },
      "cl": { "label": "Cloud", "sub": "AS64501" },
      "bank": { "label": "Bank", "sub": "AS64502 · 198.51.100.0/24" },
      "mal": { "label": "Mallory", "sub": "AS64511", "tag": "aanvaller" },
      "roa": { "label": "RPKI-record (ROA)", "sub": "198.51.100.0/24 · max /24 · AS64502" }
    },
    "edges": {
      "b-t": "aankondiging",
      "m-c": "aankondiging"
    },
    "steps": [
      {
        "title": "Het internet is een netwerk van netwerken",
        "text": [
          "Elke ISP, cloud en groot bedrijf draait een eigen netwerk, een <b>autonomous system</b> (AS) met een nummer als AS64500. Binnenin routeren ze zoals ze willen.",
          "Onderling spreken ze één protocol: BGP. Hier: Ana's ISP, een transitprovider, een cloud en een bank."
        ],
        "metrics": [
          { "label": "AS'en op internet", "value": "~75.000" }
        ]
      },
      {
        "title": "De bank kondigt zijn blok aan",
        "text": [
          "De bank vertelt zijn buur: \"198.51.100.0/24 is via mij bereikbaar\", met <b>AS-path</b> <code>64502</code>.",
          "Transit zet zijn eigen nummer ervoor en geeft het door: <code>64503 64502</code>. Cloud voegt het zijne toe en vertelt het ook aan de ISP."
        ],
        "subs": { "isp": "AS64500 · 2 paden naar de bank" },
        "flows": [ "pad 64502", "64503 64502", null, "64501 64503 64502" ]
      },
      {
        "title": "De ISP kiest één pad",
        "text": [
          "De ISP heeft twee routes voor hetzelfde blok. BGP past eerst <b>beleid</b> toe (bijvoorbeeld: kies paden die meer opleveren of minder kosten), daarna het kortere AS-path.",
          "Hier is het beleid neutraal, dus wint het pad van 2 AS'en via Transit. Ana's verkeer naar de bank stroomt die kant op."
        ],
        "takeaway": "BGP kiest paden eerst op beleid, dan op lengte van het AS-path, niet op snelheid.",
        "subs": { "isp": "AS64500 · via 64503 64502" },
        "flows": [ "Ana → bank", null ]
      },
      {
        "title": "Mallory kondigt een specifieker blok aan",
        "text": [
          "Mallory's netwerk, AS64511, kondigt <code>198.51.100.0/25</code> aan met origin AS64511: de helft van de /24 van de bank. Veel netwerken gooien routes langer dan /24 weg, maar de cloud filtert zijn klant niet.",
          "Dit is een <b>hijack</b>. Een foute aankondiging door een verward netwerk (een route leak) richt dezelfde schade aan."
        ],
        "subs": { "isp": "AS64500 · heeft /24 en /25" },
        "flows": [ "/25 pad 64511", null ]
      },
      {
        "title": "De specifiekere route wint",
        "text": [
          "Ana bezoekt de bank op <code>198.51.100.10</code>. De routers van haar ISP gebruiken <b>longest-prefix match</b>: de /25 wint van de /24, wat het AS-path ook is.",
          "Haar packets gaan naar Mallory, die ze kan weggooien, lezen of de site kan namaken."
        ],
        "metrics": [
          { "label": "Verkeer naar de bank", "value": "gekaapt" }
        ],
        "flows": [ "Ana → bank?", null ]
      },
      {
        "title": "RPKI: ondertekend bewijs van wie mag aankondigen",
        "text": [
          "De oplossing: de bank publiceert een ondertekende <b>ROA</b> in RPKI: \"198.51.100.0/24, max length /24, origin AS64502\".",
          "De ISP checkt elke route daartegen. Mallory's /25 heeft de verkeerde origin en is te lang: ongeldig, geweigerd. Ana's verkeer gaat weer via Transit."
        ],
        "takeaway": "BGP gelooft aankondigingen; met RPKI checken netwerken wie een prefix mag aankondigen.",
        "subs": { "isp": "AS64500 · /25 geweigerd (RPKI)" },
        "metrics": [
          { "label": "Mallory's /25", "value": "geweigerd" }
        ],
        "flows": [ "/25 ongeldig", "Ana → bank", null ]
      }
    ],
    "quiz": [
      {
        "q": "Een ISP krijgt twee routes voor dezelfde prefix: AS-path \"64510 64502\" en \"64509 64507 64502\". Welke kiest BGP zonder speciaal beleid?",
        "options": [
          "Die met meer AS'en, voor redundantie",
          "Het kortere AS-path: 64510 64502",
          "Die met de laagste latency, gemeten door BGP",
          "Beide, verkeer 50/50 verdeeld"
        ],
        "why": "Na beleid (local preference) kiest BGP het kortste AS-path. Het meet geen latency."
      },
      {
        "q": "Waarom trekt de /25 van een kaper verkeer weg van een legitieme /24, zelfs met een langer AS-path?",
        "options": [
          "Routers sturen door op longest-prefix match, dus de specifiekere /25 wint",
          "BGP vertrouwt altijd de nieuwste aankondiging",
          "De /24 verloopt zodra de /25 verschijnt",
          "Langere AS-paths hebben de voorkeur"
        ],
        "why": "Padselectie vergelijkt routes voor dezelfde prefix. Een /25 is een andere, specifiekere prefix, en forwarding neemt altijd de langste match."
      }
    ]
  }
});
