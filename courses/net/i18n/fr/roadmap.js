// Français: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Départ",
      "phase": "Départ",
      "intro": [
        "Un réseau transporte de petits paquets entre des programmes. Chaque trajet, même ouvrir une seule page web, repose sur les mêmes quelques idées empilées en couches.",
        "• Chaque couche règle un problème et ajoute son propre en-tête.",
        "• Le cours part du bas : liens, switches, IP, routage, transport, puis les applications au-dessus."
      ]
    },
    "step-1": {
      "title": "Liens",
      "phase": "Liens et LAN",
      "intro": [
        "Un lien relie deux voisins : un câble ou les ondes. Il doit marquer où chaque trame commence et finit, et repérer les bits arrivés abîmés.",
        "• Les appareils d'un lien sont nommés par des adresses MAC.",
        "• Le Wi-Fi partage les ondes, donc les appareils parlent chacun leur tour."
      ]
    },
    "step-2": {
      "title": "Switches",
      "phase": "Liens et LAN",
      "intro": [
        "Un switch relie de nombreux liens en un seul réseau local et n'envoie chaque trame que là où elle doit aller.",
        "• Il apprend où sont les appareils en observant le trafic.",
        "• Les VLAN découpent un switch en réseaux séparés ; le spanning tree empêche les boucles."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Interconnexion",
      "intro": [
        "IP relie des réseaux différents en un seul internet. Chaque appareil reçoit une adresse, et chaque routeur choisit le prochain saut dans une table.",
        "• Les adresses vont par blocs (sous-réseaux) notés comme 192.168.1.0/24.",
        "• ARP trouve l'adresse MAC derrière une adresse IP sur le lien local."
      ]
    },
    "step-4": {
      "title": "Routage",
      "phase": "Interconnexion",
      "intro": [
        "Les routeurs construisent leurs tables en se parlant. Dans un même réseau, ils cherchent les plus courts chemins ; entre réseaux, BGP décide selon des politiques.",
        "• Le vecteur de distance partage des routes avec les voisins ; l'état de lien partage toute la carte.",
        "• Une mauvaise annonce BGP peut attirer le trafic d'autres réseaux au mauvais endroit."
      ]
    },
    "step-5": {
      "title": "Rejoindre un réseau",
      "phase": "Interconnexion",
      "intro": [
        "Un nouvel appareil a besoin d'une adresse, d'un routeur et d'un serveur DNS. DHCP les distribue, et le NAT permet à toute une maison de partager une seule adresse publique.",
        "• Beaucoup de FAI ajoutent un second NAT (CGNAT) : on ne peut plus vous joindre depuis l'extérieur.",
        "• IPv6 a assez d'adresses pour rendre le NAT inutile."
      ]
    },
    "step-6": {
      "title": "Transport",
      "phase": "De bout en bout",
      "intro": [
        "IP livre les paquets entre machines ; les protocoles de transport les livrent entre programmes, grâce aux ports.",
        "• UDP envoie et oublie : rapide, mais rien n'est garanti.",
        "• TCP ouvre d'abord une connexion, puis livre chaque octet dans l'ordre."
      ]
    },
    "step-7": {
      "title": "Livraison fiable",
      "phase": "De bout en bout",
      "intro": [
        "Des paquets se perdent ou arrivent dans le désordre. TCP numérote chaque octet, attend les accusés de réception et renvoie ce qui manque.",
        "• Une fenêtre glissante garde de nombreux paquets en vol.",
        "• Le contrôle de flux empêche un émetteur rapide de noyer un récepteur lent."
      ]
    },
    "step-8": {
      "title": "Congestion",
      "phase": "De bout en bout",
      "intro": [
        "Quand trop d'émetteurs partagent un lien, les files se remplissent et des paquets sont perdus. Les émetteurs TCP ralentissent d'eux-mêmes pour garder le réseau utilisable.",
        "• Slow start, puis on ajoute un peu et on divise par deux à chaque perte (AIMD).",
        "• De grosses files ajoutent du délai sans ajouter de débit (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Nommage",
      "phase": "Applications",
      "intro": [
        "Les gens utilisent des noms ; les paquets ont besoin d'adresses. DNS passe de l'un à l'autre via une chaîne de serveurs, et met les réponses en cache.",
        "• Chaque réponse porte un TTL : la durée pendant laquelle on peut la garder en cache.",
        "• On peut falsifier des réponses ; DNSSEC les signe."
      ]
    },
    "step-10": {
      "title": "Le Web",
      "phase": "Applications",
      "intro": [
        "HTTP, c'est une requête et une réponse. Ses versions diffèrent par le nombre de requêtes qui partagent une connexion et par ce qu'un seul paquet perdu peut bloquer.",
        "• HTTP/1.1 : requêtes en texte, une à la fois par connexion.",
        "• HTTP/2 : de nombreux streams sur une seule connexion TCP.",
        "• HTTP/3 : des streams sur QUIC, au-dessus d'UDP."
      ]
    },
    "step-11": {
      "title": "Temps réel et streaming",
      "phase": "Applications",
      "intro": [
        "Le HTTP classique répond une fois. Les chats, les dashboards en direct et les flux de tokens d'IA ont besoin que le serveur continue d'envoyer.",
        "• Le polling, le long polling et les Server-Sent Events poussent les nouvelles via HTTP.",
        "• Les WebSockets donnent aux deux côtés un canal bidirectionnel.",
        "• Un lecteur lent doit ralentir l'écrivain (backpressure)."
      ]
    },
    "step-12": {
      "title": "Services qui se parlent",
      "phase": "Applications",
      "intro": [
        "Les services s'appellent les uns les autres sur le réseau comme on appelle une fonction. Le réseau peut lâcher en cours de route : timeouts et retries font partie de chaque appel.",
        "• gRPC envoie des messages Protobuf typés sur HTTP/2.",
        "• Les schémas évoluent sans risque si on ne réutilise jamais un numéro de champ."
      ]
    },
    "step-13": {
      "title": "Tunnels et proxies",
      "phase": "Exploiter",
      "intro": [
        "Entre vous et l'autre bout, il y a souvent un intermédiaire : un tunnel qui emballe vos paquets, ou un proxy qui parle au nom de quelqu'un.",
        "• Un VPN met des paquets dans des paquets ; un tailnet relie les appareils directement.",
        "• Un forward proxy agit pour le client ; un reverse proxy agit pour le serveur."
      ]
    },
    "step-14": {
      "title": "Sécurité réseau",
      "phase": "Exploiter",
      "intro": [
        "Les réseaux sont ouverts par défaut. Les firewalls décident quelles connexions peuvent démarrer, et les attaques par inondation cherchent à épuiser ce qu'un serveur peut encaisser.",
        "• Un firewall stateful ne laisse entrer les réponses que pour les connexions que vous avez ouvertes.",
        "• Le SYN flood et l'amplification submergent avec des requêtes peu coûteuses."
      ]
    },
    "step-15": {
      "title": "Débogage",
      "phase": "Exploiter",
      "intro": [
        "Quand quelque chose est lent ou cassé, trouvez d'abord la couche : nom, route, connexion ou application.",
        "• ping et traceroute montrent si on peut joindre l'hôte, et chaque saut.",
        "• Une capture de paquets montre exactement ce qui a été envoyé."
      ]
    }
  }
}
);
