// Français: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "Une requête DNS, étape par étape",
    "summary": "Ana tape shop.example : son portable interroge un seul résolveur, qui descend de la racine au TLD jusqu'au serveur de noms de la boutique et rapporte une adresse.",
    "nodes": {
      "ana": {
        "label": "Portable d'Ana",
        "sub": "stub resolver"
      },
      "res": {
        "label": "Résolveur récursif",
        "sub": "198.51.100.53",
        "tag": "FAI"
      },
      "root": {
        "label": "Serveur racine",
        "sub": "connaît chaque TLD",
        "tag": "DNS"
      },
      "tld": {
        "label": "TLD .example",
        "sub": "sait qui gère shop.example",
        "tag": "DNS"
      },
      "auth": {
        "label": "ns1.shop.example",
        "sub": "faisant autorité",
        "tag": "DNS"
      }
    },
    "edges": {
      "a-r": "question",
      "r-a": "réponse",
      "r-root": "demande",
      "root-r": "renvoi",
      "r-tld": "demande",
      "tld-r": "renvoi",
      "r-auth": "demande",
      "auth-r": "réponse"
    },
    "steps": [
      {
        "title": "Une question à un seul résolveur",
        "text": [
          "Ana tape shop.example. Son portable ne fait tourner qu'un minuscule <b>stub resolver</b> : il envoie une question au résolveur récursif que son réseau lui a donné, et attend.",
          "Rien n'est encore en cache nulle part."
        ],
        "metrics": [
          {
            "label": "Cache",
            "value": "vide"
          },
          {
            "label": "Écoulé",
            "value": "5 ms"
          }
        ],
        "flows": [
          "shop.example A?"
        ]
      },
      {
        "title": "La racine renvoie vers le TLD",
        "text": [
          "Le résolveur commence par le haut. Un <b>serveur racine</b> ne connaît pas shop.example, mais il sait qui gère chaque domaine de premier niveau.",
          "Il répond par un renvoi : « demandez aux serveurs de .example, voici leurs noms et adresses »."
        ],
        "metrics": [
          {
            "label": "Écoulé",
            "value": "35 ms"
          }
        ],
        "flows": [
          "shop.example ?",
          "va voir .example"
        ]
      },
      {
        "title": "Le TLD renvoie vers le serveur de la boutique",
        "text": [
          "Le <b>serveur du TLD</b> .example n'a pas non plus l'adresse de la boutique. Il sait quels serveurs de noms la boutique a enregistrés : ns1.shop.example, en 203.0.113.53.",
          "Un autre renvoi, un niveau plus bas."
        ],
        "metrics": [
          {
            "label": "Écoulé",
            "value": "65 ms"
          }
        ],
        "flows": [
          "shop.example ?",
          "demande à ns1"
        ]
      },
      {
        "title": "Le serveur faisant autorité répond",
        "text": [
          "ns1.shop.example <b>fait autorité</b> : il détient lui-même les enregistrements de la boutique. Il renvoie un enregistrement A (IPv4) 203.0.113.10, et un AAAA (IPv6) 2001:db8::10 si on le demande.",
          "C'est la première vraie réponse."
        ],
        "metrics": [
          {
            "label": "Écoulé",
            "value": "95 ms"
          }
        ],
        "flows": [
          "shop.example A?",
          "203.0.113.10"
        ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Quatre serveurs, une réponse",
        "text": [
          "Le résolveur donne l'adresse à Ana et en garde une copie. Son portable peut maintenant ouvrir une connexion vers 203.0.113.10.",
          "C'est le résolveur qui a fait tout le chemin : c'est ce que veut dire <b>récursif</b>. Ana n'a demandé qu'une fois."
        ],
        "takeaway": "Racine → TLD → serveur faisant autorité : chacun renvoie au suivant jusqu'à ce que l'un sache.",
        "subs": {
          "res": "198.51.100.53 · en cache"
        },
        "metrics": [
          {
            "label": "Total",
            "value": "~100 ms"
          },
          {
            "label": "Serveurs impliqués",
            "value": "4"
          }
        ],
        "flows": [
          "203.0.113.10"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un résolveur au cache vide cherche api.bank.example. Quel serveur renvoie réellement l'adresse IP ?",
        "options": [
          "Un serveur racine",
          "Le serveur du TLD .example",
          "Le serveur de noms faisant autorité pour bank.example",
          "Le portable d'Ana"
        ],
        "why": "Les serveurs racine et TLD ne font que renvoyer le résolveur vers le bas. Le serveur faisant autorité pour la zone détient lui-même l'enregistrement."
      },
      {
        "q": "Que contient un renvoi d'un serveur racine ?",
        "options": [
          "L'adresse IP finale",
          "Les noms et adresses des serveurs du niveau en dessous",
          "Une erreur, car la racine ne connaît pas le nom"
        ],
        "why": "Un renvoi, c'est « je ne sais pas, mais ces serveurs sont responsables de cette partie du nom ». Le résolveur le suit."
      }
    ]
  },
  "dns-ttl": {
    "title": "Cache et TTL",
    "summary": "shop.example déménage sur un nouveau serveur : avec un TTL d'un jour, certains visiteurs continuent d'aller à l'ancienne adresse pendant un jour ; baisser d'abord le TTL à 300 s fait que la bascule prend quelques minutes.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "demande en premier"
      },
      "ben": {
        "label": "Ben",
        "sub": "une heure après"
      },
      "res": {
        "label": "Cache du résolveur",
        "sub": "vide",
        "tag": "résolveur"
      },
      "auth": {
        "label": "ns1.shop.example",
        "sub": "A 203.0.113.10 · TTL 86 400",
        "tag": "DNS"
      },
      "old": {
        "label": "Ancien serveur",
        "sub": "203.0.113.10",
        "tag": "serveur"
      },
      "new": {
        "label": "Nouveau serveur",
        "sub": "198.51.100.20",
        "tag": "serveur"
      }
    },
    "edges": {
      "ana-r": "requête",
      "ben-r": "requête",
      "r-auth": "demande",
      "ana-old": "HTTPS",
      "ben-new": "HTTPS"
    },
    "steps": [
      {
        "title": "Chaque réponse vient avec un TTL",
        "text": [
          "Ana cherche shop.example. Le serveur faisant autorité répond 203.0.113.10 avec un <b>TTL</b> (time to live) de 86 400 secondes : un jour.",
          "Le TTL dit à chaque résolveur combien de temps il peut réutiliser cette réponse sans redemander."
        ],
        "subs": {
          "res": "A 203.0.113.10 · reste 86 400 s"
        },
        "metrics": [
          {
            "label": "TTL",
            "value": "86 400 s = 1 jour"
          }
        ],
        "flows": [
          "shop.example ?",
          "demande",
          "A + TTL"
        ]
      },
      {
        "title": "Un cache hit : pas de trajet en amont",
        "text": [
          "Une heure plus tard, Ben interroge le même résolveur. Celui-ci a toujours la réponse, avec 82 800 s restantes, et répond en 2 ms environ.",
          "Ce <b>cache hit</b> n'atteint jamais le serveur faisant autorité. C'est grâce au cache que DNS peut répondre à des milliards de requêtes par jour."
        ],
        "subs": {
          "res": "A 203.0.113.10 · reste 82 800 s"
        },
        "metrics": [
          {
            "label": "Temps de réponse",
            "value": "2 ms"
          },
          {
            "label": "Requêtes en amont",
            "value": "0"
          }
        ],
        "flows": [
          "shop.example ?",
          "du cache"
        ]
      },
      {
        "title": "La boutique déménage ; le cache l'ignore",
        "text": [
          "La boutique passe sur un nouveau serveur, 198.51.100.20, et met à jour son enregistrement. Le résolveur garde l'ancienne réponse encore jusqu'à 23 heures et continue de la distribuer.",
          "Cette lente diffusion, c'est ce qu'on appelle la <b>propagation DNS</b> : en réalité, ce sont des caches qui expirent."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 86 400",
          "res": "A 203.0.113.10 (périmé)"
        },
        "metrics": [
          {
            "label": "Périmé jusqu'à",
            "value": "24 h"
          }
        ],
        "flows": [
          "ancienne IP",
          "vers ancienne IP"
        ]
      },
      {
        "title": "Le remède : baisser d'abord le TTL",
        "text": [
          "Procédez dans l'ordre. Un jour avant le déménagement, mettez le TTL à 300 s et <b>attendez la fin de l'ancien TTL</b> pour que chaque cache ait le court.",
          "Ensuite, changez l'adresse. Aucun cache n'a plus de 5 minutes de retard, et Ben arrive sur le nouveau serveur."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 300",
          "res": "A 198.51.100.20 · reste 300 s"
        },
        "metrics": [
          {
            "label": "TTL",
            "value": "300 s"
          },
          {
            "label": "Périmé jusqu'à",
            "value": "5 min"
          }
        ],
        "flows": [
          "rafraîchit",
          "nouvelle IP",
          "vers nouvelle IP"
        ]
      },
      {
        "title": "Les TTL courts coûtent des requêtes",
        "text": [
          "Avec 300 s, chaque résolveur chargé redemande toutes les 5 minutes : jusqu'à 288 fois par jour au lieu d'une, et certains visiteurs attendent une nouvelle résolution.",
          "Le plan habituel est donc un TTL bas <b>temporaire</b> autour d'un changement, puis on remonte à plusieurs heures."
        ],
        "takeaway": "Un changement met jusqu'à l'ancien TTL pour atteindre tout le monde. Baissez-le avant de déménager.",
        "metrics": [
          {
            "label": "TTL 86 400",
            "value": "1 requête/jour"
          },
          {
            "label": "TTL 300",
            "value": "288 requêtes/jour"
          }
        ],
        "flows": [
          "toutes les 5 min"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un enregistrement a un TTL de 3 600 s. Vous changez l'IP à 10 h 00. Un résolveur a mis l'ancienne réponse en cache à 9 h 50. Jusqu'à quand peut-il encore renvoyer l'ancienne IP ?",
        "options": [
          "10 h 00",
          "10 h 50",
          "11 h 00",
          "Pour toujours, jusqu'à un redémarrage"
        ],
        "why": "La copie en cache vit un TTL à partir du moment où elle a été récupérée : 9 h 50 + 1 heure = 10 h 50."
      },
      {
        "q": "Vous baissez un TTL d'un jour à 300 s et déplacez le serveur 10 minutes plus tard. Pourquoi certains utilisateurs atteignent-ils encore l'ancien serveur pendant des heures ?",
        "options": [
          "Les navigateurs ignorent les TTL",
          "Les caches qui ont récupéré l'enregistrement avant le changement ont toujours l'ancien TTL d'un jour",
          "300 s est trop court pour être valide"
        ],
        "why": "Le nouveau TTL court ne s'applique qu'une fois qu'un cache récupère à nouveau l'enregistrement. Il faut attendre la fin de l'ancien TTL avant que le court soit partout."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing et DNSSEC",
    "summary": "Mallory, sur le Wi-Fi du café, falsifie une réponse DNS pour shop.example ; DNSSEC permet à un résolveur de rejeter les enregistrements falsifiés, et DNS over HTTPS protège le premier saut depuis le portable d'Ana.",
    "nodes": {
      "ana": {
        "label": "Portable d'Ana",
        "sub": "Wi-Fi du café"
      },
      "wifi": {
        "label": "Wi-Fi du café",
        "sub": "partagé, ouvert",
        "tag": "réseau"
      },
      "res": {
        "label": "Résolveur",
        "sub": "198.51.100.53",
        "tag": "DNS"
      },
      "auth": {
        "label": "DNS shop.example",
        "sub": "vrai : 203.0.113.10",
        "tag": "DNS"
      },
      "mal": {
        "label": "Mallory",
        "sub": "même Wi-Fi",
        "tag": "attaquante"
      },
      "chain": {
        "label": "Chaîne DNSSEC",
        "sub": "racine → .example → shop"
      }
    },
    "edges": {
      "a-w": "requête",
      "w-r": "requête",
      "r-auth": "requête",
      "m-a": "fausse réponse",
      "m-r": "fausses réponses",
      "c-r": "vérifie"
    },
    "steps": [
      {
        "title": "Une requête DNS simple, à découvert",
        "text": [
          "Ana est sur le Wi-Fi du café et cherche shop.example. Le DNS classique, c'est un paquet UDP non chiffré dans chaque sens.",
          "Son portable choisit un <b>ID de transaction</b> aléatoire de 16 bits et un port source, et accepte la première réponse qui correspond."
        ],
        "metrics": [
          {
            "label": "Chiffré",
            "value": "non"
          },
          {
            "label": "ID de transaction",
            "value": "16 bits"
          }
        ],
        "flows": [
          "id 0x5c21",
          "id 0x5c21",
          "A?"
        ]
      },
      {
        "title": "Mallory répond la première",
        "text": [
          "Mallory, sur le même Wi-Fi, voit la requête, ID compris. Elle répond aussitôt shop.example = 192.0.2.66, son propre serveur, et devance la vraie réponse de quelques dizaines de millisecondes.",
          "Le portable d'Ana l'accepte. C'est le <b>DNS spoofing</b>."
        ],
        "subs": {
          "ana": "shop.example = 192.0.2.66 ✗"
        },
        "flows": [
          "id 0x5c21",
          "192.0.2.66"
        ],
        "callout": "id 0x5c21 : shop.example A 192.0.2.66"
      },
      {
        "title": "Empoisonner tout un cache",
        "text": [
          "Mallory peut aussi viser le résolveur : lui envoyer une avalanche de fausses réponses, en devinant ID et port, pendant qu'il attend la vraie. Un seul coup réussi et le faux reste dans son cache pendant tout le TTL.",
          "Cet <b>empoisonnement de cache</b> trompe tous ceux qui utilisent le résolveur."
        ],
        "subs": {
          "res": "en cache : 192.0.2.66 ✗"
        },
        "metrics": [
          {
            "label": "Essais",
            "value": "des milliers"
          },
          {
            "label": "Victimes",
            "value": "tous"
          }
        ],
        "flows": [
          "essai"
        ]
      },
      {
        "title": "DNSSEC : des enregistrements signés",
        "text": [
          "Avec <b>DNSSEC</b>, la boutique signe ses enregistrements. La zone .example se porte garante de la clé de la boutique, et la racine se porte garante de .example.",
          "Un résolveur qui valide vérifie cette chaîne jusqu'à la clé racine en laquelle il a confiance. L'enregistrement de Mallory n'a pas de signature valide, donc il est jeté."
        ],
        "takeaway": "DNSSEC prouve qu'une réponse est authentique. Il ne la cache pas.",
        "subs": {
          "res": "valide · 203.0.113.10 ✓"
        },
        "flows": [
          "falsifié",
          "vérif. sig"
        ],
        "callout": "pas de signature valide → rejeté"
      },
      {
        "title": "Le saut du café : DNS over HTTPS",
        "text": [
          "Le résolveur valide maintenant, mais le saut depuis le portable d'Ana est toujours de l'UDP en clair. <b>DNS over HTTPS</b> place ses requêtes dans une connexion TLS vers le résolveur.",
          "Mallory ne peut ni les lire ni les falsifier, et le café ne voit pas quels noms Ana cherche."
        ],
        "takeaway": "DNSSEC : la réponse est-elle authentique ? DoH : le réseau peut-il la voir ou la modifier ? Deux problèmes différents.",
        "subs": {
          "ana": "shop.example = 203.0.113.10 ✓",
          "wifi": "ne voit que du TLS"
        },
        "labels": {
          "a-w": "HTTPS :443",
          "w-r": "HTTPS :443"
        },
        "flows": [
          "chiffré",
          "chiffré",
          "falsifié ✗"
        ],
        "callout": "impossible de lire ou falsifier TLS"
      }
    ],
    "quiz": [
      {
        "q": "Une entreprise déploie DNSSEC sur sa zone. Qu'est-ce que ça empêche ?",
        "options": [
          "Que le Wi-Fi du café voie quels noms cherchent les employés",
          "Que les résolveurs qui valident acceptent des enregistrements falsifiés pour cette zone",
          "Tous les sites de phishing",
          "Les requêtes DNS lentes"
        ],
        "why": "DNSSEC ajoute des signatures que vérifient les résolveurs qui valident. Il ne chiffre pas les requêtes ; c'est le rôle de DoH ou DoT."
      },
      {
        "q": "Pourquoi un ID de transaction aléatoire + un port source aléatoire rendent-ils l'empoisonnement de cache hors chemin plus difficile ?",
        "options": [
          "L'attaquant doit deviner les deux valeurs pour correspondre à la vraie requête",
          "Cela chiffre la réponse",
          "Cela raccourcit le TTL"
        ],
        "why": "Une fausse réponse ne compte que si elle correspond à l'ID et au port de la requête. Rendre les deux aléatoires multiplie le nombre d'essais nécessaires."
      }
    ]
  }
});
