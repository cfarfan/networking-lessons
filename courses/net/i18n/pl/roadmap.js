// Polski: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Start",
      "phase": "Start",
      "intro": [
        "Sieć przenosi małe pakiety między programami. Każda podróż, nawet otwarcie jednej strony, używa tych samych kilku pomysłów ułożonych w warstwy.",
        "• Każda warstwa rozwiązuje jeden problem i dodaje własny header.",
        "• Kurs idzie od dołu: łącza, switche, IP, routing, transport, a na końcu aplikacje."
      ]
    },
    "step-1": {
      "title": "Łącza",
      "phase": "Łącza i LAN-y",
      "intro": [
        "Łącze łączy dwóch sąsiadów: kabel albo powietrze. Musi oznaczyć, gdzie każda ramka (frame) się zaczyna i kończy, i zauważyć, gdy bity dotrą uszkodzone.",
        "• Urządzenia na łączu mają adresy MAC.",
        "• Wi-Fi dzieli powietrze, więc urządzenia nadają na zmianę."
      ]
    },
    "step-2": {
      "title": "Switche",
      "phase": "Łącza i LAN-y",
      "intro": [
        "Switch łączy wiele łączy w jedną sieć lokalną i przesyła każdą ramkę tylko tam, gdzie musi trafić.",
        "• Uczy się, gdzie są urządzenia, obserwując ruch.",
        "• VLAN-y dzielą jeden switch na osobne sieci; spanning tree zatrzymuje pętle."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Łączenie sieci",
      "intro": [
        "IP łączy różne sieci w jeden internet. Każde urządzenie dostaje adres, a każdy router wybiera następny hop z tabeli.",
        "• Adresy przychodzą w blokach (podsieciach) zapisywanych jak 192.168.1.0/24.",
        "• ARP znajduje adres MAC za adresem IP na lokalnym łączu."
      ]
    },
    "step-4": {
      "title": "Routing",
      "phase": "Łączenie sieci",
      "intro": [
        "Routery budują swoje tabele, rozmawiając ze sobą. Wewnątrz jednej sieci szukają najkrótszych ścieżek; między sieciami BGP decyduje według polityki.",
        "• Distance vector dzieli się trasami z sąsiadami; link state dzieli się całą mapą.",
        "• Błędne ogłoszenie BGP może ściągnąć ruch innych sieci w złe miejsce."
      ]
    },
    "step-5": {
      "title": "Dołączanie do sieci",
      "phase": "Łączenie sieci",
      "intro": [
        "Nowe urządzenie potrzebuje adresu, routera i serwera DNS. DHCP je rozdaje, a NAT pozwala całemu domowi dzielić jeden publiczny adres.",
        "• Wielu ISP dodaje drugi NAT (CGNAT), więc nikt z zewnątrz nie może się do ciebie połączyć.",
        "• IPv6 ma tyle adresów, że NAT staje się zbędny."
      ]
    },
    "step-6": {
      "title": "Transport",
      "phase": "Od końca do końca",
      "intro": [
        "IP dostarcza pakiety między maszynami; protokoły transportowe dostarczają je między programami, używając portów.",
        "• UDP wysyła i zapomina: szybko, ale nic nie jest gwarantowane.",
        "• TCP najpierw otwiera połączenie, potem dostarcza każdy bajt po kolei."
      ]
    },
    "step-7": {
      "title": "Niezawodne dostarczanie",
      "phase": "Od końca do końca",
      "intro": [
        "Pakiety giną i przychodzą w złej kolejności. TCP numeruje każdy bajt, czeka na potwierdzenia i wysyła ponownie to, co zginęło.",
        "• Przesuwane okno (sliding window) trzyma wiele pakietów w drodze.",
        "• Kontrola przepływu nie pozwala szybkiemu nadawcy zalać wolnego odbiorcy."
      ]
    },
    "step-8": {
      "title": "Przeciążenie",
      "phase": "Od końca do końca",
      "intro": [
        "Gdy zbyt wielu nadawców dzieli łącze, kolejki się zapełniają i pakiety giną. Nadawcy TCP sami zwalniają, żeby sieć dalej działała.",
        "• Slow start, potem dodawaj po trochu i tnij o połowę przy stracie (AIMD).",
        "• Duże kolejki dodają opóźnienia, a nie szybkość (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Nazwy",
      "phase": "Aplikacje",
      "intro": [
        "Ludzie używają nazw; pakiety potrzebują adresów. DNS zamienia jedno na drugie przez łańcuch serwerów i trzyma odpowiedzi w cache.",
        "• Każda odpowiedź ma TTL: jak długo może leżeć w cache.",
        "• Podrobione odpowiedzi są możliwe; DNSSEC je podpisuje."
      ]
    },
    "step-10": {
      "title": "Web",
      "phase": "Aplikacje",
      "intro": [
        "HTTP to żądanie i odpowiedź. Wersje różnią się tym, ile żądań dzieli jedno połączenie i co może zablokować jeden zgubiony pakiet.",
        "• HTTP/1.1: tekstowe żądania, jedno naraz na połączenie.",
        "• HTTP/2: wiele streamów na jednym połączeniu TCP.",
        "• HTTP/3: streamy na QUIC, przez UDP."
      ]
    },
    "step-11": {
      "title": "Czas rzeczywisty i streaming",
      "phase": "Aplikacje",
      "intro": [
        "Zwykłe HTTP odpowiada raz. Czaty, dashboardy na żywo i streamy tokenów AI potrzebują serwera, który nadaje dalej.",
        "• Polling, long polling i Server-Sent Events wysyłają nowości w dół przez HTTP.",
        "• WebSockety dają obu stronom dwukierunkowy kanał.",
        "• Wolny czytelnik musi spowolnić piszącego (backpressure)."
      ]
    },
    "step-12": {
      "title": "Rozmowy między serwisami",
      "phase": "Aplikacje",
      "intro": [
        "Serwisy wołają się przez sieć, jakby wywoływały funkcję. Sieć może paść w połowie, więc timeouty i ponowienia są częścią każdego wywołania.",
        "• gRPC wysyła typowane wiadomości Protobuf przez HTTP/2.",
        "• Schematy ewoluują bezpiecznie, gdy numerów pól nigdy nie używasz ponownie."
      ]
    },
    "step-13": {
      "title": "Tunele i proxy",
      "phase": "Eksploatacja",
      "intro": [
        "Między tobą a drugą stroną często stoi pośrednik: tunel, który opakowuje twoje pakiety, albo proxy, które mówi w czyimś imieniu.",
        "• VPN wkłada pakiety do pakietów; tailnet łączy urządzenia bezpośrednio.",
        "• Forward proxy działa za klienta; reverse proxy działa za serwer."
      ]
    },
    "step-14": {
      "title": "Bezpieczeństwo sieci",
      "phase": "Eksploatacja",
      "intro": [
        "Sieci są domyślnie otwarte. Firewalle decydują, które połączenia mogą się zacząć, a zalewy próbują wyczerpać to, co serwer zniesie.",
        "• Stanowy firewall wpuszcza odpowiedzi tylko dla połączeń, które sam zacząłeś.",
        "• SYN flood i amplifikacja przytłaczają tanimi żądaniami."
      ]
    },
    "step-15": {
      "title": "Debugowanie",
      "phase": "Eksploatacja",
      "intro": [
        "Gdy coś jest wolne albo zepsute, najpierw znajdź warstwę: nazwa, trasa, połączenie czy aplikacja.",
        "• ping i traceroute pokazują osiągalność i każdy hop.",
        "• Przechwycenie pakietów pokazuje dokładnie, co zostało wysłane."
      ]
    }
  }
}
);
