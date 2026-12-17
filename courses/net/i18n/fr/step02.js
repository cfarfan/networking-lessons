// Français: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Un switch apprend où sont les appareils",
    "summary": "Un switch à 4 ports démarre avec une table vide, apprend la MAC et le port de chaque émetteur, n'inonde que quand il ne sait pas, et envoie vite chaque trame vers un seul port.",
    "nodes": {
      "sw": {
        "label": "Switch",
        "sub": "4 ports"
      },
      "tbl": {
        "label": "Table MAC",
        "sub": "(vide)"
      },
      "ana": {
        "label": "Ana",
        "sub": "a4:5e… · port 1"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18… · port 2"
      },
      "prn": {
        "label": "Imprimante",
        "sub": "00:1b… · port 3"
      },
      "nas": {
        "label": "Serveur fichiers",
        "sub": "3c:7d… · port 4"
      }
    },
    "edges": {
      "a-s": "port 1",
      "s-b": "port 2",
      "s-p": "port 3",
      "s-n": "port 4"
    },
    "steps": [
      {
        "title": "Un switch neuf ne sait rien",
        "text": [
          "Un bureau branche quatre appareils sur un <b>switch</b> à 4 ports. Contrairement à un lien partagé, le switch peut envoyer une trame par un seul port.",
          "Pour ça, il doit savoir quelle adresse MAC se trouve derrière quel port. Sa table démarre vide."
        ],
        "metrics": [
          {
            "label": "Entrées de table",
            "value": "0"
          }
        ]
      },
      {
        "title": "Apprendre de l'émetteur",
        "text": [
          "Ana envoie une trame à Ben. Elle entre par le port 1, depuis la MAC <code>a4:5e…</code>.",
          "Le switch le note : <b>MAC source → port</b>. Il sait maintenant où est Ana, rien qu'en la regardant émettre."
        ],
        "subs": {
          "tbl": "a4:5e… → port 1"
        },
        "metrics": [
          {
            "label": "Entrées de table",
            "value": "1"
          }
        ],
        "flows": [
          "vers f0:18…",
          "apprend"
        ]
      },
      {
        "title": "Destination inconnue : inonder",
        "text": [
          "Où est <code>f0:18…</code>, la MAC de Ben ? Pas encore dans la table. Le switch <b>inonde</b> donc (flooding) : il copie la trame sur tous les ports sauf celui d'arrivée.",
          "Ben la garde ; l'imprimante et le serveur de fichiers la jettent."
        ],
        "metrics": [
          {
            "label": "Copies envoyées",
            "value": "3"
          }
        ],
        "flows": [
          "copie",
          "copie",
          "copie"
        ]
      },
      {
        "title": "La réponse lui apprend l'autre côté",
        "text": [
          "Ben répond. Sa trame entre par le port 2, donc le switch apprend <code>f0:18…</code> → port 2.",
          "La destination, Ana, est déjà dans la table, donc cette trame ne sort que par le port 1 : c'est l'<b>acheminement</b> (forwarding)."
        ],
        "subs": {
          "tbl": "a4:5e… → port 1 · f0:18… → port 2"
        },
        "metrics": [
          {
            "label": "Entrées de table",
            "value": "2"
          },
          {
            "label": "Copies envoyées",
            "value": "1"
          }
        ],
        "flows": [
          "vers a4:5e…",
          "apprend",
          "port 1 seul"
        ]
      },
      {
        "title": "Les trames vont maintenant vers un seul port",
        "text": [
          "Désormais, Ana → Ben entre par le port 1 et sort par le port 2, nulle part ailleurs. L'imprimante et le serveur de fichiers ne la voient même pas.",
          "Chaque port ne reçoit <b>que son propre trafic</b>, donc deux paires peuvent parler à pleine vitesse en même temps."
        ],
        "takeaway": "Apprendre la source, chercher la destination, envoyer vers un seul port ; n'inonder que si on ne sait pas.",
        "metrics": [
          {
            "label": "Copies envoyées",
            "value": "1 (avant 3)"
          }
        ],
        "flows": [
          "vers Ben",
          "port 2 seul"
        ]
      },
      {
        "title": "Les entrées expirent",
        "text": [
          "Les appareils bougent et se débranchent, donc chaque entrée a un minuteur, en général 300 secondes. Une MAC qui reste silencieuse aussi longtemps <b>expire</b>.",
          "Ensuite, la prochaine trame pour elle est de nouveau inondée et le switch réapprend, quelques trames plus tard."
        ],
        "takeaway": "La table d'un switch est un cache qu'il remplit en écoutant.",
        "subs": {
          "tbl": "chaque entrée : 300 s d'inactivité max"
        },
        "metrics": [
          {
            "label": "Durée de vie",
            "value": "300 s"
          }
        ],
        "flows": [
          "expire"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un switch n'a jamais vu la MAC 3c:7d… envoyer quoi que ce soit. Une trame pour 3c:7d… arrive sur le port 1. Que fait le switch ?",
        "options": [
          "Il la jette",
          "Il l'envoie sur tous les ports sauf le port 1",
          "Il la renvoie par le port 1",
          "Il demande au routeur où est 3c:7d…"
        ],
        "why": "Une destination inconnue est inondée sur tous les autres ports. Le switch apprendra le port de 3c:7d… la première fois que cet appareil émettra."
      },
      {
        "q": "Comment un switch apprend-il sur quel port se trouve Ana ?",
        "options": [
          "Par la MAC de destination des trames envoyées à Ana",
          "Par la MAC source des trames qu'Ana envoie",
          "Par l'adresse IP d'Ana",
          "Un admin la saisit"
        ],
        "why": "Chaque trame porte la MAC de son émetteur, et le switch sait par quel port elle est entrée : ce couple va dans la table."
      }
    ]
  },
  "vlans": {
    "title": "VLAN : un switch, des réseaux séparés",
    "summary": "Un petit bureau découpe un switch en un VLAN personnel et un VLAN invités : les broadcasts des invités restent dehors et Mallory ne peut joindre le serveur de fichiers qu'à travers un routeur.",
    "nodes": {
      "sw": {
        "label": "Switch bureau",
        "sub": "ports 1–5"
      },
      "ana": {
        "label": "Ana",
        "sub": "personnel · port 1"
      },
      "files": {
        "label": "Serveur fichiers",
        "sub": "personnel · port 2"
      },
      "phone": {
        "label": "Tél. invité",
        "sub": "invité · port 3"
      },
      "mal": {
        "label": "Mallory",
        "sub": "invitée · port 4",
        "tag": "attaquante"
      },
      "rtr": {
        "label": "Routeur",
        "sub": "règles entre VLAN"
      }
    },
    "edges": {
      "s-r": "trunk · port 5"
    },
    "groups": {
      "g10": "VLAN 10 · personnel",
      "g20": "VLAN 20 · invités"
    },
    "steps": [
      {
        "title": "Personnel et invités sur un même switch",
        "text": [
          "Un petit bureau a un seul switch. Les portables du personnel et le serveur de fichiers y sont branchés, et le Wi-Fi invités aussi.",
          "En un seul réseau, chaque broadcast d'invité atteint les machines du personnel, et Mallory, une invitée, peut envoyer des trames directement au serveur de fichiers. Un switch égale un <b>domaine de broadcast</b>."
        ],
        "metrics": [
          {
            "label": "Réseaux",
            "value": "1"
          }
        ],
        "flows": [
          "vers serveur",
          null
        ]
      },
      {
        "title": "Mettre chaque port dans un VLAN",
        "text": [
          "L'admin affecte les ports à un <b>VLAN</b> (LAN virtuel) : ports 1–2 au VLAN 10 pour le personnel, ports 3–4 au VLAN 20 pour les invités.",
          "Le switch se comporte maintenant comme deux switches séparés. Une trame venue d'un port du VLAN 20 ne sort jamais que par des ports du VLAN 20."
        ],
        "subs": {
          "sw": "VLAN 10 : 1–2 · VLAN 20 : 3–4"
        },
        "metrics": [
          {
            "label": "Réseaux",
            "value": "2"
          }
        ],
        "flows": [
          "vers serveur"
        ],
        "callout": "port 2 = VLAN 10 : pas pour toi"
      },
      {
        "title": "Les broadcasts restent à l'intérieur",
        "text": [
          "Le téléphone invité envoie un broadcast. Le switch ne l'inonde que vers l'autre port du VLAN 20, celui de Mallory.",
          "Ana et le serveur de fichiers ne le voient jamais. Chaque VLAN est son propre <b>domaine de broadcast</b>."
        ],
        "takeaway": "Un VLAN découpe un switch physique en réseaux séparés.",
        "flows": [
          "broadcast",
          null
        ]
      },
      {
        "title": "Un trunk transporte des trames étiquetées",
        "text": [
          "Pour sortir de son VLAN, une trame doit passer par un routeur. Un seul câble vers le routeur transporte les deux VLAN : un <b>trunk</b>.",
          "Sur un trunk, chaque trame reçoit une étiquette 802.1Q de 4 octets avec son numéro de VLAN (12 bits, donc jusqu'à 4 094 VLAN)."
        ],
        "metrics": [
          {
            "label": "Taille du tag",
            "value": "4 B"
          },
          {
            "label": "ID de VLAN",
            "value": "1–4094"
          }
        ],
        "flows": [
          "trame",
          "tag 10"
        ],
        "callout": "tag 802.1Q : VLAN 10"
      },
      {
        "title": "Le routeur décide qui peut passer",
        "text": [
          "Mallory réessaie. Sa trame arrive au routeur avec le tag 20. Le routeur a une règle : les invités peuvent aller sur internet, pas dans le VLAN 10.",
          "Il jette son paquet. Passer d'un VLAN à l'autre est désormais une <b>décision de routage</b> avec des règles, pas un accident."
        ],
        "takeaway": "Même VLAN : le switch livre. VLAN différent : seulement via un routeur, selon ses règles.",
        "subs": {
          "rtr": "invités → personnel : refusé"
        },
        "metrics": [
          {
            "label": "Mallory → fichiers",
            "value": "bloqué"
          }
        ],
        "flows": [
          "vers serveur",
          "tag 20"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sur un switch sans trunk, les ports 1–2 sont en VLAN 10 et les ports 3–4 en VLAN 20. Un appareil sur le port 3 envoie un broadcast. Quels ports le reçoivent ?",
        "options": [
          "1, 2 et 4",
          "Seulement le 4",
          "Aucun",
          "Tous, car les broadcasts vont partout"
        ],
        "why": "Un broadcast n'est inondé qu'à l'intérieur de son propre VLAN. (Si un trunk transportait aussi le VLAN 20, le routeur en recevrait aussi une copie étiquetée.)"
      },
      {
        "q": "Pourquoi un lien trunk ajoute-t-il une étiquette 802.1Q à chaque trame ?",
        "options": [
          "Pour chiffrer la trame",
          "Pour que l'autre bout sache à quel VLAN appartient la trame",
          "Pour que la trame tienne dans la MTU",
          "Pour remplacer les adresses MAC"
        ],
        "why": "Un seul câble transporte plusieurs VLAN ; l'ID de VLAN sur 12 bits dans l'étiquette indique au récepteur dans quel réseau se trouve chaque trame."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree : pourquoi une boucle fait fondre un réseau",
    "summary": "Trois switches câblés en triangle piègent un broadcast dans une boucle sans fin ; le spanning tree bloque un port pour casser la boucle et le rouvre quand un lien tombe.",
    "nodes": {
      "s1": {
        "label": "Switch 1",
        "sub": "ID 4096"
      },
      "s2": {
        "label": "Switch 2",
        "sub": "ID 8192"
      },
      "s3": {
        "label": "Switch 3",
        "sub": "ID 32768"
      },
      "ana": {
        "label": "Ana",
        "sub": "sur le switch 2"
      },
      "ben": {
        "label": "Ben",
        "sub": "sur le switch 3"
      }
    },
    "edges": {
      "2-1": "câble A",
      "1-3": "câble B",
      "3-2": "câble de secours"
    },
    "steps": [
      {
        "title": "Un câble de secours forme un triangle",
        "text": [
          "Un bureau relie trois switches. Pour survivre à une panne de câble, quelqu'un ajoute un troisième câble entre les switches 2 et 3.",
          "Il y a maintenant deux chemins entre deux switches quelconques : une <b>boucle</b>."
        ],
        "metrics": [
          {
            "label": "Chemins entre switches",
            "value": "2"
          }
        ]
      },
      {
        "title": "Un broadcast tourne en rond",
        "text": [
          "Ana envoie un seul broadcast. Le switch 2 l'inonde vers les switches 1 et 3. Chacun l'inonde vers l'autre, qui le renvoie au switch 2.",
          "Les trames Ethernet n'ont pas de compteur de sauts, donc rien ne les tue jamais : une <b>boucle de broadcast</b>."
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      },
      {
        "title": "Tempête de broadcast",
        "text": [
          "Chaque tour crée plus de copies, et chaque copie est de nouveau inondée. En une seconde, les liens sont pleins : une <b>tempête de broadcast</b>.",
          "Les switches voient la MAC d'Ana arriver sur différents ports et réécrivent sans cesse leurs tables. Le trafic de Ben ne passe plus."
        ],
        "metrics": [
          {
            "label": "Charge du lien",
            "value": "100 %"
          },
          {
            "label": "Trames perdues",
            "value": "la plupart"
          }
        ],
        "flows": [
          "copies",
          null,
          null
        ]
      },
      {
        "title": "Le spanning tree bloque un port",
        "text": [
          "Avec le <b>spanning tree protocol</b>, les switches échangent de petits messages (BPDU) et élisent une racine : l'ID le plus bas, le switch 1.",
          "Chaque switch garde son meilleur chemin vers la racine. Sur le câble de secours, le port du switch 3 perd et est bloqué : aucune trame de données ne passe. La boucle a disparu."
        ],
        "takeaway": "Le spanning tree transforme une boucle en arbre en coupant juste assez de ports.",
        "subs": {
          "s1": "ID 4096 · racine",
          "s3": "ID 32768 · 1 port bloqué"
        },
        "labels": {
          "3-2": "bloqué"
        },
        "callout": "l'ID le plus bas gagne : je suis la racine"
      },
      {
        "title": "Chaque broadcast traverse chaque lien une fois",
        "text": [
          "Le broadcast d'Ana va maintenant switch 2 → switch 1 → switch 3 → Ben, et s'arrête. Rien ne revient.",
          "Le câble de secours reste inactif : un chemin <b>en attente</b>."
        ],
        "metrics": [
          {
            "label": "Copies par broadcast",
            "value": "1 par lien"
          }
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      },
      {
        "title": "Un câble lâche : le secours s'ouvre",
        "text": [
          "Le câble A est coupé. Les switches remarquent l'absence de BPDU, recalculent l'arbre, et le switch 3 <b>débloque</b> son port.",
          "Le rapid spanning tree le fait en une seconde environ ; le protocole d'origine prenait 30 à 50 secondes."
        ],
        "takeaway": "Les câbles redondants ne sont sûrs qu'avec le spanning tree : un chemin utilisé, les autres en attente.",
        "subs": {
          "s3": "ID 32768 · tout transmet"
        },
        "labels": {
          "3-2": "transmet"
        },
        "metrics": [
          {
            "label": "Reprise (RSTP)",
            "value": "~1 s"
          },
          {
            "label": "STP classique",
            "value": "30–50 s"
          }
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pourquoi un broadcast peut-il tourner à l'infini dans une boucle de switches, alors qu'un paquet IP dans une boucle de routage finit par mourir ?",
        "options": [
          "Les switches sont plus rapides que les routeurs",
          "Les trames Ethernet n'ont ni TTL ni compteur de sauts ; les paquets IP, si",
          "Les broadcasts sont plus gros",
          "Les routeurs jettent tous les broadcasts"
        ],
        "why": "Chaque routeur baisse le TTL d'un paquet IP et le jette à 0. Un switch transmet les trames sans les modifier, donc une trame qui boucle n'expire jamais."
      },
      {
        "q": "Quatre switches sont câblés en anneau (quatre câbles). Avec le spanning tree actif, combien de câbles transportent normalement des données ?",
        "options": [
          "4",
          "3",
          "2",
          "1"
        ],
        "why": "Un arbre reliant 4 switches a 3 liens. Le spanning tree bloque un port pour couper le quatrième câble, qui attend en secours."
      }
    ]
  }
});
