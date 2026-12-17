// Français: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP vous donne une adresse",
    "summary": "Le portable d'Ana rejoint le Wi-Fi du café sans adresse ; quatre messages DHCP (Discover, Offer, Request, Ack) lui donnent une adresse IP, un masque, une passerelle et un serveur DNS pour 24 heures.",
    "nodes": {
      "ana": {
        "label": "Portable d'Ana",
        "sub": "IP : aucune (0.0.0.0)"
      },
      "srv": {
        "label": "Routeur café",
        "sub": "serveur DHCP · 192.168.50.1"
      },
      "lease": {
        "label": "Bail",
        "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 h"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Sur le Wi-Fi, mais sans adresse",
        "text": [
          "Ana rejoint le Wi-Fi du café. Son portable peut maintenant envoyer des trames, mais il n'a ni adresse IP, ni passerelle, ni serveur DNS.",
          "Il obtient tout ça par <b>DHCP</b> (Dynamic Host Configuration Protocol), en général géré par le routeur du café."
        ],
        "metrics": [
          {
            "label": "Adresse IP",
            "value": "aucune"
          },
          {
            "label": "Passerelle / DNS",
            "value": "inconnus"
          }
        ]
      },
      {
        "title": "1. Discover : « Y a-t-il un serveur DHCP ? »",
        "text": [
          "Le portable ne sait pas à qui demander, alors il diffuse un <b>DHCPDISCOVER</b> depuis 0.0.0.0 port 68 vers 255.255.255.255 port 67.",
          "Il y met son adresse MAC, pour que la réponse puisse le retrouver."
        ],
        "flows": [
          "DISCOVER"
        ],
        "callout": "de 0.0.0.0:68 vers 255.255.255.255:67"
      },
      {
        "title": "2. Offer : « Vous pouvez avoir .23 »",
        "text": [
          "Le routeur choisit une adresse libre dans son pool et envoie un <b>DHCPOFFER</b> : 192.168.50.23, masque /24, passerelle 192.168.50.1, DNS 192.168.50.1, bail de 24 heures."
        ],
        "metrics": [
          {
            "label": "Pool",
            "value": ".20 – .200"
          }
        ],
        "flows": [
          "OFFER .23"
        ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 h"
      },
      {
        "title": "3. Request : « Je la prends »",
        "text": [
          "Le portable répond par un <b>DHCPREQUEST</b> pour 192.168.50.23, toujours en broadcast.",
          "Le broadcast compte quand plusieurs serveurs DHCP ont fait une offre : ceux qui ne sont pas choisis l'entendent et remettent leur offre dans le pool."
        ],
        "flows": [
          "REQUEST .23"
        ]
      },
      {
        "title": "4. Ack : « Elle est à vous pour 24 heures »",
        "text": [
          "Le routeur enregistre le <b>bail</b> et confirme avec un DHCPACK.",
          "Le portable se configure : adresse 192.168.50.23/24, passerelle par défaut .1, DNS .1. Quatre messages, bien moins d'une seconde."
        ],
        "takeaway": "DORA : Discover, Offer, Request, Ack.",
        "subs": {
          "ana": "IP : 192.168.50.23/24"
        },
        "metrics": [
          {
            "label": "Adresse IP",
            "value": "192.168.50.23"
          },
          {
            "label": "Bail",
            "value": "24 h"
          }
        ],
        "flows": [
          "enregistre",
          "ACK"
        ]
      },
      {
        "title": "Les baux se renouvellent, ou expirent",
        "text": [
          "Une adresse est <b>louée</b>, pas possédée. Au bout de 12 heures (la moitié du bail), le portable demande directement au routeur de la prolonger : un Request, un Ack.",
          "Si Ana part et ne renouvelle jamais, le bail expire et .23 retourne dans le pool pour le client suivant."
        ],
        "takeaway": "DHCP distribue adresse, masque, passerelle et DNS, avec une durée limitée.",
        "subs": {
          "lease": "192.168.50.23 · renouvelé · encore 24 h"
        },
        "metrics": [
          {
            "label": "Renouvelle à",
            "value": "12 h (50 %)"
          }
        ],
        "flows": [
          "REQUEST (renouv.)",
          "ACK"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pourquoi le premier message DHCP est-il un broadcast ?",
        "options": [
          "Pour économiser la batterie",
          "Le portable n'a pas encore d'adresse et ne connaît pas l'adresse du serveur",
          "Les broadcasts sont chiffrés",
          "Les routeurs ne répondent qu'aux broadcasts"
        ],
        "why": "Sans configuration IP, la seule façon de joindre un serveur inconnu sur le lien est d'envoyer à tout le monde."
      },
      {
        "q": "Lequel de ces éléments DHCP ne donne-t-il généralement PAS à un portable ?",
        "options": [
          "Son adresse IP et son masque",
          "Sa passerelle par défaut",
          "Son serveur DNS",
          "Son adresse MAC"
        ],
        "why": "L'adresse MAC est intégrée à la carte réseau. DHCP fournit les réglages de niveau IP : adresse, masque, passerelle et DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT : de nombreux appareils derrière une adresse",
    "summary": "Les cinq appareils d'une famille partagent une seule adresse IPv4 publique : la box réécrit les adresses et ports source sortants, tient une table pour renvoyer les réponses, et jette ce pour quoi elle n'a pas d'entrée.",
    "nodes": {
      "ana": {
        "label": "Portable d'Ana",
        "sub": "192.168.1.20"
      },
      "fam": {
        "label": "4 autres appareils",
        "sub": "téléphones, TV, NAS .50"
      },
      "rtr": {
        "label": "Box",
        "sub": "publique 203.0.113.7"
      },
      "tbl": {
        "label": "Table NAT",
        "sub": "(vide)"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10:443"
      },
      "scan": {
        "label": "Quelqu'un dehors",
        "sub": "un inconnu qui scanne"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Cinq appareils, une adresse publique",
        "text": [
          "Une famille a cinq appareils en ligne. Son FAI lui donne une seule adresse IPv4 publique, 203.0.113.7.",
          "À l'intérieur, les appareils utilisent des <b>adresses privées</b> comme 192.168.1.20. Elles sont réutilisées dans des millions de foyers, donc internet ne les route pas."
        ],
        "metrics": [
          {
            "label": "Appareils",
            "value": "5"
          },
          {
            "label": "IPv4 publique",
            "value": "1"
          }
        ]
      },
      {
        "title": "En sortie : réécrire la source",
        "text": [
          "Le portable d'Ana envoie depuis 192.168.1.20:51000 vers la boutique. Le routeur remplace la source par la sienne : 203.0.113.7:40001.",
          "Il note le couple dans sa <b>table NAT</b>. C'est la traduction d'adresse (et de port) réseau."
        ],
        "subs": {
          "tbl": "40001 ↔ 192.168.1.20:51000"
        },
        "flows": [
          "de .20:51000",
          "note",
          "de 203.0.113.7:40001"
        ]
      },
      {
        "title": "Les réponses sont renvoyées",
        "text": [
          "La boutique répond à 203.0.113.7:40001 ; elle ne voit jamais l'adresse privée d'Ana. Le routeur cherche le port 40001 dans la table.",
          "Il réécrit la destination en 192.168.1.20:51000 et fait entrer le paquet. Pour les deux côtés, ça <b>marche</b>, tout simplement."
        ],
        "flows": [
          "vers 203.0.113.7:40001",
          "cherche",
          "vers .20:51000"
        ]
      },
      {
        "title": "Tout le monde partage l'adresse par port",
        "text": [
          "Les téléphones et la TV sortent de la même façon, chaque connexion recevant son propre port public : 40002, 40003, etc.",
          "Une adresse offre environ 64 000 ports, largement assez pour un foyer. La table garde une entrée par <b>connexion</b>."
        ],
        "subs": {
          "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311"
        },
        "metrics": [
          {
            "label": "Entrées",
            "value": "3"
          },
          {
            "label": "Ports par IP",
            "value": "~64 000"
          }
        ],
        "flows": [
          "Ana",
          "TV, téléphones",
          "tous de 203.0.113.7"
        ]
      },
      {
        "title": "Entrant non sollicité : pas d'entrée, jeté",
        "text": [
          "Un inconnu envoie un paquet à 203.0.113.7 port 22. Personne à l'intérieur n'a lancé cette conversation, donc la table n'a <b>aucune entrée</b>.",
          "Le routeur ne sait pas à quel appareil il est destiné, donc il le jette. Le NAT bloque les nouvelles connexions entrantes, par effet de bord."
        ],
        "flows": [
          "vers :22",
          "aucune entrée"
        ],
        "callout": "port 22 ? pas d'entrée → jeté"
      },
      {
        "title": "Redirection de port : une entrée fixe",
        "text": [
          "Pour joindre le NAS familial depuis l'extérieur, ils ajoutent une <b>redirection de port</b> : tout ce qui arrive sur 203.0.113.7:8080 va vers 192.168.1.50:80.",
          "Les paquets entrants vers le port 8080 ont maintenant une entrée, et passent."
        ],
        "takeaway": "Le NAT réécrit les adresses à la sortie et tient une table pour les réponses ; l'entrant a besoin d'une entrée correspondante.",
        "subs": {
          "tbl": "fixe : 8080 → 192.168.1.50:80",
          "scan": "Ana, du bureau"
        },
        "flows": [
          "vers :8080",
          "vers .50:80"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une réponse arrive à la box pour 203.0.113.7:40002. Comment la box sait-elle à quel appareil la donner ?",
        "options": [
          "Elle la diffuse à tous les appareils",
          "Elle cherche le port 40002 dans sa table NAT",
          "Le paquet transporte l'adresse privée à l'intérieur",
          "Elle demande au FAI"
        ],
        "why": "Le port public a été attribué quand l'appareil a envoyé son premier paquet ; la table le fait correspondre à l'adresse et au port privés."
      },
      {
        "q": "Pourquoi un inconnu sur internet ne peut-il pas ouvrir une connexion vers un portable derrière un NAT (sans redirection de port) ?",
        "options": [
          "Les adresses privées sont chiffrées",
          "Le routeur n'a aucune entrée pour une connexion entrante que personne à l'intérieur n'a lancée",
          "Les portables refusent toutes les connexions",
          "Le FAI bloque le port 22 partout"
        ],
        "why": "Les entrées NAT sont créées par le trafic sortant. Un nouveau paquet entrant ne correspond à rien, donc le routeur ne peut pas le livrer."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, et pourquoi vous ne joignez pas votre serveur maison",
    "summary": "La redirection de port d'Ana vers sa caméra ne sert à rien car son FAI ajoute un second NAT ; STUN et le hole punching permettent quand même à la caméra et à son téléphone de se connecter directement.",
    "nodes": {
      "cam": {
        "label": "Caméra maison",
        "sub": "192.168.1.50"
      },
      "home": {
        "label": "Box",
        "sub": "WAN 100.64.12.34"
      },
      "cg": {
        "label": "CGNAT du FAI",
        "sub": "publique 203.0.113.7"
      },
      "ana": {
        "label": "Tél. d'Ana",
        "sub": "au bureau, 4G"
      },
      "stun": {
        "label": "Serveur STUN",
        "sub": "dit ce qu'il voit"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "La redirection de port qui ne fait rien",
        "text": [
          "Ana a configuré une <b>redirection de port</b> sur sa box : port 8080 → la caméra. Du bureau, son téléphone essaie de se connecter à l'adresse de chez elle.",
          "Rien ne répond. La règle de la box est correcte, alors où le paquet meurt-il ?"
        ],
        "metrics": [
          {
            "label": "Caméra joignable",
            "value": "non"
          }
        ],
        "flows": [
          "connexion ?"
        ]
      },
      {
        "title": "L'adresse « publique » de votre box ne l'est pas",
        "text": [
          "L'adresse extérieure de la box est 100.64.12.34. Elle est dans 100.64.0.0/10, un bloc réservé à l'usage interne des FAI.",
          "Le FAI n'a plus d'adresses IPv4, donc il place des milliers de foyers derrière un second NAT à lui : le <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [
          {
            "label": "Foyers par IP publique",
            "value": "des dizaines"
          }
        ],
        "callout": "100.64.12.34 : espace partagé, non routable"
      },
      {
        "title": "L'entrant meurt au premier NAT",
        "text": [
          "Le paquet du téléphone atteint l'adresse publique du CGNAT. Celui-ci n'a aucune entrée pour lui, et Ana ne peut pas en ajouter : c'est le FAI qui possède cet équipement.",
          "Le paquet est jeté un NAT avant que sa box ne le voie. Sa redirection se trouve <b>une couche trop loin</b>."
        ],
        "flows": [
          "vers 203.0.113.7:8080"
        ],
        "callout": "pas d'entrée → jeté"
      },
      {
        "title": "Le sortant marche toujours, à travers les deux NAT",
        "text": [
          "Sortir ne pose pas de problème. Quand la caméra envoie un paquet, chaque NAT ajoute une entrée : 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Les réponses vers <b>cette</b> adresse et ce port publics reviennent. L'astuce est de partir de l'intérieur."
        ],
        "subs": {
          "cg": "203.0.113.7:62001 → maison"
        },
        "flows": [
          "de :5000",
          "de :41000"
        ]
      },
      {
        "title": "STUN : « à quoi je ressemble de l'extérieur ? »",
        "text": [
          "La caméra demande à un serveur <b>STUN</b> sur internet : « sous quelle adresse et quel port me vois-tu ? » Réponse : 203.0.113.7:62001.",
          "Le téléphone fait de même à travers le NAT de son opérateur. Le serveur de l'app de la caméra donne à chaque côté l'adresse et le port publics de l'autre."
        ],
        "flows": [
          "qui suis-je ?",
          "203.0.113.7:62001",
          "qui suis-je ?"
        ]
      },
      {
        "title": "Hole punching : les deux envoient en même temps",
        "text": [
          "Caméra et téléphone s'envoient maintenant des paquets vers l'adresse publique de l'autre <b>au même moment</b>. Chaque paquet sortant ouvre une entrée dans son propre NAT.",
          "Quand le paquet de l'autre côté arrive, il correspond et entre : une connexion directe. Si les NAT sont trop stricts, les apps se rabattent sur un serveur relais (TURN)."
        ],
        "takeaway": "Derrière un CGNAT, personne ne peut appeler de l'extérieur ; les deux côtés appellent vers l'extérieur en même temps.",
        "metrics": [
          {
            "label": "Caméra joignable",
            "value": "oui, en direct"
          }
        ],
        "flows": [
          "punch",
          null,
          "vidéo",
          "punch"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Votre box affiche 100.72.5.9 comme adresse WAN. Qu'est-ce que ça vous apprend ?",
        "options": [
          "Vous avez une adresse IPv4 publique",
          "Votre FAI utilise du CGNAT : vous êtes derrière un second NAT",
          "Votre box est mal configurée",
          "Vous êtes en IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) est un espace d'adresses partagé pour le carrier-grade NAT, donc le FAI traduit encore avant internet."
      },
      {
        "q": "Pourquoi le hole punching demande-t-il que les deux côtés envoient à peu près en même temps ?",
        "options": [
          "Pour doubler la vitesse",
          "Le paquet sortant de chaque côté crée l'entrée NAT qui laisse entrer le paquet de l'autre",
          "Les serveurs STUN ne répondent qu'aux paires",
          "Pour chiffrer la connexion"
        ],
        "why": "Les NAT n'acceptent que les paquets entrants qui correspondent à une entrée créée par le trafic sortant, donc chaque côté doit envoyer d'abord pour ouvrir sa propre porte."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6 : pourquoi, et ce qui change",
    "summary": "Un FAI donne à un foyer un /56 en IPv6 ; chaque appareil configure sa propre adresse globale avec SLAAC, le NAT disparaît, et le firewall de la box doit toujours bloquer le trafic non invité.",
    "nodes": {
      "isp": {
        "label": "FAI",
        "sub": "distribue des /56"
      },
      "rtr": {
        "label": "Box",
        "sub": "attend un préfixe"
      },
      "ana": {
        "label": "Portable d'Ana",
        "sub": "pas encore d'IPv6"
      },
      "srv": {
        "label": "shop.example",
        "sub": "2001:db8:5::10"
      },
      "scan": {
        "label": "Inconnu",
        "sub": "essaie d'entrer"
      }
    },
    "edges": {
      "i-r": "préfixe"
    },
    "steps": [
      {
        "title": "IPv4 est épuisé",
        "text": [
          "IPv4 a des adresses de 32 bits, environ 4,3 milliards, et les registres régionaux ont distribué leurs derniers blocs libres entre 2011 et 2019. NAT et CGNAT sont les rustines.",
          "<b>IPv6</b> utilise des adresses de 128 bits : environ 3,4 × 10³⁸, assez pour ne plus jamais rationner."
        ],
        "metrics": [
          {
            "label": "IPv4",
            "value": "2³² ≈ 4,3 × 10⁹"
          },
          {
            "label": "IPv6",
            "value": "2¹²⁸ ≈ 3,4 × 10³⁸"
          }
        ]
      },
      {
        "title": "Le FAI donne au foyer un /56",
        "text": [
          "Au lieu d'une adresse, le FAI délègue tout un bloc à la box : <code>2001:db8:4a00:1200::/56</code>.",
          "La box peut le découper en 256 <b>sous-réseaux /64</b>, un par réseau de la maison. Chaque /64 a à lui seul 2⁶⁴ adresses."
        ],
        "subs": {
          "rtr": "2001:db8:4a00:1200::/56"
        },
        "metrics": [
          {
            "label": "Sous-réseaux du foyer",
            "value": "256 × /64"
          }
        ],
        "flows": [
          "/56"
        ]
      },
      {
        "title": "SLAAC : les appareils se configurent seuls",
        "text": [
          "La box annonce « ce lien est <code>2001:db8:4a00:1201::/64</code> » dans un router advertisement. Le portable d'Ana ajoute son propre identifiant d'interface de 64 bits, en général aléatoire.",
          "C'est <b>SLAAC</b> (autoconfiguration d'adresse sans état) : pas besoin de serveur DHCP."
        ],
        "subs": {
          "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14"
        },
        "flows": [
          "préfixe …:1201::/64"
        ]
      },
      {
        "title": "Chaque appareil a une adresse globale",
        "text": [
          "L'adresse du portable est <b>globale</b> : la boutique voit exactement cette adresse, et les réponses reviennent directement. Pas de traduction, pas de table NAT.",
          "Deux appareils peuvent se connecter directement, sans STUN ni astuce de hole punching."
        ],
        "metrics": [
          {
            "label": "NAT",
            "value": "aucun"
          }
        ],
        "flows": [
          "de …:7b14",
          "même adresse",
          "réponse"
        ]
      },
      {
        "title": "Mais il vous faut toujours un firewall",
        "text": [
          "Sans NAT, rien n'empêche un inconnu d'envoyer à l'adresse du portable. Les box font donc tourner un <b>firewall stateful</b> : les réponses aux connexions ouvertes de l'intérieur passent, les nouvelles connexions entrantes sont bloquées par défaut."
        ],
        "takeaway": "Le NAT n'a jamais été une fonction de sécurité ; le firewall, si.",
        "subs": {
          "rtr": "firewall : entrant bloqué"
        },
        "flows": [
          "vers …:7b14"
        ],
        "callout": "ne répond à rien → bloqué"
      },
      {
        "title": "Dual stack : les deux à la fois",
        "text": [
          "La transition est progressive. La plupart des appareils tournent en <b>dual stack</b> : une adresse IPv4 et une adresse IPv6 côte à côte.",
          "DNS renvoie les deux (enregistrements A et AAAA), et l'appareil préfère IPv6 quand ça marche. Aujourd'hui, une grande part du trafic vers les gros sites, près de la moitié, passe déjà par IPv6."
        ],
        "takeaway": "IPv6 : des adresses immenses, l'autoconfiguration, pas de NAT ; gardez le firewall ; faites tourner les deux pour l'instant.",
        "subs": {
          "rtr": "IPv6 /56 + NAT IPv4",
          "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20"
        },
        "flows": [
          "IPv6",
          "IPv4 (NAT)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un foyer reçoit un préfixe IPv6 /56. Combien de sous-réseaux /64 peut-il créer ?",
        "options": [
          "8",
          "56",
          "256",
          "65 536"
        ],
        "why": "De /56 à /64, il y a 8 bits de plus : 2⁸ = 256 sous-réseaux."
      },
      {
        "q": "En IPv6 sans NAT, qu'est-ce qui empêche des inconnus de se connecter à votre portable ?",
        "options": [
          "Rien ; les adresses IPv6 sont secrètes",
          "Le firewall stateful de la box, qui bloque par défaut les nouvelles connexions entrantes",
          "SLAAC les rejette",
          "Les adresses IPv6 sont trop longues à scanner, donc aucune protection n'est nécessaire"
        ],
        "why": "Chaque appareil est joignable en principe ; c'est un firewall qui n'autorise que les réponses aux connexions sortantes qui tient le trafic non invité dehors."
      }
    ]
  }
});
