// Français: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Des firewalls qui suivent les connexions",
    "summary": "Une box laisse entrer les réponses aux connexions qu'Ana a ouvertes, jette le scan du port 22 d'un inconnu, et n'ouvre SSH qu'à une seule adresse de confiance.",
    "nodes": {
      "laptop": {
        "label": "Portable d'Ana",
        "sub": "192.168.1.20"
      },
      "nas": {
        "label": "NAS maison",
        "sub": "SSH sur le port 22"
      },
      "fw": {
        "label": "Box",
        "sub": "sortant : oui · entrant : non",
        "tag": "firewall"
      },
      "table": {
        "label": "Table des connexions",
        "sub": "(vide)"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10:443"
      },
      "office": {
        "label": "Ana au bureau",
        "sub": "192.0.2.10"
      },
      "mallory": {
        "label": "Mallory",
        "sub": "198.51.100.66",
        "tag": "attaquante"
      }
    },
    "edges": {
      "l-f": "sortant",
      "f-s": "TCP :443",
      "f-t": "note",
      "m-f": "SYN :22",
      "o-f": "SSH :22",
      "f-n": "autorisé"
    },
    "groups": {
      "home": "Réseau maison"
    },
    "steps": [
      {
        "title": "Partir de « refuser »",
        "text": [
          "La box d'Ana est aussi un firewall. Sa politique tient en une ligne : tout ce qui vient de l'intérieur peut sortir, rien de l'extérieur ne peut entrer.",
          "Cette seconde moitié, c'est le <b>refus par défaut</b> : un paquet est jeté sauf si une règle l'autorise."
        ],
        "metrics": [
          {
            "label": "Sortant",
            "value": "autorisé"
          },
          {
            "label": "Entrant",
            "value": "refusé"
          }
        ],
        "flows": [
          "SYN"
        ]
      },
      {
        "title": "Sortir inscrit la connexion",
        "text": [
          "Ana ouvre shop.example. Quand son SYN sort, le firewall inscrit la connexion dans sa <b>table des connexions</b> : son adresse et son port, l'adresse et le port du site, le protocole, l'état."
        ],
        "subs": {
          "table": ".20:51515 ↔ 203.0.113.10:443 TCP"
        },
        "flows": [
          "SYN",
          "SYN",
          "nouvelle entrée"
        ]
      },
      {
        "title": "Les réponses correspondent à une entrée, donc elles entrent",
        "text": [
          "Le SYN-ACK du site et tous les paquets suivants arrivent de l'extérieur. L'entrant est refusé par défaut, mais ceux-ci correspondent exactement à l'entrée, donc ils passent.",
          "C'est ce qui rend le firewall <b>stateful</b> : il décide en fonction de ce dont il se souvient, pas seulement du paquet qu'il a devant lui."
        ],
        "subs": {
          "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED"
        },
        "flows": [
          "SYN-ACK",
          "correspond",
          "SYN-ACK"
        ]
      },
      {
        "title": "Un scan ne trouve rien",
        "text": [
          "Mallory scanne internet à la recherche de SSH et envoie un SYN à l'adresse publique d'Ana sur le port 22. Aucune entrée ne correspond : personne à l'intérieur n'a lancé ça.",
          "Aucune règle ne l'autorise non plus, donc le firewall le <b>jette</b> sans répondre. Pour Mallory, l'adresse semble vide."
        ],
        "metrics": [
          {
            "label": "Résultat du scan",
            "value": "pas de réponse"
          }
        ],
        "flows": [
          "SYN :22",
          "aucune entrée"
        ],
        "callout": "→ :22 · ni entrée, ni règle : jeté"
      },
      {
        "title": "Ouvrir une porte, pour une adresse",
        "text": [
          "Ana veut du SSH vers son NAS depuis le bureau. Elle ajoute une <b>règle</b> par port et adresse : autoriser TCP 22 depuis 192.0.2.10 seulement, redirigé vers le NAS.",
          "Son bureau passe. Mallory, depuis n'importe quelle autre adresse, est toujours jetée."
        ],
        "takeaway": "Un firewall stateful laisse entrer les réponses à ce que vous avez ouvert, plus uniquement ce qu'une règle nomme. Tout le reste est jeté.",
        "subs": {
          "fw": "allow tcp/22 from 192.0.2.10"
        },
        "flows": [
          "SSH",
          "SSH",
          "SYN :22"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Le portable de Ben, derrière un firewall stateful, écoute de la musique en streaming via UDP. Pourquoi les paquets de musique entrent-ils, alors que l'entrant est refusé ?",
        "options": [
          "UDP n'est jamais filtré",
          "Le firewall a inscrit son flux UDP sortant et laisse entrer les paquets qui y correspondent",
          "Le serveur de musique est sur une liste autorisée par défaut",
          "Le firewall ne filtre que le port TCP 22"
        ],
        "why": "Les firewalls stateful suivent aussi les flux UDP : un paquet sortant crée une entrée, et les réponses de cette adresse et de ce port y correspondent jusqu'à son expiration."
      },
      {
        "q": "Une règle autorise TCP 443 depuis n'importe où vers un serveur web, et le refus par défaut couvre le reste. Quel paquet entrant est jeté ?",
        "options": [
          "Un SYN vers le port 443 depuis 198.51.100.5",
          "Un SYN vers le port 3306 (MySQL) depuis 198.51.100.5",
          "Une réponse à une connexion ouverte par le serveur web",
          "Un SYN vers le port 443 depuis 203.0.113.9"
        ],
        "why": "Le port 3306 ne correspond à aucune règle ni à aucune connexion existante, donc le refus par défaut le jette."
      }
    ]
  },
  "dos-floods": {
    "title": "Attaques par déni de service",
    "summary": "Un serveur de jeu tombe deux fois : un SYN flood remplit sa table de connexions semi-ouvertes jusqu'à ce que les SYN cookies règlent le problème, puis une attaque par amplification DNS remplit son lien jusqu'à ce qu'un nettoyage en amont l'absorbe.",
    "nodes": {
      "players": {
        "label": "Joueurs",
        "sub": "5 000 en ligne"
      },
      "bots": {
        "label": "Botnet",
        "sub": "20 000 hôtes",
        "tag": "attaquante"
      },
      "server": {
        "label": "Serveur de jeu",
        "sub": "203.0.113.40"
      },
      "table": {
        "label": "Table semi-ouvertes",
        "sub": "12 / 1 024 places"
      },
      "dns": {
        "label": "Résolveurs DNS ouverts",
        "sub": "répondent à tous"
      },
      "scrub": {
        "label": "Réseau de nettoyage",
        "sub": "anycast, nombreux sites"
      }
    },
    "edges": {
      "p-s": "jeu",
      "b-s": "SYN flood",
      "s-t": "semi-ouvert",
      "b-d": "mini requêtes",
      "d-s": "énormes réponses",
      "d-x": "énormes réponses",
      "p-x": "jeu",
      "x-s": "propre seulement"
    },
    "steps": [
      {
        "title": "Une soirée normale",
        "text": [
          "Un serveur de jeu accueille 5 000 joueurs. Chacun se connecte en TCP, donc chaque nouvelle connexion commence par l'habituel SYN, SYN-ACK, ACK.",
          "Entre le SYN-ACK et l'ACK final, le serveur garde une note sur la connexion <b>semi-ouverte</b>. Il a de la place pour 1 024 d'entre elles."
        ],
        "metrics": [
          {
            "label": "Joueurs",
            "value": "5 000"
          },
          {
            "label": "Semi-ouvertes",
            "value": "12 / 1 024"
          },
          {
            "label": "Lien",
            "value": "10 Gbit/s"
          }
        ],
        "flows": [
          "SYN",
          "note"
        ]
      },
      {
        "title": "SYN flood : remplir la table de fantômes",
        "text": [
          "Le botnet de Mallory envoie 100 000 SYN par seconde depuis de fausses adresses. Le serveur répond à chacun et attend un ACK qui ne vient jamais.",
          "En une fraction de seconde, les 1 024 places sont prises. Les SYN des vrais joueurs ne trouvent plus de place et sont jetés. C'est un <b>SYN flood</b>."
        ],
        "subs": {
          "table": "1 024 / 1 024 places"
        },
        "metrics": [
          {
            "label": "Flood",
            "value": "100 000 SYN/s"
          },
          {
            "label": "Semi-ouvertes",
            "value": "1 024 / 1 024"
          }
        ],
        "flows": [
          "SYN (usurpé)",
          "plein",
          "SYN"
        ]
      },
      {
        "title": "SYN cookies : ne rien retenir",
        "text": [
          "Avec les <b>SYN cookies</b>, le serveur ne garde aucune note. Il range les détails de la connexion, signés avec un secret, dans le numéro de séquence de son SYN-ACK.",
          "L'ACK d'un vrai joueur rapporte ce numéro, donc le serveur peut reconstruire la connexion à ce moment-là. Les faux SYN ne lui coûtent rien à retenir."
        ],
        "subs": {
          "table": "0 stockée · état dans le cookie"
        },
        "metrics": [
          {
            "label": "Semi-ouvertes stockées",
            "value": "0"
          },
          {
            "label": "Joueurs",
            "value": "se connectent"
          }
        ],
        "flows": [
          "SYN (usurpé)",
          "ACK + cookie"
        ]
      },
      {
        "title": "Amplification : emprunter la bande passante d'autrui",
        "text": [
          "Ensuite, Mallory envoie de petites requêtes DNS, environ 60 octets, à des résolveurs ouverts, avec l'adresse source falsifiée pour être celle du serveur de jeu.",
          "Chaque résolveur envoie une réponse de 3 000 octets au serveur : environ 50× plus. C'est l'<b>amplification</b>. Des serveurs memcached détournés ont atteint des dizaines de milliers de ×."
        ],
        "subs": {
          "server": "lien plein à 100 %"
        },
        "metrics": [
          {
            "label": "Mallory envoie",
            "value": "1 Gbit/s"
          },
          {
            "label": "Arrive",
            "value": "~50 Gbit/s"
          }
        ],
        "flows": [
          "60 B, de .40",
          "3 KB"
        ]
      },
      {
        "title": "L'absorber en amont",
        "text": [
          "Le lien est plein avant que le serveur ne voie un seul paquet, donc la défense doit se trouver en amont. Un <b>réseau de nettoyage</b> (scrubbing) annonce l'adresse du serveur en anycast depuis de nombreux sites.",
          "Chaque site prend une part de l'avalanche, jette les réponses DNS que personne n'a demandées, et ne transmet que le trafic de jeu propre."
        ],
        "takeaway": "Les floods épuisent une table ou un lien. Ne gardez aucun état pour les inconnus (SYN cookies) et absorbez le volume en amont.",
        "subs": {
          "server": "lien utilisé à 3 %"
        },
        "metrics": [
          {
            "label": "Absorbé",
            "value": "50 Gbit/s"
          },
          {
            "label": "Arrive au serveur",
            "value": "0,3 Gbit/s"
          }
        ],
        "flows": [
          "3 KB",
          "jeu",
          "propre"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pourquoi les attaques par amplification doivent-elles falsifier l'adresse source ?",
        "options": [
          "Pour cacher le botnet aux antivirus",
          "Pour que les grosses réponses aillent à la victime au lieu de revenir à l'attaquant",
          "Parce que DNS rejette les vraies adresses",
          "Pour rendre les paquets plus petits"
        ],
        "why": "UDP n'a pas de handshake, donc un résolveur répond à l'adresse source que la requête prétend avoir. Falsifier l'adresse de la victime y envoie les réponses amplifiées."
      },
      {
        "q": "Un serveur sous SYN flood a encore plein de CPU et de bande passante, mais les nouveaux utilisateurs ne peuvent pas se connecter. Qu'est-ce qui est plein ?",
        "options": [
          "Le disque",
          "La table des connexions semi-ouvertes",
          "Le cache DNS",
          "Le cache de sessions TLS"
        ],
        "why": "Chaque SYN usurpé réserve une place pendant que le serveur attend un ACK qui ne vient jamais. Les SYN cookies évitent tout simplement de stocker ces places."
      }
    ]
  }
});
