// Français: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping et traceroute",
    "summary": "Depuis Lima, Ana vérifie avec ping qu'un serveur en Virginie répond, puis cartographie les 9 sauts intermédiaires avec traceroute, et apprend que * * * n'est pas une panne.",
    "nodes": {
      "ana": {
        "label": "Portable d'Ana",
        "sub": "Lima"
      },
      "h1": {
        "label": "Box",
        "sub": "saut 1"
      },
      "isp": {
        "label": "FAI, Lima",
        "sub": "sauts 2–4"
      },
      "mia": {
        "label": "Miami",
        "sub": "sauts 5–7"
      },
      "srv": {
        "label": "shop.example",
        "sub": "saut 9 · Virginie"
      }
    },
    "edges": {
      "e3": "câble sous-marin"
    },
    "steps": [
      {
        "title": "ping : es-tu là, et à quelle distance ?",
        "text": [
          "<code>ping shop.example</code> envoie une <b>Echo Request</b> ICMP ; le serveur renvoie une Echo Reply. Le temps entre les deux est le temps d'aller-retour.",
          "Quatre réponses, 118 ms chacune, aucune perdue : le serveur est joignable. ping ne dit rien du chemin entre les deux."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "118 ms"
          },
          {
            "label": "Perte",
            "value": "0 %"
          }
        ],
        "flows": [
          "echo",
          "echo",
          "echo",
          "echo",
          "reply",
          "reply",
          "reply",
          "reply"
        ]
      },
      {
        "title": "TTL 1 : le premier routeur se dévoile",
        "text": [
          "Chaque paquet porte un <b>TTL</b> (time to live). Chaque routeur le baisse de un et jette le paquet quand il atteint zéro, en renvoyant un ICMP Time Exceeded.",
          "traceroute envoie sa première sonde avec un TTL de 1. La box la jette et répond, ce qui la dévoile : saut 1, 1 ms."
        ],
        "subs": {
          "h1": "saut 1 · 1 ms"
        },
        "flows": [
          "TTL 1",
          "Time Exceeded"
        ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5… : un saut plus loin à chaque fois",
        "text": [
          "Les sondes suivantes partent avec un TTL de 2, puis 3, et ainsi de suite. Chacune meurt un routeur plus loin, et ce routeur répond.",
          "Le TTL 5 atteint Miami. Le temps saute de 8 ms à 85 ms : c'est le <b>câble sous-marin</b> depuis le Pérou, des milliers de kilomètres de fibre."
        ],
        "subs": {
          "isp": "sauts 2–4 · 8 ms",
          "mia": "sauts 5–7 · 85 ms"
        },
        "metrics": [
          {
            "label": "Lima",
            "value": "8 ms"
          },
          {
            "label": "Miami",
            "value": "85 ms"
          }
        ],
        "flows": [
          "TTL 5",
          "TTL 4",
          "TTL 1",
          "Time Exceeded"
        ]
      },
      {
        "title": "* * * veut dire « pas de réponse », pas « en panne »",
        "text": [
          "Le saut 7 affiche <code>* * *</code> : aucune de ses trois sondes n'a reçu de réponse. Beaucoup de routeurs limitent ou ignorent ces messages ICMP pour se protéger.",
          "Les sauts 8 et 9 répondent, donc le trafic passe clairement par le saut 7. Un <b>saut silencieux</b> n'est un problème que si tous les sauts suivants sont silencieux aussi."
        ],
        "flows": [
          "TTL 7",
          "TTL 8 → 9"
        ],
        "callout": "saut 7 : * * *  ·  saut 8 : 112 ms"
      },
      {
        "title": "Tout le chemin, saut par saut",
        "text": [
          "La sonde avec un TTL de 9 atteint le serveur lui-même, qui répond. traceroute s'arrête : 9 sauts, 118 ms.",
          "Vous savez maintenant où passe le temps : 8 ms au Pérou, environ 77 ms sur le câble, le reste à travers les États-Unis. Lisez un <b>traceroute</b> en cherchant les sauts qui restent élevés, pas les sauts isolés lents."
        ],
        "takeaway": "ping : est-ce en ligne, et à quelle distance ? traceroute : quels routeurs sont entre les deux, et où passe le temps.",
        "subs": {
          "srv": "saut 9 · 118 ms"
        },
        "metrics": [
          {
            "label": "Sauts",
            "value": "9"
          },
          {
            "label": "Plus gros saut",
            "value": "+77 ms (câble)"
          }
        ],
        "flows": [
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "reply"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un traceroute affiche le saut 4 en * * *, et les sauts 5 à 12 répondent normalement avec des temps stables. Qu'en concluez-vous ?",
        "options": [
          "Le saut 4 est en panne",
          "Le chemin va bien ; le saut 4 ne répond simplement pas à ces sondes",
          "Des paquets se perdent au saut 4",
          "La destination est injoignable"
        ],
        "why": "Les sauts suivants ne peuvent répondre que si les paquets passent par le saut 4. Il transmet le trafic mais n'envoie pas les réponses ICMP qu'écoute traceroute."
      },
      {
        "q": "Comment traceroute fait-il se dévoiler chaque routeur du chemin ?",
        "options": [
          "Il demande son nom à chaque routeur via DNS",
          "Il envoie des sondes avec un TTL de 1, 2, 3… pour que chaque routeur à son tour en jette une et réponde par Time Exceeded",
          "Il lit la route dans la réponse du serveur",
          "Il pingue chaque routeur d'internet"
        ],
        "why": "Un routeur qui jette un paquet dont le TTL est épuisé renvoie un ICMP Time Exceeded, ce qui révèle son adresse et le temps d'aller-retour jusqu'à lui."
      }
    ]
  },
  "packet-capture": {
    "title": "Lire une capture de paquets",
    "summary": "Un appel d'API qui devrait prendre 0,2 s en prend 1,6 ; une capture, ligne par ligne, montre un handshake sain, un serveur rapide, et trois retransmissions sur un lien qui perd des paquets.",
    "nodes": {
      "app": {
        "label": "App d'Ana",
        "sub": "198.51.100.7"
      },
      "net": {
        "label": "Chemin réseau",
        "sub": "aller-retour de 35 ms"
      },
      "api": {
        "label": "api.shop.example",
        "sub": "203.0.113.20:443"
      },
      "cap": {
        "label": "tcpdump sur la box · port 443",
        "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Lignes 1–3 : le handshake",
        "text": [
          "Ana capture son appel lent avec tcpdump sur sa box, côté filaire du Wi-Fi. Chaque ligne est un paquet : un horodatage, un sens, et ce qu'il transportait.",
          "SYN à l'aller, SYN-ACK au retour 35 ms plus tard, ACK à l'aller. Cet écart est le <b>temps d'aller-retour</b> : le chemin marche et n'est pas lent."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN",
          "SYN-ACK",
          "SYN-ACK"
        ]
      },
      {
        "title": "Lignes 4–6 : TLS, puis des données scellées",
        "text": [
          "Viennent ensuite ClientHello et ServerHello : le handshake TLS, un aller-retour de plus.",
          "Après ça, le GET voyage en <b>Application Data</b>. La capture montre sa taille et son timing, jamais son chemin ni ses headers, sauf si vous donnez les clés de session à Wireshark."
        ],
        "subs": {
          "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B"
        },
        "flows": [
          "ClientHello",
          "ClientHello",
          "ServerHello",
          "ServerHello"
        ]
      },
      {
        "title": "Ligne 7 : le serveur a reçu la requête",
        "text": [
          "À 0,145 s, l'<b>ACK</b> du serveur pour le GET arrive. C'est la preuve que la requête a atteint le serveur ; le réseau ne l'a pas perdue.",
          "Le serveur commence à envoyer sa réponse à 0,180 s. Il ne lui a fallu qu'environ 50 ms pour la calculer."
        ],
        "subs": {
          "cap": "0.145 ← ACK · 0.180 ← App Data 1 380 B (réponse)"
        },
        "metrics": [
          {
            "label": "Temps serveur",
            "value": "~50 ms"
          }
        ],
        "flows": [
          "GET (scellé)",
          "GET (scellé)",
          "ACK",
          "ACK"
        ]
      },
      {
        "title": "Lignes 8–10 : le même paquet, trois fois de plus",
        "text": [
          "La réponse n'atteint jamais Ana : le Wi-Fi la perd. Sans ACK, le serveur attend et la renvoie, puis encore. Wireshark marque chaque envoi <b>[TCP Retransmission]</b>.",
          "Les attentes doublent, 200, 400, 800 ms : c'est le minuteur de retransmission de TCP qui recule. La quatrième copie arrive enfin à 1,58 s."
        ],
        "subs": {
          "net": "le Wi-Fi perd des paquets",
          "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]"
        },
        "metrics": [
          {
            "label": "Retransmissions",
            "value": "3"
          },
          {
            "label": "Temps perdu",
            "value": "1,4 s"
          }
        ],
        "flows": [
          "données (perdues)",
          "retransmission",
          "retransmission",
          "enfin"
        ]
      },
      {
        "title": "Verdict : le lien, pas le serveur",
        "text": [
          "Lues ensemble, les lignes racontent l'histoire : handshake rapide, serveur rapide, une réponse perdue trois fois au retour.",
          "Le remède, c'est le Wi-Fi, pas le code. Une <b>capture de paquets</b> vous permet de prouver quelle couche est coupable au lieu de deviner."
        ],
        "takeaway": "Dans une capture, cherchez les trous : le RTT au handshake, le temps serveur après la requête, les retransmissions entre les deux.",
        "subs": {
          "cap": "total 1,6 s = 0,2 s de travail + 1,4 s de timeouts de retransmission"
        },
        "metrics": [
          {
            "label": "Attendu",
            "value": "0,2 s"
          },
          {
            "label": "Mesuré",
            "value": "1,6 s"
          }
        ],
        "flows": [
          "réponse",
          "réponse"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dans une capture, le serveur acquitte la requête 30 ms après son envoi, mais le premier octet de réponse arrive 4 s plus tard, sans retransmission. Où est le problème ?",
        "options": [
          "Perte de paquets sur le réseau",
          "Le serveur ou ce qu'il appelle (base de données, autres services)",
          "Le handshake TLS",
          "DNS"
        ],
        "why": "L'ACK rapide montre que la requête est arrivée ; le long silence sans retransmission veut dire que le serveur était occupé à travailler, pas que des paquets se sont perdus."
      },
      {
        "q": "Pourquoi ne voit-on pas l'URL d'une requête HTTPS dans une simple capture de paquets ?",
        "options": [
          "tcpdump supprime les headers HTTP",
          "Elle voyage dans TLS sous forme d'Application Data chiffrée",
          "Les URL sont envoyées en UDP",
          "L'URL n'est que dans la requête DNS"
        ],
        "why": "Après le handshake TLS, tout est chiffré, y compris la méthode, le chemin et les headers. Vous ne voyez que les tailles et le timing, sauf si vous chargez les clés de session."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Entretien : « le site est lent », trouvez la couche",
    "summary": "On vous demande pourquoi shop.example est lent : vous découpez une requête en DNS, connexion, TLS, attente serveur et téléchargement avec curl, et les chiffres désignent le backend, pas le réseau.",
    "nodes": {
      "curl": {
        "label": "Votre portable",
        "sub": "curl -w timings"
      },
      "dns": {
        "label": "Requête DNS",
        "sub": "nom → adresse"
      },
      "tcp": {
        "label": "Connexion TCP",
        "sub": "un aller-retour"
      },
      "tls": {
        "label": "Handshake TLS",
        "sub": "clés et certificat"
      },
      "ttfb": {
        "label": "Attente 1er octet",
        "sub": "le serveur travaille"
      },
      "dl": {
        "label": "Téléchargement",
        "sub": "le corps arrive"
      },
      "app": {
        "label": "Serveur d'app",
        "sub": "log des requêtes"
      },
      "db": {
        "label": "Base de données",
        "sub": "table orders"
      }
    },
    "edges": {
      "w-a": "regarder dedans",
      "a-db": "requête"
    },
    "steps": [
      {
        "title": "« Le site est lent. » Mesurez avant de deviner",
        "text": [
          "L'intervieweur dit que shop.example semble lent. Ne devinez pas. Une requête traverse des couches dans l'ordre : nom, connexion, chiffrement, serveur, transfert.",
          "Chronométrez chacune. <code>curl -w</code> affiche l'instant où chaque phase s'est terminée ; ce sont des temps <b>cumulés</b>, donc soustrayez pour obtenir la part de chaque couche."
        ],
        "metrics": [
          {
            "label": "Total",
            "value": "2,6 s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS : 2 ms",
        "text": [
          "La résolution du nom a pris 2 ms : la réponse venait d'un cache proche. DNS n'est pas le problème.",
          "Si ça avait pris 1 à 2 s, vous regarderiez le <b>résolveur</b> : timeouts, amont lent, cache absent."
        ],
        "subs": {
          "dns": "2 ms · en cache"
        },
        "flows": [
          "2 ms"
        ]
      },
      {
        "title": "Connexion 35 ms, TLS 73 ms : le réseau va bien",
        "text": [
          "La connexion s'est terminée à 37 ms, donc le handshake TCP a pris 35 ms : c'est un <b>aller-retour</b> jusqu'au serveur. TLS s'est terminé à 110 ms : deux allers-retours de plus, car ce serveur tourne encore en TLS 1.2 (TLS 1.3 n'en demande qu'un).",
          "Les deux correspondent à un chemin sain de 35 ms. Pas de perte, pas de détour : le réseau n'est pas le problème."
        ],
        "subs": {
          "tcp": "35 ms = 1 RTT",
          "tls": "73 ms ≈ 2 RTT"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "35 ms",
          "73 ms"
        ]
      },
      {
        "title": "Premier octet à 2,51 s : le serveur l'a gardé sous le coude",
        "text": [
          "La requête est partie à 0,110 s ; le premier octet de la réponse est revenu à 2,510 s. Cela fait 2,4 s de <b>time to first byte</b>, moins un aller-retour pour le trajet lui-même.",
          "Pendant environ 2,36 s, rien ne circulait sur le fil. Le serveur, ou quelque chose qu'il attend, était occupé."
        ],
        "subs": {
          "ttfb": "2,4 s"
        },
        "metrics": [
          {
            "label": "Time to first byte",
            "value": "2,4 s"
          }
        ],
        "flows": [
          "2,4 s"
        ]
      },
      {
        "title": "Téléchargement 90 ms : le transfert va bien",
        "text": [
          "La page de 120 KB est ensuite arrivée en 90 ms. La bande passante n'est pas le goulot, et un CDN n'aiderait pas beaucoup : il économise des allers-retours, pas 2,4 s de travail serveur.",
          "Bilan : 0,2 s de <b>réseau</b>, 2,4 s de serveur. Vous avez trouvé la couche."
        ],
        "subs": {
          "dl": "90 ms · 120 KB"
        },
        "metrics": [
          {
            "label": "Réseau",
            "value": "0,2 s"
          },
          {
            "label": "Serveur",
            "value": "2,4 s"
          }
        ],
        "flows": [
          "90 ms"
        ]
      },
      {
        "title": "Maintenant, creusez le backend",
        "text": [
          "L'étape suivante est dans l'app : ses logs et ses traces pour cette requête. Ils montrent 2,3 s passées dans une seule requête SQL qui parcourt chaque ligne de la table orders.",
          "Un index règle le problème. Votre réponse en entretien : mesurez chaque couche, trouvez la <b>couche lente</b>, puis creusez seulement là."
        ],
        "takeaway": "Site lent ? Découpez la requête : DNS, connexion, TLS, premier octet, téléchargement. Le plus gros écart désigne la couche.",
        "subs": {
          "db": "scan complet : 2,3 s"
        },
        "flows": [
          "trace",
          "requête 2,3 s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "curl indique : dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (secondes). Où passe l'essentiel du temps ?",
        "options": [
          "Le serveur",
          "La résolution DNS",
          "Le handshake TLS",
          "Le téléchargement"
        ],
        "why": "Les temps sont cumulés : DNS s'est terminé à 0,9 s, et chaque phase suivante a ajouté moins de 0,1 s. Regardez le résolveur."
      },
      {
        "q": "La phase de connexion TCP prend 1,03 s vers un serveur qui répond au ping en 30 ms. Que soupçonnez-vous ?",
        "options": [
          "La base de données",
          "Le chemin réseau : perte ou retransmissions pendant le handshake",
          "Le cache du navigateur",
          "DNS"
        ],
        "why": "Un handshake devrait coûter un aller-retour. Une seconde de plus correspond à un SYN perdu et renvoyé après le timeout initial de 1 s de TCP : un problème réseau."
      }
    ]
  }
});
