// Ελληνικά: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "DNS lookup, βήμα βήμα",
    "summary": "Η Ana πληκτρολογεί shop.example: το laptop της ρωτά έναν resolver, που περπατά από τη ρίζα στο TLD και στον name server του ίδιου του shop και φέρνει πίσω μία διεύθυνση.",
    "nodes": {
      "ana": { "label": "Laptop της Ana", "sub": "stub resolver" },
      "res": { "label": "Recursive resolver", "sub": "198.51.100.53", "tag": "ISP" },
      "root": { "label": "Root server", "sub": "ξέρει κάθε TLD", "tag": "DNS" },
      "tld": { "label": "TLD .example", "sub": "ξέρει ποιος τρέχει το shop", "tag": "DNS" },
      "auth": { "label": "ns1.shop.example", "sub": "authoritative", "tag": "DNS" }
    },
    "edges": { "a-r": "ερώτηση", "r-a": "απάντηση", "r-root": "ρωτά", "root-r": "παραπομπή", "r-tld": "ρωτά", "tld-r": "παραπομπή", "r-auth": "ρωτά", "auth-r": "απάντηση" },
    "steps": [
      {
        "title": "Μία ερώτηση σε έναν resolver",
        "text": [
          "Η Ana πληκτρολογεί shop.example. Το laptop της τρέχει μόνο έναν μικροσκοπικό <b>stub resolver</b>: στέλνει μία ερώτηση στον recursive resolver που του έδωσε το δίκτυο, και περιμένει.",
          "Τίποτα δεν είναι ακόμα σε cache πουθενά."
        ],
        "metrics": [ { "label": "Cache", "value": "άδειο" }, { "label": "Χρόνος", "value": "5 ms" } ],
        "flows": [ "shop.example A?" ]
      },
      {
        "title": "Η ρίζα δείχνει το TLD",
        "text": [
          "Ο resolver ξεκινά από την κορυφή. Ένας <b>root server</b> δεν ξέρει το shop.example, αλλά ξέρει ποιος τρέχει κάθε top-level domain.",
          "Απαντά με μια παραπομπή (referral): «ρώτα τους servers του .example, ορίστε τα ονόματα και οι διευθύνσεις τους»."
        ],
        "metrics": [ { "label": "Χρόνος", "value": "35 ms" } ],
        "flows": [ "shop.example?", "πήγαινε .example" ]
      },
      {
        "title": "Το TLD δείχνει τον server του shop",
        "text": [
          "Ούτε ο <b>TLD server</b> του .example έχει τη διεύθυνση του shop. Ξέρει ποιους name servers δήλωσε το shop: ns1.shop.example, στο 203.0.113.53.",
          "Άλλη μια παραπομπή, ένα επίπεδο πιο κάτω."
        ],
        "metrics": [ { "label": "Χρόνος", "value": "65 ms" } ],
        "flows": [ "shop.example?", "ρώτα ns1" ]
      },
      {
        "title": "Απαντά ο authoritative server",
        "text": [
          "Ο ns1.shop.example είναι <b>authoritative</b>: κρατά ο ίδιος τις εγγραφές του shop. Επιστρέφει μια εγγραφή A (IPv4) 203.0.113.10, και μια εγγραφή AAAA (IPv6) 2001:db8::10 αν ζητηθεί.",
          "Αυτή είναι η πρώτη πραγματική απάντηση."
        ],
        "metrics": [ { "label": "Χρόνος", "value": "95 ms" } ],
        "flows": [ "shop.example A?", "203.0.113.10" ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Τέσσερις servers, μία απάντηση",
        "text": [
          "Ο resolver δίνει στην Ana τη διεύθυνση και κρατά ένα αντίγραφο. Το laptop της μπορεί τώρα να ανοίξει σύνδεση με το 203.0.113.10.",
          "Ο resolver έκανε όλο το περπάτημα: αυτό σημαίνει <b>recursive</b>. Η Ana ρώτησε μία φορά."
        ],
        "takeaway": "Root → TLD → authoritative: ο καθένας δείχνει τον επόμενο ώσπου κάποιος να ξέρει.",
        "subs": { "res": "198.51.100.53 · σε cache" },
        "metrics": [ { "label": "Σύνολο", "value": "~100 ms" }, { "label": "Servers", "value": "4" } ],
        "flows": [ "203.0.113.10" ]
      }
    ],
    "quiz": [
      {
        "q": "Ένας resolver με άδειο cache ψάχνει το api.bank.example. Ποιος server επιστρέφει στην πραγματικότητα τη διεύθυνση IP;",
        "options": [ "Ένας root server", "Ο TLD server του .example", "Ο authoritative name server του bank.example", "Το laptop της Ana" ],
        "why": "Οι root και TLD servers μόνο παραπέμπουν τον resolver προς τα κάτω. Ο authoritative server της zone κρατά ο ίδιος την εγγραφή."
      },
      {
        "q": "Τι περιέχει μια παραπομπή από έναν root server;",
        "options": [ "Την τελική διεύθυνση IP", "Τα ονόματα και τις διευθύνσεις των servers για το επόμενο επίπεδο", "Ένα σφάλμα, γιατί η ρίζα δεν ξέρει το όνομα" ],
        "why": "Μια παραπομπή είναι «δεν ξέρω, αλλά αυτοί οι servers είναι υπεύθυνοι γι' αυτό το κομμάτι του ονόματος». Ο resolver την ακολουθεί."
      }
    ]
  },
  "dns-ttl": {
    "title": "Caching και TTL",
    "summary": "Το shop.example μετακομίζει σε νέο server: με TTL μίας ημέρας κάποιοι επισκέπτες πηγαίνουν στην παλιά διεύθυνση για μια μέρα· αν κατεβάσεις πρώτα το TTL στα 300 s, η αλλαγή θέλει λεπτά.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "ρωτά πρώτη" },
      "ben": { "label": "Ben", "sub": "μια ώρα μετά" },
      "res": { "label": "Cache resolver", "sub": "άδειο", "tag": "resolver" },
      "auth": { "label": "ns1.shop.example", "sub": "A 203.0.113.10 · TTL 86.400", "tag": "DNS" },
      "old": { "label": "Παλιός server", "sub": "203.0.113.10", "tag": "server" },
      "new": { "label": "Νέος server", "sub": "198.51.100.20", "tag": "server" }
    },
    "edges": { "ana-r": "lookup", "ben-r": "lookup", "r-auth": "ρωτά", "ana-old": "HTTPS", "ben-new": "HTTPS" },
    "steps": [
      {
        "title": "Κάθε απάντηση έρχεται με TTL",
        "text": [
          "Η Ana ψάχνει το shop.example. Ο authoritative server απαντά 203.0.113.10 με <b>TTL</b> (time to live) 86.400 δευτερόλεπτα: μία μέρα.",
          "Το TTL λέει σε κάθε resolver πόσο μπορεί να ξαναχρησιμοποιεί την απάντηση χωρίς να ξαναρωτήσει."
        ],
        "subs": { "res": "A 203.0.113.10 · μένουν 86.400 s" },
        "metrics": [ { "label": "TTL", "value": "86.400 s = 1 μέρα" } ],
        "flows": [ "shop.example?", "ρωτά", "A + TTL" ]
      },
      {
        "title": "Cache hit: κανένα ταξίδι προς τα πάνω",
        "text": [
          "Μια ώρα μετά ο Ben ρωτά τον ίδιο resolver. Έχει ακόμα την απάντηση, με 82.800 s να μένουν, και απαντά σε περίπου 2 ms.",
          "Αυτό το <b>cache hit</b> δεν φτάνει ποτέ στον authoritative server. Το caching είναι ο λόγος που το DNS απαντά δισεκατομμύρια lookups τη μέρα."
        ],
        "subs": { "res": "A 203.0.113.10 · μένουν 82.800 s" },
        "metrics": [ { "label": "Χρόνος απάντησης", "value": "2 ms" }, { "label": "Queries προς τα πάνω", "value": "0" } ],
        "flows": [ "shop.example?", "από cache" ]
      },
      {
        "title": "Το shop μετακομίζει· το cache δεν το ξέρει",
        "text": [
          "Το shop μετακομίζει σε νέο server, 198.51.100.20, και ενημερώνει την εγγραφή του. Ο resolver κρατά ακόμα την παλιά απάντηση για έως 23 ώρες ακόμα και συνεχίζει να τη μοιράζει.",
          "Αυτό το αργό άπλωμα είναι αυτό που λένε <b>DNS propagation</b>: στην πραγματικότητα είναι caches που λήγουν."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 86.400", "res": "A 203.0.113.10 (μπαγιάτικο)" },
        "metrics": [ { "label": "Μπαγιάτικο έως", "value": "24 h" } ],
        "flows": [ "παλιά IP", "προς παλιά IP" ]
      },
      {
        "title": "Η λύση: κατέβασε πρώτα το TTL",
        "text": [
          "Κάν' το με τη σειρά. Μια μέρα πριν από τη μετακόμιση, βάλε το TTL στα 300 s και <b>περίμενε να λήξει το παλιό TTL</b> ώστε κάθε cache να κρατά το σύντομο.",
          "Μετά άλλαξε τη διεύθυνση. Κάθε cache είναι το πολύ 5 λεπτά πίσω, και ο Ben πέφτει στον νέο server."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 300", "res": "A 198.51.100.20 · μένουν 300 s" },
        "metrics": [ { "label": "TTL", "value": "300 s" }, { "label": "Μπαγιάτικο έως", "value": "5 λεπτά" } ],
        "flows": [ "ανανέωση", "νέα IP", "προς νέα IP" ]
      },
      {
        "title": "Τα σύντομα TTL κοστίζουν queries",
        "text": [
          "Με 300 s, κάθε φορτωμένος resolver ξαναρωτά κάθε 5 λεπτά: έως 288 φορές τη μέρα αντί για μία, και κάποιοι επισκέπτες περιμένουν ένα φρέσκο lookup.",
          "Γι' αυτό το συνηθισμένο σχέδιο είναι ένα <b>προσωρινό</b> χαμηλό TTL γύρω από μια αλλαγή, και μετά πάλι πίσω σε ώρες."
        ],
        "takeaway": "Μια αλλαγή θέλει έως το παλιό TTL για να φτάσει σε όλους. Κατέβασέ το πριν μετακομίσεις.",
        "metrics": [ { "label": "TTL 86.400", "value": "1 query/μέρα" }, { "label": "TTL 300", "value": "288 queries/μέρα" } ],
        "flows": [ "κάθε 5 λεπτά" ]
      }
    ],
    "quiz": [
      {
        "q": "Μια εγγραφή έχει TTL 3.600 s. Αλλάζεις την IP στις 10:00. Ένας resolver έβαλε την παλιά απάντηση σε cache στις 09:50. Ως πότε μπορεί να επιστρέφει ακόμα την παλιά IP;",
        "options": [ "10:00", "10:50", "11:00", "Για πάντα, ως την επανεκκίνηση" ],
        "why": "Το αντίγραφο στο cache ζει ένα TTL από τη στιγμή που ήρθε: 09:50 + 1 ώρα = 10:50."
      },
      {
        "q": "Κατεβάζεις ένα TTL από 1 μέρα σε 300 s και μετακινείς τον server 10 λεπτά μετά. Γιατί κάποιοι χρήστες φτάνουν ακόμα τον παλιό server για ώρες;",
        "options": [ "Οι browsers αγνοούν τα TTL", "Τα caches που πήραν την εγγραφή πριν από την αλλαγή κρατούν ακόμα το παλιό TTL της 1 μέρας", "Τα 300 s είναι πολύ λίγα για να είναι έγκυρα" ],
        "why": "Το νέο σύντομο TTL ισχύει μόνο όταν ένα cache ξαναφέρει την εγγραφή. Πρέπει να περιμένεις να λήξει το παλιό TTL πριν το χαμηλό είναι παντού."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing και DNSSEC",
    "summary": "Η Mallory στο Wi-Fi του καφέ πλαστογραφεί μια απάντηση DNS για το shop.example· το DNSSEC αφήνει έναν resolver να απορρίψει πλαστές εγγραφές, και το DNS over HTTPS προστατεύει το hop από το laptop της Ana.",
    "nodes": {
      "ana": { "label": "Laptop της Ana", "sub": "Wi-Fi καφέ" },
      "wifi": { "label": "Wi-Fi καφέ", "sub": "κοινό, ανοιχτό", "tag": "network" },
      "res": { "label": "Resolver", "sub": "198.51.100.53", "tag": "DNS" },
      "auth": { "label": "DNS του shop", "sub": "αληθινό: 203.0.113.10", "tag": "DNS" },
      "mal": { "label": "Mallory", "sub": "ίδιο Wi-Fi καφέ", "tag": "attacker" },
      "chain": { "label": "Αλυσίδα DNSSEC", "sub": "root → .example → shop" }
    },
    "edges": { "a-w": "query", "w-r": "query", "r-auth": "query", "m-a": "πλαστή απάντηση", "m-r": "πλαστές απαντήσεις", "c-r": "έλεγχος" },
    "steps": [
      {
        "title": "Ένα απλό query DNS, στα φανερά",
        "text": [
          "Η Ana είναι στο Wi-Fi του καφέ και ψάχνει το shop.example. Το κλασικό DNS είναι ένα μη κρυπτογραφημένο packet UDP προς κάθε κατεύθυνση.",
          "Το laptop της διαλέγει ένα τυχαίο <b>transaction ID</b> 16 bits και source port, και δέχεται την πρώτη απάντηση που ταιριάζει σε αυτά."
        ],
        "metrics": [ { "label": "Κρυπτογραφημένο", "value": "όχι" }, { "label": "Transaction ID", "value": "16 bits" } ],
        "flows": [ "id 0x5c21", "id 0x5c21", "A?" ]
      },
      {
        "title": "Η Mallory απαντά πρώτη",
        "text": [
          "Η Mallory, στο ίδιο Wi-Fi, βλέπει το query, μαζί με το ID. Απαντά αμέσως με shop.example = 192.0.2.66, τον δικό της server, και προλαβαίνει την αληθινή απάντηση κατά δεκάδες ms.",
          "Το laptop της Ana τη δέχεται. Αυτό είναι το <b>DNS spoofing</b>."
        ],
        "subs": { "ana": "shop.example = 192.0.2.66 ✗" },
        "flows": [ "id 0x5c21", "192.0.2.66" ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Δηλητηριάζοντας ένα ολόκληρο cache",
        "text": [
          "Η Mallory μπορεί επίσης να στοχεύσει τον resolver: να του στείλει έναν χείμαρρο από πλαστές απαντήσεις, μαντεύοντας ID και port, ενώ περιμένει την αληθινή. Μία επιτυχία και η πλαστή κάθεται στο cache του για όλο το TTL.",
          "Αυτό το <b>cache poisoning</b> παραπλανά όλους όσοι χρησιμοποιούν τον resolver."
        ],
        "subs": { "res": "cache: 192.0.2.66 ✗" },
        "metrics": [ { "label": "Μαντεψιές", "value": "χιλιάδες" }, { "label": "Θύματα", "value": "όλοι" } ],
        "flows": [ "μαντεψιά" ]
      },
      {
        "title": "DNSSEC: υπογεγραμμένες εγγραφές",
        "text": [
          "Με <b>DNSSEC</b> το shop υπογράφει τις εγγραφές του. Η zone .example εγγυάται για το κλειδί του shop, και η ρίζα εγγυάται για το .example.",
          "Ένας resolver που κάνει validation ελέγχει αυτή την αλυσίδα ως το root key που εμπιστεύεται. Η εγγραφή της Mallory δεν έχει έγκυρη υπογραφή, οπότε πετιέται."
        ],
        "takeaway": "Το DNSSEC αποδεικνύει ότι μια απάντηση είναι γνήσια. Δεν την κρύβει.",
        "subs": { "res": "validation · 203.0.113.10 ✓" },
        "flows": [ "πλαστή", "έλεγχος υπογρ." ],
        "callout": "καμία έγκυρη υπογραφή → απόρριψη"
      },
      {
        "title": "Το hop του καφέ: DNS over HTTPS",
        "text": [
          "Ο resolver τώρα κάνει validation, αλλά το hop από το laptop της Ana είναι ακόμα σκέτο UDP. Το <b>DNS over HTTPS</b> βάζει τα queries της μέσα σε μια σύνδεση TLS προς τον resolver.",
          "Η Mallory δεν μπορεί ούτε να τα διαβάσει ούτε να τα πλαστογραφήσει, και το καφέ δεν βλέπει ποια ονόματα ψάχνει η Ana."
        ],
        "takeaway": "DNSSEC: είναι γνήσια η απάντηση; DoH: μπορεί το δίκτυο να τη δει ή να την αλλάξει; Διαφορετικά προβλήματα.",
        "subs": { "ana": "shop.example = 203.0.113.10 ✓", "wifi": "βλέπει μόνο TLS" },
        "labels": { "a-w": "HTTPS :443", "w-r": "HTTPS :443" },
        "flows": [ "κρυπτογρ.", "κρυπτογρ.", "πλαστή ✗" ],
        "callout": "το TLS δεν διαβάζεται ούτε πλαστογραφείται"
      }
    ],
    "quiz": [
      {
        "q": "Μια εταιρεία βάζει DNSSEC στη zone της. Τι σταματά αυτό;",
        "options": [ "Το Wi-Fi του καφέ από το να βλέπει ποια ονόματα ψάχνουν οι υπάλληλοι", "Τους resolvers που κάνουν validation από το να δέχονται πλαστές εγγραφές γι' αυτή τη zone", "Όλα τα sites phishing", "Τα αργά DNS lookups" ],
        "why": "Το DNSSEC προσθέτει υπογραφές που ελέγχουν οι resolvers με validation. Δεν κρυπτογραφεί τα queries· γι' αυτό υπάρχουν τα DoH και DoT."
      },
      {
        "q": "Γιατί το τυχαίο transaction ID + τυχαίο source port κάνει πιο δύσκολο το off-path cache poisoning;",
        "options": [ "Ο επιτιθέμενος πρέπει να μαντέψει και τις δύο τιμές για να ταιριάξει με το αληθινό query", "Κρυπτογραφεί την απάντηση", "Μικραίνει το TTL" ],
        "why": "Μια πλαστή απάντηση μετρά μόνο αν ταιριάζει με το ID και το port του query. Η τυχαιοποίηση και των δύο πολλαπλασιάζει τις μαντεψιές που χρειάζονται."
      }
    ]
  }
});
