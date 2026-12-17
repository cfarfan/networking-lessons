// Français: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC vs REST, et ce qu'ajoute le réseau",
    "summary": "Un service de paiement en caisse débite une carte via le service de paiements ; une réponse perdue et un retry à l'aveugle débitent le client deux fois, jusqu'à ce qu'une clé d'idempotence rende les retries sûrs.",
    "nodes": {
      "style": {
        "label": "RPC : payments.Charge(881, 40)",
        "sub": "REST : POST /charges {order: 881}"
      },
      "checkout": {
        "label": "Service caisse",
        "sub": "commande 881 · 40 $"
      },
      "pay": {
        "label": "Service paiements",
        "sub": "débite les cartes"
      },
      "db": {
        "label": "Table des débits",
        "sub": "vide"
      }
    },
    "edges": {
      "c-p": "Charge",
      "p-c": "résultat",
      "p-d": "insert"
    },
    "steps": [
      {
        "title": "Un appel qui a l'air local",
        "text": [
          "La caisse doit débiter 40 $ pour la commande 881. Avec le <b>RPC</b> (remote procedure call), le code dit <code>payments.Charge(881, 40)</code>, comme si la fonction vivait dans le même programme.",
          "REST dit la même chose sous forme de ressource : <code>POST /charges</code>. Dans les deux cas, la requête traverse un réseau."
        ],
        "metrics": [
          {
            "label": "Appel local",
            "value": "~50 ns"
          },
          {
            "label": "Appel réseau",
            "value": "~2 ms"
          }
        ],
        "flows": [
          "Charge",
          "ok"
        ]
      },
      {
        "title": "La réponse se perd",
        "text": [
          "Cette fois, paiements débite la carte et l'enregistre, mais la réponse se perd au retour. Après son <b>timeout</b> de 2 s, la caisse cesse d'attendre.",
          "La requête s'est-elle perdue, paiements est-il lent, ou la réponse a-t-elle disparu ? Vu de la caisse, les trois cas sont identiques."
        ],
        "subs": {
          "db": "commande 881 : 40 $"
        },
        "metrics": [
          {
            "label": "Timeout",
            "value": "2 s"
          }
        ],
        "flows": [
          "Charge",
          "40 $",
          "ok (perdu)"
        ],
        "callout": "timeout après 2 s : débité ou pas ?"
      },
      {
        "title": "Un retry à l'aveugle débite deux fois",
        "text": [
          "La caisse refait le même appel. Paiements n'a aucun moyen de savoir que c'est une répétition, donc il débite la carte à nouveau.",
          "Une fonction locale s'exécute une fois ; une fonction distante peut s'exécuter <b>zéro, une ou deux fois</b>. Le client paie maintenant 80 $."
        ],
        "subs": {
          "db": "commande 881 : 40 $, 40 $"
        },
        "metrics": [
          {
            "label": "Débité",
            "value": "80 $"
          }
        ],
        "flows": [
          "retry",
          "encore 40 $",
          "ok"
        ]
      },
      {
        "title": "Une clé d'idempotence rend le retry sûr",
        "text": [
          "La caisse invente maintenant une <b>clé d'idempotence</b> unique, 7f3c, une fois par commande, et l'envoie à chaque tentative.",
          "Paiements enregistre la clé avec le résultat. Quand le retry arrive de nouveau avec 7f3c, il renvoie le résultat enregistré et ne débite rien."
        ],
        "subs": {
          "db": "7f3c → commande 881 : 40 $"
        },
        "labels": {
          "c-p": "Charge + clé"
        },
        "metrics": [
          {
            "label": "Débité",
            "value": "40 $"
          }
        ],
        "flows": [
          "retry · clé 7f3c",
          "7f3c déjà vue ?",
          "même résultat"
        ]
      },
      {
        "title": "Retry avec backoff, dans un budget",
        "text": [
          "Les retries doivent attendre plus longtemps à chaque fois, environ 100 ms, 200 ms, puis 400 ms avec un peu d'aléatoire, et s'arrêter après 3 retries. C'est le <b>backoff</b>.",
          "Cela laisse à un service en difficulté le temps de se remettre au lieu de le marteler."
        ],
        "takeaway": "Un appel distant peut expirer, échouer à mi-chemin ou s'exécuter deux fois : fixez des timeouts, faites des retries avec backoff, et rendez-les idempotents.",
        "metrics": [
          {
            "label": "Backoff",
            "value": "100 → 200 → 400 ms"
          },
          {
            "label": "Retries max",
            "value": "3"
          }
        ],
        "flows": [
          "essai 1",
          "essai 2 (+100 ms)",
          "ok"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un appel à « envoyer l'étiquette d'expédition » expire. Que sait réellement l'appelant ?",
        "options": [
          "L'étiquette n'a pas été envoyée",
          "L'étiquette a été envoyée",
          "Rien de sûr : l'appel a pu s'exécuter ou non",
          "Le réseau est en panne"
        ],
        "why": "Un timeout dit seulement qu'aucune réponse n'est arrivée à temps. La requête a pu se perdre, être encore en cours, ou être terminée avec sa réponse perdue."
      },
      {
        "q": "Quelle requête peut-on refaire à l'aveugle sans clé d'idempotence ?",
        "options": [
          "POST /charges (débiter 40 $)",
          "GET /orders/881",
          "POST /emails (envoyer un reçu)",
          "POST /transfers (100 $ à Ben)"
        ],
        "why": "Lire une commande ne change rien, donc l'exécuter deux fois est sans danger. Débits, e-mails et virements répètent leur effet à chaque exécution."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Un service de commandes appelle l'inventaire, qui appelle la tarification : un contrat .proto, du code généré, des messages binaires compacts sur HTTP/2, et une deadline de 300 ms qui voyage avec l'appel.",
    "nodes": {
      "proto": {
        "label": "inventory.proto",
        "sub": "service Inventory { rpc Reserve }",
        "tag": "contrat"
      },
      "order": {
        "label": "Service commandes",
        "sub": "écrit en Go"
      },
      "inv": {
        "label": "Inventaire",
        "sub": "écrit en Java"
      },
      "price": {
        "label": "Tarification",
        "sub": "écrit en Python"
      },
      "shapes": {
        "label": "unaire · stream serveur",
        "sub": "stream client · stream bidi"
      },
      "browser": {
        "label": "Navigateur d'Ana",
        "sub": "shop.example"
      },
      "proxy": {
        "label": "Proxy gRPC-Web",
        "sub": "traduit pour les navigateurs"
      }
    },
    "edges": {
      "pr-o": "stub client",
      "pr-i": "code serveur",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "Partir du contrat",
        "text": [
          "Les équipes écrivent un seul <b>fichier .proto</b> : le service Inventory, sa méthode <code>Reserve</code>, et les champs exacts de sa requête et de sa réponse.",
          "Un compilateur, <code>protoc</code>, génère un stub client en Go et un squelette de serveur en Java. Personne n'écrit le code réseau à la main."
        ],
        "metrics": [
          {
            "label": "Langages",
            "value": "Go, Java, Python"
          }
        ],
        "flows": [
          "génère",
          "génère"
        ]
      },
      {
        "title": "Un appel unaire : du binaire sur HTTP/2",
        "text": [
          "Commandes appelle <code>Reserve(sku \"A-42\", qty 2)</code>. La requête est encodée en <b>Protobuf</b> : 8 octets, là où le même JSON en ferait 22.",
          "Elle voyage comme un stream sur une connexion HTTP/2 de longue durée, donc des centaines d'appels partagent cette connexion en même temps."
        ],
        "metrics": [
          {
            "label": "Protobuf",
            "value": "8 octets"
          },
          {
            "label": "JSON",
            "value": "22 octets"
          }
        ],
        "flows": [
          "Reserve",
          "réponse"
        ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 octets)"
      },
      {
        "title": "Quatre formes d'appel",
        "text": [
          "Tous les appels ne sont pas une requête, une réponse. Tarification propose <code>WatchPrice</code>, un <b>stream serveur</b> : une requête, puis un nouveau message à chaque changement de prix.",
          "gRPC a aussi des streams client (beaucoup de messages à l'aller, une réponse) et des streams bidirectionnels, tous sur la même connexion HTTP/2."
        ],
        "labels": {
          "i-p": "WatchPrice"
        },
        "flows": [
          "WatchPrice",
          "19,90 $",
          "18,50 $"
        ]
      },
      {
        "title": "La deadline voyage avec l'appel",
        "text": [
          "Commandes donne à toute la chaîne une <b>deadline</b> de 300 ms. Inventaire passe 120 ms, puis appelle tarification avec seulement les 180 ms restantes.",
          "Tarification est lent aujourd'hui. À 300 ms, chaque saut reçoit DEADLINE_EXCEEDED et arrête de travailler sur une réponse que plus personne n'attend."
        ],
        "subs": {
          "price": "lent : 250 ms"
        },
        "labels": {
          "i-p": "GetPrice"
        },
        "metrics": [
          {
            "label": "Deadline",
            "value": "300 ms"
          },
          {
            "label": "Reste pour tarification",
            "value": "180 ms"
          }
        ],
        "flows": [
          "300 ms",
          "reste 180 ms",
          "DEADLINE_EXCEEDED",
          "DEADLINE_EXCEEDED"
        ]
      },
      {
        "title": "Les navigateurs ont besoin d'un traducteur",
        "text": [
          "Le code d'un navigateur ne peut pas contrôler les frames et les trailers HTTP/2 comme gRPC en a besoin. Le navigateur d'Ana parle donc <b>gRPC-Web</b> à un proxy, qui le transforme en vrai gRPC.",
          "gRPC-Web n'a ni stream client ni stream bidirectionnel ; pour un canal bidirectionnel dans le navigateur, les WebSockets restent le choix habituel."
        ],
        "takeaway": "gRPC : un contrat .proto, du code généré, des messages binaires sur HTTP/2, des deadlines qui se propagent.",
        "flows": [
          "gRPC-Web",
          "gRPC",
          "réponse"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une gateway appelle le service A avec une deadline de 500 ms. A travaille 350 ms, puis appelle B. Combien de temps B peut-il prendre avant que la deadline soit dépassée ?",
        "options": [
          "500 ms",
          "Environ 150 ms",
          "350 ms",
          "Illimité : B a sa propre deadline"
        ],
        "why": "La deadline est un instant partagé par toute la chaîne. Il ne reste que 150 ms quand B est appelé."
      },
      {
        "q": "Pourquoi une page web utilise-t-elle gRPC-Web via un proxy au lieu d'appeler directement un serveur gRPC ?",
        "options": [
          "Les navigateurs ne peuvent pas envoyer de données binaires",
          "Les API du navigateur ne donnent pas le contrôle bas niveau de HTTP/2 (frames, trailers) dont gRPC a besoin",
          "gRPC ne fonctionne que sur UDP",
          "Protobuf ne peut pas être lu en JavaScript"
        ],
        "why": "fetch et XHR masquent le découpage en frames HTTP/2 et les trailers. Le proxy fait le pont entre un format adapté au navigateur et le gRPC natif."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Des schémas qui évoluent : Protobuf vs Thrift",
    "summary": "Pendant un déploiement progressif, les v1 et v2 de deux services échangent des messages de commande ; les champs numérotés permettent à l'ancien et au nouveau code de se lire, jusqu'à ce que quelqu'un réutilise un numéro.",
    "nodes": {
      "schema": {
        "label": "order.proto",
        "sub": "id = 1 · qty = 2",
        "tag": "schéma"
      },
      "cart": {
        "label": "Service panier",
        "sub": "v1"
      },
      "ship": {
        "label": "Expédition",
        "sub": "v1"
      },
      "cartOld": {
        "label": "Service panier",
        "sub": "v1, ancienne instance"
      },
      "shipNew": {
        "label": "Expédition",
        "sub": "v2, tout juste déployé"
      },
      "thrift": {
        "label": "Thrift : 1: string id",
        "sub": "encodage et transport au choix"
      }
    },
    "edges": {
      "c-s": "message Order",
      "o-n": "Order (v1)"
    },
    "steps": [
      {
        "title": "Le fil transporte des numéros, pas des noms",
        "text": [
          "Panier envoie une commande à Expédition. Son schéma, écrit dans un <b>IDL</b> (langage de définition d'interface), donne un numéro à chaque champ : id = 1, qty = 2.",
          "Ce sont ces numéros, pas les noms, qui partent sur le fil avec chaque valeur. Ce petit détail est ce qui permet de faire évoluer un schéma sans risque."
        ],
        "flows": [
          "1:\"881\" 2:3"
        ],
        "callout": "champ 1 = id \"881\", champ 2 = qty 3"
      },
      {
        "title": "Nouvel écrivain, ancien lecteur : sauter l'inconnu",
        "text": [
          "Le déploiement progressif atteint d'abord Panier. La v2 ajoute <code>gift_note = 3</code> et l'envoie.",
          "Expédition est encore en v1 et n'a jamais entendu parler du champ 3. Chaque champ porte son type et sa longueur, donc la v1 le saute simplement : un <b>champ inconnu</b>, pas une erreur."
        ],
        "subs": {
          "schema": "id = 1 · qty = 2 · gift_note = 3",
          "cart": "v2"
        },
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "marche"
          }
        ],
        "flows": [
          "1 · 2 · 3:\"Bon anniv !\""
        ],
        "callout": "champ 3 ? inconnu : sauter ses 13 octets"
      },
      {
        "title": "Ancien écrivain, nouveau lecteur : la valeur par défaut",
        "text": [
          "Pendant ce temps, une instance de Panier pas encore mise à jour envoie une commande v1 au nouvel Expédition v2.",
          "Le champ 3 manque, donc la v2 lit la <b>valeur par défaut</b>, une note cadeau vide. Les deux sens marchent, donc les deux versions peuvent tourner côte à côte pendant tout le déploiement."
        ],
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "marche"
          },
          {
            "label": "v1 → v2",
            "value": "marche"
          }
        ],
        "flows": [
          "1 · 2"
        ],
        "callout": "gift_note absent → \"\""
      },
      {
        "title": "Ne jamais réutiliser un numéro",
        "text": [
          "Plus tard, quelqu'un supprime qty et donne son numéro 2 à un nouveau champ texte, coupon. L'ancien Expédition croit toujours que le champ 2 est qty.",
          "« SAVE10 » arrive alors là où on attend un nombre : la lecture échoue ou les données sont fausses sans bruit. Le remède : <code>reserved 2;</code> et un numéro neuf, <b>coupon = 4</b>."
        ],
        "subs": {
          "schema": "id = 1 · coupon = 2 (réutilisé !)"
        },
        "metrics": [
          {
            "label": "Numéro réutilisé",
            "value": "cassé"
          }
        ],
        "flows": [
          "2:\"SAVE10\""
        ],
        "callout": "le champ 2 devrait être qty : mauvais type"
      },
      {
        "title": "Thrift : mêmes règles, plus de réglages",
        "text": [
          "Apache Thrift reprend la même idée : <code>1: string id</code>, <code>2: i32 qty</code>. Ajoutez des champs librement, ne renumérotez et ne réutilisez jamais.",
          "La différence : Thrift vous laisse choisir l'<b>encodage</b> (binaire, compact, JSON) et le transport séparément. Protobuf a un seul format binaire, en général transporté par gRPC."
        ],
        "takeaway": "Les champs numérotés permettent à l'ancien et au nouveau code de se parler : ajoutez des champs, ne les réutilisez ni ne les renumérotez jamais.",
        "subs": {
          "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4"
        },
        "labels": {
          "c-s": "Thrift compact"
        },
        "flows": [
          "compact"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Le champ 5 « discount » ne sert plus. Quelle est la modification sûre du schéma ?",
        "options": [
          "Le supprimer et donner le numéro 5 au prochain nouveau champ",
          "Le supprimer et marquer 5 comme reserved",
          "Renuméroter les champs suivants pour combler le trou",
          "Le renommer et garder le numéro 5 pour un nouveau sens"
        ],
        "why": "De l'ancien code encore en service peut envoyer ou attendre le champ 5. Le réserver empêche quiconque de donner un nouveau sens à ce numéro."
      },
      {
        "q": "Un service v1 reçoit un message avec un champ 9, ajouté en v2. Que se passe-t-il ?",
        "options": [
          "La lecture échoue avec une erreur",
          "La v1 saute le champ 9 et lit le reste",
          "La v1 lit le champ 9 comme son dernier champ connu",
          "On demande à l'émetteur de renvoyer au format v1"
        ],
        "why": "Chaque champ porte son numéro et son type sur le fil, donc un lecteur connaît la longueur d'un champ inconnu et le saute."
      }
    ]
  }
});
