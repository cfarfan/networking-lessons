// Ελληνικά: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Ένα switch μαθαίνει πού είναι οι συσκευές",
    "summary": "Ένα switch 4 ports ξεκινά με άδειο πίνακα, μαθαίνει τη διεύθυνση MAC και το port κάθε αποστολέα, κάνει flood μόνο όταν δεν ξέρει, και σύντομα στέλνει κάθε frame σε ένα port.",
    "nodes": {
      "sw": { "label": "Switch", "sub": "4 ports" },
      "tbl": { "label": "Πίνακας MAC", "sub": "(άδειος)" },
      "ana": { "label": "Ana", "sub": "a4:5e… · port 1" },
      "ben": { "label": "Ben", "sub": "f0:18… · port 2" },
      "prn": { "label": "Εκτυπωτής", "sub": "00:1b… · port 3" },
      "nas": { "label": "File server", "sub": "3c:7d… · port 4" }
    },
    "edges": { "a-s": "port 1", "s-b": "port 2", "s-p": "port 3", "s-n": "port 4" },
    "steps": [
      {
        "title": "Ένα καινούργιο switch δεν ξέρει τίποτα",
        "text": [
          "Ένα γραφείο συνδέει τέσσερις συσκευές σε ένα <b>switch</b> 4 ports. Αντίθετα με ένα κοινό link, το switch μπορεί να στείλει ένα frame από ένα μόνο port.",
          "Για να το κάνει, πρέπει να ξέρει ποια διεύθυνση MAC βρίσκεται πίσω από ποιο port. Ο πίνακάς του ξεκινά άδειος."
        ],
        "metrics": [ { "label": "Εγγραφές", "value": "0" } ]
      },
      {
        "title": "Μάθε από τον αποστολέα",
        "text": [
          "Η Ana στέλνει ένα frame στον Ben. Μπαίνει από το port 1, από τη MAC <code>a4:5e…</code>.",
          "Το switch το σημειώνει: <b>MAC πηγής → port</b>. Τώρα ξέρει πού είναι η Ana, απλώς βλέποντάς τη να στέλνει."
        ],
        "subs": { "tbl": "a4:5e… → port 1" },
        "metrics": [ { "label": "Εγγραφές", "value": "1" } ],
        "flows": [ "προς f0:18…", "μαθαίνει" ]
      },
      {
        "title": "Άγνωστος προορισμός: flood",
        "text": [
          "Πού είναι η <code>f0:18…</code> του Ben; Δεν είναι ακόμα στον πίνακα. Οπότε το switch κάνει <b>flood</b>: αντιγράφει το frame σε κάθε port εκτός από αυτό που ήρθε.",
          "Ο Ben το κρατά· ο εκτυπωτής και ο file server το πετούν."
        ],
        "metrics": [ { "label": "Αντίγραφα", "value": "3" } ],
        "flows": [ "αντίγραφο", "αντίγραφο", "αντίγραφο" ]
      },
      {
        "title": "Η απάντηση του μαθαίνει την άλλη πλευρά",
        "text": [
          "Ο Ben απαντά. Το frame του μπαίνει από το port 2, οπότε το switch μαθαίνει <code>f0:18…</code> → port 2.",
          "Ο προορισμός, η Ana, είναι ήδη στον πίνακα, οπότε αυτό το frame βγαίνει μόνο από το port 1: <b>forwarding</b>."
        ],
        "subs": { "tbl": "a4:5e… → port 1 · f0:18… → port 2" },
        "metrics": [ { "label": "Εγγραφές", "value": "2" }, { "label": "Αντίγραφα", "value": "1" } ],
        "flows": [ "προς a4:5e…", "μαθαίνει", "μόνο port 1" ]
      },
      {
        "title": "Τώρα τα frames πάνε σε ένα port",
        "text": [
          "Από εδώ και πέρα, Ana → Ben μπαίνει από το port 1 και βγαίνει από το port 2, πουθενά αλλού. Ο εκτυπωτής και ο file server δεν το βλέπουν καν.",
          "Κάθε port παίρνει <b>μόνο τη δική του κίνηση</b>, οπότε δύο ζευγάρια μπορούν να μιλούν με πλήρη ταχύτητα ταυτόχρονα."
        ],
        "takeaway": "Μάθε την πηγή, ψάξε τον προορισμό, στείλε σε ένα port· κάνε flood μόνο όταν δεν ξέρεις.",
        "metrics": [ { "label": "Αντίγραφα", "value": "1 (ήταν 3)" } ],
        "flows": [ "προς Ben", "μόνο port 2" ]
      },
      {
        "title": "Οι εγγραφές λήγουν",
        "text": [
          "Οι συσκευές μετακινούνται και αποσυνδέονται, οπότε κάθε εγγραφή έχει χρονόμετρο, συνήθως 300 δευτερόλεπτα. Μια MAC που μένει σιωπηλή τόσο <b>λήγει</b> (aging).",
          "Μετά, το επόμενο frame γι' αυτήν γίνεται πάλι flood και το switch την ξαναμαθαίνει, λίγα frames αργότερα."
        ],
        "takeaway": "Ο πίνακας ενός switch είναι ένα cache που γεμίζει ακούγοντας.",
        "subs": { "tbl": "κάθε εγγραφή: 300 s χρονόμετρο" },
        "metrics": [ { "label": "Aging time", "value": "300 s" } ],
        "flows": [ "λήγει" ]
      }
    ],
    "quiz": [
      {
        "q": "Ένα switch δεν έχει δει ποτέ τη MAC 3c:7d… να στέλνει κάτι. Ένα frame για την 3c:7d… φτάνει στο port 1. Τι κάνει το switch;",
        "options": [ "Το πετάει", "Το στέλνει σε κάθε port εκτός από το port 1", "Το στέλνει πίσω από το port 1", "Ρωτά τον router πού είναι η 3c:7d…" ],
        "why": "Ένας άγνωστος προορισμός γίνεται flood σε όλα τα άλλα ports. Το switch θα μάθει το port της 3c:7d… την πρώτη φορά που η συσκευή θα στείλει."
      },
      {
        "q": "Πώς μαθαίνει ένα switch σε ποιο port είναι η Ana;",
        "options": [ "Από τη MAC προορισμού των frames προς την Ana", "Από τη MAC πηγής των frames που στέλνει η Ana", "Από τη διεύθυνση IP της Ana", "Τη γράφει ένας admin" ],
        "why": "Κάθε frame κουβαλά τη MAC του αποστολέα, και το switch ξέρει από ποιο port μπήκε: αυτό το ζευγάρι μπαίνει στον πίνακα."
      }
    ]
  },
  "vlans": {
    "title": "VLAN: ένα switch, ξεχωριστά δίκτυα",
    "summary": "Ένα μικρό γραφείο χωρίζει ένα switch σε ένα VLAN προσωπικού και ένα VLAN επισκεπτών, ώστε τα broadcasts των επισκεπτών να μένουν έξω και η Mallory να φτάνει τον file server μόνο μέσω router.",
    "nodes": {
      "sw": { "label": "Switch γραφείου", "sub": "ports 1–5" },
      "ana": { "label": "Ana", "sub": "προσωπικό · port 1" },
      "files": { "label": "File server", "sub": "προσωπικό · port 2" },
      "phone": { "label": "Κινητό επισκ.", "sub": "επισκ. · port 3" },
      "mal": { "label": "Mallory", "sub": "επισκ. · port 4", "tag": "attacker" },
      "rtr": { "label": "Router", "sub": "κανόνες μεταξύ VLAN" }
    },
    "edges": { "s-r": "trunk · port 5" },
    "groups": { "g10": "VLAN 10 · προσωπικό", "g20": "VLAN 20 · επισκέπτες" },
    "steps": [
      {
        "title": "Προσωπικό και επισκέπτες σε ένα switch",
        "text": [
          "Ένα μικρό γραφείο έχει ένα switch. Πάνω του είναι τα laptops του προσωπικού και ο file server, όπως και το Wi-Fi επισκεπτών.",
          "Ως ένα δίκτυο, κάθε broadcast επισκέπτη φτάνει στα μηχανήματα του προσωπικού, και η Mallory, μια επισκέπτρια, μπορεί να στείλει frames κατευθείαν στον file server. Ένα switch σημαίνει ένα <b>broadcast domain</b>."
        ],
        "metrics": [ { "label": "Δίκτυα", "value": "1" } ],
        "flows": [ "προς file server", null ]
      },
      {
        "title": "Βάλε κάθε port σε ένα VLAN",
        "text": [
          "Ο admin αναθέτει ports σε ένα <b>VLAN</b> (virtual LAN): ports 1–2 στο VLAN 10 για το προσωπικό, ports 3–4 στο VLAN 20 για επισκέπτες.",
          "Το switch τώρα συμπεριφέρεται σαν δύο ξεχωριστά switches. Ένα frame από port του VLAN 20 βγαίνει μόνο από ports του VLAN 20."
        ],
        "subs": { "sw": "VLAN 10: 1–2 · VLAN 20: 3–4" },
        "metrics": [ { "label": "Δίκτυα", "value": "2" } ],
        "flows": [ "προς file server" ],
        "callout": "το port 2 είναι VLAN 10: όχι για σένα"
      },
      {
        "title": "Τα broadcasts μένουν μέσα",
        "text": [
          "Το κινητό του επισκέπτη στέλνει ένα broadcast. Το switch το κάνει flood μόνο στο άλλο port του VLAN 20, της Mallory.",
          "Η Ana και ο file server δεν το βλέπουν ποτέ. Κάθε VLAN είναι δικό του <b>broadcast domain</b>."
        ],
        "takeaway": "Ένα VLAN χωρίζει ένα φυσικό switch σε ξεχωριστά δίκτυα.",
        "flows": [ "broadcast", null ]
      },
      {
        "title": "Ένα trunk μεταφέρει frames με tag",
        "text": [
          "Για να βγει από το VLAN του, ένα frame πρέπει να περάσει από router. Ένα καλώδιο προς τον router μεταφέρει και τα δύο VLAN: ένα <b>trunk</b>.",
          "Σε ένα trunk κάθε frame παίρνει ένα tag 802.1Q 4 bytes με τον αριθμό VLAN του (12 bits, άρα ως 4.094 VLAN)."
        ],
        "metrics": [ { "label": "Μέγεθος tag", "value": "4 B" }, { "label": "VLAN IDs", "value": "1–4094" } ],
        "flows": [ "frame", "tag 10" ],
        "callout": "tag 802.1Q: VLAN 10"
      },
      {
        "title": "Ο router αποφασίζει ποιος περνά",
        "text": [
          "Η Mallory ξαναδοκιμάζει. Το frame της φτάνει στον router με tag 20. Ο router έχει κανόνα: οι επισκέπτες φτάνουν το internet, όχι το VLAN 10.",
          "Πετάει το packet της. Το πέρασμα ανάμεσα σε VLAN είναι τώρα <b>απόφαση routing</b> με κανόνες, όχι ατύχημα."
        ],
        "takeaway": "Ίδιο VLAN: παραδίδει το switch. Άλλο VLAN: μόνο μέσω router, με τους κανόνες του.",
        "subs": { "rtr": "επισκ. → προσωπικό: όχι" },
        "metrics": [ { "label": "Mallory → files", "value": "μπλοκ" } ],
        "flows": [ "προς file server", "tag 20" ]
      }
    ],
    "quiz": [
      {
        "q": "Τα ports 1–2 είναι VLAN 10 και τα 3–4 VLAN 20 σε ένα switch χωρίς trunk. Μια συσκευή στο port 3 στέλνει broadcast. Ποια ports το παίρνουν;",
        "options": [ "1, 2 και 4", "Μόνο το 4", "Κανένα", "Όλα, γιατί τα broadcasts πάνε παντού" ],
        "why": "Ένα broadcast γίνεται flood μόνο μέσα στο δικό του VLAN. (Αν ένα trunk μετέφερε και το VLAN 20, ο router θα έπαιρνε κι αυτός ένα αντίγραφο με tag.)"
      },
      {
        "q": "Γιατί ένα trunk link προσθέτει ένα tag 802.1Q σε κάθε frame;",
        "options": [ "Για να κρυπτογραφήσει το frame", "Για να ξέρει η άλλη άκρη σε ποιο VLAN ανήκει το frame", "Για να χωρέσει το frame στο MTU", "Για να αντικαταστήσει τις διευθύνσεις MAC" ],
        "why": "Ένα καλώδιο μεταφέρει πολλά VLAN· το VLAN ID των 12 bits στο tag λέει στον παραλήπτη σε ποιο δίκτυο είναι κάθε frame."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: γιατί ένας βρόχος λιώνει το δίκτυο",
    "summary": "Τρία switches καλωδιωμένα σε τρίγωνο παγιδεύουν ένα broadcast σε ατέλειωτο βρόχο· το spanning tree μπλοκάρει ένα port για να σπάσει τον βρόχο και το ξανανοίγει όταν πέσει ένα link.",
    "nodes": {
      "s1": { "label": "Switch 1", "sub": "ID 4096" },
      "s2": { "label": "Switch 2", "sub": "ID 8192" },
      "s3": { "label": "Switch 3", "sub": "ID 32768" },
      "ana": { "label": "Ana", "sub": "στο switch 2" },
      "ben": { "label": "Ben", "sub": "στο switch 3" }
    },
    "edges": { "2-1": "καλώδιο A", "1-3": "καλώδιο B", "3-2": "εφεδρικό" },
    "steps": [
      {
        "title": "Ένα εφεδρικό καλώδιο φτιάχνει τρίγωνο",
        "text": [
          "Ένα γραφείο συνδέει τρία switches. Για να αντέξει αν κοπεί ένα καλώδιο, κάποιος προσθέτει τρίτο καλώδιο ανάμεσα στα switches 2 και 3.",
          "Τώρα υπάρχουν δύο διαδρομές ανάμεσα σε κάθε δύο switches: ένας <b>βρόχος</b> (loop)."
        ],
        "metrics": [ { "label": "Διαδρομές μεταξύ switches", "value": "2" } ]
      },
      {
        "title": "Ένα broadcast γυρίζει γύρω γύρω",
        "text": [
          "Η Ana στέλνει ένα broadcast. Το switch 2 το κάνει flood στα switches 1 και 3. Το καθένα το στέλνει στο άλλο, που το στέλνει πίσω στο switch 2.",
          "Τα frames Ethernet δεν έχουν μετρητή hops, οπότε τίποτα δεν τα σκοτώνει: ένας <b>broadcast loop</b>."
        ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Broadcast storm",
        "text": [
          "Κάθε γύρος φτιάχνει περισσότερα αντίγραφα, και κάθε αντίγραφο γίνεται πάλι flood. Μέσα σε ένα δευτερόλεπτο τα links γεμίζουν: ένα <b>broadcast storm</b>.",
          "Τα switches βλέπουν τη MAC της Ana να φτάνει από διαφορετικά ports και ξαναγράφουν συνέχεια τους πίνακές τους. Η κίνηση του Ben δεν περνά."
        ],
        "metrics": [ { "label": "Χρήση link", "value": "100%" }, { "label": "Χαμένα frames", "value": "τα περισσότερα" } ],
        "flows": [ "αντίγραφα", null, null ]
      },
      {
        "title": "Το spanning tree μπλοκάρει ένα port",
        "text": [
          "Με το <b>spanning tree protocol</b>, τα switches ανταλλάσσουν μικρά μηνύματα (BPDUs) και εκλέγουν μια ρίζα (root): το μικρότερο ID, το switch 1.",
          "Κάθε switch κρατά την καλύτερη διαδρομή του προς τη ρίζα. Στο εφεδρικό καλώδιο, το port του switch 3 χάνει και μπλοκάρεται: δεν περνούν frames δεδομένων. Ο βρόχος χάθηκε."
        ],
        "takeaway": "Το spanning tree κάνει έναν βρόχο δέντρο, κλείνοντας ακριβώς όσα ports χρειάζεται.",
        "subs": { "s1": "ID 4096 · root", "s3": "ID 32768 · 1 port μπλοκ" },
        "labels": { "3-2": "μπλοκ" },
        "callout": "κερδίζει το μικρότερο ID: είμαι root"
      },
      {
        "title": "Κάθε broadcast περνά κάθε link μία φορά",
        "text": [
          "Το broadcast της Ana πηγαίνει τώρα switch 2 → switch 1 → switch 3 → Ben, και σταματά. Τίποτα δεν γυρίζει πίσω.",
          "Το εφεδρικό καλώδιο κάθεται αδρανές, μια διαδρομή <b>standby</b>."
        ],
        "metrics": [ { "label": "Αντίγραφα ανά broadcast", "value": "1 ανά link" } ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Ένα καλώδιο κόβεται: το εφεδρικό ανοίγει",
        "text": [
          "Το καλώδιο A κόβεται. Τα switches βλέπουν ότι λείπουν BPDUs, ξαναϋπολογίζουν το δέντρο, και το switch 3 <b>ξεμπλοκάρει</b> το port του.",
          "Το rapid spanning tree το κάνει σε περίπου ένα δευτερόλεπτο· το αρχικό πρωτόκολλο ήθελε 30–50 δευτερόλεπτα."
        ],
        "takeaway": "Τα εφεδρικά καλώδια είναι ασφαλή μόνο με spanning tree: μία διαδρομή σε χρήση, οι άλλες σε standby.",
        "subs": { "s3": "ID 32768 · όλα forwarding" },
        "labels": { "3-2": "τώρα forwarding" },
        "metrics": [ { "label": "Ανάκαμψη (RSTP)", "value": "~1 s" }, { "label": "Κλασικό STP", "value": "30–50 s" } ],
        "flows": [ "broadcast", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Γιατί ένα broadcast μπορεί να γυρίζει για πάντα σε βρόχο switches, ενώ ένα IP packet σε routing loop κάποτε πεθαίνει;",
        "options": [ "Τα switches είναι πιο γρήγορα από τους routers", "Τα frames Ethernet δεν έχουν TTL ή μετρητή hops· τα IP packets έχουν", "Τα broadcasts είναι μεγαλύτερα", "Οι routers πετούν όλα τα broadcasts" ],
        "why": "Κάθε router μειώνει το TTL ενός IP packet και το πετάει στο 0. Ένα switch προωθεί τα frames αμετάβλητα, οπότε ένα frame σε βρόχο δεν λήγει ποτέ."
      },
      {
        "q": "Τέσσερα switches είναι συνδεδεμένα σε δαχτυλίδι (τέσσερα καλώδια). Με spanning tree, πόσα καλώδια μεταφέρουν δεδομένα κανονικά;",
        "options": [ "4", "3", "2", "1" ],
        "why": "Ένα δέντρο που ενώνει 4 switches έχει 3 links. Το spanning tree μπλοκάρει ένα port για να κόψει το τέταρτο καλώδιο, που περιμένει ως εφεδρικό."
      }
    ]
  }
});
