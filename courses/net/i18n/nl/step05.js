// Nederlands: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP geeft je een adres",
    "summary": "Ana's laptop komt op café-wifi zonder adres; vier DHCP-berichten (Discover, Offer, Request, Ack) geven hem een IP-adres, masker, gateway en DNS-server voor 24 uur.",
    "nodes": {
      "ana": { "label": "Ana's laptop", "sub": "IP: geen (0.0.0.0)" },
      "srv": { "label": "Café-router", "sub": "DHCP-server · 192.168.50.1" },
      "lease": { "label": "Lease", "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 u" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Op de wifi, maar geen adres",
        "text": [
          "Ana gaat op de café-wifi. Haar laptop kan nu frames sturen, maar heeft geen IP-adres, geen gateway en geen DNS-server.",
          "Dat krijgt hij allemaal van <b>DHCP</b> (Dynamic Host Configuration Protocol), meestal gedraaid door de café-router."
        ],
        "metrics": [
          { "label": "IP-adres", "value": "geen" },
          { "label": "Gateway / DNS", "value": "onbekend" }
        ]
      },
      {
        "title": "1. Discover: \"Is er een DHCP-server?\"",
        "text": [
          "De laptop weet niet wie hij moet vragen, dus broadcast hij een <b>DHCPDISCOVER</b> van 0.0.0.0 port 68 naar 255.255.255.255 port 67.",
          "Hij zet zijn MAC-adres erin, zodat het antwoord de weg terug vindt."
        ],
        "flows": [ "DISCOVER" ],
        "callout": "van 0.0.0.0:68 naar 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Je mag .23 hebben\"",
        "text": [
          "De router kiest een vrij adres uit zijn pool en stuurt een <b>DHCPOFFER</b>: 192.168.50.23, masker /24, gateway 192.168.50.1, DNS 192.168.50.1, lease 24 uur."
        ],
        "metrics": [
          { "label": "Pool", "value": ".20 – .200" }
        ],
        "flows": [ "OFFER .23" ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 u"
      },
      {
        "title": "3. Request: \"Die neem ik\"",
        "text": [
          "De laptop antwoordt met een <b>DHCPREQUEST</b> voor 192.168.50.23, nog steeds als broadcast.",
          "Broadcasten telt als meerdere DHCP-servers iets aanboden: de niet-gekozen servers horen het en zetten hun aanbod terug in de pool."
        ],
        "flows": [ "REQUEST .23" ]
      },
      {
        "title": "4. Ack: \"Hij is 24 uur van jou\"",
        "text": [
          "De router noteert de <b>lease</b> en bevestigt met een DHCPACK.",
          "De laptop stelt zichzelf in: adres 192.168.50.23/24, default gateway .1, DNS .1. Vier berichten, ruim binnen een seconde."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": { "ana": "IP: 192.168.50.23/24" },
        "metrics": [
          { "label": "IP-adres", "value": "192.168.50.23" },
          { "label": "Lease", "value": "24 u" }
        ],
        "flows": [ "noteer", "ACK" ]
      },
      {
        "title": "Leases worden verlengd, of verlopen",
        "text": [
          "Een adres is <b>geleased</b>, niet van jou. Na 12 uur (de helft van de lease) vraagt de laptop de router rechtstreeks om verlenging: één Request, één Ack.",
          "Als Ana weggaat en nooit verlengt, loopt de lease af en gaat .23 terug naar de pool voor de volgende klant."
        ],
        "takeaway": "DHCP deelt adres, masker, gateway en DNS uit, met een timer.",
        "subs": { "lease": "192.168.50.23 · verlengd · weer 24 u" },
        "metrics": [
          { "label": "Verlengen na", "value": "12 u (50%)" }
        ],
        "flows": [ "REQUEST (verleng)", "ACK" ]
      }
    ],
    "quiz": [
      {
        "q": "Waarom is het eerste DHCP-bericht een broadcast?",
        "options": [
          "Om batterij te sparen",
          "De laptop heeft nog geen adres en kent het adres van de server niet",
          "Broadcasts zijn versleuteld",
          "Routers antwoorden alleen op broadcasts"
        ],
        "why": "Zonder IP-configuratie is naar iedereen sturen de enige manier om een onbekende server op de link te bereiken."
      },
      {
        "q": "Welke van deze geeft DHCP een laptop meestal NIET?",
        "options": [
          "Zijn IP-adres en masker",
          "Zijn default gateway",
          "Zijn DNS-server",
          "Zijn MAC-adres"
        ],
        "why": "Het MAC-adres zit ingebakken in de netwerkkaart. DHCP levert de instellingen op IP-niveau: adres, masker, gateway en DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: veel apparaten achter één adres",
    "summary": "De vijf apparaten van een gezin delen één publiek IPv4-adres: de thuisrouter herschrijft uitgaande bronadressen en ports, houdt een tabel bij om antwoorden terug te koppelen, en gooit weg waar hij geen regel voor heeft.",
    "nodes": {
      "ana": { "label": "Ana's laptop", "sub": "192.168.1.20" },
      "fam": { "label": "Nog 4 apparaten", "sub": "telefoons, tv, NAS .50" },
      "rtr": { "label": "Thuisrouter", "sub": "publiek 203.0.113.7" },
      "tbl": { "label": "NAT-tabel", "sub": "(leeg)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "scan": { "label": "Iemand buiten", "sub": "een vreemde die scant" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Vijf apparaten, één publiek adres",
        "text": [
          "Een gezin heeft vijf apparaten online. Hun ISP geeft ze één publiek IPv4-adres, 203.0.113.7.",
          "Binnen gebruiken apparaten <b>privéadressen</b> zoals 192.168.1.20. Die worden in miljoenen huizen hergebruikt, dus het internet routeert ze niet."
        ],
        "metrics": [
          { "label": "Apparaten", "value": "5" },
          { "label": "Publiek IPv4", "value": "1" }
        ]
      },
      {
        "title": "Uitgaand: herschrijf de bron",
        "text": [
          "Ana's laptop stuurt van 192.168.1.20:51000 naar de shop. De router vervangt de bron door de zijne: 203.0.113.7:40001.",
          "Hij noteert het paar in zijn <b>NAT-tabel</b>. Dit is network address (and port) translation."
        ],
        "subs": { "tbl": "40001 ↔ 192.168.1.20:51000" },
        "flows": [ "van .20:51000", "noteer", "van 203.0.113.7:40001" ]
      },
      {
        "title": "Antwoorden worden teruggekoppeld",
        "text": [
          "De shop antwoordt naar 203.0.113.7:40001; hij ziet Ana's privéadres nooit. De router zoekt port 40001 op in de tabel.",
          "Hij herschrijft het doel terug naar 192.168.1.20:51000 en laat het binnen. Voor beide kanten <b>werkt</b> het gewoon."
        ],
        "flows": [ "naar 203.0.113.7:40001", "opzoeken", "naar .20:51000" ]
      },
      {
        "title": "Iedereen deelt het adres via ports",
        "text": [
          "De telefoons en de tv gaan op dezelfde manier naar buiten, elke verbinding met een eigen publieke port: 40002, 40003, enzovoort.",
          "Eén adres biedt zo'n 64.000 ports, ruim genoeg voor een huis. De tabel heeft een regel per <b>verbinding</b>."
        ],
        "subs": { "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311" },
        "metrics": [
          { "label": "Regels", "value": "3" },
          { "label": "Ports per IP", "value": "~64.000" }
        ],
        "flows": [ "Ana", "tv, telefoons", "alles van 203.0.113.7" ]
      },
      {
        "title": "Ongevraagd inkomend: geen regel, weg",
        "text": [
          "Een vreemde stuurt een packet naar 203.0.113.7 port 22. Niemand binnen begon dat gesprek, dus de tabel heeft <b>geen regel</b>.",
          "De router weet niet voor welk apparaat het is, dus gooit hij het weg. NAT blokkeert nieuwe inkomende verbindingen als bijeffect."
        ],
        "flows": [ "naar :22", "geen match" ],
        "callout": "port 22? geen regel → weg"
      },
      {
        "title": "Port forwarding: een vaste regel",
        "text": [
          "Om de NAS van het gezin van buitenaf te bereiken, voegen ze een <b>port forward</b> toe: alles wat binnenkomt op 203.0.113.7:8080 gaat naar 192.168.1.50:80.",
          "Nu hebben inkomende packets naar port 8080 een regel, en komen ze binnen."
        ],
        "takeaway": "NAT herschrijft adressen op de weg naar buiten en houdt een tabel bij voor antwoorden; inkomend verkeer heeft een passende regel nodig.",
        "subs": {
          "tbl": "vast: 8080 → 192.168.1.50:80",
          "scan": "Ana, vanaf werk"
        },
        "flows": [ "naar :8080", "naar .50:80" ]
      }
    ],
    "quiz": [
      {
        "q": "Bij de thuisrouter komt een antwoord binnen voor 203.0.113.7:40002. Hoe weet de router welk apparaat het krijgt?",
        "options": [
          "Hij broadcast het naar alle apparaten",
          "Hij zoekt port 40002 op in zijn NAT-tabel",
          "Het packet draagt het privéadres binnenin",
          "Hij vraagt het aan de ISP"
        ],
        "why": "De publieke port werd toegewezen toen het apparaat zijn eerste packet stuurde; de tabel koppelt hem terug aan het privéadres en de port."
      },
      {
        "q": "Waarom kan een vreemde op het internet geen verbinding openen met een laptop achter NAT (zonder port forwarding)?",
        "options": [
          "Privéadressen zijn versleuteld",
          "De router heeft geen regel voor een inkomende verbinding die niemand binnen startte",
          "Laptops weigeren alle verbindingen",
          "De ISP blokkeert port 22 overal"
        ],
        "why": "NAT-regels ontstaan door uitgaand verkeer. Een nieuw inkomend packet past nergens op, dus de router kan het niet bezorgen."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, en waarom je je thuisserver niet bereikt",
    "summary": "Ana's port forward naar haar thuiscamera doet niets omdat haar ISP een tweede NAT toevoegt; STUN en hole punching laten de camera en haar telefoon toch direct verbinden.",
    "nodes": {
      "cam": { "label": "Thuiscamera", "sub": "192.168.1.50" },
      "home": { "label": "Thuisrouter", "sub": "WAN 100.64.12.34" },
      "cg": { "label": "CGNAT van ISP", "sub": "publiek 203.0.113.7" },
      "ana": { "label": "Ana's telefoon", "sub": "op werk, 4G" },
      "stun": { "label": "STUN-server", "sub": "zegt wat hij ziet" }
    },
    "edges": {},
    "steps": [
      {
        "title": "De port forward die niets doet",
        "text": [
          "Ana heeft een <b>port forward</b> ingesteld op haar thuisrouter: port 8080 → de camera. Vanaf haar werk probeert haar telefoon verbinding te maken met het adres van thuis.",
          "Er antwoordt niets. De regel op de thuisrouter klopt, dus waar sterft het packet?"
        ],
        "metrics": [
          { "label": "Camera bereikbaar", "value": "nee" }
        ],
        "flows": [ "verbinden?" ]
      },
      {
        "title": "Het \"publieke\" adres van je router is niet publiek",
        "text": [
          "Het buitenadres van de thuisrouter is 100.64.12.34. Dat valt in 100.64.0.0/10, een blok gereserveerd voor intern gebruik bij ISP's.",
          "De ISP heeft geen IPv4-adressen meer, dus zet hij duizenden huizen achter een tweede, eigen NAT: <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [
          { "label": "Huizen per publiek IP", "value": "tientallen" }
        ],
        "callout": "100.64.12.34: gedeelde ruimte, niet routeerbaar"
      },
      {
        "title": "Inkomend sterft bij de eerste NAT",
        "text": [
          "Het packet van de telefoon bereikt het publieke adres van de CGNAT. Die heeft er geen regel voor, en Ana kan er geen toevoegen: die doos is van de ISP.",
          "Het packet wordt één NAT eerder weggegooid, nog voor haar thuisrouter het ziet. Haar forward zit <b>een laag te diep</b>."
        ],
        "flows": [ "naar 203.0.113.7:8080" ],
        "callout": "geen regel → weg"
      },
      {
        "title": "Uitgaand werkt nog steeds, door beide NAT's",
        "text": [
          "Naar buiten gaan is prima. Als de camera een packet stuurt, voegt elke NAT een regel toe: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Antwoorden naar <b>dat</b> publieke adres en die port komen weer binnen. De truc is vanuit binnen te beginnen."
        ],
        "subs": { "cg": "203.0.113.7:62001 → thuis" },
        "flows": [ "van :5000", "van :41000" ]
      },
      {
        "title": "STUN: \"hoe zie ik eruit van buitenaf?\"",
        "text": [
          "De camera vraagt een <b>STUN</b>-server op het internet: \"als welk adres en welke port zie je mij?\" Antwoord: 203.0.113.7:62001.",
          "De telefoon doet hetzelfde via de NAT van zijn eigen provider. De server van de camera-app geeft elke kant het publieke adres en de port van de ander."
        ],
        "flows": [ "wie ben ik?", "203.0.113.7:62001", "wie ben ik?" ]
      },
      {
        "title": "Hole punching: beide sturen tegelijk",
        "text": [
          "Nu sturen camera en telefoon <b>op hetzelfde moment</b> packets naar elkaars publieke adres. Elk uitgaand packet opent een regel in zijn eigen NAT.",
          "Als het packet van de andere kant aankomt, past het dus en komt het binnen: een directe verbinding. Zijn de NAT's te streng, dan vallen apps terug op een relayserver (TURN)."
        ],
        "takeaway": "Achter CGNAT kan niets inbellen; dus bellen beide kanten tegelijk uit.",
        "metrics": [
          { "label": "Camera bereikbaar", "value": "ja, direct" }
        ],
        "flows": [ "punch", null, "video", "punch" ]
      }
    ],
    "quiz": [
      {
        "q": "Je router toont als WAN-adres 100.72.5.9. Wat zegt je dat?",
        "options": [
          "Je hebt een publiek IPv4-adres",
          "Je ISP gebruikt CGNAT: je zit achter een tweede NAT",
          "Je router is verkeerd ingesteld",
          "Je zit op IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) is gedeelde adresruimte voor carrier-grade NAT, dus de ISP vertaalt nog een keer vóór het internet."
      },
      {
        "q": "Waarom moeten bij hole punching beide kanten ongeveer tegelijk sturen?",
        "options": [
          "Om de snelheid te verdubbelen",
          "Het uitgaande packet van elke kant maakt de NAT-regel die het packet van de andere kant binnenlaat",
          "STUN-servers antwoorden alleen paren",
          "Om de verbinding te versleutelen"
        ],
        "why": "NAT's accepteren alleen inkomende packets die passen op een regel van uitgaand verkeer, dus elke kant moet eerst sturen om zijn eigen deur te openen."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: waarom, en wat verandert",
    "summary": "Een ISP geeft een huis een /56 aan IPv6; elk apparaat stelt met SLAAC zijn eigen globale adres in, NAT verdwijnt, en de firewall van de router moet nog steeds ongenodigd verkeer blokkeren.",
    "nodes": {
      "isp": { "label": "ISP", "sub": "deelt /56's uit" },
      "rtr": { "label": "Thuisrouter", "sub": "wacht op een prefix" },
      "ana": { "label": "Ana's laptop", "sub": "nog geen IPv6" },
      "srv": { "label": "shop.example", "sub": "2001:db8:5::10" },
      "scan": { "label": "Vreemde", "sub": "probeert binnen te komen" }
    },
    "edges": {
      "i-r": "prefix"
    },
    "steps": [
      {
        "title": "IPv4 raakte op",
        "text": [
          "IPv4 heeft adressen van 32 bits, zo'n 4,3 miljard, en de regionale registries deelden tussen 2011 en 2019 hun laatste vrije blokken uit. NAT en CGNAT zijn de noodoplossingen.",
          "<b>IPv6</b> gebruikt adressen van 128 bits: zo'n 3,4 × 10³⁸, genoeg om nooit meer te rantsoeneren."
        ],
        "metrics": [
          { "label": "IPv4", "value": "2³² ≈ 4,3 × 10⁹" },
          { "label": "IPv6", "value": "2¹²⁸ ≈ 3,4 × 10³⁸" }
        ]
      },
      {
        "title": "De ISP geeft het huis een /56",
        "text": [
          "In plaats van één adres delegeert de ISP een heel blok aan de thuisrouter: <code>2001:db8:4a00:1200::/56</code>.",
          "De router kan het in 256 <b>/64-subnets</b> knippen, één per netwerk in huis. Elk /64 heeft alleen al 2⁶⁴ adressen."
        ],
        "subs": { "rtr": "2001:db8:4a00:1200::/56" },
        "metrics": [
          { "label": "Subnets voor het huis", "value": "256 × /64" }
        ],
        "flows": [ "/56" ]
      },
      {
        "title": "SLAAC: apparaten stellen zichzelf in",
        "text": [
          "De router kondigt in een router advertisement aan: \"deze link is <code>2001:db8:4a00:1201::/64</code>\". Ana's laptop voegt zijn eigen interface-ID van 64 bits toe, meestal willekeurig.",
          "Dat is <b>SLAAC</b> (stateless address autoconfiguration): geen DHCP-server nodig."
        ],
        "subs": { "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14" },
        "flows": [ "prefix …:1201::/64" ]
      },
      {
        "title": "Elk apparaat is wereldwijd adresseerbaar",
        "text": [
          "Het adres van de laptop is <b>globaal</b>: de shop ziet precies dat adres, en antwoorden komen rechtstreeks terug. Geen vertaling, geen NAT-tabel.",
          "Twee apparaten kunnen direct verbinden, zonder STUN of hole-punching-trucs."
        ],
        "metrics": [
          { "label": "NAT", "value": "geen" }
        ],
        "flows": [ "van …:7b14", "zelfde adres", "antwoord" ]
      },
      {
        "title": "Maar je hebt nog steeds een firewall nodig",
        "text": [
          "Zonder NAT houdt niets een vreemde tegen om naar het adres van de laptop te sturen. Daarom draaien thuisrouters een <b>stateful firewall</b>: antwoorden op verbindingen die binnen begonnen mogen erin, nieuwe inkomende verbindingen worden standaard geblokkeerd."
        ],
        "takeaway": "NAT was nooit een beveiligingsfunctie; de firewall is dat wel.",
        "subs": { "rtr": "firewall: inkomend dicht" },
        "flows": [ "naar …:7b14" ],
        "callout": "geen antwoord op iets → blokkeer"
      },
      {
        "title": "Dual stack: allebei tegelijk",
        "text": [
          "De overstap gaat geleidelijk. De meeste apparaten draaien <b>dual stack</b>: een IPv4-adres en een IPv6-adres naast elkaar.",
          "DNS geeft beide terug (A- en AAAA-records), en het apparaat kiest IPv6 als dat werkt. Nu gaat al een groot deel van het verkeer naar grote sites, bijna de helft, over IPv6."
        ],
        "takeaway": "IPv6: enorme adressen, zelfconfiguratie, geen NAT; houd de firewall; draai voorlopig beide.",
        "subs": {
          "rtr": "IPv6 /56 + IPv4 NAT",
          "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20"
        },
        "flows": [ "IPv6", "IPv4 (NAT)" ]
      }
    ],
    "quiz": [
      {
        "q": "Een huis krijgt een IPv6-prefix van /56. Hoeveel /64-subnets kan het maken?",
        "options": [ "8", "56", "256", "65.536" ],
        "why": "Van /56 naar /64 zijn 8 bits extra: 2⁸ = 256 subnets."
      },
      {
        "q": "Wat houdt met IPv6 en zonder NAT vreemden tegen om met je laptop te verbinden?",
        "options": [
          "Niets; IPv6-adressen zijn geheim",
          "De stateful firewall van de router, die nieuwe inkomende verbindingen standaard blokkeert",
          "SLAAC weigert ze",
          "IPv6-adressen zijn te lang om te scannen, dus bescherming is niet nodig"
        ],
        "why": "In principe is elk apparaat bereikbaar; een firewall die alleen antwoorden op uitgaande verbindingen toelaat, houdt ongenodigd verkeer buiten."
      }
    ]
  }
});
