// Nederlands: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC vs REST, en wat het netwerk toevoegt",
    "summary": "Een checkoutservice belast een kaart via de paymentsservice; een verloren antwoord en een blinde retry belasten de klant twee keer, tot een idempotency key retries veilig maakt.",
    "nodes": {
      "style": { "label": "RPC: payments.Charge(881, 40)", "sub": "REST: POST /charges {order: 881}" },
      "checkout": { "label": "Checkoutservice", "sub": "bestelling 881 · $40" },
      "pay": { "label": "Paymentsservice", "sub": "belast kaarten" },
      "db": { "label": "Tabel charges", "sub": "leeg" }
    },
    "edges": {
      "c-p": "Charge",
      "p-c": "resultaat",
      "p-d": "insert"
    },
    "steps": [
      {
        "title": "Een call die lokaal lijkt",
        "text": [
          "Checkout moet $40 afschrijven voor bestelling 881. Met <b>RPC</b> (remote procedure call) staat er in de code <code>payments.Charge(881, 40)</code>, alsof de functie in hetzelfde programma woont.",
          "REST zegt hetzelfde als resource: <code>POST /charges</code>. Hoe dan ook gaat het request over een netwerk."
        ],
        "metrics": [
          { "label": "Lokale call", "value": "~50 ns" },
          { "label": "Netwerkcall", "value": "~2 ms" }
        ],
        "flows": [ "Charge", "ok" ]
      },
      {
        "title": "Het antwoord raakt kwijt",
        "text": [
          "Deze keer belast payments de kaart en slaat het op, maar het antwoord raakt onderweg terug kwijt. Na zijn <b>timeout</b> van 2 s geeft checkout het wachten op.",
          "Is het request kwijt, is payments traag, of verdween het antwoord? Vanuit checkout zien die drie er precies hetzelfde uit."
        ],
        "subs": { "db": "bestelling 881: $40" },
        "metrics": [
          { "label": "Timeout", "value": "2 s" }
        ],
        "flows": [ "Charge", "$40", "ok (kwijt)" ],
        "callout": "timeout na 2 s: afgeschreven of niet?"
      },
      {
        "title": "Een blinde retry schrijft twee keer af",
        "text": [
          "Checkout probeert dezelfde call opnieuw. Payments kan niet weten dat het een herhaling is, dus belast hij de kaart nog een keer.",
          "Een lokale functie draait één keer; een remote functie kan <b>nul, één of twee keer</b> draaien. De klant betaalt nu $80."
        ],
        "subs": { "db": "bestelling 881: $40, $40" },
        "metrics": [
          { "label": "Afgeschreven", "value": "$80" }
        ],
        "flows": [ "retry", "nog eens $40", "ok" ]
      },
      {
        "title": "Een idempotency key maakt de retry veilig",
        "text": [
          "Nu verzint checkout een unieke <b>idempotency key</b>, 7f3c, één keer per bestelling, en stuurt die mee bij elke poging.",
          "Payments bewaart de key met het resultaat. Als de retry weer met 7f3c binnenkomt, geeft hij het bewaarde resultaat terug en schrijft niets af."
        ],
        "subs": { "db": "7f3c → bestelling 881: $40" },
        "labels": { "c-p": "Charge + key" },
        "metrics": [
          { "label": "Afgeschreven", "value": "$40" }
        ],
        "flows": [ "retry · key 7f3c", "7f3c gezien?", "zelfde resultaat" ]
      },
      {
        "title": "Retry met backoff, binnen een budget",
        "text": [
          "Retries moeten elke keer langer wachten, zo'n 100 ms, 200 ms, dan 400 ms met wat willekeur, en stoppen na 3 retries. Dat is <b>backoff</b>.",
          "Het geeft een worstelende service ruimte om te herstellen in plaats van erop te blijven hameren."
        ],
        "takeaway": "Een remote call kan een timeout krijgen, halverwege falen of twee keer draaien: stel timeouts in, retry met backoff en maak retries idempotent.",
        "metrics": [
          { "label": "Backoff", "value": "100 → 200 → 400 ms" },
          { "label": "Max. retries", "value": "3" }
        ],
        "flows": [ "poging 1", "poging 2 (+100 ms)", "ok" ]
      }
    ],
    "quiz": [
      {
        "q": "Een call naar \"verzendlabel sturen\" krijgt een timeout. Wat weet de aanroeper echt?",
        "options": [
          "Het label is niet verstuurd",
          "Het label is verstuurd",
          "Niets zeker: het kan wel of niet gedraaid hebben",
          "Het netwerk ligt plat"
        ],
        "why": "Een timeout zegt alleen dat er niet op tijd een antwoord kwam. Het request kan kwijt zijn, nog lopen, of klaar zijn met een verloren antwoord."
      },
      {
        "q": "Welk request kun je zonder idempotency key veilig blind opnieuw proberen?",
        "options": [
          "POST /charges ($40 afschrijven)",
          "GET /orders/881",
          "POST /emails (een bon sturen)",
          "POST /transfers ($100 naar Ben)"
        ],
        "why": "Een bestelling lezen verandert niets, dus twee keer draaien is onschuldig. Afschrijvingen, e-mails en overboekingen herhalen hun effect bij elke run."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Een orderservice roept inventory aan, die pricing aanroept: één .proto-contract, gegenereerde code, compacte binaire berichten over HTTP/2, en een deadline van 300 ms die met de call meereist.",
    "nodes": {
      "proto": { "label": "inventory.proto", "sub": "service Inventory { rpc Reserve }", "tag": "contract" },
      "order": { "label": "Orderservice", "sub": "geschreven in Go" },
      "inv": { "label": "Inventory", "sub": "geschreven in Java" },
      "price": { "label": "Pricing", "sub": "geschreven in Python" },
      "shapes": { "label": "unary · server stream", "sub": "client stream · bidi stream" },
      "browser": { "label": "Ana's browser", "sub": "shop.example" },
      "proxy": { "label": "gRPC-Web-proxy", "sub": "vertaalt voor browsers" }
    },
    "edges": {
      "pr-o": "client stub",
      "pr-i": "servercode",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "Begin bij het contract",
        "text": [
          "De teams schrijven één <b>.proto-bestand</b>: de Inventory-service, zijn methode <code>Reserve</code>, en de precieze velden van request en antwoord.",
          "Een compiler, <code>protoc</code>, genereert een client stub in Go en een serverskelet in Java. Niemand schrijft de netwerkcode met de hand."
        ],
        "metrics": [
          { "label": "Talen", "value": "Go, Java, Python" }
        ],
        "flows": [ "genereer", "genereer" ]
      },
      {
        "title": "Een unary call: binair over HTTP/2",
        "text": [
          "Order roept <code>Reserve(sku \"A-42\", qty 2)</code> aan. Het request wordt gecodeerd als <b>Protobuf</b>: 8 bytes, waar dezelfde JSON 22 zou zijn.",
          "Het reist als één stream op een langlevende HTTP/2-verbinding, dus honderden calls delen die verbinding tegelijk."
        ],
        "metrics": [
          { "label": "Protobuf", "value": "8 bytes" },
          { "label": "JSON", "value": "22 bytes" }
        ],
        "flows": [ "Reserve", "antwoord" ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 bytes)"
      },
      {
        "title": "Vier vormen van calls",
        "text": [
          "Niet elke call is één request, één antwoord. Pricing biedt <code>WatchPrice</code>, een <b>server stream</b>: één request, dan een nieuw bericht bij elke prijswijziging.",
          "gRPC heeft ook client streams (veel berichten heen, één antwoord) en bidirectionele streams, allemaal op dezelfde HTTP/2-verbinding."
        ],
        "labels": { "i-p": "WatchPrice" },
        "flows": [ "WatchPrice", "$19,90", "$18,50" ]
      },
      {
        "title": "De deadline reist met de call mee",
        "text": [
          "Order geeft de hele keten een <b>deadline</b> van 300 ms. Inventory besteedt 120 ms en roept dan pricing aan met alleen de 180 ms die over zijn.",
          "Pricing is vandaag traag. Op 300 ms krijgt elke hop DEADLINE_EXCEEDED en stopt met werken aan een antwoord waar niemand meer op wacht."
        ],
        "subs": { "price": "traag: 250 ms" },
        "labels": { "i-p": "GetPrice" },
        "metrics": [
          { "label": "Deadline", "value": "300 ms" },
          { "label": "Over voor pricing", "value": "180 ms" }
        ],
        "flows": [ "300 ms", "nog 180 ms", "DEADLINE_EXCEEDED", "DEADLINE_EXCEEDED" ]
      },
      {
        "title": "Browsers hebben een vertaler nodig",
        "text": [
          "Browsercode kan HTTP/2-frames en trailers niet aansturen zoals gRPC dat nodig heeft. Dus spreekt Ana's browser <b>gRPC-Web</b> met een proxy, die het omzet in echte gRPC.",
          "gRPC-Web heeft geen client streams of streams in twee richtingen; voor een browserkanaal in twee richtingen blijven WebSockets de gebruikelijke keuze."
        ],
        "takeaway": "gRPC: een .proto-contract, gegenereerde code, binaire berichten op HTTP/2, deadlines die doorgegeven worden.",
        "flows": [ "gRPC-Web", "gRPC", "antwoord" ]
      }
    ],
    "quiz": [
      {
        "q": "Een gateway roept service A aan met een deadline van 500 ms. A werkt 350 ms en roept dan B aan. Hoe lang mag B erover doen voor de deadline verstrijkt?",
        "options": [
          "500 ms",
          "Zo'n 150 ms",
          "350 ms",
          "Onbeperkt: B heeft een eigen deadline"
        ],
        "why": "De deadline is een tijdstip dat de hele keten deelt. Als B wordt aangeroepen is er nog maar 150 ms over."
      },
      {
        "q": "Waarom gebruikt een webpagina gRPC-Web via een proxy in plaats van rechtstreeks een gRPC-server aan te roepen?",
        "options": [
          "Browsers kunnen geen binaire data sturen",
          "Browser-API's geven niet de low-level HTTP/2-controle (frames, trailers) die gRPC nodig heeft",
          "gRPC werkt alleen over UDP",
          "Protobuf kan niet in JavaScript geparsed worden"
        ],
        "why": "fetch en XHR verbergen HTTP/2-framing en trailers. De proxy slaat een brug van een browservriendelijk formaat naar native gRPC."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Schema's die evolueren: Protobuf vs Thrift",
    "summary": "Tijdens een rolling deploy wisselen v1 en v2 van twee services orderberichten uit; genummerde velden laten oude en nieuwe code elkaar lezen, tot iemand een nummer hergebruikt.",
    "nodes": {
      "schema": { "label": "order.proto", "sub": "id = 1 · qty = 2", "tag": "schema" },
      "cart": { "label": "Cartservice", "sub": "v1" },
      "ship": { "label": "Shipping", "sub": "v1" },
      "cartOld": { "label": "Cartservice", "sub": "v1, oude instance" },
      "shipNew": { "label": "Shipping", "sub": "v2, net gedeployd" },
      "thrift": { "label": "Thrift: 1: string id", "sub": "kies encoding en transport los" }
    },
    "edges": {
      "c-s": "Orderbericht",
      "o-n": "Order (v1)"
    },
    "steps": [
      {
        "title": "Over de draad gaan nummers, geen namen",
        "text": [
          "Cart stuurt Shipping een bestelling. Het schema, geschreven in een <b>IDL</b> (interface definition language), geeft elk veld een nummer: id = 1, qty = 2.",
          "Die nummers, niet de namen, gaan met elke waarde over de draad. Dat kleine detail is wat een schema veilig laat veranderen."
        ],
        "flows": [ "1:\"881\" 2:3" ],
        "callout": "veld 1 = id \"881\", veld 2 = qty 3"
      },
      {
        "title": "Nieuwe schrijver, oude lezer: sla over wat je niet kent",
        "text": [
          "De rolling deploy bereikt eerst Cart. v2 voegt <code>gift_note = 3</code> toe en stuurt het.",
          "Shipping is nog v1 en heeft nooit van veld 3 gehoord. Elk veld draagt zijn type en lengte, dus v1 slaat het gewoon over: een <b>onbekend veld</b>, geen fout."
        ],
        "subs": {
          "schema": "id = 1 · qty = 2 · gift_note = 3",
          "cart": "v2"
        },
        "metrics": [
          { "label": "v2 → v1", "value": "werkt" }
        ],
        "flows": [ "1 · 2 · 3:\"Happy b-day\"" ],
        "callout": "veld 3? onbekend: sla 13 bytes over"
      },
      {
        "title": "Oude schrijver, nieuwe lezer: gebruik de default",
        "text": [
          "Ondertussen stuurt een Cart-instance die nog niet is bijgewerkt een v1-bestelling naar de nieuwe Shipping v2.",
          "Veld 3 ontbreekt, dus v2 leest de <b>default</b>, een lege cadeaunotitie. Beide richtingen werken, dus de twee versies kunnen de hele deploy naast elkaar draaien."
        ],
        "metrics": [
          { "label": "v2 → v1", "value": "werkt" },
          { "label": "v1 → v2", "value": "werkt" }
        ],
        "flows": [ "1 · 2" ],
        "callout": "gift_note ontbreekt → \"\""
      },
      {
        "title": "Hergebruik nooit een nummer",
        "text": [
          "Later verwijdert iemand qty en geeft het nummer 2 aan een nieuw tekstveld, coupon. De oude Shipping denkt nog dat veld 2 qty is.",
          "Nu komt \"SAVE10\" binnen waar een getal hoort: het parsen faalt of de data is ongemerkt fout. De oplossing is <code>reserved 2;</code> en een vers nummer, <b>coupon = 4</b>."
        ],
        "subs": { "schema": "id = 1 · coupon = 2 (hergebruikt!)" },
        "metrics": [
          { "label": "Hergebruikt nummer", "value": "kapot" }
        ],
        "flows": [ "2:\"SAVE10\"" ],
        "callout": "veld 2 hoort qty te zijn: verkeerd type"
      },
      {
        "title": "Thrift: dezelfde regels, meer knoppen",
        "text": [
          "Apache Thrift gebruikt hetzelfde idee: <code>1: string id</code>, <code>2: i32 qty</code>. Voeg vrij velden toe, hernummer of hergebruik nooit.",
          "Het verschil: bij Thrift kies je de <b>encoding</b> (binary, compact, JSON) en het transport los van elkaar. Protobuf heeft één binair formaat, meestal gedragen door gRPC."
        ],
        "takeaway": "Genummerde velden laten oude en nieuwe code praten: voeg velden toe, hergebruik of hernummer ze nooit.",
        "subs": { "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4" },
        "labels": { "c-s": "Thrift compact" },
        "flows": [ "compact" ]
      }
    ],
    "quiz": [
      {
        "q": "Veld 5 \"discount\" is niet meer nodig. Wat is de veilige wijziging in het schema?",
        "options": [
          "Verwijder het en geef nummer 5 aan het volgende nieuwe veld",
          "Verwijder het en markeer 5 als reserved",
          "Hernummer de latere velden om het gat te dichten",
          "Hernoem het en gebruik nummer 5 voor een nieuwe betekenis"
        ],
        "why": "Oude code die nog draait kan veld 5 sturen of verwachten. Het reserveren voorkomt dat iemand het nummer een nieuwe betekenis geeft."
      },
      {
        "q": "Een v1-service ontvangt een bericht met veld 9, toegevoegd in v2. Wat gebeurt er?",
        "options": [
          "Parsen faalt met een fout",
          "v1 slaat veld 9 over en leest de rest",
          "v1 leest veld 9 als zijn laatste bekende veld",
          "De zender wordt gevraagd opnieuw te sturen in v1-formaat"
        ],
        "why": "Elk veld draagt zijn nummer en wire type, dus een lezer weet hoe lang een onbekend veld is en springt eroverheen."
      }
    ]
  }
});
