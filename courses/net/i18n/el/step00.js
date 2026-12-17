// Ελληνικά: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Τι γίνεται όταν ανοίγεις ένα URL",
    "summary": "Η Ana ανοίγει το shop.example στο Wi-Fi ενός καφέ: ένα DNS lookup, ένα TCP handshake, ένα TLS handshake και ένα HTTP request, το καθένα ένας γύρος packets μέσα από τα ίδια λίγα hops.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "Wi-Fi καφέ" },
      "router": { "label": "Router καφέ", "sub": "Wi-Fi σε καλώδιο" },
      "isp": { "label": "ISP", "sub": "πάροχος" },
      "dns": { "label": "DNS resolver", "sub": "ονόματα → διευθ." },
      "shop": { "label": "shop.example", "sub": "web server" }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "καλώδιο",
      "i-s": "internet",
      "i-d": "lookup"
    },
    "steps": [
      {
        "title": "Ένα κλικ, πολλά packets",
        "text": [
          "Η Ana κάθεται σε ένα καφέ και πληκτρολογεί <code>shop.example</code>. Η σελίδα φτάνει ένα κλάσμα του δευτερολέπτου αργότερα.",
          "Από κάτω, το laptop της στέλνει μικρά κομμάτια δεδομένων που λέγονται <b>packets</b>. Το καθένα πηδά από το laptop στο router του καφέ, στον ISP, μέσα από το internet, ως το κατάστημα."
        ],
        "metrics": [ { "label": "Hops ως το shop", "value": "3 links" } ],
        "flows": [ "packet", "packet", "packet" ]
      },
      {
        "title": "Πρώτα: ποια είναι η διεύθυνση του shop.example;",
        "text": [
          "Τα packets κουβαλούν αριθμούς, όχι ονόματα. Οπότε το laptop ρωτά πρώτα έναν <b>DNS resolver</b>: «Ποια είναι η διεύθυνση του shop.example;»",
          "Ο resolver την έχει στο cache και απαντά <code>203.0.113.10</code>. Μία μικρή ερώτηση, μία μικρή απάντηση: περίπου 20 ms."
        ],
        "subs": { "ana": "έχει τη διεύθυνση" },
        "metrics": [ { "label": "DNS", "value": "20 ms" }, { "label": "Σύνολο ως τώρα", "value": "20 ms" } ],
        "flows": [ "shop.example?", null, null, "203.0.113.10", null, null ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Μετά: άνοιξε σύνδεση (TCP)",
        "text": [
          "Τώρα το laptop ξέρει πού να πάει. Ανοίγει μια <b>σύνδεση TCP</b> με handshake: SYN προς τα έξω, SYN-ACK πίσω, και μετά ένα ACK που φεύγει ακριβώς πριν από το επόμενο μήνυμα.",
          "Αυτό κοστίζει ένα round trip, ή RTT: 40 ms από το καφέ ως το shop και πίσω."
        ],
        "metrics": [ { "label": "TCP handshake", "value": "1 RTT · 40 ms" }, { "label": "Σύνολο ως τώρα", "value": "60 ms" } ],
        "flows": [ "SYN", null, null, "SYN-ACK", null, null ]
      },
      {
        "title": "Μετά: συμφώνησε κρυπτογράφηση (TLS)",
        "text": [
          "Το shop χρησιμοποιεί HTTPS, οπότε οι δύο πλευρές κάνουν ένα <b>TLS handshake</b>: ελέγχουν το πιστοποιητικό του shop και συμφωνούν κλειδιά.",
          "Με TLS 1.3 αυτό είναι ένα ακόμα round trip: άλλα 40 ms πριν κινηθούν δεδομένα της σελίδας."
        ],
        "subs": { "shop": "TLS έτοιμο" },
        "metrics": [ { "label": "TLS 1.3", "value": "1 RTT · 40 ms" }, { "label": "Σύνολο ως τώρα", "value": "100 ms" } ],
        "flows": [ "ClientHello", null, null, "ServerHello + cert", null, null ]
      },
      {
        "title": "Τέλος: ζήτα τη σελίδα (HTTP)",
        "text": [
          "Μόνο τώρα ο browser στέλνει το <b>HTTP request</b>: <code>GET /</code>. Το shop φτιάχνει τη σελίδα και τη στέλνει πίσω σε μια σειρά από packets.",
          "Χρόνος server συν μεταφορά: περίπου 120 ms."
        ],
        "subs": { "ana": "σελίδα φορτώθηκε" },
        "metrics": [ { "label": "HTTP", "value": "120 ms" }, { "label": "Σύνολο", "value": "220 ms" } ],
        "flows": [ "GET /", null, null, "200 OK + HTML", null, null ]
      },
      {
        "title": "Τέσσερις γύροι, μία αλυσίδα",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Σχεδόν η μισή αναμονή, 100 από τα 220 ms, είναι <b>round trips</b> πριν καν ξεκινήσει η σελίδα.",
          "Αυτό το μάθημα ανοίγει κάθε κομμάτι: τα links, τους routers, τις διευθύνσεις και τα πρωτόκολλα από πάνω."
        ],
        "takeaway": "Άνοιγμα URL = DNS lookup → TCP handshake → TLS handshake → HTTP request, όλα ως packets πάνω στα ίδια hops.",
        "metrics": [ { "label": "Setup (DNS+TCP+TLS)", "value": "100 ms" }, { "label": "Σύνολο", "value": "220 ms" } ],
        "flows": [ "packets", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Το round trip της Ana ως ένα μακρινό shop είναι 150 ms αντί για 40 ms. Ποιο κομμάτι της φόρτωσης μεγαλώνει περισσότερο;",
        "options": [
          "Μόνο το DNS lookup",
          "Ό,τι χρειάζεται round trip: TCP, TLS και HTTP",
          "Τίποτα: τα round trips δεν εξαρτώνται από την απόσταση",
          "Μόνο ο χρόνος που ο server φτιάχνει τη σελίδα"
        ],
        "why": "Κάθε handshake και το ίδιο το request κοστίζουν τουλάχιστον ένα round trip, οπότε ένα μεγαλύτερο RTT πληρώνεται ξανά σε κάθε γύρο."
      },
      {
        "q": "Γιατί το laptop μιλά σε έναν DNS resolver πριν επικοινωνήσει με το shop.example;",
        "options": [
          "Για να ελέγξει το πιστοποιητικό του shop",
          "Για να βρει τη διεύθυνση IP του shop, γιατί τα packets διευθυνσιοδοτούνται με αριθμούς",
          "Για να ανοίξει τη σύνδεση TCP πιο γρήγορα"
        ],
        "why": "Οι routers προωθούν packets με βάση τη διεύθυνση IP. Το DNS μετατρέπει πρώτα το όνομα σε αυτή τη διεύθυνση."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Επίπεδα: κάθε επίπεδο βάζει το δικό του header",
    "summary": "Το HTTP request της Ana παίρνει ένα TCP header, ένα IP header και ένα frame γύρω του· κάθε router αλλάζει μόνο το εξωτερικό frame.",
    "nodes": {
      "app": { "label": "Εφαρμογή", "sub": "browser · HTTP" },
      "tcp": { "label": "Transport", "sub": "TCP · ports" },
      "ip": { "label": "Δίκτυο", "sub": "IP · διευθύνσεις" },
      "link": { "label": "Link", "sub": "Wi-Fi / Ethernet" },
      "hana": { "label": "Ana", "sub": "laptop" },
      "r1": { "label": "Router A", "sub": "Wi-Fi → ίνα" },
      "r2": { "label": "Router B", "sub": "επόμενο hop" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10" },
      "eth": { "label": "Frame hdr", "sub": "14 B", "tag": "link" },
      "iph": { "label": "IP hdr", "sub": "20 B", "tag": "network" },
      "tcph": { "label": "TCP hdr", "sub": "20 B", "tag": "transport" },
      "data": { "label": "GET /", "sub": "HTTP · 400 B", "tag": "data" },
      "fcs": { "label": "FCS", "sub": "4 B", "tag": "link" }
    },
    "edges": {
      "app-data": "γράφει",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "ίνα",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "Ο browser γράφει ένα request",
        "text": [
          "Ο browser της Ana θέλει την αρχική σελίδα του shop. Γράφει ένα HTTP request 400 bytes: <code>GET /</code> συν μερικά headers.",
          "Ο browser νοιάζεται μόνο γι' αυτό το κείμενο. Το να φτάσει εκεί είναι δουλειά των <b>επιπέδων</b> από κάτω."
        ],
        "metrics": [ { "label": "Μέγεθος", "value": "400 B" } ],
        "flows": [ "GET /" ]
      },
      {
        "title": "Το TCP προσθέτει ports",
        "text": [
          "Το επίπεδο transport βάζει μπροστά ένα <b>TCP header</b> 20 bytes: source port 51000, destination port 443, συν sequence numbers ώστε χαμένα δεδομένα να ξαναστέλνονται.",
          "Δεν διαβάζει το κείμενο HTTP. Απλώς το τυλίγει."
        ],
        "metrics": [ { "label": "Μέγεθος", "value": "420 B" } ],
        "flows": [ "data", "+20 B" ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "Το IP προσθέτει διευθύνσεις",
        "text": [
          "Το επίπεδο δικτύου προσθέτει ένα <b>IP header</b> 20 bytes: ποιος το έστειλε, πού πάει (203.0.113.10), και έναν μετρητή hops (TTL).",
          "Header + περιεχόμενο είναι τώρα ένα IP packet. Οι routers διαβάζουν αυτό το header για να διαλέξουν το επόμενο hop."
        ],
        "metrics": [ { "label": "Μέγεθος", "value": "440 B" } ],
        "flows": [ "segment", "+20 B" ],
        "callout": "προς 203.0.113.10 · TTL 64"
      },
      {
        "title": "Το link το τυλίγει σε frame",
        "text": [
          "Τελευταίο, το επίπεδο link βάζει το packet σε ένα <b>frame</b>: ένα header με τη διεύθυνση υλικού της επόμενης συσκευής μπροστά, ένα checksum 4 bytes (FCS) στο τέλος.",
          "Εδώ με τα μεγέθη του Ethernet: 14 + 4 bytes. Αυτό είναι που πραγματικά περνά από τον αέρα ή το καλώδιο."
        ],
        "takeaway": "Κάθε επίπεδο τυλίγει ό,τι πήρε από πάνω και δεν κοιτά ποτέ μέσα.",
        "metrics": [ { "label": "Στο καλώδιο", "value": "458 B" }, { "label": "Headers", "value": "58 B" } ],
        "flows": [ "packet", "+18 B" ]
      },
      {
        "title": "Κάθε router αλλάζει μόνο το frame",
        "text": [
          "Ένα frame ζει μόνο για ένα link. Ο Router A βγάζει το frame του Wi-Fi, διαβάζει το IP header, και βάζει το ίδιο packet σε νέο frame για την ίνα.",
          "Τα headers IP και TCP ταξιδεύουν μέχρι το τέλος· μόνο το TTL μειώνεται κατά ένα σε κάθε router. Αυτό είναι το <b>encapsulation</b>."
        ],
        "subs": { "eth": "νέο σε κάθε link", "iph": "TTL 64 → 63" },
        "metrics": [ { "label": "Frame", "value": "αλλάζει" }, { "label": "IP packet", "value": "μένει" } ],
        "flows": [ "Wi-Fi frame", "νέο frame" ]
      },
      {
        "title": "Το όριο των 1.500 bytes",
        "text": [
          "Το Ethernet μεταφέρει το πολύ 1.500 bytes packet ανά frame: το <b>MTU</b>. Τα headers IP και TCP πιάνουν 40 από αυτά.",
          "Άρα ένα packet πλήρους μεγέθους χωρά το πολύ 1.460 bytes δεδομένων σελίδας. Μια φωτογραφία 1 MB θέλει περίπου 700 packets."
        ],
        "takeaway": "Δεδομένα μέσα σε TCP μέσα σε IP μέσα σε frame· οι routers ξαναγράφουν το frame, το packet ταξιδεύει από άκρη σε άκρη.",
        "subs": { "data": "ως 1.460 B" },
        "metrics": [ { "label": "MTU", "value": "1.500 B" }, { "label": "Μέγ. δεδομένα", "value": "1.460 B" }, { "label": "Κόστος headers", "value": "2,7%" } ],
        "flows": [ "γεμάτο packet", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Ένα packet περνά 6 routers ανάμεσα στην Ana και το shop. Πόσες φορές ξαναγράφεται η διεύθυνση προορισμού IP;",
        "options": [
          "6 φορές, μία ανά router",
          "Ποτέ· μόνο το frame (link header) αλλάζει σε κάθε hop",
          "Δύο φορές: στον πρώτο και στον τελευταίο router",
          "Μόνο όταν το link αλλάζει από Wi-Fi σε ίνα"
        ],
        "why": "Οι routers βγάζουν και ξαναφτιάχνουν το frame του επιπέδου link, αλλά ο προορισμός IP μένει ίδιος από άκρη σε άκρη (αλλάζει μόνο το TTL). Εξαίρεση είναι το NAT, που το βλέπουμε αργότερα."
      },
      {
        "q": "Με MTU 1.500 bytes, πόσα δεδομένα TCP χωρούν σε ένα packet με headers IP και TCP των 20 bytes;",
        "options": [ "1.500 bytes", "1.480 bytes", "1.460 bytes", "1.442 bytes" ],
        "why": "Το MTU μετρά το IP packet: 1.500 − 20 (IP) − 20 (TCP) = 1.460 bytes. Το Ethernet header και το FCS είναι έξω από το MTU."
      }
    ]
  }
});
