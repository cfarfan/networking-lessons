// Ελληνικά: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping και traceroute",
    "summary": "Από τη Λίμα, η Ana ελέγχει με ping ότι ένας server στη Βιρτζίνια απαντά, μετά χαρτογραφεί τα 9 hops ανάμεσα με traceroute, και μαθαίνει ότι το * * * δεν σημαίνει βλάβη.",
    "nodes": {
      "ana": { "label": "Laptop της Ana", "sub": "Λίμα" },
      "h1": { "label": "Router σπιτιού", "sub": "hop 1" },
      "isp": { "label": "ISP, Λίμα", "sub": "hops 2–4" },
      "mia": { "label": "Μαϊάμι", "sub": "hops 5–7" },
      "srv": { "label": "shop.example", "sub": "hop 9 · Βιρτζίνια" }
    },
    "edges": { "e3": "υποθαλάσσιο καλώδιο" },
    "steps": [
      {
        "title": "ping: είσαι εκεί, και πόσο μακριά;",
        "text": [
          "Το <code>ping shop.example</code> στέλνει ένα ICMP <b>Echo Request</b>· ο server στέλνει πίσω ένα Echo Reply. Ο χρόνος ανάμεσα είναι το round-trip time.",
          "Τέσσερις απαντήσεις, 118 ms η καθεμιά, καμία χαμένη: ο server είναι προσβάσιμος. Το ping δεν σου λέει τίποτα για τη διαδρομή ανάμεσα."
        ],
        "metrics": [ { "label": "RTT", "value": "118 ms" }, { "label": "Απώλεια", "value": "0%" } ],
        "flows": [ "echo", "echo", "echo", "echo", "reply", "reply", "reply", "reply" ]
      },
      {
        "title": "TTL 1: ο πρώτος router προδίδεται",
        "text": [
          "Κάθε packet κουβαλά ένα <b>TTL</b> (time to live). Κάθε router το μειώνει κατά ένα και πετάει το packet όταν φτάσει στο μηδέν, στέλνοντας πίσω ένα ICMP Time Exceeded.",
          "Το traceroute στέλνει το πρώτο του probe με TTL 1. Ο router του σπιτιού το πετάει και απαντά, αποκαλύπτοντας τον εαυτό του: hop 1, 1 ms."
        ],
        "subs": { "h1": "hop 1 · 1 ms" },
        "flows": [ "TTL 1", "Time Exceeded" ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: ένα hop πιο μακριά κάθε φορά",
        "text": [
          "Τα επόμενα probes φεύγουν με TTL 2, μετά 3, και ούτω καθεξής. Το καθένα πεθαίνει έναν router πιο πέρα, και αυτός ο router αναφέρει πίσω.",
          "Το TTL 5 φτάνει στο Μαϊάμι. Ο χρόνος πηδά από 8 ms σε 85 ms: αυτό είναι το <b>υποθαλάσσιο καλώδιο</b> από το Περού, χιλιάδες χιλιόμετρα ίνας."
        ],
        "subs": { "isp": "hops 2–4 · 8 ms", "mia": "hops 5–7 · 85 ms" },
        "metrics": [ { "label": "Λίμα", "value": "8 ms" }, { "label": "Μαϊάμι", "value": "85 ms" } ],
        "flows": [ "TTL 5", "TTL 4", "TTL 1", "Time Exceeded" ]
      },
      {
        "title": "* * * σημαίνει «καμία απάντηση», όχι «πεσμένο»",
        "text": [
          "Το hop 7 δείχνει <code>* * *</code>: κανένα από τα τρία probes του δεν πήρε απάντηση. Πολλοί routers περιορίζουν ή αγνοούν αυτά τα μηνύματα ICMP για να προστατευτούν.",
          "Τα hops 8 και 9 απαντούν, οπότε η κίνηση σαφώς περνά από το hop 7. Ένα <b>σιωπηλό hop</b> είναι πρόβλημα μόνο αν και κάθε hop μετά από αυτό είναι σιωπηλό."
        ],
        "flows": [ "TTL 7", "TTL 8 → 9" ],
        "callout": "hop 7: * * *  ·  hop 8: 112 ms"
      },
      {
        "title": "Όλη η διαδρομή, hop προς hop",
        "text": [
          "Το probe με TTL 9 φτάνει στον ίδιο τον server, που απαντά. Το traceroute σταματά: 9 hops, 118 ms.",
          "Τώρα ξέρεις πού πάει ο χρόνος: 8 ms μέσα στο Περού, περίπου 77 ms στο καλώδιο, τα υπόλοιπα στις ΗΠΑ. Διάβαζε ένα <b>traceroute</b> για άλματα που μένουν ψηλά, όχι για μεμονωμένα αργά hops."
        ],
        "takeaway": "ping: είναι πάνω και πόσο μακριά; traceroute: ποιοι routers είναι ανάμεσα, και πού πάει ο χρόνος.",
        "subs": { "srv": "hop 9 · 118 ms" },
        "metrics": [ { "label": "Hops", "value": "9" }, { "label": "Μεγαλύτερο άλμα", "value": "+77 ms (καλώδιο)" } ],
        "flows": [ "TTL 9", "TTL 9", "TTL 9", "TTL 9", "reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Ένα traceroute δείχνει το hop 4 ως * * *, και τα hops 5 ως 12 απαντούν κανονικά με σταθερούς χρόνους. Τι συμπεραίνεις;",
        "options": [ "Το hop 4 έχει πέσει", "Η διαδρομή είναι εντάξει· το hop 4 απλώς δεν απαντά σε αυτά τα probes", "Χάνονται packets στο hop 4", "Ο προορισμός δεν είναι προσβάσιμος" ],
        "why": "Τα επόμενα hops μπορούν να απαντήσουν μόνο αν τα packets περνούν από το hop 4. Προωθεί κίνηση αλλά δεν στέλνει τις απαντήσεις ICMP που περιμένει το traceroute."
      },
      {
        "q": "Πώς κάνει το traceroute κάθε router στη διαδρομή να αποκαλύψει τον εαυτό του;",
        "options": [ "Ρωτά κάθε router το όνομά του με DNS", "Στέλνει probes με TTL 1, 2, 3… ώστε κάθε router με τη σειρά να πετάει ένα και να απαντά με Time Exceeded", "Διαβάζει τη διαδρομή από την απάντηση του server", "Κάνει ping σε κάθε router στο internet" ],
        "why": "Ένας router που πετάει ένα packet με τελειωμένο TTL στέλνει πίσω ICMP Time Exceeded, που αποκαλύπτει τη διεύθυνσή του και το round-trip time ως αυτόν."
      }
    ]
  },
  "packet-capture": {
    "title": "Διαβάζοντας ένα packet capture",
    "summary": "Μια κλήση API που έπρεπε να θέλει 0,2 s θέλει 1,6 s· ένα capture γραμμή προς γραμμή δείχνει ένα υγιές handshake, έναν γρήγορο server, και τρεις επαναποστολές σε ένα link με απώλειες.",
    "nodes": {
      "app": { "label": "Εφαρμογή της Ana", "sub": "198.51.100.7" },
      "net": { "label": "Διαδρομή δικτύου", "sub": "round trip 35 ms" },
      "api": { "label": "api.shop.example", "sub": "203.0.113.20:443" },
      "cap": { "label": "tcpdump στον router · port 443", "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Γραμμές 1–3: το handshake",
        "text": [
          "Η Ana καταγράφει την αργή κλήση της με tcpdump στον router του σπιτιού, στην ενσύρματη πλευρά του Wi-Fi. Κάθε γραμμή είναι ένα packet: ένα timestamp, μια κατεύθυνση, και τι κουβαλούσε.",
          "SYN έξω, SYN-ACK πίσω 35 ms μετά, ACK έξω. Αυτό το κενό είναι το <b>round-trip time</b>: η διαδρομή δουλεύει και δεν είναι αργή."
        ],
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "SYN", "SYN", "SYN-ACK", "SYN-ACK" ]
      },
      {
        "title": "Γραμμές 4–6: TLS, μετά σφραγισμένα δεδομένα",
        "text": [
          "Μετά έρχονται ClientHello και ServerHello: το TLS handshake, ένα ακόμα round trip.",
          "Μετά από αυτό, το GET ταξιδεύει ως <b>Application Data</b>. Το capture δείχνει το μέγεθος και τον χρόνο του, ποτέ το path ή τα headers του, εκτός αν δώσεις στο Wireshark τα session keys."
        ],
        "subs": { "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B" },
        "flows": [ "ClientHello", "ClientHello", "ServerHello", "ServerHello" ]
      },
      {
        "title": "Γραμμή 7: ο server πήρε το request",
        "text": [
          "Στα 0,145 s φτάνει το <b>ACK</b> του server για το GET. Αυτό αποδεικνύει ότι το request έφτασε στον server· το δίκτυο δεν το έχασε.",
          "Ο server αρχίζει να στέλνει την απάντησή του στα 0,180 s. Ήθελε μόνο περίπου 50 ms για να τη βγάλει."
        ],
        "subs": { "cap": "0.145 ← ACK · 0.180 ← App Data 1.380 B (απάντηση)" },
        "metrics": [ { "label": "Χρόνος server", "value": "~50 ms" } ],
        "flows": [ "GET (σφραγ.)", "GET (σφραγ.)", "ACK", "ACK" ]
      },
      {
        "title": "Γραμμές 8–10: το ίδιο packet, τρεις φορές ακόμα",
        "text": [
          "Η απάντηση δεν φτάνει ποτέ στην Ana: το Wi-Fi την πετάει. Χωρίς ACK, ο server περιμένει και τη στέλνει ξανά, και ξανά. Το Wireshark σημαδεύει την καθεμιά ως <b>[TCP Retransmission]</b>.",
          "Οι αναμονές διπλασιάζονται, 200, 400, 800 ms: το χρονόμετρο επαναποστολής του TCP υποχωρεί. Το τέταρτο αντίγραφο φτάνει επιτέλους στα 1,58 s."
        ],
        "subs": { "net": "το Wi-Fi πετάει packets", "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]" },
        "metrics": [ { "label": "Επαναποστολές", "value": "3" }, { "label": "Χαμένος χρόνος", "value": "1,4 s" } ],
        "flows": [ "δεδομένα (χάθηκαν)", "retransmit", "retransmit", "επιτέλους" ]
      },
      {
        "title": "Ετυμηγορία: το link, όχι ο server",
        "text": [
          "Διαβασμένες μαζί, οι γραμμές λένε την ιστορία: γρήγορο handshake, γρήγορος server, μια απάντηση χαμένη τρεις φορές στον δρόμο πίσω.",
          "Η λύση είναι στο Wi-Fi, όχι στον κώδικα. Ένα <b>packet capture</b> σε αφήνει να αποδείξεις ποιο επίπεδο φταίει αντί να μαντεύεις."
        ],
        "takeaway": "Σε ένα capture, ψάξε τα κενά: RTT στο handshake, χρόνο server μετά το request, επαναποστολές ανάμεσα.",
        "subs": { "cap": "σύνολο 1,6 s = 0,2 s δουλειά + 1,4 s timeouts επαναποστολής" },
        "metrics": [ { "label": "Αναμενόμενο", "value": "0,2 s" }, { "label": "Μετρημένο", "value": "1,6 s" } ],
        "flows": [ "απάντηση", "απάντηση" ]
      }
    ],
    "quiz": [
      {
        "q": "Σε ένα capture, ο server κάνει ACK το request 30 ms αφού στάλθηκε, αλλά το πρώτο byte της απάντησης φτάνει 4 s μετά χωρίς επαναποστολές. Πού είναι το πρόβλημα;",
        "options": [ "Απώλεια packets στο δίκτυο", "Στον server ή σε ό,τι καλεί (βάση, άλλα services)", "Στο TLS handshake", "Στο DNS" ],
        "why": "Το γρήγορο ACK δείχνει ότι το request έφτασε· η μεγάλη σιωπή χωρίς επαναποστολές σημαίνει ότι ο server ήταν απασχολημένος, όχι ότι χάθηκαν packets."
      },
      {
        "q": "Γιατί δεν βλέπεις το URL ενός request HTTPS σε ένα απλό packet capture;",
        "options": [ "Το tcpdump πετάει τα headers HTTP", "Ταξιδεύει μέσα στο TLS ως κρυπτογραφημένο Application Data", "Τα URL στέλνονται μέσω UDP", "Το URL είναι μόνο στο query DNS" ],
        "why": "Μετά το TLS handshake όλα, μαζί και η method, το path και τα headers, είναι κρυπτογραφημένα. Βλέπεις μόνο μεγέθη και χρόνους, εκτός αν φορτώσεις τα session keys."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Συνέντευξη: «το site είναι αργό», βρες το επίπεδο",
    "summary": "Σε ρωτούν γιατί το shop.example είναι αργό· χωρίζεις ένα request σε DNS, connect, TLS, αναμονή server και download με το curl, και τα νούμερα δείχνουν το backend, όχι το δίκτυο.",
    "nodes": {
      "curl": { "label": "Το laptop σου", "sub": "curl -w timings" },
      "dns": { "label": "DNS lookup", "sub": "όνομα → διεύθυνση" },
      "tcp": { "label": "TCP connect", "sub": "ένα round trip" },
      "tls": { "label": "TLS handshake", "sub": "κλειδιά και cert" },
      "ttfb": { "label": "Αναμονή 1ου byte", "sub": "δουλεύει ο server" },
      "dl": { "label": "Download", "sub": "φτάνει το body" },
      "app": { "label": "App server", "sub": "log requests" },
      "db": { "label": "Βάση", "sub": "πίνακας orders" }
    },
    "edges": { "w-a": "κοίτα μέσα", "a-db": "query" },
    "steps": [
      {
        "title": "«Το site είναι αργό.» Μέτρα πριν μαντέψεις",
        "text": [
          "Ο συνεντευκτής λέει ότι το shop.example μοιάζει αργό. Μη μαντεύεις. Ένα request περνά από επίπεδα με τη σειρά: όνομα, σύνδεση, κρυπτογράφηση, server, μεταφορά.",
          "Χρονομέτρησε το καθένα. Το <code>curl -w</code> τυπώνει τη στιγμή που τελείωσε κάθε φάση· αυτοί είναι <b>αθροιστικοί</b> χρόνοι, οπότε αφαίρεσε για να βρεις το μερίδιο κάθε επιπέδου."
        ],
        "metrics": [ { "label": "Σύνολο", "value": "2,6 s" } ],
        "flows": [ "1", "2", "3", "4", "5" ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "Το lookup του ονόματος πήρε 2 ms: η απάντηση ήρθε από ένα κοντινό cache. Το DNS δεν είναι το πρόβλημα.",
          "Αν ήταν 1–2 s, θα κοίταζες τον <b>resolver</b>: timeouts, αργό upstream, cache που λείπει."
        ],
        "subs": { "dns": "2 ms · σε cache" },
        "flows": [ "2 ms" ]
      },
      {
        "title": "Connect 35 ms, TLS 73 ms: το δίκτυο είναι εντάξει",
        "text": [
          "Το connect τελείωσε στα 37 ms, άρα το TCP handshake πήρε 35 ms: αυτό είναι ένα <b>round trip</b> ως τον server. Το TLS τελείωσε στα 110 ms: δύο ακόμα round trips, γιατί αυτός ο server τρέχει ακόμα TLS 1.2 (το TLS 1.3 θέλει ένα).",
          "Και τα δύο ταιριάζουν με μια υγιή διαδρομή 35 ms. Καμία απώλεια, καμία παράκαμψη: το δίκτυο δεν είναι το πρόβλημα."
        ],
        "subs": { "tcp": "35 ms = 1 RTT", "tls": "73 ms ≈ 2 RTT" },
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "35 ms", "73 ms" ]
      },
      {
        "title": "Πρώτο byte στα 2,51 s: ο server κάθισε πάνω του",
        "text": [
          "Το request έφυγε στα 0,110 s· το πρώτο byte της απάντησης γύρισε στα 2,510 s. Αυτό είναι 2,4 s <b>time to first byte</b>, μείον ένα round trip για το ίδιο το ταξίδι.",
          "Για περίπου 2,36 s δεν υπήρχε τίποτα στο καλώδιο. Ο server, ή κάτι που περιμένει, ήταν απασχολημένος."
        ],
        "subs": { "ttfb": "2,4 s" },
        "metrics": [ { "label": "Time to first byte", "value": "2,4 s" } ],
        "flows": [ "2,4 s" ]
      },
      {
        "title": "Download 90 ms: η μεταφορά είναι εντάξει",
        "text": [
          "Η σελίδα των 120 KB έφτασε μετά σε 90 ms. Το bandwidth δεν είναι το bottleneck, και ένα CDN δεν θα βοηθούσε πολύ: γλιτώνει round trips, όχι 2,4 s δουλειάς του server.",
          "Λογαριασμός: 0,2 s <b>δίκτυο</b>, 2,4 s server. Βρήκες το επίπεδο."
        ],
        "subs": { "dl": "90 ms · 120 KB" },
        "metrics": [ { "label": "Δίκτυο", "value": "0,2 s" }, { "label": "Server", "value": "2,4 s" } ],
        "flows": [ "90 ms" ]
      },
      {
        "title": "Τώρα σκάψε στο backend",
        "text": [
          "Το επόμενο βήμα είναι μέσα στην εφαρμογή: τα logs και τα traces της για αυτό το request. Δείχνουν 2,3 s σε ένα query της βάσης που σκανάρει κάθε γραμμή του πίνακα orders.",
          "Ένα index το λύνει. Η απάντησή σου στη συνέντευξη: μέτρα κάθε επίπεδο, βρες το <b>αργό επίπεδο</b>, και μετά πήγαινε πιο βαθιά μόνο εκεί."
        ],
        "takeaway": "Αργό site; Χώρισε το request: DNS, connect, TLS, πρώτο byte, download. Το μεγαλύτερο κενό ονομάζει το επίπεδο.",
        "subs": { "db": "full scan: 2,3 s" },
        "flows": [ "trace", "query 2,3 s" ]
      }
    ],
    "quiz": [
      {
        "q": "Το curl αναφέρει: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (δευτερόλεπτα). Πού είναι ο περισσότερος χρόνος;",
        "options": [ "Στον server", "Στο DNS resolution", "Στο TLS handshake", "Στο download" ],
        "why": "Οι χρόνοι είναι αθροιστικοί: το DNS τελείωσε στα 0,9 s, και κάθε επόμενη φάση πρόσθεσε κάτω από 0,1 s. Κοίτα τον resolver."
      },
      {
        "q": "Η φάση TCP connect θέλει 1,03 s προς έναν server που κάνει ping στα 30 ms. Τι υποψιάζεσαι;",
        "options": [ "Τη βάση", "Τη διαδρομή δικτύου: απώλεια ή επαναποστολές στο handshake", "Το cache του browser", "Το DNS" ],
        "why": "Ένα handshake πρέπει να κοστίζει ένα round trip. Ένα επιπλέον δευτερόλεπτο ταιριάζει με ένα χαμένο SYN που ξαναστάλθηκε μετά το αρχικό timeout 1 s του TCP: πρόβλημα δικτύου."
      }
    ]
  }
});
