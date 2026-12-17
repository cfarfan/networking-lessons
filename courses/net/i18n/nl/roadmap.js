// Nederlands: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Start",
      "phase": "Start",
      "intro": [
        "Een netwerk verplaatst kleine packets tussen programma's. Elke reis, zelfs het openen van één webpagina, gebruikt dezelfde paar ideeën, gestapeld in lagen.",
        "• Elke laag lost één probleem op en voegt een eigen header toe.",
        "• De cursus gaat van onder naar boven: links, switches, IP, routing, transport en dan de apps erbovenop."
      ]
    },
    "step-1": {
      "title": "Links",
      "phase": "Links en LAN's",
      "intro": [
        "Een link verbindt twee buren: een kabel of de lucht. Hij moet aangeven waar elk frame begint en eindigt, en merken wanneer bits beschadigd aankomen.",
        "• Apparaten op een link hebben een MAC-adres als naam.",
        "• Wi-Fi deelt de lucht, dus apparaten wachten op hun beurt."
      ]
    },
    "step-2": {
      "title": "Switches",
      "phase": "Links en LAN's",
      "intro": [
        "Een switch verbindt veel links tot één lokaal netwerk en stuurt elk frame alleen door naar waar het heen moet.",
        "• Hij leert waar apparaten zitten door het verkeer te bekijken.",
        "• VLAN's splitsen één switch in aparte netwerken; spanning tree stopt lussen."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Internetworking",
      "intro": [
        "IP verbindt verschillende netwerken tot één internet. Elk apparaat krijgt een adres, en elke router kiest de volgende hop uit een tabel.",
        "• Adressen komen in blokken (subnets), geschreven als 192.168.1.0/24.",
        "• ARP vindt het MAC-adres achter een IP-adres op de lokale link."
      ]
    },
    "step-4": {
      "title": "Routing",
      "phase": "Internetworking",
      "intro": [
        "Routers bouwen hun tabellen door met elkaar te praten. Binnen één netwerk zoeken ze de kortste paden; tussen netwerken beslist BGP op basis van beleid.",
        "• Distance vector deelt routes met buren; link state deelt de hele kaart.",
        "• Eén foute BGP-aankondiging kan verkeer van andere netwerken naar de verkeerde plek trekken."
      ]
    },
    "step-5": {
      "title": "Een netwerk op",
      "phase": "Internetworking",
      "intro": [
        "Een nieuw apparaat heeft een adres, een router en een DNS-server nodig. DHCP deelt ze uit, en met NAT deelt een heel huis één publiek adres.",
        "• Veel providers voegen een tweede NAT toe (CGNAT), waardoor je van buitenaf niet bereikbaar bent.",
        "• IPv6 heeft genoeg adressen om NAT overbodig te maken."
      ]
    },
    "step-6": {
      "title": "Transport",
      "phase": "End-to-end",
      "intro": [
        "IP bezorgt packets tussen machines; transportprotocollen bezorgen ze tussen programma's, via ports.",
        "• UDP verstuurt en vergeet: snel, maar niets is gegarandeerd.",
        "• TCP opent eerst een verbinding en bezorgt dan elke byte op volgorde."
      ]
    },
    "step-7": {
      "title": "Betrouwbare levering",
      "phase": "End-to-end",
      "intro": [
        "Packets raken kwijt en komen in de verkeerde volgorde aan. TCP nummert elke byte, wacht op bevestigingen en stuurt opnieuw wat ontbreekt.",
        "• Een sliding window houdt veel packets tegelijk onderweg.",
        "• Flow control voorkomt dat een snelle zender een trage ontvanger overspoelt."
      ]
    },
    "step-8": {
      "title": "Congestie",
      "phase": "End-to-end",
      "intro": [
        "Als te veel zenders een link delen, lopen queues vol en vallen packets weg. TCP-zenders remmen zelf af om het netwerk bruikbaar te houden.",
        "• Slow start, dan een beetje erbij en halveren bij verlies (AIMD).",
        "• Grote queues voegen vertraging toe zonder snelheid (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Namen",
      "phase": "Applicaties",
      "intro": [
        "Mensen gebruiken namen; packets hebben adressen nodig. DNS zet het een om in het ander via een keten van servers, en cachet de antwoorden.",
        "• Elk antwoord heeft een TTL: hoe lang het gecachet mag worden.",
        "• Vervalste antwoorden zijn mogelijk; DNSSEC ondertekent ze."
      ]
    },
    "step-10": {
      "title": "Het web",
      "phase": "Applicaties",
      "intro": [
        "HTTP is een request en een response. De versies verschillen in hoeveel requests een verbinding delen en wat één verloren packet kan blokkeren.",
        "• HTTP/1.1: tekstrequests, één tegelijk per verbinding.",
        "• HTTP/2: veel streams op één TCP-verbinding.",
        "• HTTP/3: streams op QUIC, over UDP."
      ]
    },
    "step-11": {
      "title": "Realtime en streaming",
      "phase": "Applicaties",
      "intro": [
        "Gewoon HTTP antwoordt één keer. Chats, live dashboards en AI-tokenstreams hebben een server nodig die blijft sturen.",
        "• Polling, long polling en Server-Sent Events duwen nieuws via HTTP naar je toe.",
        "• WebSockets geven beide kanten een kanaal in twee richtingen.",
        "• Een trage lezer moet de schrijver afremmen (backpressure)."
      ]
    },
    "step-12": {
      "title": "Services die met elkaar praten",
      "phase": "Applicaties",
      "intro": [
        "Services roepen elkaar via het netwerk aan alsof het een functie is. Het netwerk kan halverwege falen, dus timeouts en retries horen bij elke call.",
        "• gRPC stuurt getypeerde Protobuf-berichten over HTTP/2.",
        "• Schema's evolueren veilig als veldnummers nooit hergebruikt worden."
      ]
    },
    "step-13": {
      "title": "Tunnels en proxies",
      "phase": "Beheer",
      "intro": [
        "Tussen jou en de andere kant zit vaak een middlebox: een tunnel die je packets inpakt, of een proxy die namens iemand praat.",
        "• Een VPN stopt packets in packets; een tailnet verbindt apparaten direct.",
        "• Een forward proxy werkt voor de client; een reverse proxy werkt voor de server."
      ]
    },
    "step-14": {
      "title": "Netwerkbeveiliging",
      "phase": "Beheer",
      "intro": [
        "Netwerken staan standaard open. Firewalls bepalen welke verbindingen mogen starten, en floods proberen uit te putten wat een server aankan.",
        "• Een stateful firewall laat alleen antwoorden binnen op verbindingen die jij startte.",
        "• SYN floods en amplificatie overweldigen met goedkope requests."
      ]
    },
    "step-15": {
      "title": "Debuggen",
      "phase": "Beheer",
      "intro": [
        "Als iets traag of kapot is, zoek dan eerst de laag: naam, route, verbinding of applicatie.",
        "• ping en traceroute tonen bereikbaarheid en elke hop.",
        "• Een packet capture toont precies wat er verstuurd is."
      ]
    }
  }
});
