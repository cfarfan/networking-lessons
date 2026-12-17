// Français: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Paquets perdus et retransmission",
    "summary": "Le portable d'Ana envoie cinq segments et le troisième est perdu : le récepteur réclame sans cesse le 3, un minuteur expire, et un seul renvoi comble le trou.",
    "nodes": {
      "snd": {
        "label": "Portable d'Ana",
        "sub": "envoie un fichier"
      },
      "rcv": {
        "label": "Serveur",
        "sub": "198.51.100.20",
        "tag": "serveur"
      },
      "s1": {
        "label": "1"
      },
      "s2": {
        "label": "2"
      },
      "s3": {
        "label": "3"
      },
      "s4": {
        "label": "4"
      },
      "s5": {
        "label": "5"
      },
      "r1": {
        "label": "1"
      },
      "r2": {
        "label": "2"
      },
      "r3": {
        "label": "3"
      },
      "r4": {
        "label": "4"
      },
      "r5": {
        "label": "5"
      }
    },
    "edges": {
      "data": "segments",
      "ack": "ACK"
    },
    "groups": {
      "sbuf": "Émetteur : copies gardées jusqu'à l'ACK",
      "rbuf": "Récepteur : ce qui est arrivé"
    },
    "steps": [
      {
        "title": "Envoyer, garder une copie, attendre l'ACK",
        "text": [
          "Ana envoie un fichier en cinq segments (taille jouet). TCP garde une copie de chacun jusqu'à ce que le récepteur le confirme par un <b>accusé de réception</b> (ACK).",
          "Dans notre numérotation jouet, « ACK n » veut dire « j'ai tout avant n ; envoie n ensuite »."
        ],
        "metrics": [
          {
            "label": "Envoyés",
            "value": "5 segments"
          },
          {
            "label": "RTT",
            "value": "100 ms"
          }
        ],
        "flows": [
          "1–5"
        ]
      },
      {
        "title": "Le segment 3 est perdu",
        "text": [
          "Un routeur chargé sur le trajet jette le segment 3. Les segments 1, 2, 4 et 5 arrivent.",
          "Le récepteur a maintenant un <b>trou</b> : il ne peut pas remettre 4 et 5 à l'app avant 3, donc il les garde."
        ],
        "metrics": [
          {
            "label": "Manquant",
            "value": "segment 3"
          }
        ],
        "flows": [
          "1",
          "2",
          "3 perdu",
          "4",
          "5"
        ]
      },
      {
        "title": "Le récepteur réclame sans cesse le 3",
        "text": [
          "Après 1 et 2, le récepteur répond ACK 2, puis ACK 3. Quand 4 et 5 arrivent, il ne peut que répéter ACK 3 : deux <b>ACK dupliqués</b>.",
          "L'émetteur peut maintenant jeter ses copies de 1 et 2. Il garde encore 3, 4 et 5."
        ],
        "flows": [
          "ACK 2",
          "ACK 3",
          "ACK 3 (dup)",
          "ACK 3 (dup)"
        ],
        "callout": "ACK 3, ACK 3, ACK 3… où est le 3 ?"
      },
      {
        "title": "Le minuteur expire",
        "text": [
          "Chaque segment envoyé lance un <b>délai de retransmission</b> (RTO). TCP le règle à partir du RTT mesuré plus une marge pour sa gigue ; ici 300 ms (jouet) pour un RTT de 100 ms.",
          "Aucun ACK au-delà de 3 n'arrive à temps, donc le minuteur expire."
        ],
        "subs": {
          "snd": "minuteur du 3 expiré"
        },
        "metrics": [
          {
            "label": "RTT mesuré",
            "value": "100 ms"
          },
          {
            "label": "RTO (jouet)",
            "value": "300 ms"
          }
        ]
      },
      {
        "title": "Renvoyer le 3 ; un seul ACK couvre tout",
        "text": [
          "L'émetteur renvoie le segment 3 depuis sa copie. Le récepteur comble le trou, remet 1 à 5 à l'app, et répond ACK 6.",
          "Ce seul <b>ACK cumulatif</b> confirme 3, 4 et 5 d'un coup."
        ],
        "subs": {
          "snd": "les 5 confirmés"
        },
        "labels": {
          "data": "renvoi du 3"
        },
        "metrics": [
          {
            "label": "Livrés",
            "value": "5 sur 5"
          },
          {
            "label": "Renvois",
            "value": "1"
          }
        ],
        "flows": [
          "3 à nouveau",
          "ACK 6"
        ]
      },
      {
        "title": "Plus vite : trois doublons, on renvoie tout de suite",
        "text": [
          "Dans un transfert plus long, les segments 6 et 7 suivraient et amèneraient deux ACK 3 de plus. Après <b>trois ACK dupliqués</b>, TCP renvoie aussitôt sans attendre le minuteur : c'est le fast retransmit.",
          "Avec seulement cinq segments, il n'y avait que deux doublons, donc c'est le minuteur qui a dû s'en charger."
        ],
        "takeaway": "Garder des copies, attendre les ACK, renvoyer sur timeout ou sur 3 ACK dupliqués.",
        "flows": [
          "ACK 3 dup",
          "renvoi du 3"
        ],
        "callout": "3 ACK dupliqués → renvoi immédiat, sans attendre le timeout"
      }
    ],
    "quiz": [
      {
        "q": "Un émetteur envoie les segments 1–10 et le segment 4 est perdu. Tout le reste arrive. Que renvoie le récepteur après l'arrivée du segment 7 (jouet « ACK n = envoie n ensuite ») ?",
        "options": [
          "ACK 8",
          "ACK 4",
          "ACK 7",
          "Rien jusqu'à l'arrivée du 4"
        ],
        "why": "Les ACK sont cumulatifs : le récepteur ne peut confirmer que jusqu'au premier trou, donc chaque segment après la perte déclenche un nouvel ACK 4."
      },
      {
        "q": "Pourquoi TCP base-t-il son délai de retransmission sur le RTT mesuré plutôt que sur 1 seconde fixe ?",
        "options": [
          "Une valeur fixe est trop lente sur les chemins courts et renvoie trop tôt sur les longs",
          "La RFC interdit les nombres ronds",
          "Pour que le récepteur puisse dire à l'émetteur combien attendre"
        ],
        "why": "Les chemins vont de 1 ms à des centaines de ms. Un timeout qui suit le vrai RTT réagit vite sans se déclencher pendant que les ACK sont encore en route."
      }
    ]
  },
  "sliding-window": {
    "title": "Fenêtres glissantes",
    "summary": "Envoyer un segment par aller-retour laisse un lien à 100 Mbit/s presque inactif ; une fenêtre de segments en vol règle le problème, et fenêtre ÷ RTT fixe la limite de vitesse.",
    "nodes": {
      "snd": {
        "label": "Émetteur",
        "sub": "gros fichier",
        "tag": "serveur"
      },
      "rcv": {
        "label": "Récepteur",
        "sub": "portable d'Ana"
      },
      "c1": {
        "label": "1"
      },
      "c2": {
        "label": "2"
      },
      "c3": {
        "label": "3"
      },
      "c4": {
        "label": "4"
      },
      "c5": {
        "label": "5"
      },
      "c6": {
        "label": "6"
      },
      "c7": {
        "label": "7"
      },
      "c8": {
        "label": "8"
      }
    },
    "edges": {
      "data": "lien 100 Mbit/s",
      "ack": "ACK"
    },
    "groups": {
      "w1": "fenêtre = 4",
      "w2": "fenêtre = 4, glissée de 2"
    },
    "steps": [
      {
        "title": "Stop-and-wait : un segment par aller-retour",
        "text": [
          "L'émetteur fiable le plus simple envoie un segment (1 460 octets), puis attend son ACK avant le suivant. C'est le <b>stop-and-wait</b>.",
          "Avec un RTT de 100 ms, il déplace 1 460 octets toutes les 100 ms : environ 0,12 Mbit/s."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "Débit",
            "value": "0,12 Mbit/s"
          }
        ],
        "flows": [
          "1",
          "ACK"
        ]
      },
      {
        "title": "Le lien est inactif 99,9 % du temps",
        "text": [
          "Mettre 1 460 octets sur un lien à 100 Mbit/s prend environ 0,12 ms. Ensuite, le lien reste <b>inactif</b> pendant le reste de l'aller-retour de 100 ms.",
          "Le goulot n'est pas le lien. C'est l'attente."
        ],
        "subs": {
          "snd": "attend l'ACK…"
        },
        "metrics": [
          {
            "label": "Lien occupé",
            "value": "0,1 %"
          },
          {
            "label": "Lien inactif",
            "value": "99,9 %"
          }
        ],
        "flows": [
          "2"
        ]
      },
      {
        "title": "Une fenêtre : beaucoup de segments en vol",
        "text": [
          "Une <b>fenêtre glissante</b> permet à l'émetteur d'avoir plusieurs segments non acquittés en vol. Avec une fenêtre de 4 (jouet), les segments 1–4 partent à la suite.",
          "L'émetteur n'attend que lorsque les 4 sont partis et qu'aucun n'est encore acquitté."
        ],
        "subs": {
          "snd": "4 en vol"
        },
        "metrics": [
          {
            "label": "En vol",
            "value": "4 segments"
          }
        ],
        "flows": [
          "1–4"
        ]
      },
      {
        "title": "Chaque ACK fait glisser la fenêtre",
        "text": [
          "Les ACK de 1 et 2 reviennent, donc la fenêtre <b>glisse</b> de deux : les segments 5 et 6 peuvent partir tout de suite.",
          "La fenêtre couvre toujours le plus ancien segment non acquitté plus les quelques suivants."
        ],
        "subs": {
          "snd": "3–6 en vol"
        },
        "flows": [
          "ACK 1, 2",
          "5, 6"
        ]
      },
      {
        "title": "Limite de vitesse : fenêtre ÷ RTT",
        "text": [
          "On envoie au plus une fenêtre par aller-retour, donc <b>débit ≤ fenêtre ÷ RTT</b>. Une fenêtre classique de 64 KB sur 100 ms donne 640 KB/s, environ 5 Mbit/s.",
          "C'est le plafond, même sur un lien à 100 Mbit/s."
        ],
        "takeaway": "Débit ≤ fenêtre ÷ RTT, quelle que soit la vitesse du lien.",
        "subs": {
          "snd": "fenêtre 64 KB"
        },
        "metrics": [
          {
            "label": "Fenêtre",
            "value": "64 KB"
          },
          {
            "label": "Débit",
            "value": "~5 Mbit/s"
          }
        ],
        "flows": [
          "64 KB",
          "ACK"
        ]
      },
      {
        "title": "Remplir le lien demande une plus grande fenêtre",
        "text": [
          "Pour remplir 100 Mbit/s avec un RTT de 100 ms, il faut 1,25 MB en vol. Le champ de fenêtre de TCP fait 16 bits (64 KB max), donc l'option <b>window scale</b> le multiplie, jusqu'à environ 1 GB.",
          "Les systèmes modernes l'activent par défaut."
        ],
        "takeaway": "Fenêtre ≥ vitesse du lien × RTT, sinon le lien attend.",
        "subs": {
          "snd": "fenêtre 1,25 MB"
        },
        "metrics": [
          {
            "label": "Fenêtre",
            "value": "1,25 MB"
          },
          {
            "label": "Débit",
            "value": "100 Mbit/s"
          }
        ],
        "flows": [
          "1,25 MB",
          "ACK"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un transfert utilise une fenêtre de 32 KB sur un chemin avec un RTT de 200 ms. Quelle est à peu près sa vitesse maximale ?",
        "options": [
          "160 KB/s (environ 1,3 Mbit/s)",
          "32 KB/s",
          "6,4 MB/s",
          "La vitesse du lien, quelle qu'elle soit"
        ],
        "why": "Une fenêtre par aller-retour : 32 KB ÷ 0,2 s = 160 KB/s, quelle que soit la rapidité du lien."
      },
      {
        "q": "Qu'est-ce qui rend le stop-and-wait lent sur un long chemin ?",
        "options": [
          "Les segments sont trop gros",
          "L'émetteur reste inactif un RTT complet après chaque segment",
          "Les ACK sont plus gros que les données"
        ],
        "why": "L'envoi prend une fraction de milliseconde ; le reste de chaque aller-retour se passe à attendre. Une fenêtre remplit cette attente avec d'autres segments."
      }
    ]
  },
  "flow-control": {
    "title": "Contrôle de flux : ne pas noyer le récepteur",
    "summary": "Un serveur rapide envoie un gros téléchargement à une app lente sur un téléphone : le téléphone annonce combien de tampon il a de libre, et à zéro le serveur s'arrête et sonde.",
    "nodes": {
      "srv": {
        "label": "Serveur",
        "sub": "peut envoyer 50 MB/s",
        "tag": "serveur"
      },
      "buf": {
        "label": "Tampon de réception",
        "sub": "0 sur 64 KB utilisés",
        "tag": "TCP"
      },
      "app": {
        "label": "App podcast",
        "sub": "lit lentement"
      },
      "probe": {
        "label": "Sonde de fenêtre",
        "sub": "1 octet : « toujours zéro ? »"
      }
    },
    "edges": {
      "data": "données",
      "ack": "ACK",
      "read": "l'app lit"
    },
    "groups": {
      "ph": "Téléphone d'Ana"
    },
    "steps": [
      {
        "title": "Émetteur rapide, lecteur lent",
        "text": [
          "Un serveur envoie au téléphone d'Ana un podcast de 200 MB. Les données qui arrivent attendent dans le <b>tampon de réception</b> du téléphone jusqu'à ce que l'app les lise.",
          "L'app est occupée et ne lit que 16 KB à la fois. Le tampon contient 64 KB."
        ],
        "metrics": [
          {
            "label": "Tampon",
            "value": "64 KB"
          },
          {
            "label": "Libre",
            "value": "64 KB"
          }
        ],
        "flows": [
          "données",
          "16 KB"
        ]
      },
      {
        "title": "Chaque ACK dit combien de place il reste",
        "text": [
          "Chaque ACK porte la <b>fenêtre de réception</b> (rwnd) : l'espace libre du tampon. L'émetteur n'a jamais plus de données non acquittées en vol que ça.",
          "Les données s'accumulent : 40 KB utilisés, donc rwnd = 24 KB."
        ],
        "subs": {
          "buf": "40 sur 64 KB utilisés"
        },
        "labels": {
          "ack": "ACK, rwnd"
        },
        "metrics": [
          {
            "label": "Libre",
            "value": "24 KB"
          }
        ],
        "flows": [
          "données",
          "rwnd 24 KB"
        ]
      },
      {
        "title": "Tampon plein : rwnd = 0",
        "text": [
          "Le tampon se remplit. Le téléphone acquitte avec rwnd = 0, une <b>fenêtre nulle</b> : « stop, je n'ai plus de place ».",
          "Le serveur fait une pause. Rien n'est perdu ; les octets attendent simplement chez l'émetteur."
        ],
        "subs": {
          "buf": "64 sur 64 KB utilisés",
          "srv": "en pause"
        },
        "metrics": [
          {
            "label": "Libre",
            "value": "0 KB"
          },
          {
            "label": "Envoi",
            "value": "en pause"
          }
        ],
        "flows": [
          "rwnd 0"
        ]
      },
      {
        "title": "L'app lit ; la fenêtre se rouvre",
        "text": [
          "L'app lit 16 KB. Le téléphone envoie une <b>mise à jour de fenêtre</b> : rwnd = 16 KB.",
          "Le serveur envoie exactement 16 KB de plus, pas plus vite que l'app ne vide le tampon."
        ],
        "subs": {
          "buf": "48 → 64 sur 64 KB",
          "srv": "envoie 16 KB"
        },
        "metrics": [
          {
            "label": "Libre",
            "value": "16 KB → 0"
          }
        ],
        "flows": [
          "16 KB",
          "rwnd 16 KB",
          "16 KB"
        ]
      },
      {
        "title": "Si la mise à jour se perd : sonder",
        "text": [
          "Si cette mise à jour de fenêtre se perdait, les deux côtés pourraient attendre indéfiniment. Donc tant que rwnd vaut 0, l'émetteur garde un minuteur et envoie une minuscule <b>sonde de fenêtre</b> ; la réponse porte la rwnd actuelle.",
          "Les sondes se répètent à intervalles croissants jusqu'à ce que la fenêtre s'ouvre."
        ],
        "takeaway": "Contrôle de flux : le récepteur donne le rythme en annonçant son tampon libre.",
        "subs": {
          "buf": "32 sur 64 KB utilisés",
          "srv": "sonde"
        },
        "flows": [
          "sonde",
          "rwnd 32 KB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un récepteur annonce rwnd = 8 KB. L'émetteur a 1 MB en attente et un lien rapide. Combien de nouvelles données peut-il avoir en vol ?",
        "options": [
          "1 MB",
          "8 KB",
          "64 KB",
          "Rien tant que rwnd n'est pas à 0"
        ],
        "why": "L'émetteur limite les données non acquittées à la fenêtre annoncée par le récepteur, quoi qu'il ait en attente."
      },
      {
        "q": "Pourquoi un émetteur continue-t-il de sonder quand rwnd vaut 0 ?",
        "options": [
          "Pour mesurer le RTT",
          "Parce que la mise à jour qui rouvre la fenêtre peut se perdre, et rien d'autre ne déclencherait de réponse",
          "Pour garder le tampon de réception au chaud"
        ],
        "why": "Une mise à jour de fenêtre est un simple ACK sans données, donc personne ne la renvoie si elle se perd. Les sondes forcent le récepteur à répéter sa fenêtre actuelle."
      }
    ]
  }
});
