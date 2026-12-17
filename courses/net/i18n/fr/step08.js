// Français: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start et AIMD",
    "summary": "Dix émetteurs partagent un lien à 100 Mbit/s et personne ne connaît sa part : chacun sonde avec le slow start, puis ajoute un peu et divise par deux à chaque perte.",
    "nodes": {
      "you": {
        "label": "Votre envoi",
        "sub": "RTT 50 ms"
      },
      "others": {
        "label": "9 autres émetteurs",
        "sub": "même lien"
      },
      "rtr": {
        "label": "Goulot",
        "sub": "100 Mbit/s · file vide",
        "tag": "routeur"
      },
      "srv": {
        "label": "Serveur",
        "sub": "203.0.113.80",
        "tag": "serveur"
      },
      "cwnd": {
        "label": "Votre cwnd",
        "sub": "10 segments"
      },
      "rule": {
        "label": "fenêtre = min(cwnd, rwnd)",
        "sub": "rwnd : ce que permet le récepteur"
      }
    },
    "edges": {
      "y-r": "vos données",
      "o-r": "leurs données",
      "r-s": "100 Mbit/s"
    },
    "steps": [
      {
        "title": "Dix émetteurs, un lien, pas d'arbitre",
        "text": [
          "Vous et 9 autres envoyez des données par un lien à 100 Mbit/s. Une part équitable serait 10 Mbit/s chacun, mais personne ne vous le dit.",
          "Chaque émetteur TCP tient une <b>fenêtre de congestion</b> (cwnd) : sa propre estimation de la quantité de données qu'il peut avoir en vol."
        ],
        "metrics": [
          {
            "label": "Lien",
            "value": "100 Mbit/s"
          },
          {
            "label": "Part équitable",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "vous",
          "autres",
          "mélange"
        ]
      },
      {
        "title": "Slow start : doubler à chaque aller-retour",
        "text": [
          "Une nouvelle connexion démarre avec une petite cwnd, souvent 10 segments, puis la double à chaque RTT : 10, 20, 40, 80.",
          "Ce <b>slow start</b> n'est lent qu'au tout début ; il croît de façon exponentielle et trouve la limite en quelques allers-retours."
        ],
        "subs": {
          "cwnd": "10 → 20 → 40 → 80"
        },
        "metrics": [
          {
            "label": "Après 3 RTT",
            "value": "80 segments"
          },
          {
            "label": "Temps",
            "value": "150 ms"
          }
        ],
        "flows": [
          "cwnd ×2"
        ]
      },
      {
        "title": "La file déborde : diviser par deux",
        "text": [
          "À 80 segments (environ 19 Mbit/s), vous plus les autres dépassez le lien. La file du routeur se remplit et jette votre paquet.",
          "TCP interprète la perte comme de la congestion et coupe la cwnd de moitié, à 40 : la <b>diminution multiplicative</b>. (Reno divise par deux ; CUBIC, le défaut sous Linux, réduit à 70 %.)"
        ],
        "subs": {
          "rtr": "100 Mbit/s · file pleine",
          "cwnd": "80 → 40"
        },
        "metrics": [
          {
            "label": "Perte",
            "value": "1 paquet"
          },
          {
            "label": "cwnd",
            "value": "40"
          }
        ],
        "flows": [
          "segment",
          "jeté"
        ]
      },
      {
        "title": "Puis grandir d'un par aller-retour",
        "text": [
          "Après une perte, TCP sonde doucement : l'<b>augmentation additive</b>, un segment de plus par RTT. 40, 41, 42…",
          "Atteindre 60 prend 20 allers-retours, une seconde entière, au lieu d'un seul doublement."
        ],
        "subs": {
          "rtr": "100 Mbit/s · file courte",
          "cwnd": "40 → 41 → … → 60"
        },
        "metrics": [
          {
            "label": "Croissance",
            "value": "+1 / RTT"
          },
          {
            "label": "40 → 60",
            "value": "1 s"
          }
        ],
        "flows": [
          "+1",
          "données"
        ]
      },
      {
        "title": "Les dents de scie partagent le lien",
        "text": [
          "Monter d'un, diviser par deux à chaque perte, recommencer : la cwnd dessine des dents de scie entre environ 30 et 60 segments, ce qui fait en moyenne près de 10 Mbit/s à 50 ms de RTT.",
          "Les dix émetteurs suivent cette règle <b>AIMD</b>, donc leurs parts tendent vers l'égalité sans aucune coordination."
        ],
        "takeaway": "AIMD : +1 par RTT, divisé par deux à chaque perte. De nombreux émetteurs se stabilisent près d'une part équitable.",
        "subs": {
          "cwnd": "dents de scie 30 ↔ 60",
          "rtr": "100 Mbit/s · partagé"
        },
        "metrics": [
          {
            "label": "Votre part",
            "value": "≈10 Mbit/s"
          },
          {
            "label": "Usage du lien",
            "value": "élevé"
          }
        ],
        "flows": [
          "≈10 Mbit/s",
          "≈10 chacun",
          "100 Mbit/s"
        ]
      },
      {
        "title": "Deux limites, la plus petite gagne",
        "text": [
          "La cwnd protège le réseau ; la rwnd du récepteur protège le récepteur. TCP n'envoie jamais plus que la plus petite des deux : la <b>fenêtre effective</b>.",
          "Si le serveur n'annonce que 30 segments, votre fenêtre est de 30 même quand la cwnd vaut 60."
        ],
        "takeaway": "Fenêtre = min(cwnd, rwnd) : le réseau et le récepteur ont tous deux leur mot à dire.",
        "subs": {
          "cwnd": "cwnd 60, rwnd 30 → 30"
        },
        "callout": "rwnd = 30 segments"
      }
    ],
    "quiz": [
      {
        "q": "La cwnd d'un émetteur vaut 64 segments quand il détecte une perte via des ACK dupliqués. Avec l'AIMD classique, combien vaut la cwnd un RTT après la coupe ?",
        "options": [
          "33",
          "1",
          "65",
          "128"
        ],
        "why": "La diminution multiplicative la divise par deux, à 32, puis l'augmentation additive ajoute un segment par RTT : 33."
      },
      {
        "q": "Pourquoi l'appelle-t-on « slow » start alors qu'il double à chaque aller-retour ?",
        "options": [
          "Parce qu'il est vraiment plus lent que l'AIMD",
          "Il est lent comparé à l'envoi d'une fenêtre entière d'un coup, ce que faisait le TCP des débuts",
          "Parce qu'il attend une seconde avant chaque doublement"
        ],
        "why": "Avant le slow start, les émetteurs balançaient une fenêtre pleine immédiatement et provoquaient un effondrement. Partir petit est « lent » en comparaison, même si la croissance est exponentielle."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat : quand les grosses files font mal",
    "summary": "L'envoi de photos remplit le tampon surdimensionné d'une box : l'envoi ne va pas plus vite, mais chaque paquet attend 600 ms et l'appel vidéo s'effondre, jusqu'à ce que l'AQM garde la file courte.",
    "nodes": {
      "lap": {
        "label": "Portable",
        "sub": "envoie 2 GB de photos"
      },
      "ph": {
        "label": "Tél. d'Ana",
        "sub": "appel vidéo"
      },
      "rtr": {
        "label": "Box",
        "sub": "file : vide",
        "tag": "routeur"
      },
      "net": {
        "label": "Internet",
        "sub": "cloud · correspondant"
      },
      "aqm": {
        "label": "AQM : CoDel",
        "sub": "jette si l'attente > 5 ms"
      }
    },
    "edges": {
      "l-r": "photos",
      "p-r": "appel",
      "r-n": "montant 10 Mbit/s"
    },
    "steps": [
      {
        "title": "Un réseau calme : 20 ms",
        "text": [
          "Ana est en appel vidéo sur sa connexion maison, qui envoie à 10 Mbit/s. Les paquets traversent directement la <b>file</b> du routeur car elle est vide.",
          "Temps d'aller-retour : 20 ms. L'appel est fluide."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "20 ms"
          },
          {
            "label": "Montant",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "vidéo",
          "vidéo"
        ]
      },
      {
        "title": "Un envoi remplit le lien",
        "text": [
          "Quelqu'un commence à envoyer 2 GB de photos. TCP agrandit sa fenêtre jusqu'à avoir plus de données en vol que le lien montant ne peut en transporter.",
          "Le surplus attend dans le routeur : une <b>file permanente</b> se forme."
        ],
        "subs": {
          "rtr": "file : grossit"
        },
        "metrics": [
          {
            "label": "Envoi",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "photos",
          "photos"
        ]
      },
      {
        "title": "Un tampon énorme : 600 ms d'attente",
        "text": [
          "Ce routeur peut mettre en tampon environ 725 KB. À 10 Mbit/s, il faut 580 ms pour le vider, et TCP ne recule que quand le tampon est plein et qu'un paquet est jeté.",
          "La file reste donc pleine : le RTT passe de 20 ms à 600 ms. C'est le <b>bufferbloat</b>."
        ],
        "subs": {
          "rtr": "file : 725 KB = 580 ms"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "600 ms"
          },
          {
            "label": "Envoi",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "photos",
          "photos"
        ]
      },
      {
        "title": "L'appel attend derrière les photos",
        "text": [
          "Les paquets vidéo d'Ana rejoignent la même file, derrière 580 ms de photos. Sa voix arrive de l'autre côté avec plus d'une demi-seconde de retard et l'image se fige.",
          "L'envoi n'est <b>pas plus rapide</b> ; le gros tampon n'a fait qu'ajouter du délai pour tout le monde."
        ],
        "subs": {
          "ph": "appel vidéo · figé"
        },
        "metrics": [
          {
            "label": "Retard de l'appel",
            "value": "+580 ms"
          }
        ],
        "flows": [
          "photos",
          "vidéo",
          "vidéo (en retard)"
        ],
        "callout": "« Tu m'entends ? …allô ? »"
      },
      {
        "title": "AQM : jeter tôt, garder la file courte",
        "text": [
          "L'<b>active queue management</b> jette (ou marque) des paquets avant que le tampon ne soit plein. CoDel agit dès que des paquets ont attendu plus de 5 ms pendant plus de 100 ms.",
          "L'envoi recule un peu, la file ne fait que quelques ms, et l'appel redevient fluide, à pleine vitesse d'envoi."
        ],
        "takeaway": "Une file pleine ajoute du délai, pas de la vitesse. Gardez les files courtes et jetez tôt.",
        "subs": {
          "rtr": "file : ~5 ms",
          "ph": "appel vidéo · fluide"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "~25 ms"
          },
          {
            "label": "Envoi",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "photos",
          "vidéo",
          "mélangé"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un lien montant à 20 Mbit/s est derrière un routeur qui garde 2,5 MB de données en file. Quel délai à peu près une file pleine ajoute-t-elle ?",
        "options": [
          "Environ 1 seconde",
          "Environ 125 ms",
          "Environ 10 ms",
          "Aucun, le lien est rapide"
        ],
        "why": "2,5 MB = 20 Mbit ; à 20 Mbit/s, il faut 1 s pour la vider. Chaque paquet dans la file attend aussi longtemps."
      },
      {
        "q": "Pourquoi un plus gros tampon de routeur ne rend-il pas l'envoi plus rapide ?",
        "options": [
          "Le débit du lien plafonne le débit ; un tampon en plus ne fait que garder les paquets plus longtemps",
          "Les gros tampons jettent plus de paquets",
          "TCP ignore les tampons"
        ],
        "why": "Une fois le lien occupé en permanence, le débit égale celui du lien. Une file plus profonde ne fait qu'allonger l'attente."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Bande passante × délai : pourquoi un lien rapide peut sembler lent",
    "summary": "Un lien à 1 Gbit/s avec un aller-retour de 150 ms a besoin de 18,75 MB en vol pour rester occupé ; une fenêtre de 64 KB en utilise 0,35 %, et les petits transferts dépendent des allers-retours, pas de la bande passante.",
    "nodes": {
      "a": {
        "label": "Datacenter A",
        "sub": "198.51.100.0/24",
        "tag": "serveur"
      },
      "b": {
        "label": "Datacenter B",
        "sub": "203.0.113.0/24",
        "tag": "serveur"
      },
      "fl": {
        "label": "Données en vol",
        "sub": "nécessaire : ?"
      },
      "ana": {
        "label": "Ana",
        "sub": "charge une page de 50 KB"
      },
      "near": {
        "label": "Serveur proche",
        "sub": "même page · RTT 15 ms",
        "tag": "serveur"
      }
    },
    "edges": {
      "a-b": "1 Gbit/s",
      "b-a": "ACK",
      "ana-b": "page",
      "ana-n": "page"
    },
    "steps": [
      {
        "title": "Un tuyau rapide et long",
        "text": [
          "Deux datacenters séparés par un océan : 1 Gbit/s entre eux et un aller-retour de 150 ms. Imaginez le lien comme un tuyau : la bande passante est sa largeur, le délai sa longueur.",
          "Les données qui tiennent dedans forment le <b>produit bande passante × délai</b> (BDP)."
        ],
        "metrics": [
          {
            "label": "Bande passante",
            "value": "1 Gbit/s"
          },
          {
            "label": "RTT",
            "value": "150 ms"
          }
        ],
        "flows": [
          "données",
          "ACK"
        ]
      },
      {
        "title": "18,75 MB doivent être en vol",
        "text": [
          "Pour garder le tuyau plein, l'émetteur doit avoir un aller-retour entier de données dehors avant le retour du premier ACK : 1 Gbit/s × 0,15 s = 150 Mbit = <b>18,75 MB</b>.",
          "Toute fenêtre plus petite laisse le tuyau en partie vide."
        ],
        "takeaway": "BDP = bande passante × RTT : les octets qui doivent être non acquittés en même temps.",
        "subs": {
          "fl": "nécessaire : 18,75 MB"
        },
        "metrics": [
          {
            "label": "BDP",
            "value": "18,75 MB"
          }
        ],
        "flows": [
          "18,75 MB"
        ]
      },
      {
        "title": "Une fenêtre de 64 KB : 0,35 % du lien",
        "text": [
          "Avec une fenêtre à l'ancienne de 64 KB, l'émetteur cale après 64 KB et attend 150 ms les ACK. 64 KB ÷ 0,15 s ≈ 3,5 Mbit/s.",
          "C'est un <b>long fat network</b> : il lui faut le window scaling et de gros tampons de socket, sinon le gigabit reste inactif."
        ],
        "subs": {
          "fl": "64 KB sur 18,75 MB"
        },
        "metrics": [
          {
            "label": "Débit",
            "value": "3,5 Mbit/s"
          },
          {
            "label": "Lien utilisé",
            "value": "0,35 %"
          }
        ],
        "flows": [
          "64 KB",
          "ACK"
        ]
      },
      {
        "title": "Petits transferts : la latence l'emporte",
        "text": [
          "Ana charge une page de 50 KB depuis le datacenter B, lui aussi à 150 ms. Envoyer 50 KB à 1 Gbit/s prend 0,4 ms, mais le handshake TCP et la requête coûtent deux allers-retours : 300 ms.",
          "Les petits transferts sont <b>limités par la latence</b>."
        ],
        "subs": {
          "ana": "50 KB · 300 ms"
        },
        "metrics": [
          {
            "label": "Transmettre 50 KB",
            "value": "0,4 ms"
          },
          {
            "label": "Allers-retours",
            "value": "300 ms"
          }
        ],
        "flows": [
          "SYN…",
          "GET"
        ]
      },
      {
        "title": "Lien plus rapide ou trajet plus court ?",
        "text": [
          "Passez à 10 Gbit/s et Ana gagne environ 0,36 ms. Servez plutôt la page depuis 15 ms de distance et elle gagne environ 270 ms.",
          "Les gros transferts ont besoin d'une fenêtre au moins aussi grande que le BDP ; les petits ont besoin d'allers-retours <b>moins nombreux et plus courts</b>."
        ],
        "takeaway": "Le transfert de masse est limité par fenêtre ÷ RTT ; les petites requêtes par le nombre d'allers-retours.",
        "subs": {
          "fl": "fenêtre ≥ 18,75 MB",
          "ana": "50 KB · 30 ms"
        },
        "metrics": [
          {
            "label": "10× la bande passante",
            "value": "−0,36 ms"
          },
          {
            "label": "10× plus près",
            "value": "−270 ms"
          }
        ],
        "flows": [
          "30 ms",
          "18,75 MB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un chemin à 100 Mbit/s a un RTT de 80 ms. Quel est son produit bande passante × délai ?",
        "options": [
          "1 MB",
          "8 MB",
          "100 KB",
          "12,5 MB"
        ],
        "why": "100 Mbit/s × 0,08 s = 8 Mbit = 1 MB. Il faut autant en vol pour garder le chemin occupé."
      },
      {
        "q": "Une réponse d'API de 20 KB met 400 ms à arriver sur un lien à 1 Gbit/s avec un RTT de 200 ms. Qu'est-ce qui aiderait le plus ?",
        "options": [
          "Un lien à 10 Gbit/s",
          "Une plus grande fenêtre TCP",
          "Réutiliser une connexion ouverte ou un serveur plus proche du client"
        ],
        "why": "Les 20 KB eux-mêmes s'envoient en quelques microsecondes. Le temps, ce sont deux allers-retours ; en supprimer un ou le raccourcir est le seul gros gain."
      }
    ]
  }
});
