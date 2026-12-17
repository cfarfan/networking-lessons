// Français: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Ce qui se passe quand vous ouvrez une URL",
    "summary": "Ana ouvre shop.example sur le Wi-Fi d'un café : une requête DNS, un handshake TCP, un handshake TLS et une requête HTTP, chacun étant un aller-retour de paquets par les mêmes quelques sauts.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "Wi-Fi du café"
      },
      "router": {
        "label": "Routeur café",
        "sub": "Wi-Fi vers câble"
      },
      "isp": {
        "label": "FAI",
        "sub": "fournisseur"
      },
      "dns": {
        "label": "Résolveur DNS",
        "sub": "noms → adresses"
      },
      "shop": {
        "label": "shop.example",
        "sub": "serveur web"
      }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "câble",
      "i-s": "internet",
      "i-d": "requête"
    },
    "steps": [
      {
        "title": "Un clic, beaucoup de paquets",
        "text": [
          "Ana est assise dans un café et tape <code>shop.example</code>. La page arrive une fraction de seconde plus tard.",
          "En coulisses, son portable envoie de petits morceaux de données appelés <b>paquets</b>. Chacun saute de son portable au routeur du café, puis au FAI, à travers internet, jusqu'à la boutique."
        ],
        "metrics": [
          {
            "label": "Sauts jusqu'au site",
            "value": "3 liens"
          }
        ],
        "flows": [
          "paquet",
          "paquet",
          "paquet"
        ]
      },
      {
        "title": "D'abord : quelle est l'adresse de shop.example ?",
        "text": [
          "Les paquets portent des numéros, pas des noms. Le portable demande donc d'abord à un <b>résolveur DNS</b> : « Quelle est l'adresse de shop.example ? »",
          "Le résolveur l'a en cache et répond <code>203.0.113.10</code>. Une petite question, une petite réponse : environ 20 ms."
        ],
        "subs": {
          "ana": "a l'adresse"
        },
        "metrics": [
          {
            "label": "DNS",
            "value": "20 ms"
          },
          {
            "label": "Total à ce stade",
            "value": "20 ms"
          }
        ],
        "flows": [
          "shop.example?",
          null,
          null,
          "203.0.113.10",
          null,
          null
        ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Ensuite : ouvrir une connexion (TCP)",
        "text": [
          "Le portable sait maintenant où aller. Il ouvre une <b>connexion TCP</b> avec un handshake : SYN à l'aller, SYN-ACK au retour, puis un ACK qui part juste avant le message suivant.",
          "Cela coûte un aller-retour, ou RTT : 40 ms du café à la boutique et retour."
        ],
        "metrics": [
          {
            "label": "Handshake TCP",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Total à ce stade",
            "value": "60 ms"
          }
        ],
        "flows": [
          "SYN",
          null,
          null,
          "SYN-ACK",
          null,
          null
        ]
      },
      {
        "title": "Ensuite : s'accorder sur le chiffrement (TLS)",
        "text": [
          "La boutique utilise HTTPS, donc les deux côtés font un <b>handshake TLS</b> : ils vérifient le certificat de la boutique et se mettent d'accord sur les clés.",
          "Avec TLS 1.3, c'est un aller-retour de plus : encore 40 ms avant que la moindre donnée de la page ne circule."
        ],
        "subs": {
          "shop": "TLS prêt"
        },
        "metrics": [
          {
            "label": "TLS 1.3",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Total à ce stade",
            "value": "100 ms"
          }
        ],
        "flows": [
          "ClientHello",
          null,
          null,
          "ServerHello + cert",
          null,
          null
        ]
      },
      {
        "title": "Enfin : demander la page (HTTP)",
        "text": [
          "C'est seulement maintenant que le navigateur envoie la <b>requête HTTP</b> : <code>GET /</code>. La boutique construit la page et la renvoie dans un flot de paquets.",
          "Temps serveur plus transfert : environ 120 ms."
        ],
        "subs": {
          "ana": "page chargée"
        },
        "metrics": [
          {
            "label": "HTTP",
            "value": "120 ms"
          },
          {
            "label": "Total",
            "value": "220 ms"
          }
        ],
        "flows": [
          "GET /",
          null,
          null,
          "200 OK + HTML",
          null,
          null
        ]
      },
      {
        "title": "Quatre allers-retours, une seule chaîne",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Près de la moitié de l'attente, 100 ms sur 220, ce sont des <b>allers-retours</b> avant même que la page ne commence.",
          "Ce cours ouvre chaque pièce : les liens, les routeurs, les adresses et les protocoles au-dessus."
        ],
        "takeaway": "Ouvrir une URL = requête DNS → handshake TCP → handshake TLS → requête HTTP, le tout en paquets sur les mêmes sauts.",
        "metrics": [
          {
            "label": "Mise en place",
            "value": "100 ms"
          },
          {
            "label": "Total",
            "value": "220 ms"
          }
        ],
        "flows": [
          "paquets",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "L'aller-retour d'Ana vers une boutique lointaine est de 150 ms au lieu de 40 ms. Quelle partie du chargement augmente le plus ?",
        "options": [
          "Seulement la requête DNS",
          "Tout ce qui demande un aller-retour : TCP, TLS et HTTP",
          "Rien : les allers-retours ne dépendent pas de la distance",
          "Seulement le temps que le serveur passe à construire la page"
        ],
        "why": "Chaque handshake et la requête elle-même coûtent au moins un aller-retour, donc un RTT plus long se paie à nouveau à chaque tour."
      },
      {
        "q": "Pourquoi le portable parle-t-il à un résolveur DNS avant de contacter shop.example ?",
        "options": [
          "Pour vérifier le certificat de la boutique",
          "Pour trouver l'adresse IP de la boutique, car les paquets sont adressés par numéro",
          "Pour ouvrir la connexion TCP plus vite"
        ],
        "why": "Les routeurs acheminent les paquets selon l'adresse IP. DNS transforme d'abord le nom en cette adresse."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Les couches : chacune ajoute son propre en-tête",
    "summary": "La requête HTTP d'Ana reçoit un en-tête TCP, un en-tête IP et une trame autour ; chaque routeur ne remplace que la trame extérieure.",
    "nodes": {
      "app": {
        "label": "Application",
        "sub": "navigateur · HTTP"
      },
      "tcp": {
        "label": "Transport",
        "sub": "TCP · ports"
      },
      "ip": {
        "label": "Réseau",
        "sub": "IP · adresses"
      },
      "link": {
        "label": "Liaison",
        "sub": "Wi-Fi / Ethernet"
      },
      "hana": {
        "label": "Ana",
        "sub": "portable"
      },
      "r1": {
        "label": "Routeur A",
        "sub": "Wi-Fi → fibre"
      },
      "r2": {
        "label": "Routeur B",
        "sub": "saut suivant"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      },
      "eth": {
        "label": "En-tête trame",
        "sub": "14 B",
        "tag": "liaison"
      },
      "iph": {
        "label": "En-tête IP",
        "sub": "20 B",
        "tag": "réseau"
      },
      "tcph": {
        "label": "En-tête TCP",
        "sub": "20 B",
        "tag": "transport"
      },
      "data": {
        "label": "GET /",
        "sub": "HTTP · 400 B",
        "tag": "données"
      },
      "fcs": {
        "label": "FCS",
        "sub": "4 B",
        "tag": "liaison"
      }
    },
    "edges": {
      "app-data": "écrit",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "fibre",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "Le navigateur écrit une requête",
        "text": [
          "Le navigateur d'Ana veut la page d'accueil de la boutique. Il écrit une requête HTTP de 400 octets : <code>GET /</code> plus quelques headers.",
          "Le navigateur ne s'occupe que de ce texte. L'acheminer, c'est le travail des <b>couches</b> en dessous."
        ],
        "metrics": [
          {
            "label": "Taille",
            "value": "400 B"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "TCP ajoute les ports",
        "text": [
          "La couche transport place devant un <b>en-tête TCP</b> de 20 octets : port source 51000, port de destination 443, plus des numéros de séquence pour pouvoir renvoyer les données perdues.",
          "Elle ne lit pas le texte HTTP. Elle se contente de l'emballer."
        ],
        "metrics": [
          {
            "label": "Taille",
            "value": "420 B"
          }
        ],
        "flows": [
          "données",
          "+20 B"
        ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "IP ajoute les adresses",
        "text": [
          "La couche réseau ajoute un <b>en-tête IP</b> de 20 octets : qui l'envoie, où il va (203.0.113.10), et un compteur de sauts (TTL).",
          "En-tête + contenu forment maintenant un paquet IP. Les routeurs lisent cet en-tête pour choisir le saut suivant."
        ],
        "metrics": [
          {
            "label": "Taille",
            "value": "440 B"
          }
        ],
        "flows": [
          "segment",
          "+20 B"
        ],
        "callout": "vers 203.0.113.10 · TTL 64"
      },
      {
        "title": "La liaison l'emballe dans une trame",
        "text": [
          "Enfin, la couche liaison met le paquet dans une <b>trame</b> : devant, un en-tête avec l'adresse matérielle de l'appareil suivant ; à la fin, une somme de contrôle de 4 octets (FCS).",
          "Ici avec les tailles d'Ethernet : 14 + 4 octets. C'est ce qui passe réellement dans les ondes ou le câble."
        ],
        "takeaway": "Chaque couche emballe ce qu'elle reçoit d'en haut et ne regarde jamais à l'intérieur.",
        "metrics": [
          {
            "label": "Sur le câble",
            "value": "458 B"
          },
          {
            "label": "En-têtes",
            "value": "58 B"
          }
        ],
        "flows": [
          "paquet",
          "+18 B"
        ]
      },
      {
        "title": "Chaque routeur ne remplace que la trame",
        "text": [
          "Une trame ne vit que le temps d'un lien. Le routeur A retire la trame Wi-Fi, lit l'en-tête IP, et met le même paquet dans une nouvelle trame pour la fibre.",
          "Les en-têtes IP et TCP font tout le trajet ; seul le TTL baisse de un à chaque routeur. C'est l'<b>encapsulation</b>."
        ],
        "subs": {
          "eth": "neuve à chaque lien",
          "iph": "TTL 64 → 63"
        },
        "metrics": [
          {
            "label": "Trame",
            "value": "remplacée"
          },
          {
            "label": "Paquet IP",
            "value": "conservé"
          }
        ],
        "flows": [
          "trame Wi-Fi",
          "nouvelle trame"
        ]
      },
      {
        "title": "La limite de 1 500 octets",
        "text": [
          "Ethernet transporte au plus 1 500 octets de paquet par trame : c'est la <b>MTU</b>. Les en-têtes IP et TCP en prennent 40.",
          "Un paquet de taille maximale contient donc au plus 1 460 octets de données de la page. Une photo de 1 MB demande environ 700 paquets."
        ],
        "takeaway": "Les données dans TCP, dans IP, dans une trame ; les routeurs réécrivent la trame, le paquet voyage de bout en bout.",
        "subs": {
          "data": "jusqu'à 1 460 B"
        },
        "metrics": [
          {
            "label": "MTU",
            "value": "1 500 B"
          },
          {
            "label": "Données max",
            "value": "1 460 B"
          },
          {
            "label": "Coût en-têtes",
            "value": "2,7 %"
          }
        ],
        "flows": [
          "paquet plein",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un paquet traverse 6 routeurs entre Ana et la boutique. Combien de fois l'adresse IP de destination est-elle réécrite ?",
        "options": [
          "6 fois, une par routeur",
          "Jamais ; seule la trame (l'en-tête de liaison) est remplacée à chaque saut",
          "Deux fois : au premier et au dernier routeur",
          "Seulement quand le lien passe du Wi-Fi à la fibre"
        ],
        "why": "Les routeurs retirent et reconstruisent la trame de la couche liaison, mais la destination IP reste la même de bout en bout (seul le TTL change). Le NAT est l'exception, vue plus loin."
      },
      {
        "q": "Avec une MTU de 1 500 octets, combien de données TCP tiennent dans un paquet avec des en-têtes IP et TCP de 20 octets ?",
        "options": [
          "1 500 octets",
          "1 480 octets",
          "1 460 octets",
          "1 442 octets"
        ],
        "why": "La MTU compte le paquet IP : 1 500 − 20 (IP) − 20 (TCP) = 1 460 octets. L'en-tête Ethernet et le FCS sont en dehors de la MTU."
      }
    ]
  }
});
