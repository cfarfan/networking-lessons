// Nederlands: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Verloren packets en retransmissie",
    "summary": "Ana's laptop stuurt vijf segmenten en het derde valt weg: de ontvanger blijft om 3 vragen, een timer gaat af, en één resend dicht het gat.",
    "nodes": {
      "snd": { "label": "Ana's laptop", "sub": "uploadt een bestand" },
      "rcv": { "label": "Server", "sub": "198.51.100.20", "tag": "server" },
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
    "edges": {
      "data": "segmenten",
      "ack": "ACK's"
    },
    "groups": {
      "sbuf": "Zender: kopieën bewaard tot ACK",
      "rbuf": "Ontvanger: wat er binnen is"
    },
    "steps": [
      {
        "title": "Stuur, bewaar een kopie, wacht op de ACK",
        "text": [
          "Ana uploadt een bestand als vijf segmenten (speelgoedformaat). TCP bewaart van elk een kopie tot de ontvanger het bevestigt met een <b>acknowledgment</b> (ACK).",
          "In onze speelgoednummering betekent \"ACK n\": \"ik heb alles vóór n; stuur hierna n\"."
        ],
        "metrics": [
          { "label": "Verstuurd", "value": "5 segmenten" },
          { "label": "RTT", "value": "100 ms" }
        ],
        "flows": [ "1–5" ]
      },
      {
        "title": "Segment 3 valt weg",
        "text": [
          "Een drukke router onderweg gooit segment 3 weg. Segmenten 1, 2, 4 en 5 komen aan.",
          "De ontvanger heeft nu een <b>gat</b>: hij kan 4 en 5 niet vóór 3 aan de app geven, dus houdt hij ze vast."
        ],
        "metrics": [
          { "label": "Ontbreekt", "value": "segment 3" }
        ],
        "flows": [ "1", "2", "3 kwijt", "4", "5" ]
      },
      {
        "title": "De ontvanger blijft om 3 vragen",
        "text": [
          "Na 1 en 2 antwoordt de ontvanger ACK 2, dan ACK 3. Als 4 en 5 aankomen kan hij alleen ACK 3 herhalen: twee <b>duplicate ACK's</b>.",
          "De zender kan nu zijn kopieën van 1 en 2 weggooien. Hij houdt 3, 4 en 5 nog vast."
        ],
        "flows": [ "ACK 2", "ACK 3", "ACK 3 (dup)", "ACK 3 (dup)" ],
        "callout": "ACK 3, ACK 3, ACK 3… waar is 3?"
      },
      {
        "title": "De timer loopt af",
        "text": [
          "Elk verstuurd segment start een <b>retransmission timeout</b> (RTO). TCP stelt die in op basis van de gemeten RTT plus een marge voor jitter; hier speelgoed: 300 ms bij een RTT van 100 ms.",
          "Er komt op tijd geen ACK voorbij 3, dus de timer gaat af."
        ],
        "subs": { "snd": "timer voor 3 verlopen" },
        "metrics": [
          { "label": "Gemeten RTT", "value": "100 ms" },
          { "label": "RTO (speelgoed)", "value": "300 ms" }
        ]
      },
      {
        "title": "Stuur 3 opnieuw; één ACK dekt alles",
        "text": [
          "De zender stuurt segment 3 opnieuw vanuit zijn kopie. De ontvanger dicht het gat, geeft 1 tot 5 aan de app en antwoordt ACK 6.",
          "Die ene <b>cumulatieve ACK</b> bevestigt 3, 4 en 5 in één keer."
        ],
        "subs": { "snd": "alle 5 bevestigd" },
        "labels": { "data": "resend 3" },
        "metrics": [
          { "label": "Bezorgd", "value": "5 van 5" },
          { "label": "Resends", "value": "1" }
        ],
        "flows": [ "3 opnieuw", "ACK 6" ]
      },
      {
        "title": "Sneller: drie duplicaten, nu opnieuw sturen",
        "text": [
          "Bij een langere overdracht zouden segmenten 6 en 7 volgen en nog twee ACK 3's opleveren. Na <b>drie duplicate ACK's</b> stuurt TCP meteen opnieuw zonder op de timer te wachten: fast retransmit.",
          "Met maar vijf segmenten waren er slechts twee duplicaten, dus moest de timer het doen."
        ],
        "takeaway": "Bewaar kopieën, wacht op ACK's, stuur opnieuw bij timeout of bij 3 duplicate ACK's.",
        "flows": [ "dup ACK 3", "resend 3" ],
        "callout": "3 duplicate ACK's → nu opnieuw, sla de timeout over"
      }
    ],
    "quiz": [
      {
        "q": "Een zender stuurt segmenten 1–10 en segment 4 raakt kwijt. De rest komt aan. Wat stuurt de ontvanger terug nadat segment 7 aankomt (speelgoed: \"ACK n = stuur hierna n\")?",
        "options": [ "ACK 8", "ACK 4", "ACK 7", "Niets tot 4 aankomt" ],
        "why": "ACK's zijn cumulatief: de ontvanger kan alleen bevestigen tot het eerste gat, dus elk segment na het verlies levert weer een ACK 4 op."
      },
      {
        "q": "Waarom baseert TCP zijn retransmission timeout op de gemeten RTT in plaats van een vaste 1 seconde?",
        "options": [
          "Een vaste waarde is te traag op korte paden en stuurt te vroeg opnieuw op lange",
          "De RFC verbiedt ronde getallen",
          "Zodat de ontvanger de zender kan vertellen hoe lang hij moet wachten"
        ],
        "why": "Paden variëren van 1 ms tot honderden ms. Een timeout die de echte RTT volgt reageert snel zonder af te gaan terwijl ACK's nog onderweg zijn."
      }
    ]
  },
  "sliding-window": {
    "title": "Sliding windows",
    "summary": "Eén segment per round trip sturen laat een link van 100 Mbit/s bijna stil liggen; een window van segmenten onderweg lost dat op, en window ÷ RTT bepaalt de maximumsnelheid.",
    "nodes": {
      "snd": { "label": "Zender", "sub": "groot bestand", "tag": "server" },
      "rcv": { "label": "Ontvanger", "sub": "Ana's laptop" },
      "c1": { "label": "1" },
      "c2": { "label": "2" },
      "c3": { "label": "3" },
      "c4": { "label": "4" },
      "c5": { "label": "5" },
      "c6": { "label": "6" },
      "c7": { "label": "7" },
      "c8": { "label": "8" }
    },
    "edges": {
      "data": "link 100 Mbit/s",
      "ack": "ACK's"
    },
    "groups": {
      "w1": "window = 4",
      "w2": "window = 4, 2 opgeschoven"
    },
    "steps": [
      {
        "title": "Stop-and-wait: één segment per round trip",
        "text": [
          "De simpelste betrouwbare zender stuurt één segment (1.460 bytes) en wacht dan op de ACK vóór het volgende. Dat is <b>stop-and-wait</b>.",
          "Met een RTT van 100 ms verplaatst hij 1.460 bytes per 100 ms: zo'n 0,12 Mbit/s."
        ],
        "metrics": [
          { "label": "RTT", "value": "100 ms" },
          { "label": "Doorvoer", "value": "0,12 Mbit/s" }
        ],
        "flows": [ "1", "ACK" ]
      },
      {
        "title": "De link ligt 99,9% van de tijd stil",
        "text": [
          "1.460 bytes op een link van 100 Mbit/s zetten kost zo'n 0,12 ms. Daarna ligt de link <b>stil</b> voor de rest van de round trip van 100 ms.",
          "De bottleneck is niet de link. Het is het wachten."
        ],
        "subs": { "snd": "wacht op ACK…" },
        "metrics": [
          { "label": "Link bezig", "value": "0,1%" },
          { "label": "Link stil", "value": "99,9%" }
        ],
        "flows": [ "2" ]
      },
      {
        "title": "Een window: veel segmenten onderweg",
        "text": [
          "Met een <b>sliding window</b> mag de zender meerdere onbevestigde segmenten tegelijk onderweg hebben. Met een window van 4 (speelgoed) vertrekken segmenten 1–4 direct na elkaar.",
          "De zender wacht alleen als alle 4 weg zijn en er nog geen is geACKt."
        ],
        "subs": { "snd": "4 onderweg" },
        "metrics": [
          { "label": "Onderweg", "value": "4 segmenten" }
        ],
        "flows": [ "1–4" ]
      },
      {
        "title": "Elke ACK schuift het window op",
        "text": [
          "ACK's voor 1 en 2 komen terug, dus het window <b>schuift</b> twee op: segmenten 5 en 6 mogen meteen vertrekken.",
          "Het window dekt altijd het oudste niet-geACKte segment plus de volgende paar."
        ],
        "subs": { "snd": "3–6 onderweg" },
        "flows": [ "ACK 1, 2", "5, 6" ]
      },
      {
        "title": "Maximumsnelheid: window ÷ RTT",
        "text": [
          "Per round trip gaat er hooguit één window weg, dus <b>doorvoer ≤ window ÷ RTT</b>. Een klassiek window van 64 KB over 100 ms geeft 640 KB/s, zo'n 5 Mbit/s.",
          "Dat is het plafond, zelfs op een link van 100 Mbit/s."
        ],
        "takeaway": "Doorvoer ≤ window ÷ RTT, wat de linksnelheid ook is.",
        "subs": { "snd": "window 64 KB" },
        "metrics": [
          { "label": "Window", "value": "64 KB" },
          { "label": "Doorvoer", "value": "~5 Mbit/s" }
        ],
        "flows": [ "64 KB", "ACK's" ]
      },
      {
        "title": "De link vullen vraagt een groter window",
        "text": [
          "Om 100 Mbit/s te vullen bij 100 ms RTT moet er 1,25 MB onderweg zijn. Het windowveld van TCP is 16 bits (max. 64 KB), dus de optie <b>window scale</b> vermenigvuldigt het, tot zo'n 1 GB.",
          "Moderne systemen zetten het standaard aan."
        ],
        "takeaway": "Window ≥ linksnelheid × RTT, anders wacht de link.",
        "subs": { "snd": "window 1,25 MB" },
        "metrics": [
          { "label": "Window", "value": "1,25 MB" },
          { "label": "Doorvoer", "value": "100 Mbit/s" }
        ],
        "flows": [ "1,25 MB", "ACK's" ]
      }
    ],
    "quiz": [
      {
        "q": "Een overdracht gebruikt een window van 32 KB over een pad met 200 ms RTT. Wat is ongeveer de topsnelheid?",
        "options": [
          "160 KB/s (zo'n 1,3 Mbit/s)",
          "32 KB/s",
          "6,4 MB/s",
          "Wat de linksnelheid ook is"
        ],
        "why": "Eén window per round trip: 32 KB ÷ 0,2 s = 160 KB/s, hoe snel de link ook is."
      },
      {
        "q": "Wat maakt stop-and-wait traag op een lang pad?",
        "options": [
          "Segmenten zijn te groot",
          "De zender staat na elk segment een volle RTT stil",
          "ACK's zijn groter dan data"
        ],
        "why": "Versturen duurt een fractie van een milliseconde; de rest van elke round trip gaat op aan wachten. Een window vult dat wachten met meer segmenten."
      }
    ]
  },
  "flow-control": {
    "title": "Flow control: overspoel de ontvanger niet",
    "summary": "Een snelle server stuurt een grote download naar een trage telefoonapp: de telefoon meldt hoeveel buffer hij vrij heeft, en bij nul stopt de server en gaat hij peilen.",
    "nodes": {
      "srv": { "label": "Server", "sub": "kan 50 MB/s sturen", "tag": "server" },
      "buf": { "label": "Ontvangstbuffer", "sub": "0 van 64 KB vol", "tag": "TCP" },
      "app": { "label": "Podcastapp", "sub": "leest traag" },
      "probe": { "label": "Window probe", "sub": "1 byte: \"nog steeds nul?\"" }
    },
    "edges": {
      "data": "data",
      "ack": "ACK",
      "read": "app leest"
    },
    "groups": {
      "ph": "Ana's telefoon"
    },
    "steps": [
      {
        "title": "Snelle zender, trage lezer",
        "text": [
          "Een server stuurt Ana's telefoon een podcast van 200 MB. Binnenkomende data wacht in de <b>ontvangstbuffer</b> van de telefoon tot de app hem leest.",
          "De app heeft het druk en leest maar 16 KB per keer. De buffer houdt 64 KB."
        ],
        "metrics": [
          { "label": "Buffer", "value": "64 KB" },
          { "label": "Vrij", "value": "64 KB" }
        ],
        "flows": [ "data", "16 KB" ]
      },
      {
        "title": "Elke ACK zegt hoeveel ruimte er over is",
        "text": [
          "Elke ACK draagt het <b>receive window</b> (rwnd): de vrije ruimte in de buffer. De zender heeft nooit meer onbevestigde data onderweg dan dat.",
          "Data stapelt zich op: 40 KB vol, dus rwnd = 24 KB."
        ],
        "subs": { "buf": "40 van 64 KB vol" },
        "labels": { "ack": "ACK, rwnd" },
        "metrics": [
          { "label": "Vrij", "value": "24 KB" }
        ],
        "flows": [ "data", "rwnd 24 KB" ]
      },
      {
        "title": "Buffer vol: rwnd = 0",
        "text": [
          "De buffer loopt vol. De telefoon ACKt met rwnd = 0, een <b>zero window</b>: \"stop, ik heb geen ruimte\".",
          "De server pauzeert. Er gaat niets verloren; de bytes wachten gewoon bij de zender."
        ],
        "subs": {
          "buf": "64 van 64 KB vol",
          "srv": "gepauzeerd"
        },
        "metrics": [
          { "label": "Vrij", "value": "0 KB" },
          { "label": "Sturen", "value": "gepauzeerd" }
        ],
        "flows": [ "rwnd 0" ]
      },
      {
        "title": "De app leest; het window gaat weer open",
        "text": [
          "De app leest 16 KB. De telefoon stuurt een <b>window update</b>: rwnd = 16 KB.",
          "De server stuurt precies 16 KB meer, niet sneller dan de app de buffer leegt."
        ],
        "subs": {
          "buf": "48 → 64 van 64 KB",
          "srv": "stuurt 16 KB"
        },
        "metrics": [
          { "label": "Vrij", "value": "16 KB → 0" }
        ],
        "flows": [ "16 KB", "rwnd 16 KB", "16 KB" ]
      },
      {
        "title": "Als de update kwijtraakt: peilen",
        "text": [
          "Als die window update kwijtraakte, konden beide kanten eeuwig wachten. Dus zolang rwnd 0 is, houdt de zender een timer bij en stuurt hij een piepkleine <b>window probe</b>; het antwoord draagt de huidige rwnd.",
          "Probes herhalen zich met steeds grotere tussenpozen tot het window opengaat."
        ],
        "takeaway": "Flow control: de ontvanger bepaalt het tempo door zijn vrije buffer te melden.",
        "subs": {
          "buf": "32 van 64 KB vol",
          "srv": "peilt"
        },
        "flows": [ "probe", "rwnd 32 KB" ]
      }
    ],
    "quiz": [
      {
        "q": "Een ontvanger meldt rwnd = 8 KB. De zender heeft 1 MB in de wachtrij en een snelle link. Hoeveel nieuwe data mag hij onderweg hebben?",
        "options": [ "1 MB", "8 KB", "64 KB", "Niets tot rwnd 0 is" ],
        "why": "De zender beperkt onbevestigde data tot het gemelde window van de ontvanger, wat hij ook in de wachtrij heeft."
      },
      {
        "q": "Waarom blijft een zender peilen als rwnd 0 is?",
        "options": [
          "Om de RTT te meten",
          "Omdat de update die het window heropent kwijt kan raken, en niets anders een antwoord zou uitlokken",
          "Om de ontvangstbuffer warm te houden"
        ],
        "why": "Een window update is een kale ACK zonder data, dus niemand stuurt hem opnieuw als hij kwijtraakt. Probes laten de ontvanger zijn huidige window herhalen."
      }
    ]
  }
});
