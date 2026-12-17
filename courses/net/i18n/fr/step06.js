// Français: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Ports et sockets",
    "summary": "Le portable d'Ana fait tourner un navigateur, un jeu et une app de mail en même temps : l'adresse IP amène les paquets au portable, le numéro de port amène chacun au bon programme.",
    "nodes": {
      "web": {
        "label": "Navigateur",
        "sub": "shop.example"
      },
      "game": {
        "label": "Jeu",
        "sub": "partie en direct"
      },
      "mail": {
        "label": "App mail",
        "sub": "relève le courrier"
      },
      "os": {
        "label": "Pile réseau de l'OS",
        "sub": "une adresse IP",
        "tag": "noyau"
      },
      "shop": {
        "label": "Serveur web",
        "sub": "203.0.113.10",
        "tag": "serveur"
      },
      "gsrv": {
        "label": "Serveur de jeu",
        "sub": "198.51.100.7",
        "tag": "serveur"
      },
      "msrv": {
        "label": "Serveur mail",
        "sub": "203.0.113.25",
        "tag": "serveur"
      }
    },
    "edges": {
      "o-s": "TCP",
      "o-g": "UDP",
      "o-m": "TCP"
    },
    "groups": {
      "lap": "Portable d'Ana · 192.0.2.10"
    },
    "steps": [
      {
        "title": "Trois programmes, une adresse",
        "text": [
          "Le portable d'Ana a une seule adresse IP, 192.0.2.10. En ce moment, un navigateur, un jeu et une app de mail parlent tous à internet en même temps.",
          "IP amène chaque paquet au portable. Mais quel <b>programme</b> doit recevoir chacun ?"
        ],
        "metrics": [
          {
            "label": "Adresses IP",
            "value": "1"
          },
          {
            "label": "Programmes en ligne",
            "value": "3"
          }
        ],
        "flows": [
          "paquet",
          "paquet",
          "paquet"
        ]
      },
      {
        "title": "Les serveurs attendent sur des ports connus",
        "text": [
          "Un <b>port</b> est un nombre de 16 bits (0–65535) qui désigne un programme sur une machine. Les serveurs écoutent sur des numéros convenus.",
          "HTTPS utilise le 443 et le mail IMAP sécurisé le 993. Le serveur de ce jeu a simplement choisi le 27015."
        ],
        "subs": {
          "shop": "203.0.113.10 :443",
          "gsrv": "198.51.100.7 :27015",
          "msrv": "203.0.113.25 :993"
        },
        "labels": {
          "o-s": "TCP :443",
          "o-g": "UDP :27015",
          "o-m": "TCP :993"
        },
        "metrics": [
          {
            "label": "Taille du port",
            "value": "16 bits"
          },
          {
            "label": "HTTPS",
            "value": ":443"
          }
        ]
      },
      {
        "title": "Chaque app reçoit un port temporaire",
        "text": [
          "Quand une app ouvre une connexion, l'OS lui donne un <b>port éphémère</b> libre dans une plage haute (49152–65535 selon la règle de l'IANA).",
          "Le navigateur reçoit 51000, le jeu 51001, l'app mail 51002. Chaque paquet qu'Ana envoie porte ce numéro comme port source."
        ],
        "subs": {
          "web": "port 51000",
          "game": "port 51001",
          "mail": "port 51002"
        },
        "flows": [
          ":51000",
          ":51001",
          ":51002"
        ]
      },
      {
        "title": "Le port choisit le programme",
        "text": [
          "Une réponse du serveur mail arrive, adressée à 192.0.2.10, port 51002. L'OS lit le port et ne remet les données qu'à l'app mail.",
          "Trier les paquets entrants vers les programmes selon le port s'appelle le <b>démultiplexage</b>."
        ],
        "takeaway": "IP trouve la machine ; le port trouve le programme.",
        "flows": [
          "vers :51002",
          "nouveau mail"
        ],
        "callout": "port dst 51002 → App mail"
      },
      {
        "title": "Un socket et son 5-uplet",
        "text": [
          "Le bout de la conversation côté programme est un <b>socket</b>. L'OS distingue les sockets par cinq valeurs : IP source, port source, IP de destination, port de destination et protocole.",
          "Ouvrez un deuxième onglet vers la même boutique et seul le port source change (51003), ce qui suffit."
        ],
        "takeaway": "Changez une seule des cinq valeurs et c'est une autre connexion.",
        "subs": {
          "web": "ports 51000, 51003"
        },
        "metrics": [
          {
            "label": "Valeurs par connexion",
            "value": "5"
          }
        ],
        "flows": [
          "onglet 1",
          "onglet 2",
          ":51000",
          ":51003"
        ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "Le portable de Ben a deux appels vidéo vers le même serveur, tous deux en UDP vers le port 3478. Comment son OS distingue-t-il les deux appels ?",
        "options": [
          "Par le port de destination",
          "Par le port source attribué à chaque appel",
          "Par l'adresse IP du serveur",
          "Impossible : un seul appel par serveur fonctionne"
        ],
        "why": "IP de destination, port de destination et protocole sont identiques, donc c'est le port source qui rend les deux 5-uplets différents."
      },
      {
        "q": "Un paquet atteint 192.0.2.10 avec le port de destination 993. Qui décide quel programme le lit ?",
        "options": [
          "Le routeur avant le portable",
          "L'adresse IP",
          "L'OS, qui cherche le socket lié au port 993 (et au reste du 5-uplet)"
        ],
        "why": "Les routeurs n'utilisent que l'adresse IP. Une fois le paquet sur la machine, l'OS associe le port (et les autres valeurs du tuple) à un socket."
      }
    ]
  },
  "udp": {
    "title": "UDP : envoyer et espérer",
    "summary": "L'appel vocal d'Ana et son jeu passent par UDP : pas de handshake, pas de renvoi, pas d'ordre, et un paquet perdu est simplement sauté, car un paquet en retard serait de toute façon inutile.",
    "nodes": {
      "ana": {
        "label": "Tél. d'Ana",
        "sub": "appel vocal"
      },
      "net": {
        "label": "Internet",
        "sub": "best effort"
      },
      "ben": {
        "label": "Tél. de Ben",
        "sub": "joue l'audio"
      },
      "hdr": {
        "label": "En-tête UDP · 8 octets",
        "sub": "port src · port dst · longueur · checksum"
      },
      "game": {
        "label": "Serveur de jeu",
        "sub": "30 mises à jour / s",
        "tag": "serveur"
      }
    },
    "edges": {
      "a-n": "UDP",
      "n-b": "UDP",
      "g-a": "positions"
    },
    "steps": [
      {
        "title": "Pas de handshake : on envoie",
        "text": [
          "Ana appelle Ben. Son téléphone transforme chaque tranche de 20 ms de son en un <b>datagramme</b> et l'envoie aussitôt en UDP.",
          "Pas de mise en place ni de connexion : le premier paquet transporte déjà de la voix."
        ],
        "metrics": [
          {
            "label": "Paquets",
            "value": "50 / s"
          },
          {
            "label": "Mise en place",
            "value": "0 ms"
          }
        ],
        "flows": [
          "#1",
          "#1"
        ]
      },
      {
        "title": "Un en-tête minuscule",
        "text": [
          "L'<b>en-tête UDP</b> ne fait que 8 octets : port source, port de destination, longueur et checksum, 2 octets chacun.",
          "L'en-tête TCP fait au moins 20 octets. UDP ajoute des ports et un checksum à IP, et rien d'autre."
        ],
        "metrics": [
          {
            "label": "En-tête UDP",
            "value": "8 octets"
          },
          {
            "label": "En-tête TCP",
            "value": "≥ 20 octets"
          }
        ],
        "flows": [
          "8 B + voix"
        ]
      },
      {
        "title": "2 % des paquets n'arrivent jamais",
        "text": [
          "Le réseau fonctionne en <b>best effort</b> : il peut perdre des paquets. Sur cet appel, 2 % disparaissent, un paquet sur cinquante.",
          "UDP ne s'en aperçoit pas et ne renvoie rien. L'app de Ben masque chaque trou de 20 ms en le lissant."
        ],
        "subs": {
          "ben": "trou : 20 ms sautées"
        },
        "metrics": [
          {
            "label": "Perte",
            "value": "2 %"
          },
          {
            "label": "Renvois",
            "value": "0"
          }
        ],
        "flows": [
          "#7",
          "#8 perdu",
          "#7"
        ]
      },
      {
        "title": "En retard, c'est inutile",
        "text": [
          "Pourquoi ne pas renvoyer ? Le téléphone de Ben joue le son avec seulement 60 ms de tampon environ. Un renvoi demanderait un aller-retour plus un timeout, donc il arriverait après que son moment soit passé.",
          "Pour de l'audio en direct, un paquet qui arrive <b>trop tard</b> ne vaut pas mieux qu'un paquet perdu."
        ],
        "takeaway": "Quand les vieilles données n'ont plus de valeur, renvoyer ne fait qu'ajouter du délai.",
        "flows": [
          "#8 encore ?"
        ],
        "callout": "#8 était attendu il y a 100 ms : on le jette"
      },
      {
        "title": "Pas d'ordre non plus : l'app décide",
        "text": [
          "UDP remet les datagrammes à l'app dans l'ordre où ils arrivent. Un serveur de jeu envoie 30 mises à jour de position par seconde ; si la 41 est perdue, la 42 la remplace 33 ms plus tard.",
          "Les apps à qui ça importe ajoutent leurs propres <b>numéros de séquence</b> et ignorent simplement tout ce qui est plus ancien que ce qu'elles ont."
        ],
        "subs": {
          "ana": "appel vocal + jeu"
        },
        "metrics": [
          {
            "label": "Mise à jour toutes les",
            "value": "33 ms"
          }
        ],
        "flows": [
          "pos 41",
          "pos 42"
        ]
      },
      {
        "title": "Là où UDP gagne",
        "text": [
          "UDP convient aux questions courtes et aux données en direct : une requête <b>DNS</b>, c'est un datagramme à l'aller et un au retour, et l'app redemande simplement en cas de timeout. La voix, les appels vidéo et les jeux l'utilisent parce que le frais vaut mieux que le complet."
        ],
        "takeaway": "UDP : des ports et un checksum. L'ordre, les renvois et le rythme sont l'affaire de l'app.",
        "flows": [
          "voix",
          "voix",
          "pos 43"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un match diffusé en direct par UDP perd l'image 900. Le spectateur regarde maintenant l'image 960. Que doit faire le lecteur ?",
        "options": [
          "Demander au serveur de renvoyer l'image 900",
          "Faire pause jusqu'à l'arrivée de l'image 900",
          "La sauter et continuer à lire les images les plus récentes",
          "Passer à un en-tête UDP plus gros"
        ],
        "why": "L'image 900 appartient déjà au passé. Pour des données en direct, sauter un trou coûte moins cher qu'attendre un renvoi."
      },
      {
        "q": "Quelle est la taille d'un en-tête UDP ?",
        "options": [
          "8 octets",
          "20 octets",
          "40 octets"
        ],
        "why": "Quatre champs de 2 octets : port source, port de destination, longueur, checksum. TCP a besoin d'au moins 20 octets."
      }
    ]
  },
  "tcp-handshake": {
    "title": "Le three-way handshake de TCP",
    "summary": "Le portable d'Ana à Lima ouvre une connexion TCP vers un serveur en Virginie, à 120 ms : trois segments, un aller-retour, avant le moindre octet de données.",
    "nodes": {
      "ana": {
        "label": "Portable d'Ana",
        "sub": "Lima"
      },
      "srv": {
        "label": "shop.example",
        "sub": "Virginie · :443"
      },
      "tl": {
        "label": "Chronologie",
        "sub": "t = 0 ms"
      }
    },
    "edges": {
      "a-s": "vers serveur",
      "s-a": "vers Ana"
    },
    "steps": [
      {
        "title": "Lima–Virginie : 120 ms aller-retour",
        "text": [
          "Ana veut une page d'un serveur en Virginie. Un paquet met environ 60 ms dans chaque sens, donc un <b>temps d'aller-retour</b> (RTT) vaut 120 ms.",
          "TCP n'enverra aucune donnée tant que les deux côtés ne sont pas d'accord qu'une connexion existe."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "120 ms"
          },
          {
            "label": "Aller simple",
            "value": "60 ms"
          }
        ]
      },
      {
        "title": "SYN : « parlons, je commence à 8152 »",
        "text": [
          "Le portable d'Ana envoie un segment <b>SYN</b>. Il porte son numéro de séquence initial, une valeur aléatoire de 32 bits ; ici un 8152 pour l'exemple.",
          "Des numéros de départ aléatoires empêchent des segments égarés d'une ancienne connexion, ou un attaquant aveugle, de s'y glisser."
        ],
        "subs": {
          "tl": "t = 60 ms : SYN arrive"
        },
        "labels": {
          "a-s": "SYN"
        },
        "flows": [
          "SYN seq=8152"
        ],
        "callout": "SYN, seq = 8152 (exemple ; les vrais sont aléatoires)"
      },
      {
        "title": "SYN-ACK : « reçu, je commence à 30117 »",
        "text": [
          "Le serveur répond par un seul segment <b>SYN-ACK</b> : son propre départ aléatoire (30117 pour l'exemple) et ack = 8153, qui veut dire « j'ai reçu ton SYN, envoie l'octet 8153 ensuite ».",
          "Il atteint Ana 120 ms après son début."
        ],
        "subs": {
          "tl": "t = 120 ms : SYN-ACK arrive"
        },
        "labels": {
          "s-a": "SYN-ACK"
        },
        "flows": [
          "SYN-ACK"
        ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, et les données juste derrière",
        "text": [
          "Ana envoie l'<b>ACK</b> final (ack = 30118) et peut mettre sa requête dans le même envoi. Le handshake a coûté un RTT complet avant que la moindre donnée ne bouge.",
          "La requête arrive à 180 ms ; le premier octet de réponse atteint Ana à 240 ms."
        ],
        "takeaway": "Une nouvelle connexion TCP coûte un aller-retour avant les données.",
        "subs": {
          "tl": "t = 240 ms : 1er octet de réponse"
        },
        "labels": {
          "a-s": "ACK + requête",
          "s-a": "données"
        },
        "metrics": [
          {
            "label": "Handshake",
            "value": "120 ms"
          },
          {
            "label": "1er octet de réponse",
            "value": "240 ms"
          }
        ],
        "flows": [
          "ACK + GET",
          "page"
        ]
      },
      {
        "title": "Fermeture : un FIN par sens",
        "text": [
          "Quand Ana a fini, chaque côté envoie un <b>FIN</b> (« plus de données de ma part ») et l'autre l'acquitte : jusqu'à quatre segments, souvent trois quand un ACK voyage avec un FIN.",
          "Le côté qui a fermé en premier attend un court moment en TIME-WAIT pour que les segments égarés en retard s'éteignent."
        ],
        "takeaway": "Ouverture : SYN, SYN-ACK, ACK. Fermeture : un FIN et un ACK dans chaque sens.",
        "subs": {
          "tl": "fermée · Ana en TIME-WAIT"
        },
        "labels": {
          "a-s": "FIN",
          "s-a": "ACK, FIN"
        },
        "flows": [
          "FIN",
          "ACK + FIN"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un téléphone à Madrid ouvre une nouvelle connexion TCP vers un serveur à 80 ms (aller-retour) et envoie une requête juste après le handshake. Quand arrive le premier octet de la réponse, au plus tôt ?",
        "options": [
          "80 ms",
          "160 ms",
          "240 ms",
          "40 ms"
        ],
        "why": "Un RTT pour SYN/SYN-ACK, puis un RTT pour la requête et la réponse : 2 × 80 ms = 160 ms (sans compter le temps serveur)."
      },
      {
        "q": "Pourquoi chaque côté choisit-il un numéro de séquence initial aléatoire au lieu de partir de 0 ?",
        "options": [
          "Pour compresser l'en-tête",
          "Pour que les segments d'une ancienne connexion ou d'un attaquant aveugle aient peu de chances de coller à la nouvelle",
          "Pour accélérer le handshake"
        ],
        "why": "Un segment n'est accepté que si son numéro de séquence tombe dans la fenêtre attendue. Des points de départ aléatoires font presque toujours rater les segments anciens ou falsifiés."
      }
    ]
  }
});
