// Ελληνικά: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Όταν ο server έχει νέα: polling, long polling, SSE",
    "summary": "Μια σελίδα παρακολούθησης παράδοσης με 10.000 θεατές περνά από το να ρωτά κάθε 5 δευτερόλεπτα σε ένα ανοιχτό stream όπου γράφει ο server.",
    "nodes": {
      "ana": { "label": "Browser της Ana", "sub": "παραγγελία #881" },
      "server": { "label": "Tracking server", "sub": "10.000 θεατές" },
      "courier": { "label": "App κούριερ", "sub": "νέα θέση κάθε λεπτό" }
    },
    "edges": { "a-s": "GET /status", "s-a": "τίποτα νέο", "c-s": "θέση" },
    "steps": [
      {
        "title": "Polling: «κάτι νέο;» κάθε 5 s",
        "text": [
          "Η Ana παρακολουθεί το δέμα της. Η σελίδα χρησιμοποιεί <b>polling</b>: κάθε 5 δευτερόλεπτα στέλνει νέο request και ρωτά την κατάσταση.",
          "Ο κούριερ μετακινεί την καρφίτσα μόνο μία φορά το λεπτό, οπότε 11 στις 12 απαντήσεις λένε «τίποτα νέο». Με 10.000 θεατές αυτό είναι 2.000 requests το δευτερόλεπτο, τα περισσότερα χαμένα."
        ],
        "metrics": [ { "label": "Requests", "value": "2.000 / s" }, { "label": "Με νέα", "value": "1 στα 12" } ],
        "flows": [ "GET", "τίποτα νέο" ]
      },
      {
        "title": "Τα νέα περιμένουν το επόμενο poll",
        "text": [
          "Όταν ο κούριερ στείλει θέση, ο server δεν μπορεί να το πει στην Ana. Πρέπει να περιμένει να φτάσει το επόμενο request της, έως 5 s αργότερα (2,5 s κατά μέσο όρο).",
          "Polling κάθε 1 s θα έκοβε την αναμονή, αλλά θα πενταπλασίαζε τον φόρτο: 10.000 requests το δευτερόλεπτο. Αυτό το δίλημμα είναι ο <b>φόρος του polling</b>."
        ],
        "labels": { "s-a": "νέα θέση" },
        "metrics": [ { "label": "Καθυστέρηση", "value": "έως 5 s" }, { "label": "Poll κάθε 1 s", "value": "10.000 / s" } ],
        "flows": [ "θέση", "GET", "νέα θέση" ]
      },
      {
        "title": "Long polling: κράτα το request ανοιχτό",
        "text": [
          "Με <b>long polling</b> ο server δεν απαντά «τίποτα νέο». Κρατά το request ανοιχτό ώσπου να υπάρξουν νέα, ή ώσπου να λήξει ένα timeout, π.χ. 30 s.",
          "Μόλις η Ana πάρει απάντηση, η σελίδα της ξαναρωτά. Τα νέα φτάνουν σχεδόν αμέσως, και τα requests πέφτουν σε περίπου 330 το δευτερόλεπτο."
        ],
        "labels": { "a-s": "GET, σε αναμονή" },
        "metrics": [ { "label": "Requests", "value": "~330 / s" }, { "label": "Καθυστέρηση", "value": "~0 s" } ],
        "flows": [ "GET (αναμονή)", "θέση", "νέα θέση" ],
        "callout": "10.000 requests σε αναμονή · απάντηση με νέα ή μετά από 30 s"
      },
      {
        "title": "Server-Sent Events: ένα response που δεν τελειώνει ποτέ",
        "text": [
          "Με <b>Server-Sent Events</b> (SSE) ο browser στέλνει ένα GET και ο server απαντά με <code>text/event-stream</code>, και μετά συνεχίζει να γράφει.",
          "Κάθε event είναι λίγες γραμμές κειμένου με ένα <code>id</code> και <code>data</code>. Ένα request ανά θεατή, για όσο είναι ανοιχτή η σελίδα."
        ],
        "labels": { "a-s": "GET, μία φορά", "s-a": "event stream" },
        "metrics": [ { "label": "Requests", "value": "1 ανά θεατή" }, { "label": "Ανοιχτά streams", "value": "10.000" } ],
        "flows": [ "θέση", "id: 41", "id: 42" ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "Η σύνδεση πέφτει: συνέχισε από εκεί που έμεινες",
        "text": [
          "Το τρένο της Ana μπαίνει σε τούνελ και το stream σπάει. Το EventSource του browser ξανασυνδέεται μόνο του λίγα δευτερόλεπτα μετά.",
          "Στέλνει <b>Last-Event-ID</b>: 42, οπότε ο server ξαναστέλνει το event 43, που η Ana έχασε, και συνεχίζει."
        ],
        "takeaway": "Το polling ρωτά, το long polling περιμένει, το SSE κάνει stream. Για νέα από server σε browser, το SSE είναι το πιο απλό που είναι live.",
        "labels": { "a-s": "επανασύνδεση" },
        "metrics": [ { "label": "Χαμένα events", "value": "0" } ],
        "flows": [ "Last-Event-ID: 42", "id: 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Μια σελίδα μετοχών κάνει poll κάθε 2 s για 6.000 θεατές, αλλά οι τιμές αλλάζουν μία φορά κάθε 20 s. Περίπου πόσα requests το δευτερόλεπτο δεν φέρνουν νέα;",
        "options": [ "300", "2.700", "3.000", "6.000" ],
        "why": "6.000 θεατές / 2 s = 3.000 requests το δευτερόλεπτο. Μόνο 1 poll στα 10 βλέπει αλλαγή, οπότε περίπου 2.700 το δευτερόλεπτο γυρίζουν άδεια."
      },
      {
        "q": "Ένα stream SSE πέφτει μετά το event 118. Τι αφήνει τον server να μη χάσει τα events 119 και 120;",
        "options": [ "Ο browser ξαναστέλνει το body του τελευταίου GET", "Ο browser ξανασυνδέεται με Last-Event-ID: 118", "Το TCP ξαναστέλνει τα χαμένα events μετά την επανασύνδεση", "Ο server αλλάζει σε long polling" ],
        "why": "Το EventSource ξανασυνδέεται μόνο του και στέλνει το τελευταίο id που είδε· ο server ξαναστέλνει ό,τι ακολουθεί. Μια νέα σύνδεση TCP δεν μπορεί να ξαναστείλει δεδομένα της παλιάς."
      }
    ]
  },
  "websockets": {
    "title": "WebSockets",
    "summary": "Μια εφαρμογή chat για ομάδες κρατά ανοιχτές 50.000 αμφίδρομες συνδέσεις: ένα HTTP upgrade, μετά frames και προς τις δύο μεριές, pings για να μένουν ζωντανές, και προσεκτικές επανασυνδέσεις όταν αντικαθίσταται ένας server.",
    "nodes": {
      "ben": { "label": "Laptop του Ben", "sub": "ανοιχτό chat" },
      "ana": { "label": "Κινητό της Ana", "sub": "ίδιο κανάλι" },
      "lb": { "label": "Load balancer", "sub": "ένα socket, ένας server" },
      "ws1": { "label": "Chat server A", "sub": "25.000 ανοιχτά sockets" },
      "ws2": { "label": "Chat server A'", "sub": "νέα έκδοση, άδειος" }
    },
    "edges": { "b-l": "GET + Upgrade", "a-l": "socket", "l-1": "ίδιο socket", "l-2": "επανασύνδεση" },
    "steps": [
      {
        "title": "Ξεκινά ως HTTP request",
        "text": [
          "Ο Ben ανοίγει το chat. Ο browser του στέλνει ένα κανονικό GET με <code>Upgrade: websocket</code>, ζητώντας αλλαγή πρωτοκόλλου σε αυτή τη σύνδεση.",
          "Ο server συμφωνεί με <b>101 Switching Protocols</b>. Από εδώ και πέρα η σύνδεση TCP δεν είναι πια HTTP: μεταφέρει frames WebSocket."
        ],
        "metrics": [ { "label": "Ανοιχτά sockets", "value": "50.000" }, { "label": "Ανά server", "value": "25.000" } ],
        "flows": [ "Upgrade", "Upgrade", "101", "101" ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Τώρα μιλούν και οι δύο όποτε θέλουν",
        "text": [
          "Ο Ben γράφει «deploy done?». Ταξιδεύει ως ένα μικρό <b>frame</b>, με μόνο 2–14 bytes header, χωρίς νέο request.",
          "Ο server το σπρώχνει κατευθείαν στο ανοιχτό socket της Ana. Καμία πλευρά δεν χρειάζεται να ρωτήσει πρώτα: το κανάλι είναι αμφίδρομο."
        ],
        "labels": { "b-l": "frames" },
        "flows": [ "frame", "frame", "push", "push" ],
        "callout": "Ben: deploy done?"
      },
      {
        "title": "Τα ήσυχα sockets κόβονται, οπότε ping",
        "text": [
          "Η Ana διαβάζει αλλά δεν λέει τίποτα για λεπτά. Τα κουτιά NAT και τα proxies κόβουν συνδέσεις που μοιάζουν αδρανείς, συχνά μετά από περίπου 60 s, και καμία άκρη δεν ενημερώνεται.",
          "Γι' αυτό ο server στέλνει ένα frame <b>ping</b> κάθε 30 s και το κινητό απαντά με pong. Η κίνηση κρατά ανοιχτή τη διαδρομή και αποδεικνύει ότι η άλλη άκρη ζει."
        ],
        "metrics": [ { "label": "Ping κάθε", "value": "30 s" }, { "label": "Κόψιμο αδράνειας", "value": "~60 s" } ],
        "flows": [ "ping", "ping", "pong", "pong" ]
      },
      {
        "title": "Κάθε socket είναι καρφωμένο σε έναν server",
        "text": [
          "Ώρα για deploy του server A. Τα 25.000 sockets του ζουν σε αυτό το μηχάνημα· ο load balancer δεν μπορεί να τα μεταφέρει σε άλλο.",
          "Έτσι ο A κάνει <b>drain</b>: σταματά να δέχεται νέα sockets και στέλνει σε κάθε client ένα frame Close (κωδικός 1001, «going away»). Ένα νέο αντίγραφο, ο A', είναι έτοιμο."
        ],
        "subs": { "ws1": "κάνει drain" },
        "metrics": [ { "label": "Clients για μεταφορά", "value": "25.000" } ],
        "flows": [ "Close 1001", "Close", "Close" ]
      },
      {
        "title": "Επανασύνδεση με backoff και jitter",
        "text": [
          "Αν 25.000 clients ξανασυνδεθούν το ίδιο δευτερόλεπτο, ο A' πνίγεται. Κάθε client περιμένει τυχαία 0–5 s πριν ξανασυνδεθεί, και διπλασιάζει αυτό το όριο μετά από κάθε αποτυχία: 10 s, 20 s…",
          "Αυτό είναι το <b>exponential backoff με jitter</b>. Οι επανασυνδέσεις απλώνονται και ο A' γεμίζει ομαλά."
        ],
        "takeaway": "Τα sockets μακράς ζωής θέλουν keepalives, ήπιο drain και επανασυνδέσεις με jitter.",
        "subs": { "ws2": "25.000 ανοιχτά sockets", "ws1": "άδειος, σβήνει άφοβα" },
        "labels": { "a-l": "επανασύνδεση", "b-l": "επανασύνδεση" },
        "metrics": [ { "label": "Όλοι μαζί", "value": "25.000 / s" }, { "label": "Με jitter", "value": "~5.000 / s" } ],
        "flows": [ "retry +0,4 s", "retry +1,7 s", "Upgrade" ]
      }
    ],
    "quiz": [
      {
        "q": "Ένα chat WebSocket δουλεύει στο γραφείο, αλλά τα κινητά με mobile data σταματούν σιωπηλά να παίρνουν μηνύματα μετά από ένα λεπτό ησυχίας. Ποια είναι η πιο πιθανή λύση;",
        "options": [ "Αλλαγή του server σε HTTP/2", "Αποστολή frames ping/pong κάθε 20–30 s", "Μεγαλύτερο TCP window", "Νέο socket για κάθε μήνυμα" ],
        "why": "Ένα middlebox έκοψε την αδρανή σύνδεση χωρίς να το πει σε καμία πλευρά. Τα τακτικά pings την κρατούν ενεργή και αποκαλύπτουν γρήγορα τις νεκρές άκρες."
      },
      {
        "q": "Γιατί οι clients προσθέτουν τυχαίο jitter στην καθυστέρηση επανασύνδεσης;",
        "options": [ "Για να γίνει πιο ασφαλές το handshake του WebSocket", "Ώστε χιλιάδες clients που κόπηκαν την ίδια στιγμή να μην ξανασυνδεθούν όλοι την ίδια στιγμή", "Γιατί οι browsers μπλοκάρουν επανασύνδεση νωρίτερα από 5 s", "Για να μείνει η σύνδεση καρφωμένη στον παλιό server" ],
        "why": "Clients που αποσυνδέθηκαν μαζί θα ξαναδοκίμαζαν μαζί. Η τυχαιότητα απλώνει το κοπάδι στον χρόνο, ώστε να μην πέσει ο νέος server."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Streaming ενός response, και backpressure",
    "summary": "Ένας server κάνει stream ένα αρχείο 4 GB σε ένα κινητό που διαβάζει 2 MB/s· χωρίς backpressure η μνήμη του ανεβαίνει στα 2 GB, με backpressure η μνήμη μένει σταθερή.",
    "nodes": {
      "file": { "label": "Αρχείο backup", "sub": "4 GB · δίσκος 500 MB/s" },
      "app": { "label": "Download server", "sub": "μνήμη: 50 MB" },
      "buf": { "label": "Socket buffer", "sub": "kernel · ~4 MB" },
      "ana": { "label": "Κινητό της Ana", "sub": "διαβάζει 2 MB/s σε 4G" }
    },
    "edges": { "f-a": "διαβάζει 64 KB", "a-b": "γράφει", "b-p": "δεδομένα", "p-b": "ACKs", "b-a": "γεμάτο: περίμενε" },
    "steps": [
      {
        "title": "Στείλε το body κομμάτι κομμάτι",
        "text": [
          "Η Ana κατεβάζει ένα backup 4 GB. Ο server δεν το φορτώνει ποτέ ολόκληρο: διαβάζει 64 KB, τα γράφει στο socket, διαβάζει το επόμενο κομμάτι. Αυτό είναι <b>streaming</b>.",
          "Το HTTP/1.1 χρησιμοποιεί chunked transfer όταν το μέγεθος δεν είναι ακόμα γνωστό (τα tokens ενός μοντέλου AI)· το HTTP/2 στέλνει frames DATA. Η ίδια ιδέα."
        ],
        "metrics": [ { "label": "Αρχείο", "value": "4 GB" }, { "label": "Μνήμη server", "value": "50 MB" } ],
        "flows": [ "chunk", "chunk", "chunk" ]
      },
      {
        "title": "Ο αναγνώστης είναι 250× πιο αργός",
        "text": [
          "Ο δίσκος δίνει 500 MB/s· το κινητό της Ana σε 4G παίρνει 2 MB/s. Το <b>receive window</b> του TCP λέει στον server πόσα ακόμα μπορεί να δεχτεί το κινητό.",
          "Σύντομα το παράθυρο γεμίζει και το socket buffer του kernel, λίγα MB, γεμίζει κι αυτό. Τα δεδομένα φεύγουν μόνο όσο γρήγορα διαβάζει η Ana."
        ],
        "subs": { "buf": "kernel · 4 MB, γεμάτο" },
        "metrics": [ { "label": "Δίσκος", "value": "500 MB/s" }, { "label": "Κινητό", "value": "2 MB/s" } ],
        "flows": [ "segment", "window: 0" ]
      },
      {
        "title": "Αγνόησέ το, και η μνήμη εκρήγνυται",
        "text": [
          "Ένας αφελής server συνεχίζει να διαβάζει το αρχείο και βάζει κάθε κομμάτι που δεν μπορεί να στείλει σε μια <b>απεριόριστη ουρά</b> στη δική του μνήμη.",
          "Τέσσερα δευτερόλεπτα μετά 2 GB περιμένουν στη RAM. Δέκα αργά downloads σαν της Ana και η διεργασία μένει χωρίς μνήμη και σκοτώνεται."
        ],
        "subs": { "app": "μνήμη: 2 GB σε ουρά" },
        "metrics": [ { "label": "Μνήμη server", "value": "2 GB" }, { "label": "10 τέτοιοι χρήστες", "value": "out of memory" } ],
        "flows": [ "chunk", "μπλοκ" ],
        "callout": "ουρά: 32.000 chunks και μεγαλώνει"
      },
      {
        "title": "Backpressure: το γεμάτο buffer λέει «περίμενε»",
        "text": [
          "Η λύση είναι το <b>backpressure</b>. Όταν το socket buffer είναι γεμάτο, ένα write μπλοκάρει ή επιστρέφει «όχι τώρα» (στο Node, το <code>write()</code> επιστρέφει false).",
          "Ο server ακούει: σταματά να διαβάζει το αρχείο μέχρι να αδειάσει το buffer. Τίποτα δεν στοιβάζεται στη μνήμη του."
        ],
        "subs": { "app": "μνήμη: 50 MB, σε παύση" },
        "metrics": [ { "label": "Μνήμη server", "value": "50 MB" } ],
        "flows": [ "παύση" ]
      },
      {
        "title": "Ο πιο αργός αναγνώστης ορίζει τον ρυθμό",
        "text": [
          "Το κινητό της Ana διαβάζει, τα ACKs ανοίγουν το παράθυρο, το buffer αδειάζει και ο server διαβάζει τα επόμενα 64 KB. Όλη η αλυσίδα τρέχει στα 2 MB/s, <b>από άκρη σε άκρη</b>.",
          "Η ίδια αλυσίδα καλύπτει ένα token stream AI: ένας αργός client φρενάρει τα writes του server αντί να γεμίζει τη μνήμη του."
        ],
        "takeaway": "Μην κάνεις ποτέ buffering χωρίς όριο: όταν ο αναγνώστης είναι αργός, πάγωσε τον γράφοντα.",
        "subs": { "app": "μνήμη: 50 MB, σταθερή", "buf": "kernel · ~4 MB" },
        "labels": { "b-a": "άδειασε: πάμε" },
        "metrics": [ { "label": "Μνήμη server", "value": "50 MB, σταθερή" }, { "label": "Ταχύτητα", "value": "2 MB/s άκρη σε άκρη" } ],
        "flows": [ "window ανοιχτό", "άδειασε", "chunk", "chunk" ]
      }
    ],
    "quiz": [
      {
        "q": "Ένα proxy διαβάζει από ένα γρήγορο backend και γράφει σε αργούς clients. Η μνήμη του μεγαλώνει μέχρι να καταρρεύσει. Τι λείπει;",
        "options": [ "Μεγαλύτερο αρχικό TCP window", "Backpressure: σταμάτα να διαβάζεις από το backend όσο το socket του client είναι γεμάτο", "Chunked transfer encoding", "Περισσότερα worker threads" ],
        "why": "Το proxy συνεχίζει να δέχεται δεδομένα που δεν μπορεί να δώσει παρακάτω. Το πάγωμα της πλευράς ανάγνωσης όταν η πλευρά εγγραφής είναι γεμάτη κρατά τη μνήμη φραγμένη."
      }
    ]
  }
});
