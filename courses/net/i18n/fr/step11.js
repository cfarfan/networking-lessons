// Français: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Quand le serveur a du nouveau : polling, long polling, SSE",
    "summary": "Une page de suivi de livraison avec 10 000 spectateurs passe d'une question toutes les 5 secondes à un seul flux ouvert dans lequel le serveur écrit.",
    "nodes": {
      "ana": {
        "label": "Navigateur d'Ana",
        "sub": "suit la commande #881"
      },
      "server": {
        "label": "Serveur de suivi",
        "sub": "10 000 spectateurs"
      },
      "courier": {
        "label": "App du livreur",
        "sub": "nouvelle position/minute"
      }
    },
    "edges": {
      "a-s": "GET /status",
      "s-a": "rien de neuf",
      "c-s": "position"
    },
    "steps": [
      {
        "title": "Polling : « du nouveau ? » toutes les 5 s",
        "text": [
          "Ana suit son colis. La page fait du <b>polling</b> : toutes les 5 secondes, elle envoie une nouvelle requête et demande l'état.",
          "Le livreur ne déplace le repère qu'une fois par minute, donc 11 réponses sur 12 disent « rien de neuf ». Avec 10 000 spectateurs, cela fait 2 000 requêtes par seconde, en grande partie gâchées."
        ],
        "metrics": [
          {
            "label": "Requêtes",
            "value": "2 000 / s"
          },
          {
            "label": "Avec du neuf",
            "value": "1 sur 12"
          }
        ],
        "flows": [
          "GET",
          "rien de neuf"
        ]
      },
      {
        "title": "La nouvelle attend le prochain poll",
        "text": [
          "Quand le livreur envoie bien une position, le serveur ne peut pas prévenir Ana. Il doit attendre l'arrivée de sa prochaine requête, jusqu'à 5 s plus tard (2,5 s en moyenne).",
          "Un polling toutes les secondes réduirait l'attente, mais multiplierait la charge par cinq : 10 000 requêtes par seconde. Ce compromis, c'est la <b>taxe du polling</b>."
        ],
        "labels": {
          "s-a": "nouvelle pos"
        },
        "metrics": [
          {
            "label": "Délai",
            "value": "jusqu'à 5 s"
          },
          {
            "label": "Poll chaque 1 s",
            "value": "10 000 / s"
          }
        ],
        "flows": [
          "pos",
          "GET",
          "nouvelle pos"
        ]
      },
      {
        "title": "Long polling : garder la requête ouverte",
        "text": [
          "Avec le <b>long polling</b>, le serveur ne répond pas « rien de neuf ». Il garde la requête ouverte jusqu'à ce qu'il y ait du nouveau, ou jusqu'à un timeout comme 30 s.",
          "Dès qu'Ana reçoit une réponse, sa page redemande. Les nouvelles arrivent presque instantanément, et les requêtes tombent à environ 330 par seconde."
        ],
        "labels": {
          "a-s": "GET, retenu"
        },
        "metrics": [
          {
            "label": "Requêtes",
            "value": "~330 / s"
          },
          {
            "label": "Délai",
            "value": "~0 s"
          }
        ],
        "flows": [
          "GET (retenu)",
          "pos",
          "nouvelle pos"
        ],
        "callout": "10 000 requêtes en attente · réponse si nouveau ou après 30 s"
      },
      {
        "title": "Server-Sent Events : une réponse qui ne finit jamais",
        "text": [
          "Avec les <b>Server-Sent Events</b> (SSE), le navigateur envoie un seul GET et le serveur répond avec <code>text/event-stream</code>, puis continue d'écrire.",
          "Chaque événement fait quelques lignes de texte avec un <code>id</code> et des <code>data</code>. Une seule requête par spectateur, tant que la page est ouverte."
        ],
        "labels": {
          "a-s": "GET, une fois",
          "s-a": "flux d'événements"
        },
        "metrics": [
          {
            "label": "Requêtes",
            "value": "1 par spectateur"
          },
          {
            "label": "Flux ouverts",
            "value": "10 000"
          }
        ],
        "flows": [
          "pos",
          "id: 41",
          "id: 42"
        ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "La connexion tombe : reprendre là où on s'était arrêté",
        "text": [
          "Le train d'Ana entre dans un tunnel et le flux se coupe. L'EventSource du navigateur se reconnecte tout seul quelques secondes plus tard.",
          "Il envoie <b>Last-Event-ID</b> : 42, donc le serveur rejoue l'événement 43, qu'Ana a manqué, puis continue."
        ],
        "takeaway": "Le polling demande, le long polling attend, SSE diffuse. Pour les nouvelles du serveur vers le navigateur, SSE est l'option en direct la plus simple.",
        "labels": {
          "a-s": "reconnexion"
        },
        "metrics": [
          {
            "label": "Événements manqués",
            "value": "0"
          }
        ],
        "flows": [
          "Last-Event-ID: 42",
          "id: 43"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une page boursière fait du polling toutes les 2 s pour 6 000 spectateurs, mais les cours changent une fois toutes les 20 s. Combien de requêtes par seconde, à peu près, n'apportent rien de neuf ?",
        "options": [
          "300",
          "2 700",
          "3 000",
          "6 000"
        ],
        "why": "6 000 spectateurs / 2 s = 3 000 requêtes par seconde. Seul 1 poll sur 10 voit un changement, donc environ 2 700 par seconde reviennent vides."
      },
      {
        "q": "Un flux SSE tombe après l'événement 118. Qu'est-ce qui permet au serveur de ne pas perdre les événements 119 et 120 ?",
        "options": [
          "Le navigateur renvoie le corps de son dernier GET",
          "Le navigateur se reconnecte avec Last-Event-ID: 118",
          "TCP retransmet les événements perdus après la reconnexion",
          "Le serveur passe au long polling"
        ],
        "why": "EventSource se reconnecte tout seul et envoie le dernier id vu ; le serveur rejoue tout ce qui suit. Une nouvelle connexion TCP ne peut pas retransmettre les données de l'ancienne."
      }
    ]
  },
  "websockets": {
    "title": "WebSockets",
    "summary": "Une app de chat d'équipe garde 50 000 connexions bidirectionnelles ouvertes : un upgrade HTTP, puis des frames dans les deux sens, des pings pour rester en vie, et des reconnexions prudentes quand un serveur est remplacé.",
    "nodes": {
      "ben": {
        "label": "Portable de Ben",
        "sub": "onglet chat ouvert"
      },
      "ana": {
        "label": "Tél. d'Ana",
        "sub": "même canal"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "un socket, un serveur"
      },
      "ws1": {
        "label": "Serveur chat A",
        "sub": "25 000 sockets ouverts"
      },
      "ws2": {
        "label": "Serveur chat A'",
        "sub": "nouvelle version, vide"
      }
    },
    "edges": {
      "b-l": "GET + Upgrade",
      "a-l": "socket",
      "l-1": "même socket",
      "l-2": "reconnexion"
    },
    "steps": [
      {
        "title": "Ça commence par une requête HTTP",
        "text": [
          "Ben ouvre le chat. Son navigateur envoie un GET ordinaire avec <code>Upgrade: websocket</code>, pour demander à changer de protocole sur cette connexion.",
          "Le serveur accepte avec <b>101 Switching Protocols</b>. Dès lors, la connexion TCP n'est plus du HTTP : elle transporte des frames WebSocket."
        ],
        "metrics": [
          {
            "label": "Sockets ouverts",
            "value": "50 000"
          },
          {
            "label": "Par serveur",
            "value": "25 000"
          }
        ],
        "flows": [
          "Upgrade",
          "Upgrade",
          "101",
          "101"
        ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Les deux côtés peuvent parler à tout moment",
        "text": [
          "Ben tape « déploiement fini ? ». Le message voyage dans une petite <b>frame</b>, avec seulement 2 à 14 octets d'en-tête, sans nouvelle requête.",
          "Le serveur le pousse directement dans le socket ouvert d'Ana. Aucun côté n'a besoin de demander d'abord : le canal est bidirectionnel."
        ],
        "labels": {
          "b-l": "frames"
        },
        "flows": [
          "frame",
          "frame",
          "push",
          "push"
        ],
        "callout": "Ben : déploiement fini ?"
      },
      {
        "title": "Les sockets silencieux sont coupés, alors on pingue",
        "text": [
          "Ana lit mais ne dit rien pendant des minutes. Les équipements NAT et les proxies coupent les connexions qui semblent inactives, souvent au bout de 60 s environ, sans prévenir aucun des deux bouts.",
          "Le serveur envoie donc une frame <b>ping</b> toutes les 30 s et le téléphone répond par un pong. Ce trafic garde le chemin ouvert et prouve que l'autre bout est vivant."
        ],
        "metrics": [
          {
            "label": "Ping toutes les",
            "value": "30 s"
          },
          {
            "label": "Coupure si inactif",
            "value": "~60 s"
          }
        ],
        "flows": [
          "ping",
          "ping",
          "pong",
          "pong"
        ]
      },
      {
        "title": "Chaque socket est lié à un serveur",
        "text": [
          "C'est l'heure de déployer le serveur A. Ses 25 000 sockets vivent sur cette machine ; le load balancer ne peut pas les déplacer ailleurs.",
          "A se <b>vide</b> donc (drain) : il n'accepte plus de nouveaux sockets et envoie à chaque client une frame Close (code 1001, « going away »). Une nouvelle copie, A', est prête."
        ],
        "subs": {
          "ws1": "en vidange"
        },
        "metrics": [
          {
            "label": "Clients à déplacer",
            "value": "25 000"
          }
        ],
        "flows": [
          "Close 1001",
          "Close",
          "Close"
        ]
      },
      {
        "title": "Se reconnecter avec backoff et jitter",
        "text": [
          "Si 25 000 clients se reconnectent dans la même seconde, A' est submergé. Chaque client attend un délai aléatoire de 0 à 5 s avant de se reconnecter, et double cette limite après chaque échec : 10 s, 20 s…",
          "C'est le <b>backoff exponentiel avec jitter</b>. Les reconnexions s'étalent et A' se remplit en douceur."
        ],
        "takeaway": "Les sockets de longue durée ont besoin de keepalives, de vidanges propres et de reconnexions avec jitter.",
        "subs": {
          "ws2": "25 000 sockets ouverts",
          "ws1": "vide, arrêt sans risque"
        },
        "labels": {
          "a-l": "reconnexion",
          "b-l": "reconnexion"
        },
        "metrics": [
          {
            "label": "Tous d'un coup",
            "value": "25 000 / s"
          },
          {
            "label": "Avec jitter",
            "value": "~5 000 / s"
          }
        ],
        "flows": [
          "retry +0,4 s",
          "retry +1,7 s",
          "Upgrade"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un chat WebSocket marche au bureau, mais les téléphones en données mobiles cessent sans bruit de recevoir les messages après une minute de silence. Quel est le remède le plus probable ?",
        "options": [
          "Passer le serveur en HTTP/2",
          "Envoyer des frames ping/pong toutes les 20–30 s",
          "Utiliser une plus grande fenêtre TCP",
          "Ouvrir un nouveau socket pour chaque message"
        ],
        "why": "Un équipement intermédiaire a coupé la connexion inactive sans prévenir aucun côté. Des pings réguliers la gardent active et révèlent vite les pairs morts."
      },
      {
        "q": "Pourquoi les clients ajoutent-ils un jitter aléatoire à leur délai de reconnexion ?",
        "options": [
          "Pour rendre le handshake WebSocket plus sûr",
          "Pour que des milliers de clients coupés au même moment ne se reconnectent pas tous au même instant",
          "Parce que les navigateurs bloquent les reconnexions avant 5 s",
          "Pour garder la connexion liée à l'ancien serveur"
        ],
        "why": "Des clients déconnectés ensemble réessaieraient ensemble. L'aléatoire étale le troupeau dans le temps, pour que le nouveau serveur ne soit pas mis à terre."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Diffuser une réponse en streaming, et la backpressure",
    "summary": "Un serveur envoie en streaming un fichier de 4 GB à un téléphone qui lit à 2 MB/s ; sans backpressure, sa mémoire grimpe à 2 GB, avec, elle reste stable.",
    "nodes": {
      "file": {
        "label": "Fichier de sauvegarde",
        "sub": "4 GB · disque 500 MB/s"
      },
      "app": {
        "label": "Serveur de téléchargement",
        "sub": "mémoire : 50 MB"
      },
      "buf": {
        "label": "Tampon du socket",
        "sub": "noyau · ~4 MB"
      },
      "ana": {
        "label": "Tél. d'Ana",
        "sub": "lit 2 MB/s en 4G"
      }
    },
    "edges": {
      "f-a": "lit 64 KB",
      "a-b": "écrit",
      "b-p": "données",
      "p-b": "ACK",
      "b-a": "plein : attends"
    },
    "steps": [
      {
        "title": "Envoyer le corps morceau par morceau",
        "text": [
          "Ana télécharge une sauvegarde de 4 GB. Le serveur ne la charge jamais en entier : il lit 64 KB, les écrit dans le socket, lit le morceau suivant. C'est du <b>streaming</b>.",
          "HTTP/1.1 utilise le transfert chunked quand la taille n'est pas encore connue (les tokens d'un modèle d'IA) ; HTTP/2 envoie des frames DATA. Même idée."
        ],
        "metrics": [
          {
            "label": "Fichier",
            "value": "4 GB"
          },
          {
            "label": "Mémoire serveur",
            "value": "50 MB"
          }
        ],
        "flows": [
          "morceau",
          "morceau",
          "morceau"
        ]
      },
      {
        "title": "Le lecteur est 250× plus lent",
        "text": [
          "Le disque fournit 500 MB/s ; le téléphone d'Ana en 4G prend 2 MB/s. La <b>fenêtre de réception</b> de TCP dit au serveur combien le téléphone peut encore accepter.",
          "Bientôt la fenêtre est pleine et le tampon du socket dans le noyau, quelques MB, l'est aussi. Les données ne peuvent sortir qu'au rythme où Ana lit."
        ],
        "subs": {
          "buf": "noyau · 4 MB, plein"
        },
        "metrics": [
          {
            "label": "Disque",
            "value": "500 MB/s"
          },
          {
            "label": "Téléphone",
            "value": "2 MB/s"
          }
        ],
        "flows": [
          "segment",
          "fenêtre : 0"
        ]
      },
      {
        "title": "L'ignorer, et la mémoire explose",
        "text": [
          "Un serveur naïf continue quand même de lire le fichier et met chaque morceau qu'il ne peut pas envoyer dans une <b>file sans limite</b>, dans sa propre mémoire.",
          "Quatre secondes plus tard, 2 GB attendent en RAM. Dix téléchargements lents comme celui d'Ana et le processus manque de mémoire et se fait tuer."
        ],
        "subs": {
          "app": "mémoire : 2 GB en file"
        },
        "metrics": [
          {
            "label": "Mémoire serveur",
            "value": "2 GB"
          },
          {
            "label": "10 tels utilisateurs",
            "value": "mémoire épuisée"
          }
        ],
        "flows": [
          "morceau",
          "bloqué"
        ],
        "callout": "file : 32 000 morceaux et ça grossit"
      },
      {
        "title": "Backpressure : le tampon plein dit « attends »",
        "text": [
          "Le remède, c'est la <b>backpressure</b>. Quand le tampon du socket est plein, une écriture bloque ou répond « pas maintenant » (en Node, <code>write()</code> renvoie false).",
          "Le serveur écoute : il arrête de lire le fichier jusqu'à ce que le tampon se vide. Rien ne s'accumule dans sa mémoire."
        ],
        "subs": {
          "app": "mémoire : 50 MB, en pause"
        },
        "metrics": [
          {
            "label": "Mémoire serveur",
            "value": "50 MB"
          }
        ],
        "flows": [
          "pause"
        ]
      },
      {
        "title": "Le lecteur le plus lent donne le rythme",
        "text": [
          "Le téléphone d'Ana lit, les ACK ouvrent la fenêtre, le tampon se vide et le serveur lit les 64 KB suivants. Toute la chaîne tourne à 2 MB/s, <b>de bout en bout</b>.",
          "La même chaîne vaut pour un flux de tokens d'IA : un client lent ralentit les écritures du serveur au lieu de remplir sa mémoire."
        ],
        "takeaway": "Ne mettez jamais en tampon sans limite : quand le lecteur est lent, mettez l'écrivain en pause.",
        "subs": {
          "app": "mémoire : 50 MB, stable",
          "buf": "noyau · ~4 MB"
        },
        "labels": {
          "b-a": "vidé : vas-y"
        },
        "metrics": [
          {
            "label": "Mémoire serveur",
            "value": "50 MB, stable"
          },
          {
            "label": "Vitesse",
            "value": "2 MB/s de bout en bout"
          }
        ],
        "flows": [
          "fenêtre ouverte",
          "vidé",
          "morceau",
          "morceau"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un proxy lit depuis un backend rapide et écrit vers des clients lents. Sa mémoire grimpe jusqu'au crash. Que manque-t-il ?",
        "options": [
          "Une plus grande fenêtre TCP initiale",
          "De la backpressure : arrêter de lire le backend tant que le socket du client est plein",
          "Le chunked transfer encoding",
          "Plus de threads de travail"
        ],
        "why": "Le proxy continue d'accepter des données qu'il ne peut pas transmettre. Mettre la lecture en pause quand l'écriture est pleine garde la mémoire bornée."
      }
    ]
  }
});
