// Français: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "Tunnels VPN : un paquet dans un paquet",
    "summary": "Ana accède au wiki du bureau depuis un café : son portable emballe chaque paquet, chiffré, dans un paquet UDP vers le serveur VPN du bureau, qui le déballe à l'intérieur.",
    "nodes": {
      "ana": {
        "label": "Portable d'Ana",
        "sub": "IP tunnel 10.0.200.5"
      },
      "cafe": {
        "label": "Wi-Fi du café",
        "sub": "et internet"
      },
      "vpn": {
        "label": "Serveur VPN",
        "sub": "203.0.113.30"
      },
      "wiki": {
        "label": "Wiki du bureau",
        "sub": "10.0.3.20"
      },
      "video": {
        "label": "video.example",
        "sub": "site public"
      }
    },
    "edges": {
      "a-c": "vers 10.0.3.20",
      "v-w": "paquet interne"
    },
    "groups": {
      "office": "Réseau du bureau 10.0.0.0/16"
    },
    "steps": [
      {
        "title": "Une adresse privée depuis un café public",
        "text": [
          "Ana travaille depuis un café et a besoin du wiki du bureau en 10.0.3.20. C'est une <b>adresse privée</b> : elle n'a de sens qu'à l'intérieur du réseau du bureau.",
          "Envoyé tel quel, le paquet ne va nulle part : aucun routeur d'internet ne transporte de trafic pour des adresses 10.x."
        ],
        "flows": [
          "→ 10.0.3.20"
        ],
        "callout": "café : pas de route vers 10.0.0.0/16, jeté"
      },
      {
        "title": "L'emballer : chiffrer, puis mettre dans un paquet UDP",
        "text": [
          "Le VPN du portable, ici WireGuard, prend le paquet entier, le chiffre, et le place comme charge utile d'un nouveau paquet UDP vers le serveur VPN, 203.0.113.30 port 51820.",
          "C'est un <b>tunnel</b> : un paquet dans un paquet. L'emballage coûte 60 octets par paquet en IPv4."
        ],
        "labels": {
          "a-c": "UDP 51820"
        },
        "metrics": [
          {
            "label": "Surcoût",
            "value": "+60 octets"
          }
        ],
        "flows": [
          "emballé",
          "emballé"
        ],
        "callout": "externe : → 203.0.113.30 UDP · interne : chiffré"
      },
      {
        "title": "Ce que le café peut voir",
        "text": [
          "Le réseau du café ne voit que l'en-tête externe : de l'UDP d'Ana vers un serveur. Ni l'adresse du wiki, ni les pages, ni même que c'est un wiki.",
          "Il voit quand même les <b>métadonnées</b> : quand Ana envoie, combien, et quel serveur VPN elle utilise."
        ],
        "flows": [
          "████",
          "████"
        ],
        "callout": "le café voit : UDP → 203.0.113.30 · 1 480 octets · ████"
      },
      {
        "title": "Déballer à l'intérieur, répondre par le même chemin",
        "text": [
          "Le serveur VPN vérifie que le paquet vient de la clé d'Ana, le déchiffre, et transmet le paquet interne, 10.0.200.5 → 10.0.3.20, sur le réseau du bureau.",
          "Pour le wiki, Ana ressemble à n'importe quelle machine du bureau. Sa réponse est à nouveau <b>encapsulée</b> au retour."
        ],
        "flows": [
          "GET /wiki",
          "page",
          "emballé",
          "emballé"
        ]
      },
      {
        "title": "Tout fait un détour par le bureau",
        "text": [
          "Avec un tunnel complet, même la vidéo d'Ana passe par café → bureau → site vidéo → bureau → café. Ce <b>détour</b> (hairpin) ajoute le trajet jusqu'au bureau dans les deux sens.",
          "Un split tunnel n'envoie que 10.0.0.0/16 dans le VPN et laisse le reste passer en direct. C'est plus rapide, mais le bureau ne voit et ne filtre plus ce trafic."
        ],
        "takeaway": "Un VPN emballe chaque paquet, chiffré, dans un autre paquet vers un seul serveur ; les gens de l'extérieur ne voient que l'emballage.",
        "metrics": [
          {
            "label": "Direct",
            "value": "20 ms"
          },
          {
            "label": "Via le bureau",
            "value": "65 ms"
          }
        ],
        "flows": [
          "vidéo",
          "vidéo",
          "vidéo"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ben utilise un VPN en tunnel complet depuis un hôtel. Qu'est-ce que le réseau de l'hôtel peut encore apprendre ?",
        "options": [
          "Les sites web qu'il visite",
          "L'adresse du serveur VPN et la quantité de données qu'il envoie",
          "Ses mots de passe",
          "Absolument rien"
        ],
        "why": "L'en-tête externe doit être lisible pour être livré, donc l'adresse du serveur VPN, les horaires et les tailles sont visibles ; les paquets internes sont chiffrés."
      },
      {
        "q": "Pourquoi est-ce le serveur VPN, et non le portable, qui place le paquet d'Ana sur le réseau du bureau ?",
        "options": [
          "Parce qu'il se trouve à l'intérieur du réseau du bureau, où les adresses 10.x sont joignables",
          "Parce qu'UDP ne peut faire qu'un seul saut",
          "Parce que le café bloque TCP",
          "Parce que le wiki n'accepte que des paquets chiffrés"
        ],
        "why": "Les adresses privées 10.x ne sont joignables que de l'intérieur. Le tunnel porte le paquet jusqu'à une machine qui est à l'intérieur, qui le déballe et le transmet."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnets : des VPN maillés",
    "summary": "Le portable d'Ana, son NAS maison derrière un carrier-grade NAT et son téléphone en 4G rejoignent un même réseau privé : un serveur de coordination distribue les clés, et les appareils se connectent directement, ou via un relais quand il le faut.",
    "nodes": {
      "coord": {
        "label": "Serveur de coordination",
        "sub": "clés et adresses"
      },
      "laptop": {
        "label": "Portable d'Ana",
        "sub": "100.64.0.1 · café"
      },
      "nas": {
        "label": "NAS maison",
        "sub": "100.64.0.2 · CGNAT"
      },
      "phone": {
        "label": "Tél. d'Ana",
        "sub": "100.64.0.3 · en 4G"
      },
      "relay": {
        "label": "Relais",
        "sub": "ne peut pas lire"
      }
    },
    "edges": {
      "c-l": "clés",
      "c-n": "clés",
      "l-n": "UDP direct",
      "p-r": "chiffré",
      "r-n": "chiffré"
    },
    "steps": [
      {
        "title": "Un serveur distribue des clés, pas du trafic",
        "text": [
          "Ana installe le même client sur trois appareils. Chacun se connecte à un <b>serveur de coordination</b>, qui lui donne une adresse privée comme 100.64.0.2 et les clés publiques des autres.",
          "C'est tout ce qu'il fait. Il ne transporte jamais les données lui-même."
        ],
        "metrics": [
          {
            "label": "Appareils",
            "value": "3"
          }
        ],
        "flows": [
          "clés",
          "clés",
          "clés"
        ]
      },
      {
        "title": "Apprendre son adresse extérieure",
        "text": [
          "Le NAS est derrière deux couches de NAT : sa box et le <b>CGNAT</b> du fournisseur. Personne à l'extérieur ne peut ouvrir de connexion vers lui.",
          "Chaque appareil demande donc à un serveur STUN « sous quelle adresse me vois-tu ? » et signale ce point d'accès au serveur de coordination, qui le partage avec les autres."
        ],
        "labels": {
          "c-l": "endpoints",
          "c-n": "endpoints"
        },
        "flows": [
          "mon endpoint",
          "NAS en 203.0.113.50:62001"
        ],
        "callout": "vu de l'extérieur comme 203.0.113.50:62001"
      },
      {
        "title": "Hole punching : les deux frappent en même temps",
        "text": [
          "Le portable et le NAS s'envoient des paquets UDP vers l'endpoint de l'autre au même moment. Chaque NAT voit un paquet sortant et laisse donc entrer la réponse correspondante.",
          "Ce <b>hole punching</b> ouvre un chemin direct. Aucun port n'a été ouvert à la main."
        ],
        "metrics": [
          {
            "label": "Chemin",
            "value": "direct"
          },
          {
            "label": "Aller-retour",
            "value": "12 ms"
          }
        ],
        "flows": [
          "toc",
          "toc",
          "salut"
        ]
      },
      {
        "title": "Les noms marchent, et seuls les bouts peuvent lire",
        "text": [
          "Ana ouvre <code>http://nas</code>. Le client résout les noms à l'intérieur du tailnet, donc « nas » veut dire 100.64.0.2 où qu'elle soit.",
          "Les paquets sont chiffrés avec WireGuard <b>de bout en bout</b>, du portable au NAS. Le serveur de coordination ne les voit jamais, et ne pourrait pas les lire s'il les voyait."
        ],
        "labels": {
          "l-n": "WireGuard"
        },
        "flows": [
          "GET /photos",
          "photos"
        ],
        "callout": "voit les clés et les endpoints, jamais vos fichiers"
      },
      {
        "title": "Quand le punching échoue, on relaie",
        "text": [
          "Le réseau 4G du téléphone donne un port extérieur différent à chaque nouvelle destination, donc les « toc » ne tombent jamais en face et le trou ne peut pas être percé.",
          "Le client se rabat sur un <b>relais</b>. Il transmet les paquets toujours chiffrés : plus lent, mais ça marche toujours."
        ],
        "takeaway": "Un tailnet : des clés centralisées, des chemins chiffrés directs à travers le NAT, un relais seulement si nécessaire.",
        "metrics": [
          {
            "label": "Direct",
            "value": "12 ms"
          },
          {
            "label": "Via relais",
            "value": "45 ms"
          }
        ],
        "flows": [
          "scellé",
          "scellé"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dans un tailnet, Ben copie un fichier de 2 GB de son portable vers son NAS. Par où passent les données du fichier ?",
        "options": [
          "Par le serveur de coordination",
          "Directement entre les deux appareils, ou par un relais si la traversée du NAT échoue",
          "Par le CGNAT du fournisseur, déchiffrées",
          "Par un serveur STUN"
        ],
        "why": "Le serveur de coordination n'échange que des clés et des endpoints. Les données vont de pair à pair, chiffrées, avec en secours un relais qui ne peut pas les lire."
      },
      {
        "q": "Pourquoi les deux pairs envoient-ils des paquets en même temps pendant le hole punching ?",
        "options": [
          "Pour doubler la bande passante",
          "Parce que chaque NAT ne laisse entrer que les réponses à du trafic d'abord sorti",
          "Pour embrouiller les attaquants",
          "Parce qu'UDP a besoin d'un three-way handshake"
        ],
        "why": "Un NAT jette les paquets entrants non sollicités. Envoyer d'abord vers l'extérieur fait ressembler le paquet de l'autre côté à une réponse, donc il est accepté."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxies",
    "summary": "Un bureau de 200 personnes fait passer son trafic web par un seul proxy qui met en cache, filtre, fait passer HTTPS en tunnel avec CONNECT, et ne peut lire HTTPS que si chaque portable fait confiance à la CA du bureau.",
    "nodes": {
      "staff": {
        "label": "Personnel",
        "sub": "200 personnes"
      },
      "proxy": {
        "label": "Forward proxy",
        "sub": "agit pour le personnel"
      },
      "news": {
        "label": "news.example",
        "sub": "HTTP simple"
      },
      "shop": {
        "label": "shop.example",
        "sub": "HTTPS"
      },
      "games": {
        "label": "games.example",
        "sub": "bloqué par la politique"
      },
      "ca": {
        "label": "CA du bureau",
        "sub": "installée partout"
      },
      "git": {
        "label": "git.example",
        "sub": "SSH sur le port 22"
      }
    },
    "edges": {
      "s-p": "trafic web",
      "p-n": "GET",
      "p-s": "tunnel TCP",
      "p-g": "bloqué",
      "ca-p": "signe de faux certs",
      "p-t": "SOCKS5"
    },
    "steps": [
      {
        "title": "Une machine va chercher pour tout le monde",
        "text": [
          "Chaque navigateur du bureau est réglé pour envoyer ses requêtes à un seul <b>forward proxy</b>. Le proxy récupère la page et la renvoie.",
          "Il agit pour les clients : news.example voit l'adresse du proxy, jamais les 200 personnes derrière."
        ],
        "metrics": [
          {
            "label": "Personnel",
            "value": "200"
          },
          {
            "label": "Adresses vues par les sites",
            "value": "1"
          }
        ],
        "flows": [
          "GET news",
          "GET",
          "page",
          "page"
        ]
      },
      {
        "title": "Cache : télécharger une fois, servir 200 fois",
        "text": [
          "Lundi matin, les 200 portables veulent la même mise à jour de 80 MB. Le proxy la télécharge une fois et en garde une copie : un <b>cache</b>.",
          "Les 199 autres requêtes sont servies depuis le bureau, vite, sans toucher au lien internet."
        ],
        "subs": {
          "proxy": "cache : update.bin"
        },
        "metrics": [
          {
            "label": "Trafic internet",
            "value": "80 MB, pas 16 GB"
          }
        ],
        "flows": [
          "80 MB, une fois",
          "du cache"
        ]
      },
      {
        "title": "Filtrer : certains sites sont interdits",
        "text": [
          "La politique du bureau bloque les sites de jeux. Une requête pour games.example ne quitte jamais le bâtiment ; le proxy répond lui-même <b>403 Forbidden</b>.",
          "Il peut aussi journaliser qui a demandé quoi, ce qui explique en partie pourquoi les entreprises en font tourner un."
        ],
        "subs": {
          "proxy": "filtre + cache"
        },
        "flows": [
          "GET games",
          "403"
        ]
      },
      {
        "title": "HTTPS : CONNECT ouvre un tunnel aveugle",
        "text": [
          "Pour https://shop.example, le navigateur envoie <code>CONNECT shop.example:443</code>. Le proxy ouvre une connexion TCP et, à partir de là, se contente de copier les octets dans les deux sens.",
          "TLS tourne à l'intérieur de ce <b>tunnel</b>, de bout en bout. Le proxy connaît le nom d'hôte, mais pas les pages, le panier ni le mot de passe."
        ],
        "flows": [
          "CONNECT :443",
          "TCP ouvert",
          "octets TLS",
          "octets TLS"
        ],
        "callout": "voit : shop.example:443 · pas : /cart, mots de passe"
      },
      {
        "title": "Lire HTTPS exige la CA du bureau",
        "text": [
          "Pour inspecter HTTPS, le proxy doit terminer TLS lui-même et montrer au portable un certificat pour shop.example qu'il a fabriqué.",
          "Ça ne marche que parce que l'IT a installé une <b>CA du bureau</b> sur chaque portable, donc le faux est accepté. Les apps qui épinglent leurs certificats le refusent."
        ],
        "subs": {
          "proxy": "lit HTTPS"
        },
        "labels": {
          "p-s": "second TLS"
        },
        "flows": [
          "cert pour shop",
          "TLS vers proxy",
          "nouveau TLS"
        ],
        "callout": "émetteur du certificat : CA du bureau"
      },
      {
        "title": "SOCKS : un proxy pour n'importe quel TCP",
        "text": [
          "Les proxies HTTP comprennent les requêtes web. Un proxy <b>SOCKS5</b> travaille un niveau plus bas : le client donne un hôte et un port, et SOCKS y relaie n'importe quelle connexion TCP.",
          "Ainsi, le <code>git push</code> de Ben en SSH vers git.example sur le port 22 peut utiliser la même sortie."
        ],
        "takeaway": "Un forward proxy agit pour les clients : il met en cache, filtre et fait des tunnels, et ne voit l'intérieur d'HTTPS que si vous faites confiance à sa CA.",
        "subs": {
          "proxy": "agit pour le personnel"
        },
        "labels": {
          "s-p": "SOCKS5",
          "p-s": "tunnel TCP"
        },
        "flows": [
          "SOCKS5 : git.example:22",
          "octets SSH"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Via un proxy de bureau utilisant CONNECT (sans interception TLS), que peut journaliser le proxy quand Ana visite https://bank.example/accounts ?",
        "options": [
          "L'URL complète /accounts",
          "Seulement qu'elle s'est connectée à bank.example sur le port 443, et le volume de données échangé",
          "Le solde de son compte",
          "Rien, pas même le nom d'hôte"
        ],
        "why": "CONNECT donne l'hôte et le port, puis TLS cache tout ce qui passe dans le tunnel : chemin, headers et contenu."
      },
      {
        "q": "Le proxy d'une entreprise lit le trafic HTTPS des employés sans alerte du navigateur. Qu'est-ce qui doit être vrai ?",
        "options": [
          "Le proxy a les clés privées des sites",
          "La CA de l'entreprise est reconnue comme fiable sur les portables",
          "Les sites utilisent HTTP/1.1",
          "Le proxy utilise SOCKS5"
        ],
        "why": "Le proxy fabrique des certificats à la volée ; les navigateurs ne les acceptent que parce que la CA de l'entreprise a été installée comme fiable."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxies",
    "summary": "shop.example fait tourner une app web, une API et une app d'admin derrière une seule adresse publique : un reverse proxy termine TLS, route selon l'hôte et le chemin, met en cache, limite le débit et dit aux apps qui est vraiment le client.",
    "nodes": {
      "ana": {
        "label": "Navigateur d'Ana",
        "sub": "198.51.100.7"
      },
      "mallory": {
        "label": "Mallory",
        "sub": "900 requêtes/s",
        "tag": "attaquante"
      },
      "rp": {
        "label": "Reverse proxy",
        "sub": "203.0.113.10"
      },
      "web": {
        "label": "App web",
        "sub": "10.0.1.11"
      },
      "api": {
        "label": "Service API",
        "sub": "10.0.1.12"
      },
      "admin": {
        "label": "App d'admin",
        "sub": "10.0.1.13"
      }
    },
    "edges": {
      "a-r": "HTTPS",
      "m-r": "flood",
      "r-w": "/",
      "r-a": "/api",
      "r-d": "admin.shop.example"
    },
    "steps": [
      {
        "title": "Une adresse publique, de nombreuses apps",
        "text": [
          "shop.example, ce sont trois apps sur des adresses privées 10.0.1.x. Internet n'en voit qu'une : 203.0.113.10, un <b>reverse proxy</b>.",
          "Un forward proxy agit pour les clients ; celui-ci agit pour les serveurs. Ana lui parle et n'apprend jamais ce qu'il y a derrière."
        ],
        "metrics": [
          {
            "label": "IP publiques",
            "value": "1"
          },
          {
            "label": "Apps derrière",
            "value": "3"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "TLS se termine au proxy",
        "text": [
          "Le certificat et la clé privée de shop.example sont sur le proxy. Il fait le handshake TLS avec Ana et déchiffre la requête : il <b>termine TLS</b>.",
          "Les apps n'ont plus à gérer chacune leurs certificats ; à l'intérieur, le proxy peut parler HTTP simple ou ouvrir une nouvelle connexion TLS."
        ],
        "flows": [
          "TLS hello",
          "certificat"
        ],
        "callout": "cert : shop.example, *.shop.example"
      },
      {
        "title": "Router selon l'hôte et le chemin",
        "text": [
          "Le proxy peut maintenant lire la requête, donc il choisit l'app. <code>/api/cart</code> va à l'API, tout le reste sous <code>/</code> à l'app web.",
          "Les requêtes avec <b>Host</b>: admin.shop.example vont à l'app d'admin, et seulement depuis des adresses du bureau."
        ],
        "flows": [
          "GET /",
          "GET /api/cart",
          "Host: admin"
        ]
      },
      {
        "title": "Cache, compression, limite de débit",
        "text": [
          "Le proxy sert le logo depuis son cache et compresse les pages en gzip, de 120 KB à 30 KB. Et il impose une <b>limite de débit</b> de 50 requêtes par seconde par adresse.",
          "Mallory en envoie 900 par seconde. Au-delà de la limite, elle reçoit <code>429 Too Many Requests</code> et les apps ne voient jamais son trafic."
        ],
        "metrics": [
          {
            "label": "Taille de page",
            "value": "120 → 30 KB"
          },
          {
            "label": "Limite",
            "value": "50 / s par IP"
          }
        ],
        "flows": [
          "logo (cache)",
          "flood",
          "429"
        ]
      },
      {
        "title": "Dire à l'app qui est le client",
        "text": [
          "Chaque requête atteint maintenant l'API depuis l'adresse du proxy, donc l'app journaliserait le proxy, pas Ana. Le proxy ajoute <b>X-Forwarded-For</b> : 198.51.100.7 (ou le header standard <code>Forwarded</code>).",
          "Le même équipement peut répartir les requêtes sur de nombreuses copies de chaque app : voyez <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Répartir la charge</a> dans System Design."
        ],
        "takeaway": "Un reverse proxy agit pour les serveurs : une adresse, TLS, routage, cache et limites au même endroit.",
        "flows": [
          "GET /api/cart",
          "+ X-Forwarded-For"
        ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Une app derrière un reverse proxy journalise chaque visiteur comme 10.0.0.2. Quel est le remède habituel ?",
        "options": [
          "Donner à chaque app sa propre IP publique",
          "Lire l'adresse du client dans le header X-Forwarded-For (ou Forwarded) qu'ajoute le proxy",
          "Désactiver TLS sur le proxy",
          "Utiliser plutôt un forward proxy"
        ],
        "why": "La connexion TCP de l'app vient du proxy. Le proxy inscrit la vraie adresse du client dans un header auquel l'app peut se fier, tant que seul le proxy peut joindre l'app."
      },
      {
        "q": "Quelle tâche revient à un reverse proxy, et non à un forward proxy ?",
        "options": [
          "Empêcher les employés d'aller sur des sites de jeux",
          "Router /api vers un service et / vers un autre",
          "Mettre en cache les mises à jour logicielles d'un bureau",
          "Cacher quels sites web visite un portable"
        ],
        "why": "Un reverse proxy se place devant les serveurs et décide lequel traite une requête. Les autres sont des tâches côté client."
      }
    ]
  }
});
