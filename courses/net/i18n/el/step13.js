// Ελληνικά: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "VPN tunnels: ένα packet μέσα σε packet",
    "summary": "Η Ana φτάνει το wiki του γραφείου από ένα καφέ: το laptop της τυλίγει κάθε packet, κρυπτογραφημένο, μέσα σε ένα packet UDP προς τον VPN server του γραφείου, που το ξετυλίγει μέσα.",
    "nodes": {
      "ana": { "label": "Laptop της Ana", "sub": "tunnel IP 10.0.200.5" },
      "cafe": { "label": "Wi-Fi καφέ", "sub": "και το internet" },
      "vpn": { "label": "VPN server", "sub": "203.0.113.30" },
      "wiki": { "label": "Wiki γραφείου", "sub": "10.0.3.20" },
      "video": { "label": "video.example", "sub": "δημόσιο site" }
    },
    "edges": { "a-c": "προς 10.0.3.20", "v-w": "εσωτερικό packet" },
    "groups": { "office": "Δίκτυο γραφείου 10.0.0.0/16" },
    "steps": [
      {
        "title": "Ιδιωτική διεύθυνση από ένα δημόσιο καφέ",
        "text": [
          "Η Ana δουλεύει από ένα καφέ και χρειάζεται το wiki του γραφείου στο 10.0.3.20. Αυτή είναι <b>ιδιωτική διεύθυνση</b>: σημαίνει κάτι μόνο μέσα στο δίκτυο του γραφείου.",
          "Αν σταλεί όπως είναι, το packet δεν πάει πουθενά: κανένας router στο internet δεν μεταφέρει κίνηση για διευθύνσεις 10.x."
        ],
        "flows": [ "→ 10.0.3.20" ],
        "callout": "καφέ: κανένα route προς 10.0.0.0/16, πέταμα"
      },
      {
        "title": "Τύλιξέ το: κρυπτογράφησε, και βάλ' το σε packet UDP",
        "text": [
          "Το VPN του laptop, εδώ WireGuard, παίρνει όλο το packet, το κρυπτογραφεί, και το βάζει ως payload ενός νέου packet UDP προς τον VPN server, 203.0.113.30 port 51820.",
          "Αυτό είναι ένα <b>tunnel</b>: ένα packet μέσα σε packet. Το τύλιγμα κοστίζει 60 bytes ανά packet σε IPv4."
        ],
        "labels": { "a-c": "UDP 51820" },
        "metrics": [ { "label": "Overhead", "value": "+60 bytes" } ],
        "flows": [ "τυλιγμένο", "τυλιγμένο" ],
        "callout": "έξω: → 203.0.113.30 UDP · μέσα: κρυπτογραφημένο"
      },
      {
        "title": "Τι βλέπει το καφέ",
        "text": [
          "Το δίκτυο του καφέ βλέπει μόνο το εξωτερικό header: UDP από την Ana προς έναν server. Όχι τη διεύθυνση του wiki, όχι τις σελίδες, ούτε καν ότι είναι wiki.",
          "Βλέπει ακόμα <b>metadata</b>: πότε στέλνει η Ana, πόσα, και ποιον VPN server χρησιμοποιεί."
        ],
        "flows": [ "████", "████" ],
        "callout": "το καφέ βλέπει: UDP → 203.0.113.30 · 1.480 bytes · ████"
      },
      {
        "title": "Ξετύλιξε μέσα, απάντησε με τον ίδιο τρόπο",
        "text": [
          "Ο VPN server ελέγχει ότι το packet ήρθε από το κλειδί της Ana, το αποκρυπτογραφεί, και προωθεί το εσωτερικό packet, 10.0.200.5 → 10.0.3.20, στο δίκτυο του γραφείου.",
          "Για το wiki, η Ana μοιάζει με οποιοδήποτε μηχάνημα του γραφείου. Η απάντησή του γίνεται πάλι <b>encapsulated</b> στον δρόμο προς τα έξω."
        ],
        "flows": [ "GET /wiki", "σελίδα", "τυλιγμένο", "τυλιγμένο" ]
      },
      {
        "title": "Όλα κάνουν φουρκέτα μέσω γραφείου",
        "text": [
          "Με full tunnel, ακόμα και το βίντεο της Ana πηγαίνει καφέ → γραφείο → site βίντεο → γραφείο → καφέ. Αυτή η <b>φουρκέτα</b> (hairpin) προσθέτει το ταξίδι ως το γραφείο και προς τις δύο μεριές.",
          "Ένα split tunnel στέλνει μόνο το 10.0.0.0/16 μέσω VPN και αφήνει τα υπόλοιπα να πάνε απευθείας. Είναι πιο γρήγορο, αλλά το γραφείο δεν βλέπει ούτε φιλτράρει πια αυτή την κίνηση."
        ],
        "takeaway": "Ένα VPN τυλίγει κάθε packet, κρυπτογραφημένο, μέσα σε άλλο packet προς έναν server· οι απ' έξω βλέπουν μόνο το περιτύλιγμα.",
        "metrics": [ { "label": "Απευθείας", "value": "20 ms" }, { "label": "Μέσω γραφείου", "value": "65 ms" } ],
        "flows": [ "βίντεο", "βίντεο", "βίντεο" ]
      }
    ],
    "quiz": [
      {
        "q": "Ο Ben χρησιμοποιεί full-tunnel VPN από ένα ξενοδοχείο. Τι μπορεί να μάθει ακόμα το δίκτυο του ξενοδοχείου;",
        "options": [ "Τα sites που επισκέπτεται", "Τη διεύθυνση του VPN server και πόσα δεδομένα στέλνει", "Τους κωδικούς του", "Τίποτα απολύτως" ],
        "why": "Το εξωτερικό header πρέπει να διαβάζεται για να παραδοθεί, οπότε η διεύθυνση του VPN server, οι χρόνοι και τα μεγέθη φαίνονται· τα εσωτερικά packets είναι κρυπτογραφημένα."
      },
      {
        "q": "Γιατί ο VPN server, και όχι το laptop, βάζει το packet της Ana στο δίκτυο του γραφείου;",
        "options": [ "Γιατί βρίσκεται μέσα στο δίκτυο του γραφείου, όπου οι διευθύνσεις 10.x είναι προσβάσιμες", "Γιατί το UDP ταξιδεύει μόνο ένα hop", "Γιατί το καφέ μπλοκάρει το TCP", "Γιατί το wiki δέχεται μόνο κρυπτογραφημένα packets" ],
        "why": "Οι ιδιωτικές διευθύνσεις 10.x είναι προσβάσιμες μόνο από μέσα. Το tunnel μεταφέρει το packet σε ένα μηχάνημα που είναι μέσα, το οποίο το ξετυλίγει και το προωθεί."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnets: mesh VPNs",
    "summary": "Το laptop της Ana, το NAS του σπιτιού της πίσω από carrier-grade NAT και το κινητό της σε 4G μπαίνουν σε ένα ιδιωτικό δίκτυο: ένας coordination server μοιράζει κλειδιά, και οι συσκευές συνδέονται απευθείας, ή μέσω relay όταν πρέπει.",
    "nodes": {
      "coord": { "label": "Coordination server", "sub": "κλειδιά και διευθύνσεις" },
      "laptop": { "label": "Laptop της Ana", "sub": "100.64.0.1 · καφέ" },
      "nas": { "label": "NAS σπιτιού", "sub": "100.64.0.2 · CGNAT" },
      "phone": { "label": "Κινητό της Ana", "sub": "100.64.0.3 · σε 4G" },
      "relay": { "label": "Relay", "sub": "δεν διαβάζει packets" }
    },
    "edges": { "c-l": "κλειδιά", "c-n": "κλειδιά", "l-n": "απευθείας UDP", "p-r": "κρυπτογρ.", "r-n": "κρυπτογρ." },
    "steps": [
      {
        "title": "Ένας server μοιράζει κλειδιά, όχι κίνηση",
        "text": [
          "Η Ana εγκαθιστά τον ίδιο client σε τρεις συσκευές. Η καθεμιά συνδέεται σε έναν <b>coordination server</b>, που της δίνει μια ιδιωτική διεύθυνση όπως 100.64.0.2 και τα δημόσια κλειδιά των άλλων.",
          "Αυτό είναι όλο. Δεν μεταφέρει ποτέ ο ίδιος τα δεδομένα."
        ],
        "metrics": [ { "label": "Συσκευές", "value": "3" } ],
        "flows": [ "κλειδιά", "κλειδιά", "κλειδιά" ]
      },
      {
        "title": "Μάθε την εξωτερική σου διεύθυνση",
        "text": [
          "Το NAS κάθεται πίσω από δύο στρώματα NAT: τον router της και το <b>CGNAT</b> του παρόχου. Κανείς απ' έξω δεν μπορεί να ανοίξει σύνδεση προς αυτό.",
          "Έτσι κάθε συσκευή ρωτά έναν STUN server «με ποια διεύθυνση με βλέπεις;» και αναφέρει αυτό το endpoint στον coordination server, που το μοιράζεται με τους άλλους."
        ],
        "labels": { "c-l": "endpoints", "c-n": "endpoints" },
        "flows": [ "το endpoint μου", "NAS στο 203.0.113.50:62001" ],
        "callout": "απ' έξω φαίνεται ως 203.0.113.50:62001"
      },
      {
        "title": "Hole punching: χτυπούν και οι δύο μαζί",
        "text": [
          "Laptop και NAS στέλνουν packets UDP στο endpoint του άλλου την ίδια στιγμή. Κάθε NAT βλέπει ένα εξερχόμενο packet και έτσι αφήνει να μπει η αντίστοιχη απάντηση.",
          "Αυτό το <b>hole punching</b> ανοίγει μια απευθείας διαδρομή. Κανένα port δεν άνοιξε με το χέρι."
        ],
        "metrics": [ { "label": "Διαδρομή", "value": "απευθείας" }, { "label": "Round trip", "value": "12 ms" } ],
        "flows": [ "χτύπημα", "χτύπημα", "hello" ]
      },
      {
        "title": "Τα ονόματα δουλεύουν, και διαβάζουν μόνο οι άκρες",
        "text": [
          "Η Ana ανοίγει το <code>http://nas</code>. Ο client λύνει ονόματα μέσα στο tailnet, οπότε το «nas» σημαίνει 100.64.0.2 όπου κι αν είναι.",
          "Τα packets κρυπτογραφούνται με WireGuard <b>από άκρη σε άκρη</b>, laptop προς NAS. Ο coordination server δεν τα βλέπει ποτέ, και δεν θα μπορούσε να τα διαβάσει αν τα έβλεπε."
        ],
        "labels": { "l-n": "WireGuard" },
        "flows": [ "GET /photos", "φωτογραφίες" ],
        "callout": "βλέπει κλειδιά και endpoints, ποτέ τα αρχεία σου"
      },
      {
        "title": "Όταν το punching αποτυγχάνει, relay",
        "text": [
          "Το δίκτυο 4G του κινητού δίνει σε κάθε νέο προορισμό διαφορετικό εξωτερικό port, οπότε τα χτυπήματα δεν συμπίπτουν ποτέ και η τρύπα δεν ανοίγει.",
          "Ο client πέφτει σε ένα <b>relay</b>. Αυτό προωθεί τα packets ακόμα κρυπτογραφημένα: πιο αργό, αλλά δουλεύει πάντα."
        ],
        "takeaway": "Ένα tailnet: κεντρικά κλειδιά, απευθείας κρυπτογραφημένες διαδρομές μέσα από NAT, relay μόνο όταν χρειάζεται.",
        "metrics": [ { "label": "Απευθείας", "value": "12 ms" }, { "label": "Μέσω relay", "value": "45 ms" } ],
        "flows": [ "σφραγισμένο", "σφραγισμένο" ]
      }
    ],
    "quiz": [
      {
        "q": "Σε ένα tailnet, ο Ben αντιγράφει ένα αρχείο 2 GB από το laptop στο NAS του. Από πού περνούν τα δεδομένα του αρχείου;",
        "options": [ "Από τον coordination server", "Απευθείας ανάμεσα στις δύο συσκευές, ή μέσω relay αν αποτύχει το NAT traversal", "Από το CGNAT του παρόχου, αποκρυπτογραφημένα", "Από έναν STUN server" ],
        "why": "Ο coordination server ανταλλάσσει μόνο κλειδιά και endpoints. Τα δεδομένα πάνε peer to peer, κρυπτογραφημένα, με εφεδρεία ένα relay που δεν μπορεί να τα διαβάσει."
      },
      {
        "q": "Γιατί και οι δύο πλευρές στέλνουν packets ταυτόχρονα στο hole punching;",
        "options": [ "Για να διπλασιάσουν το bandwidth", "Γιατί κάθε NAT αφήνει να μπουν μόνο απαντήσεις σε κίνηση που βγήκε πρώτα", "Για να μπερδέψουν τους επιτιθέμενους", "Γιατί το UDP θέλει three-way handshake" ],
        "why": "Ένα NAT πετάει τα απρόσκλητα εισερχόμενα packets. Αν στείλεις πρώτα προς τα έξω, το packet της άλλης πλευράς μοιάζει με απάντηση, οπότε μπαίνει."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxies",
    "summary": "Ένα γραφείο 200 ατόμων στέλνει την κίνηση web μέσα από ένα proxy που κάνει cache, φιλτράρει, περνά το HTTPS σε tunnel με CONNECT, και μπορεί να διαβάσει HTTPS μόνο αν κάθε laptop εμπιστεύεται τη CA του ίδιου του γραφείου.",
    "nodes": {
      "staff": { "label": "Προσωπικό", "sub": "200 άτομα" },
      "proxy": { "label": "Forward proxy", "sub": "δρα για το προσωπικό" },
      "news": { "label": "news.example", "sub": "σκέτο HTTP" },
      "shop": { "label": "shop.example", "sub": "HTTPS" },
      "games": { "label": "games.example", "sub": "μπλοκ από πολιτική" },
      "ca": { "label": "CA γραφείου", "sub": "σε όλα τα laptops" },
      "git": { "label": "git.example", "sub": "SSH στο port 22" }
    },
    "edges": { "s-p": "κίνηση web", "p-n": "GET", "p-s": "TCP tunnel", "p-g": "μπλοκ", "ca-p": "υπογράφει ψεύτικα certs", "p-t": "SOCKS5" },
    "steps": [
      {
        "title": "Ένα μηχάνημα φέρνει για όλους",
        "text": [
          "Κάθε browser στο γραφείο είναι ρυθμισμένος να στέλνει τα requests του σε ένα <b>forward proxy</b>. Το proxy φέρνει τη σελίδα και τη δίνει πίσω.",
          "Δρα για τους clients: το news.example βλέπει τη διεύθυνση του proxy, ποτέ τα 200 άτομα πίσω του."
        ],
        "metrics": [ { "label": "Προσωπικό", "value": "200" }, { "label": "Διευθ. που βλέπουν τα sites", "value": "1" } ],
        "flows": [ "GET news", "GET", "σελίδα", "σελίδα" ]
      },
      {
        "title": "Cache: κατέβασε μία φορά, σέρβιρε 200",
        "text": [
          "Δευτέρα πρωί και τα 200 laptops θέλουν το ίδιο update 80 MB. Το proxy το κατεβάζει μία φορά και κρατά αντίγραφο: ένα <b>cache</b>.",
          "Τα άλλα 199 requests σερβίρονται από το γραφείο, γρήγορα, χωρίς να αγγίξουν το link του internet."
        ],
        "subs": { "proxy": "cache: update.bin" },
        "metrics": [ { "label": "Κίνηση internet", "value": "80 MB, όχι 16 GB" } ],
        "flows": [ "80 MB, μία φορά", "από cache" ]
      },
      {
        "title": "Φίλτρο: κάποια sites απαγορεύονται",
        "text": [
          "Η πολιτική του γραφείου μπλοκάρει sites παιχνιδιών. Ένα request για το games.example δεν βγαίνει ποτέ από το κτίριο· το proxy απαντά μόνο του <b>403 Forbidden</b>.",
          "Μπορεί επίσης να καταγράφει ποιος ζήτησε τι, που είναι μέρος του λόγου που οι εταιρείες τρέχουν ένα."
        ],
        "subs": { "proxy": "φίλτρο + cache" },
        "flows": [ "GET games", "403" ]
      },
      {
        "title": "HTTPS: το CONNECT ανοίγει ένα τυφλό tunnel",
        "text": [
          "Για το https://shop.example ο browser στέλνει <code>CONNECT shop.example:443</code>. Το proxy ανοίγει μια σύνδεση TCP και από εκεί και πέρα απλώς αντιγράφει bytes και προς τις δύο μεριές.",
          "Το TLS τρέχει μέσα σε αυτό το <b>tunnel</b>, από άκρη σε άκρη. Το proxy ξέρει το όνομα του host, αλλά όχι τις σελίδες, το καλάθι ή τον κωδικό."
        ],
        "flows": [ "CONNECT :443", "TCP ανοιχτό", "bytes TLS", "bytes TLS" ],
        "callout": "βλέπει: shop.example:443 · όχι: /cart, κωδικούς"
      },
      {
        "title": "Η ανάγνωση HTTPS θέλει τη CA του γραφείου",
        "text": [
          "Για να εξετάσει HTTPS, το proxy πρέπει να τερματίσει το ίδιο το TLS και να δείξει στο laptop ένα πιστοποιητικό για το shop.example που το έφτιαξε μόνο του.",
          "Αυτό δουλεύει μόνο επειδή το IT εγκατέστησε μια <b>CA γραφείου</b> σε κάθε laptop, οπότε το ψεύτικο γίνεται πιστευτό. Οι εφαρμογές που κάνουν pinning στα πιστοποιητικά τους το αρνούνται."
        ],
        "subs": { "proxy": "διαβάζει HTTPS" },
        "labels": { "p-s": "δεύτερο TLS" },
        "flows": [ "cert για shop", "TLS προς proxy", "νέο TLS" ],
        "callout": "εκδότης πιστοποιητικού: CA γραφείου"
      },
      {
        "title": "SOCKS: ένα proxy για κάθε TCP",
        "text": [
          "Τα HTTP proxies καταλαβαίνουν web requests. Ένα proxy <b>SOCKS5</b> δουλεύει ένα επίπεδο πιο κάτω: ο client δίνει host και port, και το SOCKS μεταφέρει εκεί οποιαδήποτε σύνδεση TCP.",
          "Έτσι το <code>git push</code> του Ben μέσω SSH στο git.example στο port 22 μπορεί να χρησιμοποιήσει την ίδια έξοδο."
        ],
        "takeaway": "Ένα forward proxy δρα για τους clients: κάνει cache, φιλτράρει και κάνει tunnel, και βλέπει μέσα στο HTTPS μόνο αν εμπιστεύεσαι τη CA του.",
        "subs": { "proxy": "δρα για το προσωπικό" },
        "labels": { "s-p": "SOCKS5", "p-s": "TCP tunnel" },
        "flows": [ "SOCKS5: git.example:22", "bytes SSH" ]
      }
    ],
    "quiz": [
      {
        "q": "Μέσα από ένα proxy γραφείου με CONNECT (χωρίς TLS interception), τι μπορεί να καταγράψει το proxy όταν η Ana επισκέπτεται το https://bank.example/accounts;",
        "options": [ "Όλο το URL /accounts", "Μόνο ότι συνδέθηκε στο bank.example στο port 443, και πόσα δεδομένα κινήθηκαν", "Το υπόλοιπο του λογαριασμού της", "Τίποτα, ούτε καν το όνομα του host" ],
        "why": "Το CONNECT δίνει host και port, και μετά το TLS κρύβει ό,τι είναι μέσα στο tunnel: path, headers και περιεχόμενο."
      },
      {
        "q": "Ένα εταιρικό proxy διαβάζει την κίνηση HTTPS των υπαλλήλων χωρίς προειδοποιήσεις στον browser. Τι πρέπει να ισχύει;",
        "options": [ "Το proxy έχει τα ιδιωτικά κλειδιά των sites", "Η CA της εταιρείας είναι έμπιστη στα laptops", "Τα sites χρησιμοποιούν HTTP/1.1", "Το proxy χρησιμοποιεί SOCKS5" ],
        "why": "Το proxy πλαστογραφεί πιστοποιητικά επί τόπου· οι browsers τα δέχονται μόνο επειδή η CA της εταιρείας εγκαταστάθηκε ως έμπιστη."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxies",
    "summary": "Το shop.example τρέχει μια web app, ένα API και μια admin app πίσω από μία δημόσια διεύθυνση: ένα reverse proxy τερματίζει το TLS, κάνει routing με host και path, κάνει cache, βάζει rate limits και λέει στις εφαρμογές ποιος είναι πραγματικά ο client.",
    "nodes": {
      "ana": { "label": "Browser της Ana", "sub": "198.51.100.7" },
      "mallory": { "label": "Mallory", "sub": "900 requests/s", "tag": "attacker" },
      "rp": { "label": "Reverse proxy", "sub": "203.0.113.10" },
      "web": { "label": "Web app", "sub": "10.0.1.11" },
      "api": { "label": "API service", "sub": "10.0.1.12" },
      "admin": { "label": "Admin app", "sub": "10.0.1.13" }
    },
    "edges": { "a-r": "HTTPS", "m-r": "flood", "r-w": "/", "r-a": "/api", "r-d": "admin.shop.example" },
    "steps": [
      {
        "title": "Μία δημόσια διεύθυνση, πολλές εφαρμογές",
        "text": [
          "Το shop.example είναι τρεις εφαρμογές σε ιδιωτικές διευθύνσεις 10.0.1.x. Το internet βλέπει μόνο μία: 203.0.113.10, ένα <b>reverse proxy</b>.",
          "Ένα forward proxy δρα για τους clients· αυτό δρα για τους servers. Η Ana μιλά μαζί του και δεν μαθαίνει ποτέ τι είναι πίσω του."
        ],
        "metrics": [ { "label": "Δημόσιες IP", "value": "1" }, { "label": "Εφαρμογές πίσω", "value": "3" } ],
        "flows": [ "GET /" ]
      },
      {
        "title": "Το TLS τελειώνει στο proxy",
        "text": [
          "Το πιστοποιητικό και το ιδιωτικό κλειδί του shop.example ζουν στο proxy. Ολοκληρώνει το TLS handshake με την Ana και αποκρυπτογραφεί το request: <b>τερματίζει το TLS</b> (TLS termination).",
          "Οι εφαρμογές δεν διαχειρίζεται πια η καθεμιά πιστοποιητικά· μέσα, το proxy μπορεί να μιλά σκέτο HTTP ή να ανοίξει νέα σύνδεση TLS."
        ],
        "flows": [ "TLS hello", "πιστοποιητικό" ],
        "callout": "cert: shop.example, *.shop.example"
      },
      {
        "title": "Routing με host και path",
        "text": [
          "Τώρα το proxy μπορεί να διαβάσει το request, οπότε διαλέγει την εφαρμογή. Το <code>/api/cart</code> πάει στο API, όλα τα άλλα κάτω από το <code>/</code> στη web app.",
          "Τα requests με <b>Host</b>: admin.shop.example πάνε στην admin app, και μόνο από διευθύνσεις του γραφείου."
        ],
        "flows": [ "GET /", "GET /api/cart", "Host: admin" ]
      },
      {
        "title": "Cache, συμπίεση, rate limit",
        "text": [
          "Το proxy απαντά το logo από το cache του και κάνει gzip τις σελίδες, από 120 KB σε 30 KB. Και επιβάλλει ένα <b>rate limit</b> 50 requests το δευτερόλεπτο ανά διεύθυνση.",
          "Η Mallory στέλνει 900 το δευτερόλεπτο. Πάνω από το όριο παίρνει <code>429 Too Many Requests</code> και οι εφαρμογές δεν βλέπουν ποτέ την κίνησή της."
        ],
        "metrics": [ { "label": "Μέγεθος σελίδας", "value": "120 → 30 KB" }, { "label": "Όριο", "value": "50 / s ανά IP" } ],
        "flows": [ "logo (cache)", "flood", "429" ]
      },
      {
        "title": "Πες στην εφαρμογή ποιος είναι ο client",
        "text": [
          "Κάθε request φτάνει τώρα στο API από τη διεύθυνση του proxy, οπότε η εφαρμογή θα κατέγραφε το proxy, όχι την Ana. Το proxy προσθέτει <b>X-Forwarded-For</b>: 198.51.100.7 (ή το standard header <code>Forwarded</code>).",
          "Το ίδιο κουτί μπορεί να μοιράζει requests σε πολλά αντίγραφα κάθε εφαρμογής: δες το <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Μοιράζοντας το φορτίο</a> στο System Design."
        ],
        "takeaway": "Ένα reverse proxy δρα για τους servers: μία διεύθυνση, TLS, routing, caching και όρια σε ένα σημείο.",
        "flows": [ "GET /api/cart", "+ X-Forwarded-For" ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Μια εφαρμογή πίσω από reverse proxy καταγράφει κάθε επισκέπτη ως 10.0.0.2. Ποια είναι η συνηθισμένη λύση;",
        "options": [ "Δώσε σε κάθε εφαρμογή δική της δημόσια IP", "Διάβασε τη διεύθυνση του client από το header X-Forwarded-For (ή Forwarded) που προσθέτει το proxy", "Κλείσε το TLS στο proxy", "Χρησιμοποίησε forward proxy αντί γι' αυτό" ],
        "why": "Η σύνδεση TCP της εφαρμογής έρχεται από το proxy. Το proxy γράφει την αληθινή διεύθυνση του client σε ένα header που η εφαρμογή μπορεί να εμπιστευτεί, αρκεί μόνο το proxy να φτάνει την εφαρμογή."
      },
      {
        "q": "Ποια δουλειά ταιριάζει σε reverse proxy, όχι σε forward proxy;",
        "options": [ "Μπλοκάρισμα υπαλλήλων από sites παιχνιδιών", "Routing του /api σε ένα service και του / σε άλλο", "Caching ενημερώσεων λογισμικού για ένα γραφείο", "Απόκρυψη των sites που επισκέπτεται ένα laptop" ],
        "why": "Ένα reverse proxy κάθεται μπροστά από servers και αποφασίζει ποιος από αυτούς χειρίζεται ένα request. Οι άλλες είναι δουλειές της πλευράς του client."
      }
    ]
  }
});
