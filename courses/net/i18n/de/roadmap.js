// Deutsch: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Start",
      "phase": "Start",
      "intro": [
        "Ein Netzwerk bewegt kleine Pakete zwischen Programmen. Jede Reise, selbst das Öffnen einer einzigen Webseite, nutzt dieselben wenigen Ideen, in Schichten gestapelt.",
        "• Jede Schicht löst ein Problem und fügt ihren eigenen Header hinzu.",
        "• Der Kurs geht von unten nach oben: Links, Switches, IP, Routing, Transport, dann die Apps obendrauf."
      ]
    },
    "step-1": {
      "title": "Links",
      "phase": "Links und LANs",
      "intro": [
        "Ein Link verbindet zwei Nachbarn: ein Kabel oder die Luft. Er muss markieren, wo jeder Frame beginnt und endet, und merken, wenn Bits beschädigt ankommen.",
        "• Geräte auf einem Link werden über MAC-Adressen benannt.",
        "• WLAN teilt sich die Luft, also wechseln sich die Geräte ab."
      ]
    },
    "step-2": {
      "title": "Switches",
      "phase": "Links und LANs",
      "intro": [
        "Ein Switch verbindet viele Links zu einem lokalen Netzwerk und leitet jeden Frame nur dorthin weiter, wo er hin muss.",
        "• Er lernt, wo Geräte sind, indem er den Traffic beobachtet.",
        "• VLANs teilen einen Switch in getrennte Netzwerke; Spanning Tree stoppt Schleifen."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Internetworking",
      "intro": [
        "IP verbindet verschiedene Netzwerke zu einem Internet. Jedes Gerät bekommt eine Adresse, und jeder Router wählt den nächsten Hop aus einer Tabelle.",
        "• Adressen kommen in Blöcken (Subnetze), geschrieben wie 192.168.1.0/24.",
        "• ARP findet die MAC-Adresse hinter einer IP-Adresse auf dem lokalen Link."
      ]
    },
    "step-4": {
      "title": "Routing",
      "phase": "Internetworking",
      "intro": [
        "Router bauen ihre Tabellen, indem sie miteinander reden. Innerhalb eines Netzwerks finden sie kürzeste Wege; zwischen Netzwerken entscheidet BGP nach Policy.",
        "• Distance Vector teilt Routen mit Nachbarn; Link State teilt die ganze Karte.",
        "• Eine falsche BGP-Ankündigung kann den Traffic anderer Netzwerke an den falschen Ort ziehen."
      ]
    },
    "step-5": {
      "title": "Ins Netzwerk kommen",
      "phase": "Internetworking",
      "intro": [
        "Ein neues Gerät braucht eine Adresse, einen Router und einen DNS-Server. DHCP verteilt sie, und NAT lässt ein ganzes Zuhause eine öffentliche Adresse teilen.",
        "• Viele ISPs fügen ein zweites NAT hinzu (CGNAT), sodass du von außen nicht erreichbar bist.",
        "• IPv6 hat genug Adressen, um NAT überflüssig zu machen."
      ]
    },
    "step-6": {
      "title": "Transport",
      "phase": "Ende zu Ende",
      "intro": [
        "IP liefert Pakete zwischen Maschinen; Transportprotokolle liefern sie zwischen Programmen, über Ports.",
        "• UDP sendet und vergisst: schnell, aber nichts ist garantiert.",
        "• TCP öffnet zuerst eine Verbindung und liefert dann jedes Byte in Reihenfolge."
      ]
    },
    "step-7": {
      "title": "Zuverlässige Zustellung",
      "phase": "Ende zu Ende",
      "intro": [
        "Pakete gehen verloren und kommen durcheinander an. TCP nummeriert jedes Byte, wartet auf Bestätigungen und sendet erneut, was fehlt.",
        "• Ein Sliding Window hält viele Pakete gleichzeitig unterwegs.",
        "• Flow Control verhindert, dass ein schneller Sender einen langsamen Empfänger überflutet."
      ]
    },
    "step-8": {
      "title": "Überlast",
      "phase": "Ende zu Ende",
      "intro": [
        "Wenn sich zu viele Sender einen Link teilen, füllen sich Queues und Pakete werden verworfen. TCP-Sender bremsen von selbst, damit das Netzwerk nutzbar bleibt.",
        "• Slow Start, dann ein wenig erhöhen und bei Verlust halbieren (AIMD).",
        "• Große Queues fügen Verzögerung hinzu, ohne schneller zu werden (Bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Namen",
      "phase": "Anwendungen",
      "intro": [
        "Menschen nutzen Namen; Pakete brauchen Adressen. DNS macht über eine Kette von Servern aus dem einen das andere und cacht die Antworten.",
        "• Jede Antwort trägt eine TTL: wie lange sie gecacht werden darf.",
        "• Gefälschte Antworten sind möglich; DNSSEC signiert sie."
      ]
    },
    "step-10": {
      "title": "Das Web",
      "phase": "Anwendungen",
      "intro": [
        "HTTP ist ein Request und eine Response. Die Versionen unterscheiden sich darin, wie viele Requests sich eine Verbindung teilen und was ein verlorenes Paket blockieren kann.",
        "• HTTP/1.1: Text-Requests, einer nach dem anderen pro Verbindung.",
        "• HTTP/2: viele Streams auf einer TCP-Verbindung.",
        "• HTTP/3: Streams auf QUIC, über UDP."
      ]
    },
    "step-11": {
      "title": "Echtzeit und Streaming",
      "phase": "Anwendungen",
      "intro": [
        "Einfaches HTTP antwortet einmal. Chats, Live-Dashboards und KI-Token-Streams brauchen einen Server, der weiter sendet.",
        "• Polling, Long Polling und Server-Sent Events schieben Neuigkeiten über HTTP.",
        "• WebSockets geben beiden Seiten einen Kanal in beide Richtungen.",
        "• Ein langsamer Leser muss den Schreiber bremsen (Backpressure)."
      ]
    },
    "step-12": {
      "title": "Services im Gespräch",
      "phase": "Anwendungen",
      "intro": [
        "Services rufen sich über das Netzwerk auf, als würden sie eine Funktion aufrufen. Das Netzwerk kann mittendrin ausfallen, also gehören Timeouts und Retries zu jedem Aufruf.",
        "• gRPC sendet typisierte Protobuf-Nachrichten über HTTP/2.",
        "• Schemas entwickeln sich sicher, wenn Feldnummern nie wiederverwendet werden."
      ]
    },
    "step-13": {
      "title": "Tunnel und Proxies",
      "phase": "Betrieb",
      "intro": [
        "Zwischen dir und der Gegenseite sitzt oft eine Middlebox: ein Tunnel, der deine Pakete einpackt, oder ein Proxy, der im Namen von jemandem spricht.",
        "• Ein VPN steckt Pakete in Pakete; ein Tailnet verbindet Geräte direkt.",
        "• Ein Forward Proxy handelt für den Client; ein Reverse Proxy handelt für den Server."
      ]
    },
    "step-14": {
      "title": "Netzwerksicherheit",
      "phase": "Betrieb",
      "intro": [
        "Netzwerke sind standardmäßig offen. Firewalls entscheiden, welche Verbindungen starten dürfen, und Floods versuchen zu erschöpfen, was ein Server verkraftet.",
        "• Eine Stateful Firewall lässt Antworten nur für Verbindungen herein, die du gestartet hast.",
        "• SYN Floods und Amplification überwältigen mit billigen Requests."
      ]
    },
    "step-15": {
      "title": "Debugging",
      "phase": "Betrieb",
      "intro": [
        "Wenn etwas langsam oder kaputt ist, finde zuerst die Schicht: Name, Route, Verbindung oder Anwendung.",
        "• ping und traceroute zeigen Erreichbarkeit und jeden Hop.",
        "• Ein Packet Capture zeigt genau, was gesendet wurde."
      ]
    }
  }
}
);
