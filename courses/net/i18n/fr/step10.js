// Français: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1 : requête et réponse",
    "summary": "Le navigateur d'Ana demande /products à shop.example : une ligne de requête et des headers partent, un code de statut, des headers et un corps reviennent, et une réponse lente retient la suivante.",
    "nodes": {
      "br": {
        "label": "Navigateur d'Ana",
        "sub": "shop.example"
      },
      "srv": {
        "label": "shop.example",
        "sub": "serveur web · :443"
      },
      "codes": {
        "label": "Codes de statut",
        "sub": "2xx ok · 3xx voir ailleurs · 4xx erreur client · 5xx erreur serveur"
      }
    },
    "edges": {
      "req": "requête",
      "res": "réponse"
    },
    "steps": [
      {
        "title": "La requête : une ligne de texte et des headers",
        "text": [
          "HTTP/1.1, c'est du texte brut. Le navigateur envoie une <b>ligne de requête</b> (méthode, chemin, version), puis des headers comme Host, puis une ligne vide.",
          "Un GET n'a pas de corps ; un POST en porterait un après la ligne vide."
        ],
        "metrics": [
          {
            "label": "Méthode",
            "value": "GET"
          }
        ],
        "flows": [
          "GET /products"
        ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "La réponse : statut, headers, corps",
        "text": [
          "Le serveur répond par une ligne de statut, des headers, une ligne vide et le <b>corps</b> : ici 18 240 octets de HTML.",
          "Content-Type dit ce qu'est le corps ; Content-Length dit où il se termine."
        ],
        "metrics": [
          {
            "label": "Statut",
            "value": "200 OK"
          },
          {
            "label": "Corps",
            "value": "18 240 B"
          }
        ],
        "flows": [
          "200 OK"
        ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Les codes de statut racontent l'histoire",
        "text": [
          "Le <b>code de statut</b> à trois chiffres est la première chose que lit un client. 301 Moved Permanently vient avec un header Location à suivre ; 404 Not Found veut dire que ce chemin n'existe pas ; 503 Service Unavailable veut dire de réessayer plus tard."
        ],
        "metrics": [
          {
            "label": "301",
            "value": "déplacé"
          },
          {
            "label": "404",
            "value": "introuvable"
          },
          {
            "label": "503",
            "value": "indisponible"
          }
        ],
        "flows": [
          "301",
          "404",
          "503"
        ]
      },
      {
        "title": "Keep-alive : réutiliser la connexion",
        "text": [
          "Ouvrir une connexion TCP coûte un aller-retour, donc HTTP/1.1 la garde ouverte par défaut : une <b>connexion persistante</b>.",
          "La requête suivante, GET /logo.png, part sur la même connexion, sans nouveau handshake."
        ],
        "subs": {
          "br": "1 connexion, réutilisée"
        },
        "metrics": [
          {
            "label": "Handshakes évités",
            "value": "1 RTT chacun"
          }
        ],
        "flows": [
          "GET /logo.png",
          "200 OK"
        ]
      },
      {
        "title": "Une réponse lente bloque la file",
        "text": [
          "Même si le navigateur envoie les deux requêtes à la suite (<em>pipelining</em>), HTTP/1.1 doit répondre dans l'ordre. /products met 800 ms à se construire, donc le logo attend derrière, alors qu'il est prêt.",
          "C'est le <b>head-of-line blocking</b>."
        ],
        "subs": {
          "srv": "construit /products…"
        },
        "metrics": [
          {
            "label": "Retard du logo",
            "value": "+800 ms"
          }
        ],
        "flows": [
          "/products",
          "/logo.png",
          "products (800 ms)",
          "le logo attend"
        ],
        "callout": "logo prêt, mais coincé derrière /products"
      },
      {
        "title": "Le contournement : six connexions",
        "text": [
          "Les navigateurs contournent le problème en ouvrant jusqu'à environ <b>six connexions</b> par hôte et en y répartissant les requêtes.",
          "Ça aide, mais chaque connexion a besoin de son propre handshake et de sa propre fenêtre de congestion."
        ],
        "takeaway": "HTTP/1.1 : une requête à la fois par connexion, donc les navigateurs en ouvrent plusieurs.",
        "subs": {
          "br": "jusqu'à 6 connexions",
          "srv": "serveur web · :443"
        },
        "labels": {
          "req": "6 connexions"
        },
        "flows": [
          "conn 1",
          "conn 2",
          "conn 3",
          "réponses"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un client demande /old-page et reçoit « 301 Moved Permanently » avec « Location: /new-page ». Que doit-il faire ?",
        "options": [
          "Afficher une page d'erreur",
          "Demander /new-page à la place",
          "Réessayer /old-page plus tard",
          "Fermer la connexion"
        ],
        "why": "Les codes 3xx veulent dire « voir ailleurs » ; le header Location dit où. Les navigateurs le suivent automatiquement."
      },
      {
        "q": "Deux requêtes partent sur la même connexion HTTP/1.1. La première demande 2 s au serveur, la seconde 10 ms. Quand la seconde réponse peut-elle arriver ?",
        "options": [
          "Après environ 10 ms",
          "Seulement après l'envoi de la première réponse",
          "Jamais ; HTTP/1.1 permet une requête par connexion"
        ],
        "why": "Sur une connexion HTTP/1.1, les réponses reviennent dans l'ordre des requêtes, donc la rapide attend derrière la lente."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Compter les allers-retours d'un chargement de page",
    "summary": "Un chargement à froid de shop.example avec 100 ms de RTT passe 400 ms en DNS, TCP, TLS et requête HTML avant l'arrivée du moindre contenu ; un edge de CDN proche fait passer les allers-retours TCP, TLS et HTML de 300 ms à 30 ms.",
    "nodes": {
      "ana": {
        "label": "Navigateur d'Ana",
        "sub": "à froid : sans cache"
      },
      "dns": {
        "label": "Résolveur DNS",
        "sub": "shop.example ?",
        "tag": "DNS"
      },
      "orig": {
        "label": "Serveur d'origine",
        "sub": "RTT 100 ms",
        "tag": "serveur"
      },
      "cdn": {
        "label": "Edge de CDN",
        "sub": "RTT 10 ms",
        "tag": "CDN"
      }
    },
    "edges": {
      "a-d": "requête",
      "a-o": "vers l'origine",
      "o-a": "retour",
      "a-c": "tout"
    },
    "steps": [
      {
        "title": "Un chargement de page à froid",
        "text": [
          "Ana ouvre shop.example pour la première fois aujourd'hui. Rien n'est en cache : pas d'adresse, pas de connexion, pas de clés.",
          "Pour garder le calcul lisible, comptez chaque <b>aller-retour</b> pour 100 ms (jouet : le serveur est loin)."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "Écoulé",
            "value": "0 ms"
          }
        ]
      },
      {
        "title": "Aller-retour 1 : DNS",
        "text": [
          "D'abord le nom : une <b>requête DNS</b> pour apprendre que shop.example est en 203.0.113.10.",
          "Pas un seul octet de la page n'a encore bougé."
        ],
        "subs": {
          "dns": "→ 203.0.113.10"
        },
        "metrics": [
          {
            "label": "Allers-retours",
            "value": "1"
          },
          {
            "label": "Écoulé",
            "value": "100 ms"
          }
        ],
        "flows": [
          "A?",
          "203.0.113.10"
        ]
      },
      {
        "title": "Aller-retour 2 : handshake TCP",
        "text": [
          "Ensuite, un <b>handshake TCP</b> : SYN à l'aller, SYN-ACK au retour. L'ACK d'Ana peut voyager avec le message suivant, donc cela coûte un aller-retour."
        ],
        "labels": {
          "a-o": "SYN",
          "o-a": "SYN-ACK"
        },
        "metrics": [
          {
            "label": "Allers-retours",
            "value": "2"
          },
          {
            "label": "Écoulé",
            "value": "200 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN-ACK"
        ]
      },
      {
        "title": "Aller-retour 3 : TLS 1.3",
        "text": [
          "HTTPS a besoin de clés. Un handshake <b>TLS 1.3</b> prend un aller-retour : ClientHello à l'aller, ServerHello et certificat au retour. (TLS 1.2 en demandait deux.)"
        ],
        "subs": {
          "ana": "TLS prêt"
        },
        "labels": {
          "a-o": "ClientHello",
          "o-a": "ServerHello"
        },
        "metrics": [
          {
            "label": "Allers-retours",
            "value": "3"
          },
          {
            "label": "Écoulé",
            "value": "300 ms"
          }
        ],
        "flows": [
          "ClientHello",
          "ServerHello + cert"
        ]
      },
      {
        "title": "Aller-retour 4 : le HTML, et la suite",
        "text": [
          "C'est seulement maintenant que GET / part. Le premier octet de HTML arrive à 400 ms : c'est le <b>time to first byte</b>.",
          "Le HTML cite ensuite des CSS, des scripts et des images, qui coûtent au moins un aller-retour de plus, donc le contenu apparaît après 500 ms ou plus."
        ],
        "labels": {
          "a-o": "GET",
          "o-a": "HTML"
        },
        "metrics": [
          {
            "label": "1er octet HTML",
            "value": "400 ms"
          },
          {
            "label": "Page stylée",
            "value": "500+ ms"
          }
        ],
        "flows": [
          "GET /",
          "HTML",
          "CSS, JS…"
        ]
      },
      {
        "title": "Des trajets plus courts : un edge de CDN",
        "text": [
          "Un <b>CDN</b> fait tourner des serveurs près des utilisateurs. Les allers-retours TCP, TLS et HTML d'Ana vont maintenant vers un edge à 10 ms : 30 ms au lieu de 300, et les CSS et images en cache viennent du même endroit.",
          "Des allers-retours moins nombreux et plus courts valent mieux qu'un plus gros tuyau."
        ],
        "takeaway": "Comptez d'abord les allers-retours : DNS, TCP, TLS, HTML. Chacun coûte un RTT complet.",
        "metrics": [
          {
            "label": "Origine",
            "value": "400 ms"
          },
          {
            "label": "Edge de CDN",
            "value": "~130 ms"
          }
        ],
        "flows": [
          "TCP",
          "TLS",
          "HTML"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un chargement HTTPS à froid (TLS 1.3) sur un chemin à 60 ms de RTT, avec un DNS qui prend aussi 60 ms. Quand arrive le premier octet de HTML, sans compter le temps serveur ?",
        "options": [
          "60 ms",
          "180 ms",
          "240 ms",
          "360 ms"
        ],
        "why": "Quatre allers-retours : DNS, TCP, TLS 1.3 et la requête HTML. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Quel changement réduit le plus un chargement à froid pour des utilisateurs loin de l'origine ?",
        "options": [
          "Doubler la bande passante du serveur",
          "Servir depuis un edge de CDN proche des utilisateurs",
          "Compresser le HTML de 10 %"
        ],
        "why": "Les handshakes et les requêtes coûtent des allers-retours. Un edge proche rend chacun court ; la bande passante compte à peine pour une petite page."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2 : de nombreuses requêtes sur une connexion",
    "summary": "Une page produit a besoin de 40 petites images : HTTP/2 envoie les 40 requêtes d'un coup comme des streams sur une seule connexion TCP, compresse les headers répétés, mais bloque tous les streams quand un seul paquet TCP est perdu.",
    "nodes": {
      "br": {
        "label": "Navigateur d'Ana",
        "sub": "il lui faut 40 images"
      },
      "srv": {
        "label": "shop.example",
        "sub": "serveur HTTP/2"
      },
      "hp": {
        "label": "Table HPACK",
        "sub": "user-agent, cookie, accept… (stockés une fois)"
      }
    },
    "edges": {
      "req": "6 connexions",
      "res": "images"
    },
    "steps": [
      {
        "title": "HTTP/1.1 : 40 images, 7 tours",
        "text": [
          "Une page produit liste 40 petites images. En HTTP/1.1, le navigateur peut avoir 6 requêtes en vol, une par connexion, donc il lui faut 7 tours.",
          "À 100 ms de RTT, cela fait environ 700 ms passées surtout à <b>attendre</b> (jouet : images minuscules, pas de temps serveur)."
        ],
        "metrics": [
          {
            "label": "Tours",
            "value": "7"
          },
          {
            "label": "Temps",
            "value": "~700 ms"
          }
        ],
        "flows": [
          "6 requêtes",
          "6 images"
        ]
      },
      {
        "title": "Une connexion, de nombreux streams",
        "text": [
          "HTTP/2 utilise une seule connexion TCP et donne à chaque requête son propre <b>stream</b>, numéroté 1, 3, 5… (nombres impairs pour le client).",
          "Les 40 requêtes partent d'un coup, sans attendre aucune réponse."
        ],
        "subs": {
          "br": "40 streams ouverts"
        },
        "labels": {
          "req": "1 connexion"
        },
        "metrics": [
          {
            "label": "Connexions",
            "value": "1"
          },
          {
            "label": "Requêtes en vol",
            "value": "40"
          }
        ],
        "flows": [
          "stream 1",
          "stream 3",
          "stream 5",
          "… stream 79"
        ]
      },
      {
        "title": "Des frames binaires, entrelacées",
        "text": [
          "Tout voyage sous forme de <b>frames</b> binaires : HEADERS et DATA, chacune marquée de son numéro de stream. Le serveur entrelace les frames de nombreuses images sur la même connexion.",
          "Les 40 arrivent en un aller-retour environ, plus le temps de transfert."
        ],
        "subs": {
          "br": "40 images chargées"
        },
        "metrics": [
          {
            "label": "Temps",
            "value": "~100 ms + transfert"
          }
        ],
        "flows": [
          "DATA s1",
          "DATA s7",
          "DATA s3",
          "DATA s5"
        ]
      },
      {
        "title": "HPACK : envoyer une fois les headers répétés",
        "text": [
          "Chaque requête répète les mêmes headers : user-agent, cookies, accept. Cela peut faire 700 octets, 40 fois de suite.",
          "<b>HPACK</b> tient une table des deux côtés : un header déjà vu est envoyé comme un court index, donc la plupart des requêtes tombent à quelques dizaines d'octets."
        ],
        "metrics": [
          {
            "label": "1re requête",
            "value": "~700 B"
          },
          {
            "label": "Les suivantes",
            "value": "~30 B"
          }
        ],
        "flows": [
          "700 B (1re)",
          "~30 B"
        ]
      },
      {
        "title": "Un paquet perdu bloque tous les streams",
        "text": [
          "Le piège : sous HTTP/2, il y a toujours un seul flux d'octets TCP. Si un paquet de l'image 4 (stream 7) se perd, TCP retient chaque octet suivant jusqu'à l'arrivée du renvoi.",
          "Les frames des autres images déjà arrivées restent non livrées : c'est le <b>head-of-line blocking</b> de TCP."
        ],
        "takeaway": "HTTP/2 a réglé le head-of-line blocking dans HTTP, pas dans le TCP en dessous.",
        "subs": {
          "br": "attend 1 renvoi"
        },
        "metrics": [
          {
            "label": "Streams bloqués",
            "value": "tous"
          },
          {
            "label": "Attente en plus",
            "value": "≥ 1 RTT"
          }
        ],
        "flows": [
          "s7 perdu",
          "s9 retenu",
          "s11 retenu"
        ],
        "callout": "TCP : les octets après le trou attendent"
      }
    ],
    "quiz": [
      {
        "q": "Pourquoi HTTP/2 peut-il envoyer 40 requêtes d'un coup sur une connexion alors que HTTP/1.1 ne le peut pas ?",
        "options": [
          "HTTP/2 utilise UDP",
          "Chaque requête est un stream séparé dont les frames portent un ID de stream, donc les réponses peuvent s'entrelacer",
          "Les serveurs HTTP/2 sont plus rapides"
        ],
        "why": "Les ID de stream permettent aux deux côtés de mélanger les frames de nombreuses requêtes sur une connexion et de s'y retrouver quand même."
      },
      {
        "q": "Sur un lien mobile qui perd des paquets, HTTP/2 fait parfois pire que HTTP/1.1 avec 6 connexions. Pourquoi ?",
        "options": [
          "HPACK casse en cas de perte",
          "Un paquet perdu bloque tous les streams de l'unique connexion TCP ; avec 6 connexions, il n'en bloque qu'une",
          "HTTP/2 désactive la retransmission"
        ],
        "why": "TCP livre les octets dans l'ordre. Avec tout sur une seule connexion, une seule perte bloque tous les streams."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 et QUIC",
    "summary": "Le téléphone d'Ana charge shop.example via QUIC : un aller-retour pour se connecter (zéro à la reprise), un paquet perdu ne retarde que son propre stream, et la connexion survit au passage du Wi-Fi du café à la 4G.",
    "nodes": {
      "ph": {
        "label": "Tél. d'Ana",
        "sub": "HTTP/3"
      },
      "wifi": {
        "label": "Wi-Fi du café",
        "sub": "tél. en 192.0.2.44",
        "tag": "réseau"
      },
      "lte": {
        "label": "Réseau 4G",
        "sub": "tél. en 198.51.100.77",
        "tag": "réseau"
      },
      "srv": {
        "label": "shop.example",
        "sub": "QUIC · UDP 443"
      }
    },
    "edges": {
      "p-w": "UDP",
      "w-s": "UDP",
      "p-l": "UDP",
      "l-s": "UDP"
    },
    "steps": [
      {
        "title": "QUIC : le transport reconstruit sur UDP",
        "text": [
          "<b>QUIC</b> tourne sur le port UDP 443 et fait lui-même le travail de transport : livraison fiable, streams et contrôle de congestion, le tout chiffré. HTTP/3, c'est HTTP par-dessus.",
          "Le bâtir sur UDP a permis de le livrer dans les apps et les navigateurs sans changer chaque routeur et chaque noyau."
        ],
        "metrics": [
          {
            "label": "Tourne sur",
            "value": "UDP 443"
          },
          {
            "label": "Chiffré",
            "value": "toujours"
          }
        ],
        "flows": [
          "QUIC",
          "QUIC"
        ]
      },
      {
        "title": "Un handshake au lieu de deux",
        "text": [
          "TCP + TLS 1.3 demande deux allers-retours avant une requête : un pour TCP, un pour TLS. QUIC transporte les messages TLS 1.3 dans son propre handshake, donc connexion et clés prennent <b>un seul aller-retour</b>."
        ],
        "metrics": [
          {
            "label": "TCP + TLS 1.3",
            "value": "2 RTT"
          },
          {
            "label": "QUIC",
            "value": "1 RTT"
          }
        ],
        "flows": [
          "Initial + ClientHello",
          "Initial + ClientHello",
          "ServerHello"
        ]
      },
      {
        "title": "0-RTT lors d'une nouvelle visite",
        "text": [
          "Ana est venue hier, donc son téléphone a gardé un ticket de reprise. Il envoie le GET dans son tout premier paquet : <b>0-RTT</b>.",
          "Le piège : un attaquant pourrait rejouer ces données précoces, donc les serveurs ne les acceptent que pour des requêtes sans risque comme GET."
        ],
        "subs": {
          "ph": "repris · 0-RTT"
        },
        "metrics": [
          {
            "label": "Attente avant requête",
            "value": "0 RTT"
          }
        ],
        "flows": [
          "hello + GET",
          "hello + GET",
          "page"
        ]
      },
      {
        "title": "Une perte ne bloque que son propre stream",
        "text": [
          "La page récupère du CSS sur le stream 0, un script sur le stream 4 et une image sur le stream 8. Un paquet de l'image est perdu.",
          "QUIC numérote et renvoie par stream, donc les streams 0 et 4 sont livrés tout de suite : chaque stream est <b>indépendant</b>. Seule l'image attend."
        ],
        "subs": {
          "ph": "CSS ✓ JS ✓ image…"
        },
        "metrics": [
          {
            "label": "Streams bloqués",
            "value": "1 sur 3"
          }
        ],
        "flows": [
          "stream 0",
          "stream 4",
          "stream 8 perdu",
          "CSS, JS ✓"
        ]
      },
      {
        "title": "En sortant du café : la connexion survit",
        "text": [
          "Ana sort ; son téléphone passe en 4G et reçoit une nouvelle adresse IP. Une connexion TCP, liée à l'ancienne adresse et au port, casserait.",
          "Les paquets QUIC portent un <b>ID de connexion</b>, donc après une vérification rapide du nouveau chemin, le serveur continue sur la même connexion."
        ],
        "takeaway": "QUIC : mise en place en 1 RTT, récupération des pertes par stream, connexions qui survivent à un changement de réseau.",
        "subs": {
          "wifi": "hors de portée",
          "ph": "même connexion"
        },
        "metrics": [
          {
            "label": "Nouvelle IP",
            "value": "198.51.100.77"
          },
          {
            "label": "Reconnexion",
            "value": "aucune"
          }
        ],
        "flows": [
          "conn ID 7f3a",
          "conn ID 7f3a"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sur un chemin à 100 ms de RTT, combien de temps avant de pouvoir envoyer la première requête HTTP sur une toute nouvelle connexion ?",
        "options": [
          "TCP + TLS 1.3 : 100 ms ; QUIC : 0 ms",
          "TCP + TLS 1.3 : 200 ms ; QUIC : 100 ms",
          "Les deux : 200 ms",
          "TCP + TLS 1.3 : 300 ms ; QUIC : 200 ms"
        ],
        "why": "TCP demande un aller-retour et TLS 1.3 un autre. QUIC les combine en un seul. Le 0-RTT ne s'applique qu'à la reprise d'une session précédente."
      },
      {
        "q": "Pourquoi une connexion QUIC survit-elle au passage du Wi-Fi à la 4G alors qu'une connexion TCP non ?",
        "options": [
          "Les paquets QUIC portent un ID de connexion au lieu de dépendre du tuple IP/port",
          "Le réseau 4G transmet l'ancienne IP",
          "QUIC se reconnecte si vite que personne ne le remarque"
        ],
        "why": "TCP identifie une connexion par ses adresses et ports, qui changent. QUIC retrouve la connexion par son ID et valide le nouveau chemin."
      }
    ]
  }
});
