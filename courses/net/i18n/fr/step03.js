// Français: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Adresses et sous-réseaux",
    "summary": "Le portable d'Ana, en 192.168.1.20/24, coupe chaque adresse en une partie réseau et une partie hôte, et s'en sert pour décider : livrer directement, ou confier le paquet au routeur.",
    "nodes": {
      "o1": {
        "label": "192",
        "sub": "8 bits"
      },
      "o2": {
        "label": "168",
        "sub": "8 bits"
      },
      "o3": {
        "label": "1",
        "sub": "8 bits"
      },
      "o4": {
        "label": "20",
        "sub": "8 bits"
      },
      "mask": {
        "label": "/24 = masque 255.255.255.0",
        "sub": "24 premiers bits : réseau"
      },
      "ana": {
        "label": "Ana",
        "sub": "192.168.1.20"
      },
      "tv": {
        "label": "Smart TV",
        "sub": "192.168.1.30"
      },
      "rtr": {
        "label": "Box",
        "sub": "192.168.1.1 · passerelle"
      },
      "srv": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      }
    },
    "edges": {
      "a-t": "direct",
      "a-r": "vers passerelle",
      "r-s": "internet"
    },
    "groups": {
      "home": "Réseau maison 192.168.1.0/24"
    },
    "steps": [
      {
        "title": "Une adresse IPv4 fait 32 bits",
        "text": [
          "Le portable d'Ana a l'adresse <code>192.168.1.20</code>. C'est un seul nombre de 32 bits, écrit en quatre morceaux de 8 bits (0–255) séparés par des points.",
          "Cela donne environ 4,3 milliards d'<b>adresses IPv4</b> possibles."
        ],
        "metrics": [
          {
            "label": "Bits",
            "value": "32"
          },
          {
            "label": "Adresses",
            "value": "≈ 4,3 milliards"
          }
        ]
      },
      {
        "title": "/24 : la partie réseau et la partie hôte",
        "text": [
          "L'adresse vient avec une <b>longueur de préfixe</b> : <code>/24</code>. Les 24 premiers bits (<code>192.168.1</code>) nomment le réseau ; les 8 derniers (<code>20</code>) nomment l'appareil dans ce réseau.",
          "Le même découpage s'écrit parfois sous forme de masque, 255.255.255.0."
        ],
        "subs": {
          "o1": "réseau",
          "o2": "réseau",
          "o3": "réseau",
          "o4": "hôte"
        }
      },
      {
        "title": "Un /24 = 256 adresses",
        "text": [
          "Avec 8 bits d'hôte, il y a 2⁸ = 256 adresses, de <code>.0</code> à <code>.255</code>. Ce bloc est un <b>sous-réseau</b>.",
          "<code>.0</code> désigne le réseau lui-même et <code>.255</code> est le broadcast du sous-réseau : il en reste 254 pour les appareils."
        ],
        "subs": {
          "o4": ".0 – .255"
        },
        "metrics": [
          {
            "label": "Adresses",
            "value": "256"
          },
          {
            "label": "Hôtes utilisables",
            "value": "254"
          }
        ]
      },
      {
        "title": "Même sous-réseau : livrer directement",
        "text": [
          "Ana diffuse une vidéo sur la télé en <code>192.168.1.30</code>. Son portable compare les 24 premiers bits : <code>192.168.1</code> = <code>192.168.1</code>.",
          "Même sous-réseau, donc c'est un <b>voisin</b> : le paquet passe directement par le lien local, sans routeur."
        ],
        "subs": {
          "o1": "vs 192",
          "o2": "vs 168",
          "o3": "vs 1",
          "o4": "vs 30"
        },
        "flows": [
          "vers .30"
        ],
        "callout": "192.168.1 = 192.168.1 → local"
      },
      {
        "title": "Autre sous-réseau : l'envoyer à la passerelle",
        "text": [
          "Ana ouvre maintenant shop.example en <code>203.0.113.10</code>. Les 24 premiers bits diffèrent, donc ce n'est pas sur son lien.",
          "Son portable confie le paquet à sa <b>passerelle par défaut</b>, le routeur en <code>192.168.1.1</code>, qui le transmet vers internet."
        ],
        "takeaway": "Comparez les bits réseau : même sous-réseau → envoi direct ; différent → envoi à la passerelle par défaut.",
        "subs": {
          "o1": "vs 203",
          "o2": "vs 0",
          "o3": "vs 113",
          "o4": "vs 10"
        },
        "flows": [
          "vers 203.0.113.10",
          null
        ],
        "callout": "203.0.113 ≠ 192.168.1 → passerelle"
      }
    ],
    "quiz": [
      {
        "q": "Un portable est en 10.20.30.40/24. Quelle adresse est dans le même sous-réseau ?",
        "options": [
          "10.20.31.40",
          "10.20.30.200",
          "10.21.30.40",
          "10.20.40.30"
        ],
        "why": "Avec /24, les trois premiers nombres doivent correspondre : 10.20.30.x. Seule 10.20.30.200 convient."
      },
      {
        "q": "Combien d'appareils peuvent recevoir une adresse dans un sous-réseau /24 ?",
        "options": [
          "256",
          "255",
          "254",
          "24"
        ],
        "why": "8 bits d'hôte donnent 256 adresses, moins l'adresse du réseau (.0) et le broadcast (.255) : 254."
      }
    ]
  },
  "arp": {
    "title": "ARP : d'une adresse IP à une adresse MAC",
    "summary": "Le portable d'Ana connaît l'adresse IP du routeur mais a besoin de son adresse MAC ; ARP interroge tout le lien, garde la réponse en cache, et peut être dupé par Mallory.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "192.168.1.20"
      },
      "sw": {
        "label": "Switch maison",
        "sub": "un seul lien"
      },
      "rtr": {
        "label": "Routeur",
        "sub": "192.168.1.1 · 58:ef:68:00:00:01"
      },
      "mal": {
        "label": "Mallory",
        "sub": "192.168.1.66 · 02:66:66:66:66:66",
        "tag": "attaquante"
      },
      "cache": {
        "label": "Cache ARP d'Ana",
        "sub": "(vide)"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Une adresse IP, mais pas de MAC",
        "text": [
          "Le portable d'Ana veut envoyer un paquet vers internet, donc il passe par la passerelle <code>192.168.1.1</code>.",
          "Mais sur le lien, les trames sont adressées par MAC. Le portable a besoin de l'<b>adresse MAC</b> du routeur, et son cache est vide."
        ],
        "callout": "saut suivant 192.168.1.1, MAC = ?"
      },
      {
        "title": "« Qui a 192.168.1.1 ? »",
        "text": [
          "Le portable diffuse une <b>requête ARP</b> vers <code>ff:ff:ff:ff:ff:ff</code> : « Qui a 192.168.1.1 ? Répondez à 192.168.1.20. »",
          "Chaque appareil du lien la reçoit, Mallory comprise."
        ],
        "flows": [
          "qui a .1 ?",
          null,
          null
        ]
      },
      {
        "title": "Le propriétaire répond",
        "text": [
          "Seul le routeur possède <code>192.168.1.1</code>, donc lui seul répond, directement à Ana : une <b>réponse ARP</b> disant « 192.168.1.1 est à 58:ef:68:00:00:01 ».",
          "Mallory ignore la requête."
        ],
        "flows": [
          ".1 est à 58:ef…",
          null
        ]
      },
      {
        "title": "Mettre en cache, puis envoyer",
        "text": [
          "Le portable range le couple dans son <b>cache ARP</b>, en général pour quelques minutes, pour ne pas redemander avant chaque paquet.",
          "Désormais, chaque paquet vers internet part dans une trame adressée à la MAC du routeur."
        ],
        "takeaway": "ARP : diffuser la question, mettre en cache la réponse unicast.",
        "subs": {
          "cache": "192.168.1.1 → 58:ef:68:00:00:01"
        },
        "flows": [
          "stocke",
          "trame vers 58:ef…",
          null
        ]
      },
      {
        "title": "ARP croit n'importe qui",
        "text": [
          "ARP n'a aucune preuve de qui parle. Mallory envoie à Ana une réponse non sollicitée : « 192.168.1.1 est à 02:66:66:66:66:66 », et la répète toutes les quelques secondes.",
          "Le portable d'Ana écrase son cache. C'est l'<b>ARP spoofing</b>."
        ],
        "subs": {
          "cache": "192.168.1.1 → 02:66:66:66:66:66"
        },
        "flows": [
          ".1 est à 02:66…",
          null,
          "écrase"
        ]
      },
      {
        "title": "Mallory au milieu",
        "text": [
          "Les trames d'Ana vont maintenant à Mallory, qui les lit puis les transmet au vrai routeur, si bien que rien ne semble cassé : c'est un <b>man-in-the-middle</b>.",
          "Parades : des switches qui vérifient les réponses ARP par rapport aux baux DHCP, et le chiffrement (HTTPS, VPN) pour que ce qu'elle voit soit illisible."
        ],
        "takeaway": "ARP fait confiance à toute réponse sur le lien, donc n'importe qui dessus peut détourner votre trafic.",
        "metrics": [
          {
            "label": "Ana remarque",
            "value": "rien"
          }
        ],
        "flows": [
          "vers 02:66…",
          null,
          "relayé"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Le portable d'Ana envoie un paquet à shop.example en 203.0.113.10. De qui demande-t-il la MAC via ARP ?",
        "options": [
          "Celle de 203.0.113.10",
          "Celle de la passerelle par défaut",
          "Celle du serveur DNS",
          "La sienne"
        ],
        "why": "203.0.113.10 n'est pas dans son sous-réseau, donc la trame va au saut suivant, la passerelle. ARP ne résout que des adresses du lien local."
      },
      {
        "q": "Pourquoi Mallory peut-elle empoisonner le cache ARP d'Ana ?",
        "options": [
          "Les réponses ARP sont chiffrées avec une clé faible",
          "ARP n'a pas d'authentification : les hôtes acceptent les réponses de n'importe qui sur le lien",
          "Mallory contrôle le serveur DNS",
          "Le routeur transmet ARP vers internet"
        ],
        "why": "ARP a été conçu pour des liens de confiance. N'importe quel appareil peut revendiquer n'importe quelle adresse IP, et la plupart des hôtes mettent leur cache à jour quand on le leur dit."
      }
    ]
  },
  "longest-prefix": {
    "title": "Correspondance du plus long préfixe",
    "summary": "Un routeur de FAI a trois routes qui se chevauchent ; pour chaque paquet, il prend la plus spécifique qui correspond, et baisse le TTL du paquet de un.",
    "nodes": {
      "in": {
        "label": "Clients",
        "sub": "les paquets arrivent"
      },
      "rtr": {
        "label": "Routeur FAI",
        "sub": "examine chaque paquet"
      },
      "up": {
        "label": "Amont",
        "sub": "reste d'internet"
      },
      "ca": {
        "label": "Cœur A",
        "sub": "tout 10.x"
      },
      "br": {
        "label": "Agence B",
        "sub": "un bureau"
      },
      "r0": {
        "label": "0.0.0.0/0 → Amont",
        "sub": "route par défaut"
      },
      "r8": {
        "label": "10.0.0.0/8 → Cœur A",
        "sub": "8 bits doivent coller"
      },
      "r24": {
        "label": "10.1.2.0/24 → Agence B",
        "sub": "24 bits doivent coller"
      }
    },
    "edges": {
      "i-r": "paquet"
    },
    "steps": [
      {
        "title": "Une table aux routes qui se chevauchent",
        "text": [
          "Un routeur de FAI a une <b>table d'acheminement</b> : des blocs d'adresses et où les envoyer. Ces trois-là se chevauchent : 10.1.2.0/24 est dans 10.0.0.0/8, et /0 couvre tout.",
          "Une adresse peut donc correspondre à plusieurs lignes. Laquelle gagne ?"
        ],
        "metrics": [
          {
            "label": "Routes",
            "value": "3"
          }
        ]
      },
      {
        "title": "Paquet 1 : seule la route par défaut colle",
        "text": [
          "Un paquet pour <code>198.51.100.7</code> arrive. Il n'est pas dans 10.x, donc seule <code>0.0.0.0/0</code> correspond : la <b>route par défaut</b>, « tout le reste ».",
          "Il part vers l'Amont. Le routeur baisse aussi son TTL de 64 à 63."
        ],
        "metrics": [
          {
            "label": "Correspond",
            "value": "/0"
          }
        ],
        "flows": [
          "198.51.100.7",
          "TTL 63"
        ]
      },
      {
        "title": "Paquet 2 : /8 bat /0",
        "text": [
          "Ensuite, <code>10.9.8.7</code>. Deux lignes correspondent : /0 et 10.0.0.0/8. Le routeur prend celle au préfixe le plus long, /8, car elle en dit plus sur l'endroit où vit cette adresse.",
          "Cette règle, c'est la <b>correspondance du plus long préfixe</b> (longest-prefix match)."
        ],
        "metrics": [
          {
            "label": "Correspondent",
            "value": "/0, /8"
          },
          {
            "label": "Choisie",
            "value": "/8"
          }
        ],
        "flows": [
          "10.9.8.7",
          "TTL 63"
        ]
      },
      {
        "title": "Paquet 3 : la plus spécifique gagne",
        "text": [
          "Enfin, <code>10.1.2.50</code>. Les trois lignes correspondent. Le /24 est le <b>plus spécifique</b> : 24 bits concordent avec l'adresse.",
          "Le paquet va à l'Agence B, même si le /8 « marcherait » aussi. C'est ainsi qu'on peut découper un bureau dans un bloc plus grand."
        ],
        "takeaway": "Parmi toutes les routes qui correspondent, prenez celle au préfixe le plus long.",
        "metrics": [
          {
            "label": "Correspondent",
            "value": "/0, /8, /24"
          },
          {
            "label": "Choisie",
            "value": "/24"
          }
        ],
        "flows": [
          "10.1.2.50",
          "TTL 63"
        ]
      },
      {
        "title": "TTL : le compteur de sauts",
        "text": [
          "Chaque routeur baisse le <b>TTL</b> de un. Un paquet qui arrive avec un TTL de 1 tomberait à 0, donc le routeur le jette et envoie à l'émetteur un message ICMP « time exceeded ».",
          "Cela tue les paquets coincés dans une boucle de routage. Traceroute s'en sert exprès pour lister chaque saut."
        ],
        "takeaway": "À chaque saut : recherche du plus long préfixe, TTL − 1, transmission (ou abandon à 0).",
        "subs": {
          "rtr": "TTL 1 → 0 : jeté"
        },
        "metrics": [
          {
            "label": "Arrivé avec",
            "value": "TTL 1"
          },
          {
            "label": "Résultat",
            "value": "jeté"
          }
        ],
        "flows": [
          "TTL 1",
          "time exceeded"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Routes : 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. Où va un paquet pour 172.16.9.1 ?",
        "options": [
          "X",
          "Y",
          "Z",
          "Il est jeté"
        ],
        "why": "172.16.9.1 n'est pas dans 172.16.5.0/24, mais il est dans 172.16.0.0/12. Des deux correspondances (/0 et /12), le /12 est la plus longue."
      },
      {
        "q": "Un paquet part avec un TTL de 3. Il est pris dans une boucle de routage. Que se passe-t-il ?",
        "options": [
          "Il boucle à l'infini",
          "Après 3 routeurs, son TTL atteint 0 ; ce routeur le jette et envoie un ICMP time exceeded",
          "Le TCP de l'émetteur l'arrête",
          "Le premier routeur le jette"
        ],
        "why": "Chaque routeur retire 1 ; celui qui le fait tomber à 0 le supprime, donc les boucles ne peuvent pas garder un paquet en vie."
      }
    ]
  }
});
