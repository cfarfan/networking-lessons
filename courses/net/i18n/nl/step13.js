// Nederlands: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "VPN-tunnels: een packet in een packet",
    "summary": "Ana bereikt de kantoorwiki vanuit een café: haar laptop pakt elk packet versleuteld in een UDP-packet naar de VPN-server van kantoor, die het binnen weer uitpakt.",
    "nodes": {
      "ana": { "label": "Ana's laptop", "sub": "tunnel-IP 10.0.200.5" },
      "cafe": { "label": "Café-wifi", "sub": "en het internet" },
      "vpn": { "label": "VPN-server", "sub": "203.0.113.30" },
      "wiki": { "label": "Kantoorwiki", "sub": "10.0.3.20" },
      "video": { "label": "video.example", "sub": "publieke site" }
    },
    "edges": {
      "a-c": "naar 10.0.3.20",
      "v-w": "binnenste packet"
    },
    "groups": {
      "office": "Kantoornetwerk 10.0.0.0/16"
    },
    "steps": [
      {
        "title": "Een privéadres vanuit een publiek café",
        "text": [
          "Ana werkt vanuit een café en heeft de kantoorwiki op 10.0.3.20 nodig. Dat is een <b>privéadres</b>: het betekent alleen iets binnen het kantoornetwerk.",
          "Zo verstuurd komt het packet nergens: geen router op het internet draagt verkeer voor 10.x-adressen."
        ],
        "flows": [ "→ 10.0.3.20" ],
        "callout": "café: geen route naar 10.0.0.0/16, weg"
      },
      {
        "title": "Inpakken: versleutel, stop het dan in een UDP-packet",
        "text": [
          "De VPN van de laptop, hier WireGuard, neemt het hele packet, versleutelt het en zet het als payload in een nieuw UDP-packet naar de VPN-server, 203.0.113.30 port 51820.",
          "Dat is een <b>tunnel</b>: een packet in een packet. Het inpakken kost 60 bytes per packet over IPv4."
        ],
        "labels": { "a-c": "UDP 51820" },
        "metrics": [
          { "label": "Overhead", "value": "+60 bytes" }
        ],
        "flows": [ "ingepakt", "ingepakt" ],
        "callout": "buiten: → 203.0.113.30 UDP · binnen: versleuteld"
      },
      {
        "title": "Wat het café kan zien",
        "text": [
          "Het cafénetwerk ziet alleen de buitenste header: UDP van Ana naar één server. Niet het adres van de wiki, niet de pagina's, zelfs niet dat het een wiki is.",
          "Het ziet nog wel <b>metadata</b>: wanneer Ana stuurt, hoeveel, en welke VPN-server ze gebruikt."
        ],
        "flows": [ "████", "████" ],
        "callout": "café ziet: UDP → 203.0.113.30 · 1.480 bytes · ████"
      },
      {
        "title": "Binnen uitpakken, op dezelfde manier terug",
        "text": [
          "De VPN-server checkt dat het packet van Ana's sleutel kwam, ontsleutelt het en stuurt het binnenste packet, 10.0.200.5 → 10.0.3.20, het kantoornetwerk op.",
          "Voor de wiki lijkt Ana op elke andere kantoormachine. Zijn antwoord wordt op de weg naar buiten weer <b>ingepakt</b>."
        ],
        "flows": [ "GET /wiki", "pagina", "ingepakt", "ingepakt" ]
      },
      {
        "title": "Alles maakt een haarspeldbocht via kantoor",
        "text": [
          "Met een full tunnel gaat zelfs Ana's video café → kantoor → videosite → kantoor → café. Die <b>haarspeldbocht</b> voegt de reis naar kantoor in beide richtingen toe.",
          "Een split tunnel stuurt alleen 10.0.0.0/16 door de VPN en laat de rest direct gaan. Dat is sneller, maar kantoor ziet of filtert dat verkeer dan niet meer."
        ],
        "takeaway": "Een VPN pakt elk packet versleuteld in een ander packet naar één server; buitenstaanders zien alleen de verpakking.",
        "metrics": [
          { "label": "Direct", "value": "20 ms" },
          { "label": "Via kantoor", "value": "65 ms" }
        ],
        "flows": [ "video", "video", "video" ]
      }
    ],
    "quiz": [
      {
        "q": "Ben gebruikt een full-tunnel-VPN vanuit een hotel. Wat kan het hotelnetwerk nog te weten komen?",
        "options": [
          "De websites die hij bezoekt",
          "Het adres van de VPN-server en hoeveel data hij stuurt",
          "Zijn wachtwoorden",
          "Helemaal niets"
        ],
        "why": "De buitenste header moet leesbaar zijn om bezorgd te worden, dus het adres van de VPN-server, de timing en de groottes zijn zichtbaar; de binnenste packets zijn versleuteld."
      },
      {
        "q": "Waarom zet de VPN-server, en niet de laptop, Ana's packet op het kantoornetwerk?",
        "options": [
          "Omdat hij binnen het kantoornetwerk staat, waar 10.x-adressen bereikbaar zijn",
          "Omdat UDP maar één hop kan reizen",
          "Omdat het café TCP blokkeert",
          "Omdat de wiki alleen versleutelde packets accepteert"
        ],
        "why": "Private 10.x-adressen zijn alleen van binnenuit bereikbaar. De tunnel brengt het packet naar een machine die binnen staat, die het uitpakt en doorstuurt."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnets: mesh-VPN's",
    "summary": "Ana's laptop, haar NAS thuis achter carrier-grade NAT en haar telefoon op 4G komen in één privénetwerk: een coördinatieserver deelt sleutels uit, en apparaten verbinden direct, of via een relay als het moet.",
    "nodes": {
      "coord": { "label": "Coördinatieserver", "sub": "sleutels en adressen" },
      "laptop": { "label": "Ana's laptop", "sub": "100.64.0.1 · café" },
      "nas": { "label": "NAS thuis", "sub": "100.64.0.2 · CGNAT" },
      "phone": { "label": "Ana's telefoon", "sub": "100.64.0.3 · op 4G" },
      "relay": { "label": "Relay", "sub": "kan packets niet lezen" }
    },
    "edges": {
      "c-l": "sleutels",
      "c-n": "sleutels",
      "l-n": "direct UDP",
      "p-r": "versleuteld",
      "r-n": "versleuteld"
    },
    "steps": [
      {
        "title": "Eén server deelt sleutels uit, geen verkeer",
        "text": [
          "Ana installeert dezelfde client op drie apparaten. Elk logt in bij een <b>coördinatieserver</b>, die het een privéadres geeft zoals 100.64.0.2 en de publieke sleutels van de anderen.",
          "Meer doet hij niet. Hij draagt de data zelf nooit."
        ],
        "metrics": [
          { "label": "Apparaten", "value": "3" }
        ],
        "flows": [ "sleutels", "sleutels", "sleutels" ]
      },
      {
        "title": "Leer je buitenadres",
        "text": [
          "De NAS zit achter twee lagen NAT: haar router en de <b>CGNAT</b> van de provider. Niemand buiten kan er een verbinding mee openen.",
          "Dus vraagt elk apparaat een STUN-server \"als welk adres zie je mij?\" en meldt dat endpoint aan de coördinatieserver, die het met de anderen deelt."
        ],
        "labels": {
          "c-l": "endpoints",
          "c-n": "endpoints"
        },
        "flows": [ "mijn endpoint", "NAS op 203.0.113.50:62001" ],
        "callout": "van buiten gezien als 203.0.113.50:62001"
      },
      {
        "title": "Hole punching: allebei tegelijk kloppen",
        "text": [
          "Laptop en NAS sturen op hetzelfde moment UDP-packets naar elkaars endpoint. Elke NAT ziet een uitgaand packet en laat daarom het passende antwoord binnen.",
          "Deze <b>hole punching</b> opent een direct pad. Er zijn geen ports met de hand opengezet."
        ],
        "metrics": [
          { "label": "Pad", "value": "direct" },
          { "label": "Round trip", "value": "12 ms" }
        ],
        "flows": [ "klop", "klop", "hallo" ]
      },
      {
        "title": "Namen werken, en alleen de uiteinden kunnen lezen",
        "text": [
          "Ana opent <code>http://nas</code>. De client lost namen binnen het tailnet op, dus \"nas\" betekent 100.64.0.2, waar ze ook is.",
          "Packets zijn met WireGuard <b>end-to-end</b> versleuteld, van laptop tot NAS. De coördinatieserver ziet ze nooit, en zou ze niet kunnen lezen als hij ze wel zag."
        ],
        "labels": { "l-n": "WireGuard" },
        "flows": [ "GET /photos", "foto's" ],
        "callout": "ziet sleutels en endpoints, nooit je bestanden"
      },
      {
        "title": "Als punchen faalt: relay",
        "text": [
          "Het 4G-netwerk van de telefoon geeft elke nieuwe bestemming een andere buitenport, dus het kloppen valt nooit samen en het gat kan niet geponst worden.",
          "De client valt terug op een <b>relay</b>. Die stuurt de nog steeds versleutelde packets door: trager, maar het werkt altijd."
        ],
        "takeaway": "Een tailnet: centrale sleutels, directe versleutelde paden door NAT, alleen een relay als het nodig is.",
        "metrics": [
          { "label": "Direct", "value": "12 ms" },
          { "label": "Via relay", "value": "45 ms" }
        ],
        "flows": [ "verzegeld", "verzegeld" ]
      }
    ],
    "quiz": [
      {
        "q": "In een tailnet kopieert Ben een bestand van 2 GB van zijn laptop naar zijn NAS. Waar gaat de data van het bestand langs?",
        "options": [
          "Via de coördinatieserver",
          "Direct tussen de twee apparaten, of via een relay als NAT traversal faalt",
          "Via de CGNAT van de provider, ontsleuteld",
          "Via een STUN-server"
        ],
        "why": "De coördinatieserver wisselt alleen sleutels en endpoints uit. Data gaat peer-to-peer, versleuteld, met als terugval een relay die het niet kan lezen."
      },
      {
        "q": "Waarom sturen beide peers tijdens hole punching tegelijk packets?",
        "options": [
          "Om de bandbreedte te verdubbelen",
          "Omdat elke NAT alleen antwoorden binnenlaat op verkeer dat eerst naar buiten ging",
          "Om aanvallers in verwarring te brengen",
          "Omdat UDP een three-way handshake nodig heeft"
        ],
        "why": "Een NAT gooit ongevraagde inkomende packets weg. Eerst naar buiten sturen laat het packet van de andere kant op een antwoord lijken, dus het mag erin."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxies",
    "summary": "Een kantoor van 200 mensen stuurt zijn webverkeer via één proxy die cachet, filtert, HTTPS tunnelt met CONNECT, en HTTPS alleen kan lezen als elke laptop de eigen CA van kantoor vertrouwt.",
    "nodes": {
      "staff": { "label": "Personeel", "sub": "200 mensen" },
      "proxy": { "label": "Forward proxy", "sub": "werkt voor personeel" },
      "news": { "label": "news.example", "sub": "gewoon HTTP" },
      "shop": { "label": "shop.example", "sub": "HTTPS" },
      "games": { "label": "games.example", "sub": "geblokkeerd" },
      "ca": { "label": "Kantoor-CA", "sub": "op alle laptops" },
      "git": { "label": "git.example", "sub": "SSH op port 22" }
    },
    "edges": {
      "s-p": "webverkeer",
      "p-n": "GET",
      "p-s": "TCP-tunnel",
      "p-g": "geblokkeerd",
      "ca-p": "tekent nepcerts",
      "p-t": "SOCKS5"
    },
    "steps": [
      {
        "title": "Eén machine haalt op voor iedereen",
        "text": [
          "Elke browser op kantoor is ingesteld om zijn requests naar één <b>forward proxy</b> te sturen. De proxy haalt de pagina op en geeft hem terug.",
          "Hij werkt voor de clients: news.example ziet het adres van de proxy, nooit de 200 mensen erachter."
        ],
        "metrics": [
          { "label": "Personeel", "value": "200" },
          { "label": "Adressen gezien door sites", "value": "1" }
        ],
        "flows": [ "GET news", "GET", "pagina", "pagina" ]
      },
      {
        "title": "Cache: één keer downloaden, 200 keer serveren",
        "text": [
          "Maandagochtend willen alle 200 laptops dezelfde update van 80 MB. De proxy downloadt hem één keer en houdt een kopie: een <b>cache</b>.",
          "De andere 199 requests worden snel vanaf kantoor bediend, zonder de internetlijn aan te raken."
        ],
        "subs": { "proxy": "cache: update.bin" },
        "metrics": [
          { "label": "Internetverkeer", "value": "80 MB, geen 16 GB" }
        ],
        "flows": [ "80 MB, één keer", "uit cache" ]
      },
      {
        "title": "Filteren: sommige sites zijn verboden",
        "text": [
          "Het kantoorbeleid blokkeert gamesites. Een request voor games.example verlaat het gebouw nooit; de proxy antwoordt zelf <b>403 Forbidden</b>.",
          "Hij kan ook loggen wie wat vroeg, wat een deel is van waarom bedrijven er een draaien."
        ],
        "subs": { "proxy": "filter + cache" },
        "flows": [ "GET games", "403" ]
      },
      {
        "title": "HTTPS: CONNECT opent een blinde tunnel",
        "text": [
          "Voor https://shop.example stuurt de browser <code>CONNECT shop.example:443</code>. De proxy opent een TCP-verbinding en kopieert vanaf dan alleen bytes heen en weer.",
          "TLS draait in die <b>tunnel</b>, end-to-end. De proxy kent de hostnaam, maar niet de pagina's, de winkelwagen of het wachtwoord."
        ],
        "flows": [ "CONNECT :443", "TCP open", "TLS-bytes", "TLS-bytes" ],
        "callout": "ziet: shop.example:443 · niet: /cart, wachtwoorden"
      },
      {
        "title": "HTTPS lezen vraagt de eigen CA van kantoor",
        "text": [
          "Om HTTPS te inspecteren moet de proxy TLS zelf afsluiten en de laptop een zelfgemaakt certificaat voor shop.example laten zien.",
          "Dat werkt alleen omdat IT een <b>kantoor-CA</b> op elke laptop installeerde, zodat de vervalsing vertrouwd wordt. Apps die hun certificaten pinnen weigeren het."
        ],
        "subs": { "proxy": "leest HTTPS" },
        "labels": { "p-s": "tweede TLS" },
        "flows": [ "cert voor shop", "TLS naar proxy", "nieuwe TLS" ],
        "callout": "uitgever certificaat: Kantoor-CA"
      },
      {
        "title": "SOCKS: een proxy voor elke TCP",
        "text": [
          "HTTP-proxies begrijpen webrequests. Een <b>SOCKS5</b>-proxy werkt een niveau lager: de client noemt een host en port, en SOCKS stuurt elke TCP-verbinding daarheen door.",
          "Dus Ben's <code>git push</code> via SSH naar git.example op port 22 kan dezelfde uitgang gebruiken."
        ],
        "takeaway": "Een forward proxy werkt voor clients: hij cachet, filtert en tunnelt, en kijkt alleen in HTTPS als je zijn CA vertrouwt.",
        "subs": { "proxy": "werkt voor personeel" },
        "labels": {
          "s-p": "SOCKS5",
          "p-s": "TCP-tunnel"
        },
        "flows": [ "SOCKS5: git.example:22", "SSH-bytes" ]
      }
    ],
    "quiz": [
      {
        "q": "Wat kan een kantoorproxy met CONNECT (zonder TLS-interceptie) loggen als Ana https://bank.example/accounts bezoekt?",
        "options": [
          "De volledige URL /accounts",
          "Alleen dat ze verbond met bank.example op port 443, en hoeveel data er ging",
          "Haar rekeningsaldo",
          "Niets, zelfs de hostnaam niet"
        ],
        "why": "CONNECT noemt de host en port, daarna verbergt TLS alles in de tunnel: pad, headers en inhoud."
      },
      {
        "q": "Een bedrijfsproxy leest het HTTPS-verkeer van werknemers zonder browserwaarschuwingen. Wat moet er waar zijn?",
        "options": [
          "De proxy heeft de private keys van de sites",
          "De eigen CA van het bedrijf wordt vertrouwd op de laptops",
          "De sites gebruiken HTTP/1.1",
          "De proxy gebruikt SOCKS5"
        ],
        "why": "De proxy vervalst certificaten ter plekke; browsers accepteren ze alleen omdat de bedrijfs-CA als vertrouwd is geïnstalleerd."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxies",
    "summary": "shop.example draait een webapp, een API en een admin-app achter één publiek adres: een reverse proxy sluit TLS af, routeert op host en pad, cachet, begrenst het tempo en vertelt de apps wie de client echt is.",
    "nodes": {
      "ana": { "label": "Ana's browser", "sub": "198.51.100.7" },
      "mallory": { "label": "Mallory", "sub": "900 requests/s", "tag": "aanvaller" },
      "rp": { "label": "Reverse proxy", "sub": "203.0.113.10" },
      "web": { "label": "Webapp", "sub": "10.0.1.11" },
      "api": { "label": "API-service", "sub": "10.0.1.12" },
      "admin": { "label": "Admin-app", "sub": "10.0.1.13" }
    },
    "edges": {
      "a-r": "HTTPS",
      "m-r": "flood",
      "r-w": "/",
      "r-a": "/api",
      "r-d": "admin.shop.example"
    },
    "steps": [
      {
        "title": "Eén publiek adres, veel apps",
        "text": [
          "shop.example is drie apps op private 10.0.1.x-adressen. Het internet ziet er maar één: 203.0.113.10, een <b>reverse proxy</b>.",
          "Een forward proxy werkt voor clients; deze werkt voor de servers. Ana praat ermee en komt nooit te weten wat erachter zit."
        ],
        "metrics": [
          { "label": "Publieke IP's", "value": "1" },
          { "label": "Apps erachter", "value": "3" }
        ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TLS eindigt bij de proxy",
        "text": [
          "Het certificaat en de private key voor shop.example staan op de proxy. Hij doet de TLS-handshake met Ana en ontsleutelt het request: hij <b>termineert TLS</b>.",
          "De apps hoeven niet meer elk certificaten te beheren; binnen kan de proxy gewoon HTTP spreken of een nieuwe TLS-verbinding openen."
        ],
        "flows": [ "TLS hello", "certificaat" ],
        "callout": "cert: shop.example, *.shop.example"
      },
      {
        "title": "Routeren op host en pad",
        "text": [
          "Nu kan de proxy het request lezen, dus kiest hij de app. <code>/api/cart</code> gaat naar de API, al het andere onder <code>/</code> naar de webapp.",
          "Requests met <b>Host</b>: admin.shop.example gaan naar de admin-app, en alleen vanaf kantooradressen."
        ],
        "flows": [ "GET /", "GET /api/cart", "Host: admin" ]
      },
      {
        "title": "Cachen, comprimeren, tempo begrenzen",
        "text": [
          "De proxy beantwoordt het logo uit zijn cache en gzipt pagina's, van 120 KB naar 30 KB. En hij dwingt een <b>rate limit</b> af van 50 requests per seconde per adres.",
          "Mallory stuurt er 900 per seconde. Boven de grens krijgt ze <code>429 Too Many Requests</code> en de apps zien haar verkeer nooit."
        ],
        "metrics": [
          { "label": "Paginagrootte", "value": "120 → 30 KB" },
          { "label": "Limiet", "value": "50 / s per IP" }
        ],
        "flows": [ "logo (cache)", "flood", "429" ]
      },
      {
        "title": "Vertel de app wie de client is",
        "text": [
          "Elk request bereikt de API nu vanaf het adres van de proxy, dus de app zou de proxy loggen, niet Ana. De proxy voegt <b>X-Forwarded-For</b> toe: 198.51.100.7 (of de standaard <code>Forwarded</code>-header).",
          "Dezelfde doos kan requests over veel kopieën van elke app spreiden: zie <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">De load verdelen</a> in System Design."
        ],
        "takeaway": "Een reverse proxy werkt voor servers: één adres, TLS, routing, caching en limieten op één plek.",
        "flows": [ "GET /api/cart", "+ X-Forwarded-For" ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Een app achter een reverse proxy logt elke bezoeker als 10.0.0.2. Wat is de gebruikelijke oplossing?",
        "options": [
          "Geef elke app een eigen publiek IP",
          "Lees het clientadres uit de X-Forwarded-For- (of Forwarded-)header die de proxy toevoegt",
          "Zet TLS uit op de proxy",
          "Gebruik in plaats daarvan een forward proxy"
        ],
        "why": "De TCP-verbinding van de app komt van de proxy. De proxy zet het echte clientadres in een header die de app kan vertrouwen, zolang alleen de proxy de app kan bereiken."
      },
      {
        "q": "Welke taak past bij een reverse proxy en niet bij een forward proxy?",
        "options": [
          "Werknemers weghouden van gamesites",
          "/api naar de ene service routeren en / naar een andere",
          "Software-updates cachen voor een kantoor",
          "Verbergen welke websites een laptop bezoekt"
        ],
        "why": "Een reverse proxy staat vóór servers en beslist welke ervan een request afhandelt. De andere zijn taken aan de clientkant."
      }
    ]
  }
});
