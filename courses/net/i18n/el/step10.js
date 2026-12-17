// Ελληνικά: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: request και response",
    "summary": "Ο browser της Ana ζητά από το shop.example το /products: ένα request line και headers φεύγουν, ένα status code, headers και ένα body γυρίζουν, και μία αργή απάντηση κρατά πίσω την επόμενη.",
    "nodes": {
      "br": { "label": "Browser της Ana", "sub": "shop.example" },
      "srv": { "label": "shop.example", "sub": "web server · :443" },
      "codes": { "label": "Status codes", "sub": "2xx ok · 3xx κοίτα αλλού · 4xx λάθος client · 5xx λάθος server" }
    },
    "edges": { "req": "request", "res": "response" },
    "steps": [
      {
        "title": "Το request: μια γραμμή κειμένου και headers",
        "text": [
          "Το HTTP/1.1 είναι σκέτο κείμενο. Ο browser στέλνει ένα <b>request line</b> (method, path, έκδοση), μετά headers όπως το Host, μετά μια κενή γραμμή.",
          "Ένα GET δεν έχει body· ένα POST θα είχε μετά την κενή γραμμή."
        ],
        "metrics": [ { "label": "Method", "value": "GET" } ],
        "flows": [ "GET /products" ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "Το response: status, headers, body",
        "text": [
          "Ο server απαντά με ένα status line, headers, μια κενή γραμμή και το <b>body</b>: εδώ 18.240 bytes HTML.",
          "Το Content-Type λέει τι είναι το body· το Content-Length λέει πού τελειώνει."
        ],
        "metrics": [ { "label": "Status", "value": "200 OK" }, { "label": "Body", "value": "18.240 B" } ],
        "flows": [ "200 OK" ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Τα status codes λένε την ιστορία",
        "text": [
          "Το τριψήφιο <b>status code</b> είναι το πρώτο που διαβάζει ένας client. Το 301 Moved Permanently έρχεται με ένα header Location να ακολουθήσεις· το 404 Not Found σημαίνει ότι δεν υπάρχει τέτοιο path· το 503 Service Unavailable σημαίνει δοκίμασε αργότερα."
        ],
        "metrics": [ { "label": "301", "value": "μετακόμισε" }, { "label": "404", "value": "δεν βρέθηκε" }, { "label": "503", "value": "μη διαθέσιμο" } ],
        "flows": [ "301", "404", "503" ]
      },
      {
        "title": "Keep-alive: ξαναχρησιμοποίησε τη σύνδεση",
        "text": [
          "Το άνοιγμα σύνδεσης TCP κοστίζει ένα round trip, οπότε το HTTP/1.1 την κρατά ανοιχτή εξ ορισμού: μια <b>persistent connection</b>.",
          "Το επόμενο request, GET /logo.png, φεύγει από την ίδια σύνδεση χωρίς νέο handshake."
        ],
        "subs": { "br": "1 σύνδεση, ξανά" },
        "metrics": [ { "label": "Handshakes που γλιτώνεις", "value": "1 RTT το καθένα" } ],
        "flows": [ "GET /logo.png", "200 OK" ]
      },
      {
        "title": "Μία αργή απάντηση μπλοκάρει τη σειρά",
        "text": [
          "Ακόμα κι αν ο browser στείλει τα δύο requests το ένα πίσω από το άλλο (<em>pipelining</em>), το HTTP/1.1 πρέπει να απαντά με τη σειρά. Το /products θέλει 800 ms για να φτιαχτεί, οπότε το logo περιμένει πίσω του, παρόλο που είναι έτοιμο.",
          "Αυτό είναι το <b>head-of-line blocking</b>."
        ],
        "subs": { "srv": "φτιάχνει /products…" },
        "metrics": [ { "label": "Καθυστέρηση logo", "value": "+800 ms" } ],
        "flows": [ "/products", "/logo.png", "products (800 ms)", "logo περιμένει" ],
        "callout": "το logo είναι έτοιμο, αλλά κολλημένο πίσω από το /products"
      },
      {
        "title": "Η λύση ανάγκης: έξι συνδέσεις",
        "text": [
          "Οι browsers το παρακάμπτουν ανοίγοντας ως περίπου <b>έξι συνδέσεις</b> ανά host και μοιράζοντας τα requests σε αυτές.",
          "Βοηθά, αλλά κάθε σύνδεση θέλει δικό της handshake και δικό της congestion window."
        ],
        "takeaway": "HTTP/1.1: ένα request τη φορά ανά σύνδεση, οπότε οι browsers ανοίγουν πολλές.",
        "subs": { "br": "ως 6 συνδέσεις", "srv": "web server · :443" },
        "labels": { "req": "6 συνδέσεις" },
        "flows": [ "σύνδ. 1", "σύνδ. 2", "σύνδ. 3", "απαντήσεις" ]
      }
    ],
    "quiz": [
      {
        "q": "Ένας client ζητά το /old-page και παίρνει «301 Moved Permanently» με «Location: /new-page». Τι πρέπει να κάνει;",
        "options": [ "Να δείξει σελίδα σφάλματος", "Να ζητήσει το /new-page αντί γι' αυτό", "Να ξαναδοκιμάσει το /old-page αργότερα", "Να κλείσει τη σύνδεση" ],
        "why": "Οι κωδικοί 3xx σημαίνουν «κοίτα αλλού»· το header Location λέει πού. Οι browsers το ακολουθούν αυτόματα."
      },
      {
        "q": "Δύο requests φεύγουν στην ίδια σύνδεση HTTP/1.1. Το πρώτο θέλει 2 s στον server, το δεύτερο 10 ms. Πότε μπορεί να φτάσει το δεύτερο response;",
        "options": [ "Μετά από περίπου 10 ms", "Μόνο αφού σταλεί το πρώτο response", "Ποτέ· το HTTP/1.1 επιτρέπει ένα request ανά σύνδεση" ],
        "why": "Τα responses σε μία σύνδεση HTTP/1.1 γυρίζουν με τη σειρά των requests, οπότε το γρήγορο περιμένει πίσω από το αργό."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Μετρώντας round trips σε μια φόρτωση σελίδας",
    "summary": "Μια κρύα φόρτωση του shop.example με RTT 100 ms ξοδεύει 400 ms σε DNS, TCP, TLS και το request του HTML πριν φτάσει οποιοδήποτε περιεχόμενο· ένα κοντινό CDN edge κόβει τα ταξίδια TCP, TLS και HTML από 300 ms σε 30 ms.",
    "nodes": {
      "ana": { "label": "Browser της Ana", "sub": "κρύο: χωρίς cache" },
      "dns": { "label": "DNS resolver", "sub": "shop.example?", "tag": "DNS" },
      "orig": { "label": "Origin server", "sub": "RTT 100 ms", "tag": "server" },
      "cdn": { "label": "CDN edge", "sub": "RTT 10 ms", "tag": "CDN" }
    },
    "edges": { "a-d": "lookup", "a-o": "προς origin", "o-a": "πίσω", "a-c": "όλα" },
    "steps": [
      {
        "title": "Μια κρύα φόρτωση σελίδας",
        "text": [
          "Η Ana ανοίγει το shop.example για πρώτη φορά σήμερα. Τίποτα δεν είναι σε cache: ούτε διεύθυνση, ούτε σύνδεση, ούτε κλειδιά.",
          "Για να φαίνονται τα μαθηματικά, μέτρα κάθε <b>round trip</b> ως 100 ms (παράδειγμα: ο server είναι μακριά)."
        ],
        "metrics": [ { "label": "RTT", "value": "100 ms" }, { "label": "Χρόνος", "value": "0 ms" } ]
      },
      {
        "title": "Round trip 1: DNS",
        "text": [
          "Πρώτα το όνομα: ένα <b>DNS lookup</b> για να μάθεις ότι το shop.example είναι στο 203.0.113.10.",
          "Ούτε ένα byte της σελίδας δεν έχει κινηθεί ακόμα."
        ],
        "subs": { "dns": "→ 203.0.113.10" },
        "metrics": [ { "label": "Round trips", "value": "1" }, { "label": "Χρόνος", "value": "100 ms" } ],
        "flows": [ "A?", "203.0.113.10" ]
      },
      {
        "title": "Round trip 2: TCP handshake",
        "text": [
          "Μετά, ένα <b>TCP handshake</b>: SYN προς τα έξω, SYN-ACK πίσω. Το ACK της Ana μπορεί να ταξιδέψει με το επόμενο μήνυμα, οπότε κοστίζει ένα round trip."
        ],
        "labels": { "a-o": "SYN", "o-a": "SYN-ACK" },
        "metrics": [ { "label": "Round trips", "value": "2" }, { "label": "Χρόνος", "value": "200 ms" } ],
        "flows": [ "SYN", "SYN-ACK" ]
      },
      {
        "title": "Round trip 3: TLS 1.3",
        "text": [
          "Το HTTPS θέλει κλειδιά. Ένα handshake <b>TLS 1.3</b> παίρνει ένα round trip: ClientHello προς τα έξω, ServerHello και πιστοποιητικό πίσω. (Το TLS 1.2 ήθελε δύο.)"
        ],
        "subs": { "ana": "TLS έτοιμο" },
        "labels": { "a-o": "ClientHello", "o-a": "ServerHello" },
        "metrics": [ { "label": "Round trips", "value": "3" }, { "label": "Χρόνος", "value": "300 ms" } ],
        "flows": [ "ClientHello", "ServerHello + cert" ]
      },
      {
        "title": "Round trip 4: το HTML, και έρχονται κι άλλα",
        "text": [
          "Μόνο τώρα φεύγει το GET /. Το πρώτο byte του HTML φτάνει στα 400 ms: το <b>time to first byte</b>.",
          "Το HTML μετά αναφέρει CSS, scripts και εικόνες, που κοστίζουν τουλάχιστον ένα ακόμα round trip, οπότε το περιεχόμενο εμφανίζεται μετά από 500 ms ή περισσότερο."
        ],
        "labels": { "a-o": "GET", "o-a": "HTML" },
        "metrics": [ { "label": "Πρώτο byte HTML", "value": "400 ms" }, { "label": "Σελίδα με στυλ", "value": "500+ ms" } ],
        "flows": [ "GET /", "HTML", "CSS, JS…" ]
      },
      {
        "title": "Πιο σύντομα ταξίδια: ένα CDN edge",
        "text": [
          "Ένα <b>CDN</b> τρέχει servers κοντά στους χρήστες. Τα ταξίδια TCP, TLS και HTML της Ana πάνε τώρα σε ένα edge 10 ms μακριά: 30 ms αντί για 300, και τα CSS και οι εικόνες σε cache έρχονται από το ίδιο μέρος.",
          "Λιγότερα, πιο σύντομα round trips κερδίζουν έναν φαρδύτερο σωλήνα."
        ],
        "takeaway": "Μέτρα πρώτα τα round trips: DNS, TCP, TLS, HTML. Το καθένα κοστίζει ένα ολόκληρο RTT.",
        "metrics": [ { "label": "Origin", "value": "400 ms" }, { "label": "CDN edge", "value": "~130 ms" } ],
        "flows": [ "TCP", "TLS", "HTML" ]
      }
    ],
    "quiz": [
      {
        "q": "Μια κρύα φόρτωση HTTPS (TLS 1.3) σε διαδρομή με RTT 60 ms, με το DNS να θέλει κι αυτό 60 ms. Πότε φτάνει το πρώτο byte HTML, χωρίς τον χρόνο του server;",
        "options": [ "60 ms", "180 ms", "240 ms", "360 ms" ],
        "why": "Τέσσερα round trips: DNS, TCP, TLS 1.3 και το request του HTML. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Ποια αλλαγή κόβει περισσότερο μια κρύα φόρτωση για χρήστες μακριά από το origin;",
        "options": [ "Διπλασιασμός του bandwidth του server", "Σερβίρισμα από ένα CDN edge κοντά στους χρήστες", "Συμπίεση του HTML κατά 10%" ],
        "why": "Τα handshakes και τα requests κοστίζουν round trips. Ένα κοντινό edge κάνει το καθένα σύντομο· το bandwidth μετρά ελάχιστα για μια μικρή σελίδα."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: πολλά requests σε μία σύνδεση",
    "summary": "Μια σελίδα προϊόντος θέλει 40 μικρές εικόνες: το HTTP/2 στέλνει και τα 40 requests μαζί ως streams σε μία σύνδεση TCP, συμπιέζει τα επαναλαμβανόμενα headers, αλλά παγώνει κάθε stream όταν χαθεί ένα packet TCP.",
    "nodes": {
      "br": { "label": "Browser της Ana", "sub": "θέλει 40 εικόνες" },
      "srv": { "label": "shop.example", "sub": "server HTTP/2" },
      "hp": { "label": "Πίνακας HPACK", "sub": "user-agent, cookie, accept… (μία φορά)" }
    },
    "edges": { "req": "6 συνδέσεις", "res": "εικόνες" },
    "steps": [
      {
        "title": "HTTP/1.1: 40 εικόνες, 7 γύροι",
        "text": [
          "Μια σελίδα προϊόντος έχει 40 μικρές εικόνες. Με HTTP/1.1 ο browser μπορεί να έχει 6 requests στον δρόμο, ένα ανά σύνδεση, οπότε θέλει 7 γύρους.",
          "Με RTT 100 ms αυτό είναι περίπου 700 ms, κυρίως <b>αναμονή</b> (παράδειγμα: μικροσκοπικές εικόνες, χωρίς χρόνο server)."
        ],
        "metrics": [ { "label": "Γύροι", "value": "7" }, { "label": "Χρόνος", "value": "~700 ms" } ],
        "flows": [ "6 requests", "6 εικόνες" ]
      },
      {
        "title": "Μία σύνδεση, πολλά streams",
        "text": [
          "Το HTTP/2 χρησιμοποιεί μία σύνδεση TCP και δίνει σε κάθε request το δικό του <b>stream</b>, με αριθμούς 1, 3, 5… (μονοί για τον client).",
          "Και τα 40 requests φεύγουν μαζί, χωρίς να περιμένουν καμία απάντηση."
        ],
        "subs": { "br": "40 streams ανοιχτά" },
        "labels": { "req": "1 σύνδεση" },
        "metrics": [ { "label": "Συνδέσεις", "value": "1" }, { "label": "Requests στον δρόμο", "value": "40" } ],
        "flows": [ "stream 1", "stream 3", "stream 5", "… stream 79" ]
      },
      {
        "title": "Binary frames, ανακατεμένα",
        "text": [
          "Όλα ταξιδεύουν ως binary <b>frames</b>: HEADERS και DATA, το καθένα με τον αριθμό του stream του. Ο server ανακατεύει frames από πολλές εικόνες στην ίδια σύνδεση.",
          "Και οι 40 φτάνουν σε περίπου ένα round trip συν τον χρόνο μεταφοράς."
        ],
        "subs": { "br": "40 εικόνες φορτώθηκαν" },
        "metrics": [ { "label": "Χρόνος", "value": "~100 ms + μεταφορά" } ],
        "flows": [ "DATA s1", "DATA s7", "DATA s3", "DATA s5" ]
      },
      {
        "title": "HPACK: στείλε τα επαναλαμβανόμενα headers μία φορά",
        "text": [
          "Κάθε request επαναλαμβάνει τα ίδια headers: user-agent, cookies, accept. Αυτό μπορεί να είναι 700 bytes, 40 φορές.",
          "Το <b>HPACK</b> κρατά έναν πίνακα και στις δύο άκρες: ένα header που έχει ξαναφανεί στέλνεται ως σύντομος δείκτης, οπότε τα περισσότερα requests μικραίνουν σε λίγες δεκάδες bytes."
        ],
        "metrics": [ { "label": "Πρώτο request", "value": "~700 B" }, { "label": "Τα επόμενα", "value": "~30 B" } ],
        "flows": [ "700 B (πρώτο)", "~30 B" ]
      },
      {
        "title": "Ένα χαμένο packet παγώνει κάθε stream",
        "text": [
          "Η παγίδα: κάτω από το HTTP/2 υπάρχει ακόμα ένα byte stream TCP. Αν χαθεί ένα packet της εικόνας 4 (stream 7), το TCP κρατά πίσω κάθε byte μετά από αυτό μέχρι να φτάσει η επαναποστολή.",
          "Frames για άλλες εικόνες που έχουν ήδη φτάσει κάθονται αδιάθετα: TCP <b>head-of-line blocking</b>."
        ],
        "takeaway": "Το HTTP/2 έλυσε το head-of-line blocking στο HTTP, όχι στο TCP από κάτω.",
        "subs": { "br": "περιμένει 1 επαναποστολή" },
        "metrics": [ { "label": "Streams μπλοκ", "value": "όλα" }, { "label": "Έξτρα αναμονή", "value": "≥ 1 RTT" } ],
        "flows": [ "s7 χάθηκε", "s9 κρατιέται", "s11 κρατιέται" ],
        "callout": "TCP: τα bytes μετά το κενό περιμένουν"
      }
    ],
    "quiz": [
      {
        "q": "Γιατί το HTTP/2 μπορεί να στείλει 40 requests μαζί σε μία σύνδεση ενώ το HTTP/1.1 όχι;",
        "options": [ "Το HTTP/2 χρησιμοποιεί UDP", "Κάθε request είναι ξεχωριστό stream με frames που κουβαλούν stream ID, οπότε οι απαντήσεις μπορούν να ανακατεύονται", "Οι servers HTTP/2 είναι πιο γρήγοροι" ],
        "why": "Τα stream IDs αφήνουν και τις δύο πλευρές να ανακατεύουν frames από πολλά requests σε μία σύνδεση και να τα ξεχωρίζουν πάλι."
      },
      {
        "q": "Σε ένα mobile link με απώλειες, το HTTP/2 κάποτε τα πάει χειρότερα από το HTTP/1.1 με 6 συνδέσεις. Γιατί;",
        "options": [ "Το HPACK χαλάει σε απώλεια", "Ένα χαμένο packet μπλοκάρει όλα τα streams στη μοναδική σύνδεση TCP· με 6 συνδέσεις μπλοκάρει μόνο μία", "Το HTTP/2 απενεργοποιεί την επαναποστολή" ],
        "why": "Το TCP παραδίδει τα bytes με τη σειρά. Με όλα σε μία σύνδεση, μία απώλεια παγώνει κάθε stream."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 και QUIC",
    "summary": "Το κινητό της Ana φορτώνει το shop.example μέσω QUIC: ένα round trip για σύνδεση (μηδέν σε επαναφορά), ένα χαμένο packet καθυστερεί μόνο το δικό του stream, και η σύνδεση αντέχει την αλλαγή από το Wi-Fi του καφέ στο 4G.",
    "nodes": {
      "ph": { "label": "Κινητό της Ana", "sub": "HTTP/3" },
      "wifi": { "label": "Wi-Fi καφέ", "sub": "κινητό: 192.0.2.44", "tag": "network" },
      "lte": { "label": "Δίκτυο 4G", "sub": "κινητό: 198.51.100.77", "tag": "network" },
      "srv": { "label": "shop.example", "sub": "QUIC · UDP 443" }
    },
    "edges": { "p-w": "UDP", "w-s": "UDP", "p-l": "UDP", "l-s": "UDP" },
    "steps": [
      {
        "title": "QUIC: transport ξαναχτισμένο πάνω σε UDP",
        "text": [
          "Το <b>QUIC</b> τρέχει πάνω σε UDP port 443 και κάνει μόνο του τη δουλειά του transport: αξιόπιστη παράδοση, streams και congestion control, όλα κρυπτογραφημένα. Το HTTP/3 είναι HTTP από πάνω του.",
          "Το χτίσιμο πάνω σε UDP του επέτρεψε να μπει σε εφαρμογές και browsers χωρίς να αλλάξει κάθε router και kernel."
        ],
        "metrics": [ { "label": "Τρέχει σε", "value": "UDP 443" }, { "label": "Κρυπτογράφηση", "value": "πάντα" } ],
        "flows": [ "QUIC", "QUIC" ]
      },
      {
        "title": "Ένα handshake αντί για δύο",
        "text": [
          "Το TCP + TLS 1.3 θέλει δύο round trips πριν από ένα request: ένα για TCP, ένα για TLS. Το QUIC κουβαλά τα μηνύματα TLS 1.3 μέσα στο δικό του handshake, οπότε σύνδεση και κλειδιά παίρνουν <b>ένα round trip</b>."
        ],
        "metrics": [ { "label": "TCP + TLS 1.3", "value": "2 RTT" }, { "label": "QUIC", "value": "1 RTT" } ],
        "flows": [ "Initial + ClientHello", "Initial + ClientHello", "ServerHello" ]
      },
      {
        "title": "0-RTT σε επόμενη επίσκεψη",
        "text": [
          "Η Ana μπήκε χθες, οπότε το κινητό της κράτησε ένα resumption ticket. Στέλνει το GET ήδη στο πρώτο του packet: <b>0-RTT</b>.",
          "Η παγίδα: ένας επιτιθέμενος θα μπορούσε να ξαναπαίξει αυτά τα πρώιμα δεδομένα (replay), οπότε οι servers τα δέχονται μόνο για ασφαλή requests όπως το GET."
        ],
        "subs": { "ph": "επαναφορά · 0-RTT" },
        "metrics": [ { "label": "Αναμονή πριν το request", "value": "0 RTT" } ],
        "flows": [ "hello + GET", "hello + GET", "σελίδα" ]
      },
      {
        "title": "Μια απώλεια παγώνει μόνο το δικό της stream",
        "text": [
          "Η σελίδα φέρνει CSS στο stream 0, ένα script στο stream 4 και μια εικόνα στο stream 8. Ένα packet της εικόνας χάνεται.",
          "Το QUIC αριθμεί και ξαναστέλνει ανά stream, οπότε τα streams 0 και 4 παραδίδονται αμέσως: κάθε stream είναι <b>ανεξάρτητο</b>. Περιμένει μόνο η εικόνα."
        ],
        "subs": { "ph": "CSS ✓ JS ✓ εικόνα…" },
        "metrics": [ { "label": "Streams μπλοκ", "value": "1 από 3" } ],
        "flows": [ "stream 0", "stream 4", "stream 8 χάθηκε", "CSS, JS ✓" ]
      },
      {
        "title": "Φεύγοντας από το καφέ: η σύνδεση επιβιώνει",
        "text": [
          "Η Ana βγαίνει έξω· το κινητό της γυρίζει σε 4G και παίρνει νέα διεύθυνση IP. Μια σύνδεση TCP, δεμένη στην παλιά διεύθυνση και port, θα έσπαγε.",
          "Τα packets του QUIC κουβαλούν ένα <b>connection ID</b>, οπότε μετά από έναν γρήγορο έλεγχο της νέας διαδρομής ο server συνεχίζει στην ίδια σύνδεση."
        ],
        "takeaway": "QUIC: setup σε 1 RTT, ανάκαμψη απωλειών ανά stream, συνδέσεις που αντέχουν αλλαγή δικτύου.",
        "subs": { "wifi": "εκτός εμβέλειας", "ph": "ίδια σύνδεση" },
        "metrics": [ { "label": "Νέα IP", "value": "198.51.100.77" }, { "label": "Επανασύνδεση", "value": "καμία" } ],
        "flows": [ "conn ID 7f3a", "conn ID 7f3a" ]
      }
    ],
    "quiz": [
      {
        "q": "Σε διαδρομή με RTT 100 ms, πόσο θέλει μέχρι να σταλεί το πρώτο HTTP request σε ολοκαίνουργια σύνδεση;",
        "options": [ "TCP + TLS 1.3: 100 ms· QUIC: 0 ms", "TCP + TLS 1.3: 200 ms· QUIC: 100 ms", "Και τα δύο: 200 ms", "TCP + TLS 1.3: 300 ms· QUIC: 200 ms" ],
        "why": "Το TCP θέλει ένα round trip και το TLS 1.3 άλλο ένα. Το QUIC τα ενώνει σε ένα. Το 0-RTT ισχύει μόνο όταν επαναφέρεις μια παλιότερη session."
      },
      {
        "q": "Γιατί μια σύνδεση QUIC αντέχει την αλλαγή από Wi-Fi σε 4G ενώ μια σύνδεση TCP όχι;",
        "options": [ "Τα packets του QUIC κουβαλούν connection ID αντί να βασίζονται στο ζεύγος IP/port", "Το δίκτυο 4G προωθεί την παλιά IP", "Το QUIC ξανασυνδέεται τόσο γρήγορα που κανείς δεν το καταλαβαίνει" ],
        "why": "Το TCP αναγνωρίζει μια σύνδεση από διευθύνσεις και ports, που αλλάζουν. Το QUIC βρίσκει τη σύνδεση από το ID της και επικυρώνει τη νέα διαδρομή."
      }
    ]
  }
});
