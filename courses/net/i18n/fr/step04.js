// Français: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Vecteur de distance et comptage à l'infini",
    "summary": "Quatre routeurs en ligne disent à leurs voisins « je joins X en N sauts » ; quand le lien de X tombe, deux d'entre eux se renvoient de vieilles nouvelles jusqu'à ce que le compte atteigne 16.",
    "nodes": {
      "x": {
        "label": "Réseau X",
        "sub": "10.1.0.0/16"
      },
      "r1": {
        "label": "R1",
        "sub": "X : 1 saut (direct)"
      },
      "r2": {
        "label": "R2",
        "sub": "X : ?"
      },
      "r3": {
        "label": "R3",
        "sub": "X : ?"
      },
      "r4": {
        "label": "R4",
        "sub": "X : ?"
      },
      "rule": {
        "label": "Split horizon",
        "sub": "ne jamais annoncer à un voisin une route apprise de lui"
      }
    },
    "edges": {
      "x-1": "lien"
    },
    "steps": [
      {
        "title": "Chaque routeur ne connaît que ses voisins",
        "text": [
          "Quatre routeurs sont alignés. R1 est câblé au Réseau X ; les autres n'en ont jamais entendu parler.",
          "Avec le routage à <b>vecteur de distance</b> (RIP est l'exemple classique), chaque routeur dit régulièrement à ses voisins : « je joins X en N sauts »."
        ],
        "metrics": [
          {
            "label": "Mise à jour toutes les",
            "value": "30 s (RIP)"
          }
        ]
      },
      {
        "title": "La nouvelle avance d'un saut par tour",
        "text": [
          "R1 dit à R2 « X en 1 ». R2 ajoute un saut pour lui-même : « X en 2, via R1 », et le dit à R3, qui le dit à R4.",
          "Aucun routeur ne voit tout le réseau. Chacun fait confiance à la <b>distance de son voisin</b> et ajoute 1."
        ],
        "subs": {
          "r2": "X : 2 via R1",
          "r3": "X : 3 via R2",
          "r4": "X : 4 via R3"
        },
        "flows": [
          "X en 1",
          "X en 2",
          "X en 3"
        ]
      },
      {
        "title": "Le lien vers X tombe",
        "text": [
          "Le câble entre R1 et X est coupé. R1 marque X comme injoignable.",
          "Mais avant que R1 puisse le dire, la mise à jour régulière de R2 arrive : « X en 2 ». R1 ignore que cette route passe par R1 lui-même, alors il y croit : X en 3, via R2. Une <b>boucle de routage</b> est née."
        ],
        "subs": {
          "r1": "X : 3 via R2 (faux)"
        },
        "flows": [
          "X en 2"
        ],
        "callout": "X a disparu… ah, R2 l'a en 2 !"
      },
      {
        "title": "La mauvaise nouvelle grimpe : 3, 4, 5…",
        "text": [
          "R1 dit à R2 « X en 3 ». La route de R2 passait par R1, donc il met à jour : X en 4. R1 entend 4 et passe à 5, et ainsi de suite.",
          "Pendant tout ce temps, les paquets pour X font du ping-pong entre R1 et R2. C'est le <b>comptage à l'infini</b>."
        ],
        "subs": {
          "r1": "X : 5 via R2",
          "r2": "X : 6 via R1",
          "r3": "X : 7 via R2",
          "r4": "X : 8 via R3"
        },
        "metrics": [
          {
            "label": "Nombre de sauts",
            "value": "3 → 4 → 5 …"
          }
        ],
        "flows": [
          "X en 3",
          "X en 4",
          "X en 5"
        ]
      },
      {
        "title": "16 veut dire « injoignable »",
        "text": [
          "RIP arrête la montée avec un plafond : 16 sauts compte comme l'<b>infini</b>. Quand le compte atteint 16, tout le monde abandonne enfin la route.",
          "Avec des mises à jour toutes les 30 secondes, y arriver peut prendre des minutes. C'est aussi pour ça que RIP ne convient qu'aux réseaux de moins de 16 sauts de large."
        ],
        "subs": {
          "r1": "X : 16 = injoignable",
          "r2": "X : 16 = injoignable",
          "r3": "X : 16 = injoignable",
          "r4": "X : 16 = injoignable"
        },
        "metrics": [
          {
            "label": "Infini (RIP)",
            "value": "16"
          },
          {
            "label": "Temps d'accord",
            "value": "minutes"
          }
        ],
        "flows": [
          "X en 16",
          null,
          null
        ]
      },
      {
        "title": "Le split horizon arrête le ping-pong",
        "text": [
          "Le remède dans ce cas : le <b>split horizon</b>. R2 a appris X de R1, donc il n'annonce jamais X en retour à R1 (ou, avec le poison reverse, il envoie « X en 16 »).",
          "Quand le lien tombe, R1 n'entend rien en retour, garde X injoignable, et la mauvaise nouvelle se propage en un seul passage."
        ],
        "takeaway": "Le vecteur de distance est simple mais lent à apprendre les mauvaises nouvelles ; le split horizon et un maximum de 16 gardent les boucles courtes.",
        "subs": {
          "r1": "X : injoignable",
          "r2": "X : injoignable",
          "r3": "X : injoignable",
          "r4": "X : injoignable"
        },
        "flows": [
          "X injoignable",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "En routage à vecteur de distance, qu'envoie un routeur à ses voisins ?",
        "options": [
          "Une carte de chaque lien du réseau",
          "Sa liste de destinations et le nombre de sauts qu'il lui faut pour joindre chacune",
          "Seulement les routes modifiées, inondées vers tous les routeurs",
          "Les paquets qu'il n'a pas pu livrer"
        ],
        "why": "Chaque routeur partage sa propre distance vers chaque destination (son « vecteur ») avec ses voisins directs uniquement."
      },
      {
        "q": "R2 a appris sa route vers X de R1. Avec le split horizon, que dit R2 à R1 au sujet de X ?",
        "options": [
          "Sa distance complète vers X",
          "Rien (ou « X en 16 » avec le poison reverse)",
          "La distance de R1 lui-même plus un",
          "Que X a déménagé"
        ],
        "why": "Annoncer une route au routeur dont on l'a apprise, c'est ce qui permet aux deux de se renvoyer de vieilles nouvelles ; le split horizon le supprime."
      }
    ]
  },
  "link-state": {
    "title": "État de lien : tout le monde a la carte",
    "summary": "Cinq routeurs inondent les coûts de leurs propres liens jusqu'à ce que chacun ait la même carte, puis chacun lance Dijkstra ; quand un lien tombe, ils réinondent et recalculent en quelques instants.",
    "nodes": {
      "a": {
        "label": "Routeur A",
        "sub": "connaît : B 2, C 5"
      },
      "b": {
        "label": "Routeur B",
        "sub": "connaît : A, C, D"
      },
      "c": {
        "label": "Routeur C",
        "sub": "connaît : A, B, E"
      },
      "d": {
        "label": "Routeur D",
        "sub": "connaît : B, E"
      },
      "e": {
        "label": "Routeur E",
        "sub": "connaît : C, D"
      }
    },
    "edges": {
      "ab": "2",
      "ac": "5",
      "bc": "1",
      "bd": "3",
      "de": "2",
      "ce": "6"
    },
    "steps": [
      {
        "title": "Chaque routeur connaît ses propres liens",
        "text": [
          "Cinq routeurs dans le réseau d'une entreprise. Chaque lien a un <b>coût</b>, fixé par l'admin : plus bas veut dire plus rapide ou moins cher.",
          "Au début, chaque routeur ne connaît que ses propres liens. Le routeur A sait : B au coût 2, C au coût 5."
        ],
        "metrics": [
          {
            "label": "Routeurs",
            "value": "5"
          },
          {
            "label": "Liens",
            "value": "6"
          }
        ]
      },
      {
        "title": "Inonder vos liens vers tout le monde",
        "text": [
          "Chaque routeur emballe ses liens dans une <b>annonce d'état de lien</b> (LSA) et l'envoie à ses voisins, qui la transmettent telle quelle aux leurs.",
          "La LSA de A, « A–B 2, A–C 5 », atteint chaque routeur en quelques millisecondes."
        ],
        "flows": [
          "LSA de A",
          null,
          null,
          null
        ]
      },
      {
        "title": "Tout le monde a la même carte",
        "text": [
          "Une fois toutes les LSA diffusées, les cinq routeurs ont la même <b>base d'état de liens</b> : 5 routeurs, 6 liens, chaque coût.",
          "Contrairement au vecteur de distance, personne ne dépend de l'avis d'un voisin ; chacun voit tout le tableau."
        ],
        "takeaway": "État de lien : partager des faits sur ses liens, et laisser chacun calculer.",
        "subs": {
          "a": "carte : 5 routeurs, 6 liens",
          "b": "carte : 5 routeurs, 6 liens",
          "c": "carte : 5 routeurs, 6 liens",
          "d": "carte : 5 routeurs, 6 liens",
          "e": "carte : 5 routeurs, 6 liens"
        }
      },
      {
        "title": "Chacun lance Dijkstra sur la carte",
        "text": [
          "Le routeur A lance l'<b>algorithme de Dijkstra</b> : faire pousser les chemins les moins chers à partir de lui-même. Pour joindre E : A–B–D–E coûte 2 + 3 + 2 = 7, moins que A–B–C–E (9) ou A–C–E (11).",
          "A envoie les paquets pour E à B. Chaque routeur calcule son propre arbre de la même façon."
        ],
        "subs": {
          "a": "vers E : via B · coût 7"
        },
        "metrics": [
          {
            "label": "A → E",
            "value": "coût 7"
          }
        ],
        "flows": [
          "vers E",
          null,
          null
        ]
      },
      {
        "title": "Un lien tombe : réinonder",
        "text": [
          "Le lien B–D tombe. B et D s'en aperçoivent en moins d'une seconde et inondent de nouvelles LSA sans ce lien.",
          "Chaque routeur met sa carte à jour et relance Dijkstra. Pas d'allers-retours lents : les faits arrivent et le calcul est refait. Cette reprise rapide s'appelle la <b>convergence</b>."
        ],
        "subs": {
          "a": "carte : 5 routeurs, 5 liens",
          "b": "carte : 5 routeurs, 5 liens",
          "c": "carte : 5 routeurs, 5 liens",
          "d": "carte : 5 routeurs, 5 liens",
          "e": "carte : 5 routeurs, 5 liens"
        },
        "flows": [
          "B–D tombé",
          null,
          "B–D tombé",
          null
        ]
      },
      {
        "title": "Un nouveau meilleur chemin, en quelques instants",
        "text": [
          "Le nouveau plus court chemin de A vers E est A–B–C–E : 2 + 1 + 6 = 9. Le trafic bascule dès que les nouvelles LSA arrivent.",
          "C'est ainsi que fonctionne <b>OSPF</b> dans la plupart des réseaux d'entreprise et de FAI."
        ],
        "takeaway": "Inonder les faits sur les liens, calculer les plus courts chemins localement, réinonder au moindre changement : rapide et sans boucle une fois les cartes d'accord.",
        "subs": {
          "a": "vers E : via B · coût 9"
        },
        "metrics": [
          {
            "label": "A → E",
            "value": "coût 9"
          },
          {
            "label": "Reprise",
            "value": "< 1 s en général"
          }
        ],
        "flows": [
          "vers E",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Qu'envoie un routeur à état de lien dans ses annonces ?",
        "options": [
          "Sa distance vers chaque destination",
          "Le coût de chacun de ses propres liens, inondé vers tous les routeurs",
          "Sa table de routage complète, à ses voisins seulement",
          "Seulement le plus court chemin qu'il a calculé"
        ],
        "why": "Chaque routeur ne décrit que ses propres liens ; l'inondation les fait parvenir à tous, et chacun construit la carte complète et lance Dijkstra lui-même."
      },
      {
        "q": "Liens : A–B 1, B–E 8, A–C 4, C–E 3. Quel est le chemin le moins cher de A vers E ?",
        "options": [
          "A–B–E, coût 9",
          "A–C–E, coût 7",
          "A–B–C–E",
          "Ils coûtent pareil"
        ],
        "why": "A–C–E = 4 + 3 = 7 bat A–B–E = 1 + 8 = 9. Dijkstra compare le coût total du chemin, pas le premier saut."
      }
    ]
  },
  "bgp": {
    "title": "BGP : comment les réseaux se joignent",
    "summary": "Une banque annonce son /24 avec BGP, le FAI d'Ana choisit un chemin via un réseau de transit, Mallory détourne le trafic avec un /25 plus spécifique, et RPKI fait rejeter celui-ci par le FAI.",
    "nodes": {
      "isp": {
        "label": "FAI d'Ana",
        "sub": "AS64500"
      },
      "tr": {
        "label": "Transit",
        "sub": "AS64503"
      },
      "cl": {
        "label": "Cloud",
        "sub": "AS64501"
      },
      "bank": {
        "label": "Banque",
        "sub": "AS64502 · 198.51.100.0/24"
      },
      "mal": {
        "label": "Mallory",
        "sub": "AS64511",
        "tag": "attaquante"
      },
      "roa": {
        "label": "Entrée RPKI (ROA)",
        "sub": "198.51.100.0/24 · max /24 · AS64502"
      }
    },
    "edges": {
      "b-t": "annonce",
      "m-c": "annonce"
    },
    "steps": [
      {
        "title": "Internet est un réseau de réseaux",
        "text": [
          "Chaque FAI, cloud et grande entreprise gère son propre réseau, un <b>système autonome</b> (AS) avec un numéro comme AS64500. À l'intérieur, chacun route comme il veut.",
          "Entre eux, ils parlent un seul protocole : BGP. Ici : le FAI d'Ana, un fournisseur de transit, un cloud et une banque."
        ],
        "metrics": [
          {
            "label": "AS sur internet",
            "value": "~75 000"
          }
        ]
      },
      {
        "title": "La banque annonce son bloc",
        "text": [
          "La banque dit à son voisin : « 198.51.100.0/24 est joignable par moi », avec l'<b>AS path</b> <code>64502</code>.",
          "Le transit ajoute son propre numéro devant et le transmet : <code>64503 64502</code>. Le cloud ajoute le sien et le dit aussi au FAI."
        ],
        "subs": {
          "isp": "AS64500 · 2 chemins vers la banque"
        },
        "flows": [
          "path 64502",
          "64503 64502",
          null,
          "64501 64503 64502"
        ]
      },
      {
        "title": "Le FAI choisit un chemin",
        "text": [
          "Le FAI a deux routes pour le même bloc. BGP applique d'abord la <b>politique</b> (par exemple, préférer les chemins qui rapportent ou coûtent moins d'argent), puis l'AS path le plus court.",
          "Ici la politique est neutre, donc le chemin à 2 AS via le Transit gagne. Le trafic d'Ana vers la banque passe par là."
        ],
        "takeaway": "BGP choisit les chemins d'abord selon la politique, puis selon la longueur de l'AS path, pas selon la vitesse.",
        "subs": {
          "isp": "AS64500 · via 64503 64502"
        },
        "flows": [
          "Ana → banque",
          null
        ]
      },
      {
        "title": "Mallory annonce un bloc plus spécifique",
        "text": [
          "Le réseau de Mallory, AS64511, annonce <code>198.51.100.0/25</code> avec AS64511 pour origine : la moitié du /24 de la banque. Beaucoup de réseaux rejettent les routes plus longues que /24, mais le cloud ne filtre pas son client.",
          "C'est un <b>détournement</b> (hijack). Une annonce erronée d'un réseau mal configuré (une fuite de route) fait les mêmes dégâts."
        ],
        "subs": {
          "isp": "AS64500 · a le /24 et le /25"
        },
        "flows": [
          "/25 path 64511",
          null
        ]
      },
      {
        "title": "La route la plus spécifique gagne",
        "text": [
          "Ana va sur le site de la banque en <code>198.51.100.10</code>. Les routeurs de son FAI appliquent la <b>correspondance du plus long préfixe</b> : le /25 bat le /24, quel que soit l'AS path.",
          "Ses paquets vont chez Mallory, qui peut les jeter, les lire ou imiter le site."
        ],
        "metrics": [
          {
            "label": "Trafic vers la banque",
            "value": "détourné"
          }
        ],
        "flows": [
          "Ana → banque ?",
          null
        ]
      },
      {
        "title": "RPKI : la preuve signée de qui peut annoncer",
        "text": [
          "Le remède : la banque publie une <b>ROA</b> signée dans RPKI : « 198.51.100.0/24, longueur max /24, origine AS64502 ».",
          "Le FAI vérifie chaque route par rapport à elle. Le /25 de Mallory a la mauvaise origine et est trop long : invalide, rejeté. Le trafic d'Ana repasse par le Transit."
        ],
        "takeaway": "BGP croit les annonces ; RPKI permet aux réseaux de vérifier qui a le droit d'être à l'origine d'un préfixe.",
        "subs": {
          "isp": "AS64500 · /25 rejeté (RPKI)"
        },
        "metrics": [
          {
            "label": "Le /25 de Mallory",
            "value": "rejeté"
          }
        ],
        "flows": [
          "/25 invalide",
          "Ana → banque",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un FAI reçoit deux routes pour le même préfixe : AS path « 64510 64502 » et « 64509 64507 64502 ». Sans politique particulière, laquelle BGP choisit-il ?",
        "options": [
          "Celle avec le plus d'AS, pour la redondance",
          "L'AS path le plus court : 64510 64502",
          "Celle avec la latence la plus faible, mesurée par BGP",
          "Les deux, en partageant le trafic 50/50"
        ],
        "why": "Après la politique (local preference), BGP préfère l'AS path le plus court. Il ne mesure pas la latence."
      },
      {
        "q": "Pourquoi le /25 d'un pirate attire-t-il le trafic loin d'un /24 légitime, même avec un AS path plus long ?",
        "options": [
          "Les routeurs acheminent selon le plus long préfixe, donc le /25, plus spécifique, gagne",
          "BGP fait toujours confiance à l'annonce la plus récente",
          "Le /24 expire quand le /25 apparaît",
          "Les AS paths plus longs sont préférés"
        ],
        "why": "La sélection de chemin compare des routes pour le même préfixe. Un /25 est un préfixe différent, plus spécifique, et l'acheminement prend toujours la correspondance la plus longue."
      }
    ]
  }
});
