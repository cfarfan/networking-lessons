// Italiano: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Inizio",
      "phase": "Inizio",
      "intro": [
        "Una rete sposta piccoli pacchetti tra programmi. Ogni viaggio, anche aprire una sola pagina web, usa le stesse poche idee impilate a livelli.",
        "• Ogni livello risolve un problema e aggiunge il proprio header.",
        "• Il corso va dal basso verso l'alto: link, switch, IP, routing, trasporto, poi le app in cima."
      ]
    },
    "step-1": {
      "title": "Link",
      "phase": "Link e LAN",
      "intro": [
        "Un link collega due vicini: un cavo o l'aria. Deve segnare dove inizia e finisce ogni frame, e accorgersi quando i bit arrivano danneggiati.",
        "• I dispositivi su un link si identificano con indirizzi MAC.",
        "• Il Wi-Fi condivide l'aria, quindi i dispositivi fanno a turno."
      ]
    },
    "step-2": {
      "title": "Switch",
      "phase": "Link e LAN",
      "intro": [
        "Uno switch unisce molti link in una sola rete locale e inoltra ogni frame solo dove deve andare.",
        "• Impara dove sono i dispositivi osservando il traffico.",
        "• Le VLAN dividono uno switch in reti separate; lo spanning tree ferma i loop."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Internetworking",
      "intro": [
        "IP unisce reti diverse in un'unica internet. Ogni dispositivo ha un indirizzo, e ogni router sceglie il prossimo hop da una tabella.",
        "• Gli indirizzi arrivano a blocchi (subnet) scritti come 192.168.1.0/24.",
        "• ARP trova l'indirizzo MAC dietro un indirizzo IP sul link locale."
      ]
    },
    "step-4": {
      "title": "Routing",
      "phase": "Internetworking",
      "intro": [
        "I router costruiscono le loro tabelle parlando tra loro. Dentro una rete trovano i percorsi più brevi; tra reti diverse, BGP decide in base a policy.",
        "• Il distance vector condivide le rotte con i vicini; il link state condivide l'intera mappa.",
        "• Un annuncio BGP sbagliato può attirare il traffico di altre reti nel posto sbagliato."
      ]
    },
    "step-5": {
      "title": "Entrare in una rete",
      "phase": "Internetworking",
      "intro": [
        "Un nuovo dispositivo ha bisogno di un indirizzo, un router e un server DNS. DHCP li assegna, e il NAT permette a un'intera casa di condividere un solo indirizzo pubblico.",
        "• Molti ISP aggiungono un secondo NAT (CGNAT), così non sei raggiungibile dall'esterno.",
        "• IPv6 ha abbastanza indirizzi da rendere inutile il NAT."
      ]
    },
    "step-6": {
      "title": "Trasporto",
      "phase": "End to end",
      "intro": [
        "IP consegna pacchetti tra macchine; i protocolli di trasporto li consegnano tra programmi, usando le porte.",
        "• UDP invia e dimentica: veloce, ma niente è garantito.",
        "• TCP prima apre una connessione, poi consegna ogni byte in ordine."
      ]
    },
    "step-7": {
      "title": "Consegna affidabile",
      "phase": "End to end",
      "intro": [
        "I pacchetti si perdono e arrivano in disordine. TCP numera ogni byte, aspetta le conferme e reinvia ciò che manca.",
        "• Una sliding window tiene molti pacchetti in volo.",
        "• Il flow control impedisce a un mittente veloce di sommergere un destinatario lento."
      ]
    },
    "step-8": {
      "title": "Congestione",
      "phase": "End to end",
      "intro": [
        "Quando troppi mittenti condividono un link, le code si riempiono e i pacchetti vengono scartati. I mittenti TCP rallentano da soli per mantenere la rete usabile.",
        "• Slow start, poi aggiungi un po' e dimezza alla perdita (AIMD).",
        "• Code grandi aggiungono ritardo senza aggiungere velocità (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Nomi",
      "phase": "Applicazioni",
      "intro": [
        "Le persone usano nomi; i pacchetti hanno bisogno di indirizzi. Il DNS trasforma gli uni negli altri attraverso una catena di server, e mette in cache le risposte.",
        "• Ogni risposta porta un TTL: per quanto può restare in cache.",
        "• Le risposte false sono possibili; DNSSEC le firma."
      ]
    },
    "step-10": {
      "title": "Il Web",
      "phase": "Applicazioni",
      "intro": [
        "HTTP è una richiesta e una risposta. Le sue versioni differiscono in quante richieste condividono una connessione e in cosa può bloccare un solo pacchetto perso.",
        "• HTTP/1.1: richieste testuali, una alla volta per connessione.",
        "• HTTP/2: molti stream su una connessione TCP.",
        "• HTTP/3: stream su QUIC, sopra UDP."
      ]
    },
    "step-11": {
      "title": "Tempo reale e streaming",
      "phase": "Applicazioni",
      "intro": [
        "L'HTTP semplice risponde una volta. Chat, dashboard live e stream di token AI hanno bisogno che il server continui a inviare.",
        "• Polling, long polling e Server-Sent Events spingono novità su HTTP.",
        "• I WebSocket danno a entrambe le parti un canale bidirezionale.",
        "• Un lettore lento deve rallentare chi scrive (backpressure)."
      ]
    },
    "step-12": {
      "title": "Servizi che si parlano",
      "phase": "Applicazioni",
      "intro": [
        "I servizi si chiamano a vicenda in rete come se chiamassero una funzione. La rete può fallire a metà, quindi timeout e retry fanno parte di ogni chiamata.",
        "• gRPC invia messaggi Protobuf tipizzati su HTTP/2.",
        "• Gli schemi evolvono in sicurezza se i numeri dei campi non vengono mai riusati."
      ]
    },
    "step-13": {
      "title": "Tunnel e proxy",
      "phase": "Operare",
      "intro": [
        "Tra te e l'altro capo c'è spesso un middlebox: un tunnel che avvolge i tuoi pacchetti, o un proxy che parla per conto di qualcuno.",
        "• Una VPN mette pacchetti dentro pacchetti; una tailnet collega i dispositivi direttamente.",
        "• Un forward proxy agisce per il client; un reverse proxy agisce per il server."
      ]
    },
    "step-14": {
      "title": "Sicurezza di rete",
      "phase": "Operare",
      "intro": [
        "Le reti sono aperte per default. I firewall decidono quali connessioni possono iniziare, e i flood cercano di esaurire ciò che un server può gestire.",
        "• Un firewall stateful fa entrare le risposte solo per le connessioni che hai aperto tu.",
        "• SYN flood e amplificazione travolgono con richieste economiche."
      ]
    },
    "step-15": {
      "title": "Debugging",
      "phase": "Operare",
      "intro": [
        "Quando qualcosa è lento o rotto, trova prima il livello: nome, rotta, connessione o applicazione.",
        "• ping e traceroute mostrano la raggiungibilità e ogni hop.",
        "• Una cattura di pacchetti mostra esattamente cosa è stato inviato."
      ]
    }
  }
}
);
