// Italiano: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "Tunnel VPN: un pacchetto dentro un pacchetto",
    "summary": "Ana raggiunge la wiki dell'ufficio da un bar: il suo laptop avvolge ogni pacchetto, cifrato, dentro un pacchetto UDP verso il server VPN dell'ufficio, che lo scarta all'interno.",
    "nodes": {
      "ana": { "label": "Laptop di Ana", "sub": "IP del tunnel 10.0.200.5" },
      "cafe": { "label": "Wi-Fi del bar", "sub": "e internet" },
      "vpn": { "label": "Server VPN", "sub": "203.0.113.30" },
      "wiki": { "label": "Wiki dell'ufficio", "sub": "10.0.3.20" },
      "video": { "label": "video.example", "sub": "sito pubblico" }
    },
    "edges": {
      "a-c": "a 10.0.3.20",
      "v-w": "pacchetto interno"
    },
    "groups": {
      "office": "Rete dell'ufficio 10.0.0.0/16"
    },
    "steps": [
      {
        "title": "Un indirizzo privato da un bar pubblico",
        "text": [
          "Ana lavora da un bar e ha bisogno della wiki dell'ufficio a 10.0.3.20. È un <b>indirizzo privato</b>: ha senso solo dentro la rete dell'ufficio.",
          "Inviato così com'è, il pacchetto non va da nessuna parte: nessun router su internet trasporta traffico per indirizzi 10.x."
        ],
        "flows": [ "→ 10.0.3.20" ],
        "callout": "bar: nessuna rotta per 10.0.0.0/16, scartato"
      },
      {
        "title": "Avvolgilo: cifra, poi mettilo in un pacchetto UDP",
        "text": [
          "La VPN del laptop, qui WireGuard, prende tutto il pacchetto, lo cifra e lo mette come payload di un nuovo pacchetto UDP verso il server VPN, 203.0.113.30 porta 51820.",
          "Questo è un <b>tunnel</b>: un pacchetto dentro un pacchetto. L'involucro costa 60 byte per pacchetto su IPv4."
        ],
        "labels": { "a-c": "UDP 51820" },
        "metrics": [ { "label": "Overhead", "value": "+60 byte" } ],
        "flows": [ "avvolto", "avvolto" ],
        "callout": "esterno: → 203.0.113.30 UDP · interno: cifrato"
      },
      {
        "title": "Cosa può vedere il bar",
        "text": [
          "La rete del bar vede solo l'header esterno: UDP da Ana verso un server. Non l'indirizzo della wiki, non le pagine, nemmeno che si tratta di una wiki.",
          "Può comunque vedere i <b>metadati</b>: quando Ana invia, quanto, e quale server VPN usa."
        ],
        "flows": [ "████", "████" ],
        "callout": "il bar vede: UDP → 203.0.113.30 · 1.480 byte · ████"
      },
      {
        "title": "Scarta dentro, rispondi allo stesso modo",
        "text": [
          "Il server VPN verifica che il pacchetto arrivi dalla chiave di Ana, lo decifra, e inoltra il pacchetto interno, 10.0.200.5 → 10.0.3.20, sulla rete dell'ufficio.",
          "Per la wiki, Ana sembra una macchina qualsiasi dell'ufficio. La sua risposta viene di nuovo <b>incapsulata</b> all'uscita."
        ],
        "flows": [ "GET /wiki", "pagina", "avvolto", "avvolto" ]
      },
      {
        "title": "Tutto fa il giro dall'ufficio",
        "text": [
          "Con un full tunnel, anche il video di Ana va bar → ufficio → sito video → ufficio → bar. Questo <b>hairpin</b> aggiunge il viaggio fino all'ufficio in entrambe le direzioni.",
          "Uno split tunnel manda nella VPN solo 10.0.0.0/16 e lascia andare diretto il resto. È più veloce, ma l'ufficio non vede né filtra più quel traffico."
        ],
        "takeaway": "Una VPN avvolge ogni pacchetto, cifrato, dentro un altro pacchetto verso un server; chi sta fuori vede solo l'involucro.",
        "metrics": [
          { "label": "Diretto", "value": "20 ms" },
          { "label": "Via ufficio", "value": "65 ms" }
        ],
        "flows": [ "video", "video", "video" ]
      }
    ],
    "quiz": [
      {
        "q": "Ben usa una VPN full tunnel da un hotel. Cosa può ancora sapere la rete dell'hotel?",
        "options": [
          "I siti che visita",
          "L'indirizzo del server VPN e quanti dati invia",
          "Le sue password",
          "Assolutamente niente"
        ],
        "why": "L'header esterno deve essere leggibile per essere consegnato, quindi indirizzo del server VPN, tempi e dimensioni sono visibili; i pacchetti interni sono cifrati."
      },
      {
        "q": "Perché è il server VPN, e non il laptop, a mettere il pacchetto di Ana sulla rete dell'ufficio?",
        "options": [
          "Perché sta dentro la rete dell'ufficio, dove gli indirizzi 10.x sono raggiungibili",
          "Perché UDP può fare un solo hop",
          "Perché il bar blocca TCP",
          "Perché la wiki accetta solo pacchetti cifrati"
        ],
        "why": "Gli indirizzi privati 10.x sono raggiungibili solo da dentro. Il tunnel porta il pacchetto a una macchina che sta dentro, che lo scarta e lo inoltra."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnet: VPN mesh",
    "summary": "Il laptop di Ana, il suo NAS di casa dietro carrier-grade NAT e il suo telefono in 4G entrano in un'unica rete privata: un server di coordinamento distribuisce le chiavi, e i dispositivi si collegano direttamente, o tramite un relay quando serve.",
    "nodes": {
      "coord": { "label": "Server di coordinamento", "sub": "chiavi e indirizzi" },
      "laptop": { "label": "Laptop di Ana", "sub": "100.64.0.1 · bar" },
      "nas": { "label": "NAS di casa", "sub": "100.64.0.2 · CGNAT" },
      "phone": { "label": "Telefono di Ana", "sub": "100.64.0.3 · in 4G" },
      "relay": { "label": "Relay", "sub": "non legge i pacchetti" }
    },
    "edges": {
      "c-l": "chiavi",
      "c-n": "chiavi",
      "l-n": "UDP diretto",
      "p-r": "cifrato",
      "r-n": "cifrato"
    },
    "steps": [
      {
        "title": "Un server distribuisce chiavi, non traffico",
        "text": [
          "Ana installa lo stesso client su tre dispositivi. Ognuno fa login su un <b>server di coordinamento</b>, che gli dà un indirizzo privato come 100.64.0.2 e le chiavi pubbliche degli altri.",
          "Fa solo questo. Non trasporta mai i dati."
        ],
        "metrics": [ { "label": "Dispositivi", "value": "3" } ],
        "flows": [ "chiavi", "chiavi", "chiavi" ]
      },
      {
        "title": "Scopri il tuo indirizzo esterno",
        "text": [
          "Il NAS sta dietro due livelli di NAT: il suo router e il <b>CGNAT</b> del provider. Nessuno da fuori può aprirgli una connessione.",
          "Quindi ogni dispositivo chiede a un server STUN \"con quale indirizzo mi vedi?\" e comunica quell'endpoint al server di coordinamento, che lo condivide con gli altri."
        ],
        "labels": { "c-l": "endpoint", "c-n": "endpoint" },
        "flows": [ "il mio endpoint", "NAS a 203.0.113.50:62001" ],
        "callout": "visto da fuori come 203.0.113.50:62001"
      },
      {
        "title": "Hole punching: bussano entrambi insieme",
        "text": [
          "Laptop e NAS si inviano pacchetti UDP all'endpoint dell'altro nello stesso momento. Ogni NAT vede un pacchetto in uscita e quindi lascia entrare la risposta corrispondente.",
          "Questo <b>hole punching</b> apre un percorso diretto. Nessuna porta aperta a mano."
        ],
        "metrics": [
          { "label": "Percorso", "value": "diretto" },
          { "label": "Round trip", "value": "12 ms" }
        ],
        "flows": [ "toc toc", "toc toc", "ciao" ]
      },
      {
        "title": "I nomi funzionano, e solo i capi possono leggere",
        "text": [
          "Ana apre <code>http://nas</code>. Il client risolve i nomi dentro la tailnet, quindi \"nas\" significa 100.64.0.2 ovunque lei sia.",
          "I pacchetti sono cifrati con WireGuard <b>da un capo all'altro</b>, dal laptop al NAS. Il server di coordinamento non li vede mai, e non potrebbe leggerli se li vedesse."
        ],
        "labels": { "l-n": "WireGuard" },
        "flows": [ "GET /photos", "foto" ],
        "callout": "vede chiavi ed endpoint, mai i tuoi file"
      },
      {
        "title": "Quando il punching fallisce, relay",
        "text": [
          "La rete 4G del telefono assegna a ogni nuova destinazione una porta esterna diversa, quindi i colpi non si allineano mai e il buco non si apre.",
          "Il client ripiega su un <b>relay</b>. Inoltra i pacchetti ancora cifrati: più lento, ma funziona sempre."
        ],
        "takeaway": "Una tailnet: chiavi centrali, percorsi diretti cifrati attraverso il NAT, un relay solo quando serve.",
        "metrics": [
          { "label": "Diretto", "value": "12 ms" },
          { "label": "Via relay", "value": "45 ms" }
        ],
        "flows": [ "sigillato", "sigillato" ]
      }
    ],
    "quiz": [
      {
        "q": "In una tailnet, Ben copia un file da 2 GB dal suo laptop al suo NAS. Dove passano i dati del file?",
        "options": [
          "Attraverso il server di coordinamento",
          "Direttamente tra i due dispositivi, o tramite un relay se l'attraversamento del NAT fallisce",
          "Attraverso il CGNAT del provider, decifrati",
          "Attraverso un server STUN"
        ],
        "why": "Il server di coordinamento scambia solo chiavi ed endpoint. I dati vanno da peer a peer, cifrati, ripiegando su un relay che non può leggerli."
      },
      {
        "q": "Perché entrambi i peer inviano pacchetti nello stesso momento durante l'hole punching?",
        "options": [
          "Per raddoppiare la banda",
          "Perché ogni NAT lascia entrare solo risposte a traffico uscito prima",
          "Per confondere gli attaccanti",
          "Perché UDP richiede un three-way handshake"
        ],
        "why": "Un NAT scarta i pacchetti in entrata non richiesti. Inviare prima verso l'esterno fa sembrare una risposta il pacchetto dell'altra parte, quindi entra."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxy",
    "summary": "Un ufficio di 200 persone fa passare il traffico web da un proxy che mette in cache, filtra, fa da tunnel all'HTTPS con CONNECT, e può leggere l'HTTPS solo se ogni laptop si fida della CA dell'ufficio.",
    "nodes": {
      "staff": { "label": "Staff dell'ufficio", "sub": "200 persone" },
      "proxy": { "label": "Forward proxy", "sub": "agisce per lo staff" },
      "news": { "label": "news.example", "sub": "HTTP in chiaro" },
      "shop": { "label": "shop.example", "sub": "HTTPS" },
      "games": { "label": "games.example", "sub": "bloccato dalla policy" },
      "ca": { "label": "CA dell'ufficio", "sub": "installata su ogni laptop" },
      "git": { "label": "git.example", "sub": "SSH sulla porta 22" }
    },
    "edges": {
      "s-p": "traffico web",
      "p-n": "GET",
      "p-s": "tunnel TCP",
      "p-g": "bloccato",
      "ca-p": "firma cert falsi",
      "p-t": "SOCKS5"
    },
    "steps": [
      {
        "title": "Una macchina scarica per tutti",
        "text": [
          "Ogni browser dell'ufficio è configurato per inviare le richieste a un unico <b>forward proxy</b>. Il proxy scarica la pagina e la restituisce.",
          "Agisce per i client: news.example vede l'indirizzo del proxy, mai le 200 persone dietro."
        ],
        "metrics": [
          { "label": "Staff", "value": "200" },
          { "label": "Indirizzi visti dai siti", "value": "1" }
        ],
        "flows": [ "GET news", "GET", "pagina", "pagina" ]
      },
      {
        "title": "Cache: scarica una volta, servi 200 volte",
        "text": [
          "Lunedì mattina tutti i 200 laptop vogliono lo stesso aggiornamento da 80 MB. Il proxy lo scarica una volta e ne tiene una copia: una <b>cache</b>.",
          "Le altre 199 richieste vengono servite dall'ufficio, in fretta, senza toccare il link verso internet."
        ],
        "subs": { "proxy": "cache: update.bin" },
        "metrics": [ { "label": "Traffico internet", "value": "80 MB, non 16 GB" } ],
        "flows": [ "80 MB, una volta", "dalla cache" ]
      },
      {
        "title": "Filtro: alcuni siti sono vietati",
        "text": [
          "La policy dell'ufficio blocca i siti di giochi. Una richiesta per games.example non esce mai dall'edificio; il proxy risponde da solo <b>403 Forbidden</b>.",
          "Può anche registrare chi ha chiesto cosa, ed è uno dei motivi per cui le aziende ne usano uno."
        ],
        "subs": { "proxy": "filtro + cache" },
        "flows": [ "GET games", "403" ]
      },
      {
        "title": "HTTPS: CONNECT apre un tunnel cieco",
        "text": [
          "Per https://shop.example il browser invia <code>CONNECT shop.example:443</code>. Il proxy apre una connessione TCP e da lì in poi copia solo byte in entrambe le direzioni.",
          "TLS gira dentro quel <b>tunnel</b>, da un capo all'altro. Il proxy conosce il nome host, ma non le pagine, il carrello o la password."
        ],
        "flows": [ "CONNECT :443", "TCP aperta", "byte TLS", "byte TLS" ],
        "callout": "vede: shop.example:443 · non: /cart, password"
      },
      {
        "title": "Leggere l'HTTPS richiede la CA dell'ufficio",
        "text": [
          "Per ispezionare l'HTTPS, il proxy deve terminare lui stesso il TLS e mostrare al laptop un certificato per shop.example creato da lui.",
          "Funziona solo perché l'IT ha installato una <b>CA dell'ufficio</b> su ogni laptop, così il falso viene accettato. Le app che fanno pinning dei certificati lo rifiutano."
        ],
        "subs": { "proxy": "legge l'HTTPS" },
        "labels": { "p-s": "secondo TLS" },
        "flows": [ "cert per shop", "TLS al proxy", "nuovo TLS" ],
        "callout": "emittente del certificato: CA dell'ufficio"
      },
      {
        "title": "SOCKS: un proxy per qualsiasi TCP",
        "text": [
          "I proxy HTTP capiscono le richieste web. Un proxy <b>SOCKS5</b> lavora un livello più in basso: il client indica un host e una porta, e SOCKS inoltra lì qualsiasi connessione TCP.",
          "Così il <code>git push</code> di Ben via SSH verso git.example sulla porta 22 può usare la stessa uscita."
        ],
        "takeaway": "Un forward proxy agisce per i client: mette in cache, filtra e fa da tunnel, e vede dentro l'HTTPS solo se ti fidi della sua CA.",
        "subs": { "proxy": "agisce per lo staff" },
        "labels": { "s-p": "SOCKS5", "p-s": "tunnel TCP" },
        "flows": [ "SOCKS5: git.example:22", "byte SSH" ]
      }
    ],
    "quiz": [
      {
        "q": "Attraverso un proxy d'ufficio che usa CONNECT (senza intercettazione TLS), cosa può registrare il proxy quando Ana visita https://bank.example/accounts?",
        "options": [
          "L'URL completo /accounts",
          "Solo che si è collegata a bank.example sulla porta 443, e quanti dati sono passati",
          "Il saldo del suo conto",
          "Niente, nemmeno il nome host"
        ],
        "why": "CONNECT indica host e porta, poi TLS nasconde tutto dentro il tunnel: path, header e contenuto."
      },
      {
        "q": "Un proxy aziendale legge il traffico HTTPS dei dipendenti senza avvisi del browser. Cosa deve essere vero?",
        "options": [
          "Il proxy ha le chiavi private dei siti",
          "La CA dell'azienda è considerata fidata sui laptop",
          "I siti usano HTTP/1.1",
          "Il proxy usa SOCKS5"
        ],
        "why": "Il proxy falsifica i certificati al volo; i browser li accettano solo perché la CA aziendale è stata installata come fidata."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxy",
    "summary": "shop.example ha una web app, un'API e un'app di amministrazione dietro un solo indirizzo pubblico: un reverse proxy termina il TLS, instrada per host e path, mette in cache, limita il rate e dice alle app chi è davvero il client.",
    "nodes": {
      "ana": { "label": "Browser di Ana", "sub": "198.51.100.7" },
      "mallory": { "label": "Mallory", "sub": "900 richieste/s", "tag": "attaccante" },
      "rp": { "label": "Reverse proxy", "sub": "203.0.113.10" },
      "web": { "label": "Web app", "sub": "10.0.1.11" },
      "api": { "label": "Servizio API", "sub": "10.0.1.12" },
      "admin": { "label": "App admin", "sub": "10.0.1.13" }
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
        "title": "Un indirizzo pubblico, molte app",
        "text": [
          "shop.example sono tre app su indirizzi privati 10.0.1.x. Internet ne vede uno solo: 203.0.113.10, un <b>reverse proxy</b>.",
          "Un forward proxy agisce per i client; questo agisce per i server. Ana parla con lui e non scopre mai cosa c'è dietro."
        ],
        "metrics": [
          { "label": "IP pubblici", "value": "1" },
          { "label": "App dietro", "value": "3" }
        ],
        "flows": [ "GET /" ]
      },
      {
        "title": "Il TLS finisce al proxy",
        "text": [
          "Il certificato e la chiave privata di shop.example stanno sul proxy. Completa l'handshake TLS con Ana e decifra la richiesta: <b>termina il TLS</b>.",
          "Le app non devono più gestire ciascuna i certificati; all'interno, il proxy può parlare HTTP in chiaro o aprire una nuova connessione TLS."
        ],
        "flows": [ "TLS hello", "certificato" ],
        "callout": "cert: shop.example, *.shop.example"
      },
      {
        "title": "Instrada per host e path",
        "text": [
          "Ora il proxy può leggere la richiesta, quindi sceglie l'app. <code>/api/cart</code> va all'API, tutto il resto sotto <code>/</code> alla web app.",
          "Le richieste con <b>Host</b>: admin.shop.example vanno all'app admin, e solo da indirizzi dell'ufficio."
        ],
        "flows": [ "GET /", "GET /api/cart", "Host: admin" ]
      },
      {
        "title": "Cache, compressione, rate limit",
        "text": [
          "Il proxy serve il logo dalla sua cache e comprime le pagine con gzip, da 120 KB a 30 KB. E applica un <b>rate limit</b> di 50 richieste al secondo per indirizzo.",
          "Mallory ne invia 900 al secondo. Oltre il limite riceve <code>429 Too Many Requests</code> e le app non vedono mai il suo traffico."
        ],
        "metrics": [
          { "label": "Pagina", "value": "120 → 30 KB" },
          { "label": "Limite", "value": "50 / s per IP" }
        ],
        "flows": [ "logo (cache)", "flood", "429" ]
      },
      {
        "title": "Di' all'app chi è il client",
        "text": [
          "Ora ogni richiesta arriva all'API dall'indirizzo del proxy, quindi l'app registrerebbe il proxy, non Ana. Il proxy aggiunge <b>X-Forwarded-For</b>: 198.51.100.7 (o l'header standard <code>Forwarded</code>).",
          "La stessa macchina può distribuire le richieste su molte copie di ogni app: vedi <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Distribuire il carico</a> in System Design."
        ],
        "takeaway": "Un reverse proxy agisce per i server: un indirizzo, TLS, routing, cache e limiti in un solo posto.",
        "flows": [ "GET /api/cart", "+ X-Forwarded-For" ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Un'app dietro un reverse proxy registra ogni visitatore come 10.0.0.2. Qual è la soluzione abituale?",
        "options": [
          "Dare a ogni app il suo IP pubblico",
          "Leggere l'indirizzo del client dall'header X-Forwarded-For (o Forwarded) che aggiunge il proxy",
          "Disattivare il TLS sul proxy",
          "Usare invece un forward proxy"
        ],
        "why": "La connessione TCP dell'app arriva dal proxy. Il proxy registra l'indirizzo reale del client in un header di cui l'app può fidarsi, purché solo il proxy possa raggiungere l'app."
      },
      {
        "q": "Quale compito è da reverse proxy, non da forward proxy?",
        "options": [
          "Impedire ai dipendenti di accedere ai siti di giochi",
          "Instradare /api a un servizio e / a un altro",
          "Mettere in cache gli aggiornamenti software per un ufficio",
          "Nascondere quali siti visita un laptop"
        ],
        "why": "Un reverse proxy sta davanti ai server e decide quale di loro gestisce una richiesta. Gli altri sono compiti lato client."
      }
    ]
  }
});
