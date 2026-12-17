// Français: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Trames et adresses MAC",
    "summary": "Trois appareils partagent un lien : chaque trame les atteint tous, et chacun ne garde que les trames adressées à sa propre adresse MAC (ou à l'adresse de broadcast).",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "a4:5e:60:01:02:03"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18:98:0b:0c:0d"
      },
      "prn": {
        "label": "Imprimante",
        "sub": "00:1b:a9:44:55:66"
      },
      "seg": {
        "label": "Lien partagé",
        "sub": "un segment"
      },
      "fmt": {
        "label": "En-tête de trame",
        "sub": "MAC dest · MAC src · type"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Trois voisins sur un lien",
        "text": [
          "Le portable d'Ana, celui de Ben et une imprimante partagent un lien : un canal Wi-Fi, ou un vieux hub Ethernet. Tout ce que l'un envoie, tous le reçoivent.",
          "Chaque carte réseau a un nom matériel de 48 bits, son <b>adresse MAC</b>, écrite en six paires hexadécimales."
        ],
        "metrics": [
          {
            "label": "Taille MAC",
            "value": "48 bits"
          },
          {
            "label": "MAC possibles",
            "value": "≈ 281 billions"
          }
        ]
      },
      {
        "title": "Une trame dit à qui elle est destinée",
        "text": [
          "Ana envoie un message à Ben. Sa carte le met dans une <b>trame</b> dont l'en-tête commence par la MAC de destination (celle de Ben), puis la MAC source (la sienne).",
          "Les adresses IP ne servent pas ici : sur un même lien, ce sont les MAC qui servent de noms."
        ],
        "flows": [
          "vers f0:18:98…"
        ],
        "callout": "vers f0:18:98:0b:0c:0d · de a4:5e:60:01:02:03"
      },
      {
        "title": "Tout le monde l'entend, seul Ben la garde",
        "text": [
          "La trame atteint Ben et l'imprimante. Chaque carte compare la MAC de destination à la sienne.",
          "Celle de Ben correspond, donc sa carte fait remonter la trame. Celle de l'imprimante non, donc elle <b>jette</b> la trame sans rien dire."
        ],
        "takeaway": "Sur un lien partagé, tout le monde reçoit chaque trame ; la MAC décide qui la garde.",
        "subs": {
          "prn": "pas pour moi · jetée"
        },
        "flows": [
          "correspond",
          "pas pour moi"
        ]
      },
      {
        "title": "Ben répond",
        "text": [
          "Ben répond avec les deux adresses inversées : vers la MAC d'Ana, depuis la sienne. L'imprimante jette celle-ci aussi.",
          "Un lien ne relie que des <b>voisins</b> : pour joindre quoi que ce soit hors de ce lien, les trames vont à un routeur, et ça vient plus tard."
        ],
        "subs": {
          "prn": "00:1b:a9:44:55:66"
        },
        "flows": [
          "vers a4:5e:60…",
          null
        ],
        "callout": "vers a4:5e:60:01:02:03 · de f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast : une trame pour tout le monde",
        "text": [
          "Parfois Ana ne sait pas à qui demander, alors elle envoie à la MAC de <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code>.",
          "Chaque carte du lien garde cette trame. Trouver la MAC du routeur (ARP) et obtenir une adresse (DHCP) commencent tous les deux ainsi."
        ],
        "takeaway": "MAC unicast : une seule carte la garde. Broadcast ff:ff:ff:ff:ff:ff : toutes les cartes la gardent.",
        "subs": {
          "prn": "broadcast · gardée"
        },
        "flows": [
          "vers ff:ff:ff:ff:ff:ff",
          null,
          null
        ],
        "callout": "vers ff:ff:ff:ff:ff:ff · de a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Sur un canal Wi-Fi partagé, une trame destinée à la MAC de Ben atteint l'imprimante. Que fait la carte de l'imprimante ?",
        "options": [
          "Elle la transmet à Ben",
          "Elle compare la MAC de destination, voit que ce n'est pas la sienne, et la jette",
          "Elle répond avec une trame d'erreur",
          "Elle la garde, car chaque appareil garde chaque trame"
        ],
        "why": "Chaque carte d'un lien partagé reçoit chaque trame, mais ne fait remonter que celles destinées à sa propre MAC ou au broadcast."
      },
      {
        "q": "Quelle MAC de destination fait que chaque appareil du lien garde la trame ?",
        "options": [
          "00:00:00:00:00:00",
          "La propre MAC de l'émetteur",
          "ff:ff:ff:ff:ff:ff"
        ],
        "why": "Que des uns, ff:ff:ff:ff:ff:ff, c'est l'adresse de broadcast : chaque carte du lien l'accepte."
      }
    ]
  },
  "error-detection": {
    "title": "Repérer les erreurs de bits",
    "summary": "Du bruit inverse un bit dans la trame d'Ana ; le CRC-32 en fin de trame ne correspond plus, donc la carte de Ben la jette et TCP la renvoie.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "envoie 1 500 B"
      },
      "wire": {
        "label": "Câble",
        "sub": "transporte les bits"
      },
      "ben": {
        "label": "Ben",
        "sub": "vérifie chaque trame"
      },
      "noise": {
        "label": "Bruit",
        "sub": "un moteur à côté"
      },
      "tcp": {
        "label": "TCP",
        "sub": "transport d'Ana"
      },
      "par": {
        "label": "Bit de parité (jouet)",
        "sub": "1011 0010 → 4 uns → parité 0"
      }
    },
    "edges": {
      "a-w": "trame",
      "w-b": "trame",
      "n-w": "inverse 1 bit",
      "t-a": "renvoi"
    },
    "steps": [
      {
        "title": "Les bits peuvent arriver faux",
        "text": [
          "Ana envoie à Ben une trame de 1 500 octets : 12 000 bits sous forme de tensions ou d'ondes radio. Une interférence peut changer un 1 en 0 en chemin.",
          "Le récepteur a besoin d'un moyen peu coûteux de s'en rendre compte : la <b>détection d'erreurs</b>."
        ],
        "metrics": [
          {
            "label": "Trame",
            "value": "12 000 bits"
          }
        ],
        "flows": [
          "trame",
          null
        ]
      },
      {
        "title": "L'émetteur ajoute un CRC",
        "text": [
          "Avant l'envoi, la carte d'Ana passe toute la trame dans une formule fixe, un <b>CRC-32</b>, et ajoute le résultat de 4 octets comme dernier champ de la trame (le FCS).",
          "La carte de Ben appliquera la même formule à ce qu'elle reçoit."
        ],
        "metrics": [
          {
            "label": "Champ de contrôle",
            "value": "4 B"
          },
          {
            "label": "Surcoût",
            "value": "0,3 %"
          }
        ],
        "flows": [
          "données + CRC"
        ],
        "callout": "CRC-32 = 8f3a21c4 (exemple)"
      },
      {
        "title": "Le bruit inverse un bit",
        "text": [
          "À mi-chemin sur le câble, une rafale de <b>bruit</b> électrique fait passer le bit 6 341 de 1 à 0.",
          "Rien sur le câble ne peut s'en apercevoir. La trame a toujours l'air d'une trame normale."
        ],
        "flows": [
          "trame",
          "zap",
          "abîmée"
        ]
      },
      {
        "title": "Le contrôle échoue : on la jette",
        "text": [
          "La carte de Ben calcule le CRC de la trame reçue : <code>1b07e95d</code>, pas <code>8f3a21c4</code>. Ça ne correspond pas.",
          "La carte n'essaie pas de la réparer ; elle <b>jette</b> simplement la trame. Ethernet ne renvoie aucune plainte."
        ],
        "takeaway": "Les liens détectent les erreurs et jettent la trame ; ils ne la réparent pas.",
        "subs": {
          "ben": "CRC faux · jetée"
        },
        "metrics": [
          {
            "label": "Trame",
            "value": "jetée"
          }
        ],
        "flows": [
          "abîmée"
        ],
        "callout": "reçu 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Une couche plus haute la renvoie",
        "text": [
          "Le TCP d'Ana ne reçoit jamais d'accusé de réception pour ces données. Après un timeout, il les <b>renvoie</b>, dans une trame toute neuve avec un nouveau CRC.",
          "Cette copie arrive intacte et passe le contrôle."
        ],
        "subs": {
          "ben": "CRC ok · gardée"
        },
        "metrics": [
          {
            "label": "Trame",
            "value": "livrée"
          }
        ],
        "flows": [
          "renvoi",
          "trame",
          "CRC ok"
        ]
      },
      {
        "title": "Pourquoi pas un simple bit de parité ?",
        "text": [
          "Le contrôle le plus simple est un <b>bit de parité</b> : on compte les 1. Inversez deux bits, disons un 0→1 et un 1→0, et le compte reste à quatre, donc la parité dit « tout va bien ».",
          "Un CRC-32 attrape toute rafale d'erreurs jusqu'à 32 bits, et presque toutes les autres."
        ],
        "takeaway": "Un CRC est peu coûteux, attrape les erreurs courantes, et ne coûte que 4 octets par trame.",
        "subs": {
          "par": "1011 0010 → 1101 0010 : toujours 4 uns → passe !"
        },
        "metrics": [
          {
            "label": "Parité",
            "value": "rate 2 inversions"
          },
          {
            "label": "CRC-32",
            "value": "les attrape"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "La carte Ethernet de Ben reçoit une trame dont le CRC ne correspond pas. Que se passe-t-il ensuite dans la couche liaison ?",
        "options": [
          "Elle inverse des bits jusqu'à ce que le CRC corresponde",
          "Elle jette la trame ; une couche plus haute (comme TCP) doit s'en apercevoir et renvoyer",
          "Elle demande à la carte d'Ana de renvoyer cette trame",
          "Elle fait remonter la trame avec un avertissement"
        ],
        "why": "Ethernet ne fait que détecter les erreurs : une trame abîmée est jetée. La récupération est laissée aux protocoles au-dessus, comme TCP."
      },
      {
        "q": "Du bruit inverse exactement deux bits dans un octet. Quel contrôle est sûr de le remarquer ?",
        "options": [
          "Un bit de parité paire",
          "Un CRC-32",
          "Aucun des deux"
        ],
        "why": "Deux inversions laissent le nombre de 1 pair ou impair comme avant, donc la parité les rate. CRC-32 détecte toutes les rafales jusqu'à 32 bits."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi : parler chacun son tour",
    "summary": "Un café plein de portables partage un seul canal Wi-Fi : chaque radio écoute, attend un backoff aléatoire et attend un ACK, et plus il y a de portables qui parlent, moins chacun en a.",
    "nodes": {
      "ap": {
        "label": "Point d'accès",
        "sub": "un seul canal"
      },
      "ana": {
        "label": "Ana",
        "sub": "veut envoyer"
      },
      "ben": {
        "label": "Ben",
        "sub": "veut envoyer"
      },
      "crowd": {
        "label": "18 autres portables",
        "sub": "tous sur un canal"
      },
      "wall": {
        "label": "Mur épais",
        "sub": "Ana et Ben ne s'entendent pas"
      }
    },
    "edges": {
      "a-ap": "trame",
      "ap-a": "ACK",
      "b-ap": "trame",
      "c-ap": "trames"
    },
    "steps": [
      {
        "title": "Un canal, un seul qui parle à la fois",
        "text": [
          "Vingt portables dans un café partagent un seul canal Wi-Fi. Si deux envoient en même temps, les signaux se superposent au point d'accès et les deux trames sont illisibles : c'est une <b>collision</b>.",
          "Les radios doivent donc parler chacune leur tour."
        ],
        "metrics": [
          {
            "label": "Portables",
            "value": "20"
          },
          {
            "label": "Canaux",
            "value": "1 partagé"
          }
        ],
        "flows": [
          "trame",
          "trame"
        ],
        "callout": "deux signaux à la fois → illisible"
      },
      {
        "title": "Écouter avant de parler",
        "text": [
          "Le propre signal d'une radio est bien plus fort que celui des autres, donc elle ne peut pas entendre une collision pendant qu'elle émet. Le Wi-Fi essaie plutôt d'en éviter.",
          "Première règle : l'<b>écoute de la porteuse</b> (carrier sense). Ben émet, donc Ana entend un canal occupé et attend."
        ],
        "subs": {
          "ana": "canal occupé · attend",
          "ben": "émet"
        },
        "flows": [
          "trame de Ben"
        ]
      },
      {
        "title": "Puis attendre un backoff aléatoire",
        "text": [
          "Quand le canal redevient calme, tous ceux qui attendaient se lanceraient ensemble. Chacun tire donc un <b>backoff aléatoire</b> : un nombre de slots de 9 µs à décompter.",
          "Ana tire 3 slots, Ben en tire 7. Le décompte d'Ana finit en premier, donc elle émet ; Ben l'entend et met le sien en pause."
        ],
        "subs": {
          "ana": "backoff 3 slots · émet",
          "ben": "backoff 7 slots · en pause"
        },
        "metrics": [
          {
            "label": "Ana",
            "value": "3 × 9 µs"
          },
          {
            "label": "Ben",
            "value": "7 × 9 µs"
          }
        ],
        "flows": [
          "trame d'Ana"
        ]
      },
      {
        "title": "Un ACK confirme l'arrivée",
        "text": [
          "Comme personne ne peut entendre les collisions, le point d'accès répond à chaque trame correcte par un court <b>ACK</b>.",
          "Pas d'ACK veut dire « probablement une collision » : Ana renvoie après une attente aléatoire plus longue (la fenêtre de backoff double, 15 → 31 → 63 slots)."
        ],
        "takeaway": "CSMA/CA : écouter, attendre un backoff aléatoire, émettre, attendre un ACK.",
        "subs": {
          "ana": "ACK reçu · fini"
        },
        "flows": [
          "trame",
          "ACK"
        ]
      },
      {
        "title": "Le problème du nœud caché",
        "text": [
          "Ana et Ben sont assis de part et d'autre d'un mur épais. Tous deux entendent le point d'accès, mais pas l'un l'autre.",
          "Chacun perçoit un canal calme et émet ; les trames entrent en collision au point d'accès. C'est le <b>problème du nœud caché</b>. Un échange RTS/CTS optionnel demande au point d'accès de réserver d'abord les ondes."
        ],
        "subs": {
          "ana": "entend le calme · émet",
          "ben": "entend le calme · émet"
        },
        "flows": [
          "trame",
          "trame"
        ],
        "callout": "collision : aucun ACK pour personne"
      },
      {
        "title": "Plus de monde qui parle, moins pour chacun",
        "text": [
          "Avec les 20 portables actifs, plus de temps d'antenne part en backoff, collisions et nouvelles tentatives. Un lien annoncé à 300 Mbit/s peut livrer ~150 Mbit/s au total, soit environ 7 Mbit/s chacun (chiffres approximatifs).",
          "Les ondes sont <b>partagées</b> : chaque nouvel émetteur ralentit les autres."
        ],
        "takeaway": "Le débit Wi-Fi, c'est du temps d'antenne partagé : plus il y a de radios qui parlent, plus la part de chacune est petite.",
        "subs": {
          "ana": "attend son tour",
          "ben": "attend son tour"
        },
        "metrics": [
          {
            "label": "Débit du lien",
            "value": "300 Mbit/s"
          },
          {
            "label": "Total réel",
            "value": "~150 Mbit/s"
          },
          {
            "label": "Par portable",
            "value": "~7 Mbit/s"
          }
        ],
        "flows": [
          "trames",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pourquoi le Wi-Fi a-t-il besoin d'un ACK pour chaque trame, alors que l'Ethernet filaire classique non ?",
        "options": [
          "Les trames radio n'ont pas de CRC",
          "Une radio qui émet ne peut pas entendre une collision, elle a donc besoin que le récepteur confirme",
          "Les ACK rendent le Wi-Fi plus rapide",
          "L'Ethernet filaire n'a jamais d'erreurs"
        ],
        "why": "Le propre signal d'une radio couvre les autres pendant qu'elle émet, donc elle ne peut pas détecter les collisions. L'ACK (ou son absence) est sa façon de le savoir."
      },
      {
        "q": "Deux portables ont tous deux attendu qu'un canal occupé se libère. Pourquoi décomptent-ils chacun un nombre aléatoire de slots avant d'émettre ?",
        "options": [
          "Pour ne pas démarrer tous les deux dès que le canal redevient calme",
          "Pour économiser la batterie",
          "Pour laisser le point d'accès choisir un canal"
        ],
        "why": "Sans backoff aléatoire, toutes les radios en attente émettraient au même instant et entreraient en collision. Des attentes aléatoires différentes les étalent."
      }
    ]
  }
});
