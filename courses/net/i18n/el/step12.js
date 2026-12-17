// Ελληνικά: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC vs REST, και τι προσθέτει το δίκτυο",
    "summary": "Ένα checkout service χρεώνει μια κάρτα μέσω του payments service· μια χαμένη απάντηση και ένα τυφλό retry χρεώνουν τον πελάτη δύο φορές, ώσπου ένα idempotency key κάνει τα retries ασφαλή.",
    "nodes": {
      "style": { "label": "RPC: payments.Charge(881, 40)", "sub": "REST: POST /charges {order: 881}" },
      "checkout": { "label": "Checkout service", "sub": "παραγγελία 881 · $40" },
      "pay": { "label": "Payments service", "sub": "χρεώνει κάρτες" },
      "db": { "label": "Πίνακας χρεώσεων", "sub": "άδειος" }
    },
    "edges": { "c-p": "Charge", "p-c": "αποτέλεσμα", "p-d": "insert" },
    "steps": [
      {
        "title": "Μια κλήση που μοιάζει τοπική",
        "text": [
          "Το checkout πρέπει να χρεώσει $40 για την παραγγελία 881. Με <b>RPC</b> (remote procedure call) ο κώδικας λέει <code>payments.Charge(881, 40)</code>, σαν η συνάρτηση να ζούσε στο ίδιο πρόγραμμα.",
          "Το REST λέει το ίδιο πράγμα ως resource: <code>POST /charges</code>. Όπως και να 'χει, το request περνά από δίκτυο."
        ],
        "metrics": [ { "label": "Τοπική κλήση", "value": "~50 ns" }, { "label": "Κλήση δικτύου", "value": "~2 ms" } ],
        "flows": [ "Charge", "ok" ]
      },
      {
        "title": "Η απάντηση χάνεται",
        "text": [
          "Αυτή τη φορά το payments χρεώνει την κάρτα και την αποθηκεύει, αλλά η απάντηση χάνεται στον δρόμο πίσω. Μετά το <b>timeout</b> των 2 s, το checkout σταματά να περιμένει.",
          "Χάθηκε το request, είναι αργό το payments, ή εξαφανίστηκε η απάντηση; Από την πλευρά του checkout τα τρία μοιάζουν ακριβώς ίδια."
        ],
        "subs": { "db": "παραγγελία 881: $40" },
        "metrics": [ { "label": "Timeout", "value": "2 s" } ],
        "flows": [ "Charge", "$40", "ok (χάθηκε)" ],
        "callout": "timeout μετά από 2 s: χρεώθηκε ή όχι;"
      },
      {
        "title": "Ένα τυφλό retry χρεώνει δύο φορές",
        "text": [
          "Το checkout ξαναδοκιμάζει την ίδια κλήση. Το payments δεν έχει τρόπο να ξέρει ότι είναι επανάληψη, οπότε χρεώνει την κάρτα ξανά.",
          "Μια τοπική συνάρτηση τρέχει μία φορά· μια απομακρυσμένη μπορεί να τρέξει <b>μηδέν, μία ή δύο φορές</b>. Ο πελάτης τώρα πληρώνει $80."
        ],
        "subs": { "db": "παραγγελία 881: $40, $40" },
        "metrics": [ { "label": "Χρεώθηκαν", "value": "$80" } ],
        "flows": [ "retry", "πάλι $40", "ok" ]
      },
      {
        "title": "Ένα idempotency key κάνει το retry ασφαλές",
        "text": [
          "Τώρα το checkout φτιάχνει ένα μοναδικό <b>idempotency key</b>, 7f3c, μία φορά ανά παραγγελία, και το στέλνει με κάθε προσπάθεια.",
          "Το payments αποθηκεύει το key μαζί με το αποτέλεσμα. Όταν φτάνει το retry πάλι με 7f3c, επιστρέφει το αποθηκευμένο αποτέλεσμα και δεν χρεώνει τίποτα."
        ],
        "subs": { "db": "7f3c → παραγγελία 881: $40" },
        "labels": { "c-p": "Charge + key" },
        "metrics": [ { "label": "Χρεώθηκαν", "value": "$40" } ],
        "flows": [ "retry · key 7f3c", "7f3c ξανά;", "ίδιο αποτέλεσμα" ]
      },
      {
        "title": "Retry με backoff, μέσα σε έναν προϋπολογισμό",
        "text": [
          "Τα retries πρέπει να περιμένουν περισσότερο κάθε φορά, περίπου 100 ms, 200 ms, μετά 400 ms με λίγη τυχαιότητα, και να σταματούν μετά από 3 retries. Αυτό είναι το <b>backoff</b>.",
          "Δίνει σε ένα service που δυσκολεύεται χώρο να συνέλθει αντί να το σφυροκοπά."
        ],
        "takeaway": "Μια απομακρυσμένη κλήση μπορεί να λήξει, να αποτύχει στη μέση ή να τρέξει δύο φορές: βάλε timeouts, κάνε retry με backoff, και κάνε τα retries idempotent.",
        "metrics": [ { "label": "Backoff", "value": "100 → 200 → 400 ms" }, { "label": "Μέγιστα retries", "value": "3" } ],
        "flows": [ "δοκ. 1", "δοκ. 2 (+100 ms)", "ok" ]
      }
    ],
    "quiz": [
      {
        "q": "Μια κλήση «στείλε ετικέτα αποστολής» λήγει (timeout). Τι ξέρει πραγματικά αυτός που κάλεσε;",
        "options": [ "Η ετικέτα δεν στάλθηκε", "Η ετικέτα στάλθηκε", "Τίποτα σίγουρο: μπορεί να έτρεξε, μπορεί και όχι", "Το δίκτυο έχει πέσει" ],
        "why": "Ένα timeout λέει μόνο ότι δεν ήρθε απάντηση έγκαιρα. Το request μπορεί να χάθηκε, να τρέχει ακόμα, ή να ολοκληρώθηκε με την απάντηση χαμένη."
      },
      {
        "q": "Ποιο request είναι ασφαλές για τυφλό retry χωρίς idempotency key;",
        "options": [ "POST /charges (χρέωση $40)", "GET /orders/881", "POST /emails (στείλε απόδειξη)", "POST /transfers ($100 στον Ben)" ],
        "why": "Η ανάγνωση μιας παραγγελίας δεν αλλάζει τίποτα, οπότε το να τρέξει δύο φορές είναι αβλαβές. Χρεώσεις, emails και μεταφορές επαναλαμβάνουν το αποτέλεσμά τους σε κάθε εκτέλεση."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Ένα order service καλεί το inventory, που καλεί το pricing: ένα συμβόλαιο .proto, παραγόμενος κώδικας, συμπαγή binary μηνύματα πάνω σε HTTP/2, και ένα deadline 300 ms που ταξιδεύει με την κλήση.",
    "nodes": {
      "proto": { "label": "inventory.proto", "sub": "service Inventory { rpc Reserve }", "tag": "contract" },
      "order": { "label": "Order service", "sub": "γραμμένο σε Go" },
      "inv": { "label": "Inventory", "sub": "γραμμένο σε Java" },
      "price": { "label": "Pricing", "sub": "γραμμένο σε Python" },
      "shapes": { "label": "unary · server stream", "sub": "client stream · bidi stream" },
      "browser": { "label": "Browser της Ana", "sub": "shop.example" },
      "proxy": { "label": "gRPC-Web proxy", "sub": "μεταφράζει για browsers" }
    },
    "edges": { "pr-o": "client stub", "pr-i": "κώδικας server", "o-i": "Reserve", "i-p": "GetPrice", "b-x": "gRPC-Web", "x-i": "gRPC" },
    "steps": [
      {
        "title": "Ξεκίνα από το συμβόλαιο",
        "text": [
          "Οι ομάδες γράφουν ένα <b>αρχείο .proto</b>: το service Inventory, τη μέθοδό του <code>Reserve</code>, και τα ακριβή πεδία του request και της απάντησης.",
          "Ένας compiler, ο <code>protoc</code>, παράγει ένα client stub σε Go και έναν σκελετό server σε Java. Κανείς δεν γράφει με το χέρι τον κώδικα δικτύου."
        ],
        "metrics": [ { "label": "Γλώσσες", "value": "Go, Java, Python" } ],
        "flows": [ "παραγωγή", "παραγωγή" ]
      },
      {
        "title": "Μια unary κλήση: binary πάνω σε HTTP/2",
        "text": [
          "Το Order καλεί <code>Reserve(sku \"A-42\", qty 2)</code>. Το request κωδικοποιείται ως <b>Protobuf</b>: 8 bytes, ενώ το ίδιο σε JSON θα ήταν 22.",
          "Ταξιδεύει ως ένα stream σε μια μακρόβια σύνδεση HTTP/2, οπότε εκατοντάδες κλήσεις μοιράζονται αυτή τη σύνδεση ταυτόχρονα."
        ],
        "metrics": [ { "label": "Protobuf", "value": "8 bytes" }, { "label": "JSON", "value": "22 bytes" } ],
        "flows": [ "Reserve", "απάντηση" ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 bytes)"
      },
      {
        "title": "Τέσσερα σχήματα κλήσης",
        "text": [
          "Δεν είναι κάθε κλήση ένα request, μία απάντηση. Το Pricing προσφέρει το <code>WatchPrice</code>, ένα <b>server stream</b>: ένα request, και μετά ένα νέο μήνυμα σε κάθε αλλαγή τιμής.",
          "Το gRPC έχει επίσης client streams (πολλά μηνύματα πάνω, μία απάντηση) και αμφίδρομα streams, όλα στην ίδια σύνδεση HTTP/2."
        ],
        "labels": { "i-p": "WatchPrice" },
        "flows": [ "WatchPrice", "$19,90", "$18,50" ]
      },
      {
        "title": "Το deadline ταξιδεύει με την κλήση",
        "text": [
          "Το Order δίνει σε όλη την αλυσίδα ένα <b>deadline</b> 300 ms. Το Inventory ξοδεύει 120 ms, μετά καλεί το pricing με μόνο τα 180 ms που απομένουν.",
          "Το Pricing είναι αργό σήμερα. Στα 300 ms κάθε hop παίρνει DEADLINE_EXCEEDED και σταματά να δουλεύει για μια απάντηση που δεν περιμένει κανείς."
        ],
        "subs": { "price": "αργό: 250 ms" },
        "labels": { "i-p": "GetPrice" },
        "metrics": [ { "label": "Deadline", "value": "300 ms" }, { "label": "Μένουν για pricing", "value": "180 ms" } ],
        "flows": [ "300 ms", "μένουν 180 ms", "DEADLINE_EXCEEDED", "DEADLINE_EXCEEDED" ]
      },
      {
        "title": "Οι browsers θέλουν μεταφραστή",
        "text": [
          "Ο κώδικας του browser δεν μπορεί να ελέγξει τα frames και τα trailers του HTTP/2 όπως θέλει το gRPC. Γι' αυτό ο browser της Ana μιλά <b>gRPC-Web</b> σε ένα proxy, που το κάνει αληθινό gRPC.",
          "Το gRPC-Web δεν έχει client ή αμφίδρομα streams· για αμφίδρομο κανάλι στον browser, τα WebSockets μένουν η συνηθισμένη επιλογή."
        ],
        "takeaway": "gRPC: ένα συμβόλαιο .proto, παραγόμενος κώδικας, binary μηνύματα σε HTTP/2, deadlines που διαδίδονται.",
        "flows": [ "gRPC-Web", "gRPC", "απάντηση" ]
      }
    ],
    "quiz": [
      {
        "q": "Ένα gateway καλεί το service A με deadline 500 ms. Το A δουλεύει 350 ms, μετά καλεί το B. Πόσο μπορεί να πάρει το B πριν ξεπεραστεί το deadline;",
        "options": [ "500 ms", "Περίπου 150 ms", "350 ms", "Απεριόριστα: το B έχει δικό του deadline" ],
        "why": "Το deadline είναι ένα σημείο στον χρόνο κοινό για όλη την αλυσίδα. Όταν καλείται το B μένουν μόνο τα 150 ms."
      },
      {
        "q": "Γιατί μια ιστοσελίδα χρησιμοποιεί gRPC-Web μέσω proxy αντί να καλεί απευθείας έναν gRPC server;",
        "options": [ "Οι browsers δεν μπορούν να στείλουν binary δεδομένα", "Τα APIs του browser δεν δίνουν τον χαμηλού επιπέδου έλεγχο του HTTP/2 (frames, trailers) που θέλει το gRPC", "Το gRPC δουλεύει μόνο πάνω σε UDP", "Το Protobuf δεν διαβάζεται σε JavaScript" ],
        "why": "Τα fetch και XHR κρύβουν το framing και τα trailers του HTTP/2. Το proxy γεφυρώνει μια μορφή φιλική για browsers με το native gRPC."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Schemas που εξελίσσονται: Protobuf vs Thrift",
    "summary": "Σε ένα rolling deploy, οι v1 και v2 δύο services ανταλλάσσουν μηνύματα παραγγελίας· τα αριθμημένα πεδία αφήνουν τον παλιό και τον νέο κώδικα να διαβάζουν ο ένας τον άλλον, ώσπου κάποιος ξαναχρησιμοποιεί έναν αριθμό.",
    "nodes": {
      "schema": { "label": "order.proto", "sub": "id = 1 · qty = 2", "tag": "schema" },
      "cart": { "label": "Cart service", "sub": "v1" },
      "ship": { "label": "Shipping", "sub": "v1" },
      "cartOld": { "label": "Cart service", "sub": "v1, παλιό instance" },
      "shipNew": { "label": "Shipping", "sub": "v2, μόλις έγινε deploy" },
      "thrift": { "label": "Thrift: 1: string id", "sub": "encoding και transport χωριστά" }
    },
    "edges": { "c-s": "μήνυμα Order", "o-n": "Order (v1)" },
    "steps": [
      {
        "title": "Το καλώδιο κουβαλά αριθμούς, όχι ονόματα",
        "text": [
          "Το Cart στέλνει στο Shipping μια παραγγελία. Το schema του, γραμμένο σε μια <b>IDL</b> (interface definition language), δίνει σε κάθε πεδίο έναν αριθμό: id = 1, qty = 2.",
          "Αυτοί οι αριθμοί, όχι τα ονόματα, πάνε στο καλώδιο με κάθε τιμή. Αυτή η μικρή λεπτομέρεια είναι που αφήνει ένα schema να αλλάζει με ασφάλεια."
        ],
        "flows": [ "1:\"881\" 2:3" ],
        "callout": "πεδίο 1 = id \"881\", πεδίο 2 = qty 3"
      },
      {
        "title": "Νέος γράφων, παλιός αναγνώστης: προσπέρνα ό,τι δεν ξέρεις",
        "text": [
          "Το rolling deploy φτάνει πρώτα στο Cart. Η v2 προσθέτει <code>gift_note = 3</code> και το στέλνει.",
          "Το Shipping είναι ακόμα v1 και δεν έχει ακούσει ποτέ για το πεδίο 3. Κάθε πεδίο κουβαλά τύπο και μήκος, οπότε η v1 απλώς το προσπερνά: ένα <b>unknown field</b>, όχι σφάλμα."
        ],
        "subs": { "schema": "id = 1 · qty = 2 · gift_note = 3", "cart": "v2" },
        "metrics": [ { "label": "v2 → v1", "value": "δουλεύει" } ],
        "flows": [ "1 · 2 · 3:\"Happy b-day\"" ],
        "callout": "πεδίο 3; άγνωστο: προσπέρνα τα 13 bytes"
      },
      {
        "title": "Παλιός γράφων, νέος αναγνώστης: πάρε το default",
        "text": [
          "Στο μεταξύ ένα instance του Cart που δεν ενημερώθηκε ακόμα στέλνει μια παραγγελία v1 στο νέο Shipping v2.",
          "Το πεδίο 3 λείπει, οπότε η v2 διαβάζει το <b>default</b>, ένα κενό gift note. Δουλεύουν και οι δύο κατευθύνσεις, οπότε οι δύο εκδόσεις τρέχουν δίπλα δίπλα σε όλο το deploy."
        ],
        "metrics": [ { "label": "v2 → v1", "value": "δουλεύει" }, { "label": "v1 → v2", "value": "δουλεύει" } ],
        "flows": [ "1 · 2" ],
        "callout": "λείπει gift_note → \"\""
      },
      {
        "title": "Μην ξαναχρησιμοποιείς ποτέ έναν αριθμό",
        "text": [
          "Αργότερα κάποιος σβήνει το qty και δίνει τον αριθμό του, 2, σε ένα νέο πεδίο κειμένου, coupon. Το παλιό Shipping νομίζει ακόμα ότι το πεδίο 2 είναι το qty.",
          "Τώρα το \"SAVE10\" φτάνει εκεί που ανήκει αριθμός: το parse αποτυγχάνει ή τα δεδομένα είναι σιωπηλά λάθος. Η λύση είναι <code>reserved 2;</code> και ένας φρέσκος αριθμός, <b>coupon = 4</b>."
        ],
        "subs": { "schema": "id = 1 · coupon = 2 (ξανά!)" },
        "metrics": [ { "label": "Ξαναχρησιμ. αριθμός", "value": "χαλασμένο" } ],
        "flows": [ "2:\"SAVE10\"" ],
        "callout": "το πεδίο 2 έπρεπε να είναι qty: λάθος τύπος"
      },
      {
        "title": "Thrift: ίδιοι κανόνες, περισσότερες ρυθμίσεις",
        "text": [
          "Το Apache Thrift χρησιμοποιεί την ίδια ιδέα: <code>1: string id</code>, <code>2: i32 qty</code>. Πρόσθεσε πεδία ελεύθερα, μην αλλάζεις αριθμούς και μην τους ξαναχρησιμοποιείς.",
          "Η διαφορά: το Thrift σε αφήνει να διαλέξεις το <b>encoding</b> (binary, compact, JSON) και το transport χωριστά. Το Protobuf έχει μία binary μορφή, που συνήθως τη μεταφέρει το gRPC."
        ],
        "takeaway": "Τα αριθμημένα πεδία αφήνουν παλιό και νέο κώδικα να μιλούν: πρόσθεσε πεδία, μην τα ξαναχρησιμοποιείς και μην τα αναριθμείς.",
        "subs": { "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4" },
        "labels": { "c-s": "Thrift compact" },
        "flows": [ "compact" ]
      }
    ],
    "quiz": [
      {
        "q": "Το πεδίο 5 «discount» δεν χρειάζεται πια. Ποια είναι η ασφαλής αλλαγή στο schema;",
        "options": [ "Σβήσ' το και δώσε τον αριθμό 5 στο επόμενο νέο πεδίο", "Σβήσ' το και σημείωσε το 5 ως reserved", "Αναρίθμησε τα επόμενα πεδία για να κλείσει το κενό", "Μετονόμασέ το και κράτα τον αριθμό 5 για νέα σημασία" ],
        "why": "Παλιός κώδικας που είναι ακόμα σε λειτουργία μπορεί να στέλνει ή να περιμένει το πεδίο 5. Το reserved εμποδίζει οποιονδήποτε να δώσει στον αριθμό νέα σημασία."
      },
      {
        "q": "Ένα service v1 λαμβάνει μήνυμα με το πεδίο 9, που προστέθηκε στη v2. Τι γίνεται;",
        "options": [ "Το parse αποτυγχάνει με σφάλμα", "Η v1 προσπερνά το πεδίο 9 και διαβάζει τα υπόλοιπα", "Η v1 διαβάζει το πεδίο 9 ως το τελευταίο γνωστό της πεδίο", "Ζητά από τον αποστολέα να ξαναστείλει σε μορφή v1" ],
        "why": "Κάθε πεδίο κουβαλά τον αριθμό και τον wire type του, οπότε ένας αναγνώστης ξέρει πόσο μακρύ είναι ένα άγνωστο πεδίο και το προσπερνά."
      }
    ]
  }
});
