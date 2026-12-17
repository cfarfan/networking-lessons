// Polski: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Adresy i podsieci",
    "summary": "Laptop Any pod 192.168.1.20/24 dzieli każdy adres na część sieci i część hosta i na tej podstawie decyduje: dostarczyć bezpośrednio czy oddać pakiet routerowi.",
    "nodes": {
      "o1": { "label": "192", "sub": "8 bitów" },
      "o2": { "label": "168", "sub": "8 bitów" },
      "o3": { "label": "1", "sub": "8 bitów" },
      "o4": { "label": "20", "sub": "8 bitów" },
      "mask": { "label": "/24 = maska 255.255.255.0", "sub": "pierwsze 24 bity: sieć" },
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "tv": { "label": "Smart TV", "sub": "192.168.1.30" },
      "rtr": { "label": "Router domowy", "sub": "192.168.1.1 · brama" },
      "srv": { "label": "shop.example", "sub": "203.0.113.10" }
    },
    "edges": { "a-t": "bezpośrednio", "a-r": "do bramy", "r-s": "internet" },
    "groups": { "home": "Sieć domowa 192.168.1.0/24" },
    "steps": [
      {
        "title": "Adres IPv4 ma 32 bity",
        "text": [
          "Laptop Any ma adres <code>192.168.1.20</code>. To jedna 32-bitowa liczba, zapisana jako cztery 8-bitowe kawałki (0–255) z kropkami.",
          "To daje około 4,3 miliarda możliwych <b>adresów IPv4</b>."
        ],
        "metrics": [ { "label": "Bity", "value": "32" }, { "label": "Adresy", "value": "≈ 4,3 mld" } ]
      },
      {
        "title": "/24: część sieci i część hosta",
        "text": [
          "Adres ma <b>długość prefiksu</b>: <code>/24</code>. Pierwsze 24 bity (<code>192.168.1</code>) nazywają sieć; ostatnie 8 bitów (<code>20</code>) nazywa urządzenie w niej.",
          "Ten sam podział zapisuje się czasem jako maskę, 255.255.255.0."
        ],
        "subs": { "o1": "sieć", "o2": "sieć", "o3": "sieć", "o4": "host" }
      },
      {
        "title": "Jedno /24 = 256 adresów",
        "text": [
          "Przy 8 bitach hosta jest 2⁸ = 256 adresów, od <code>.0</code> do <code>.255</code>. Taki blok to <b>podsieć</b>.",
          "<code>.0</code> nazywa samą sieć, a <code>.255</code> to broadcast podsieci, więc dla urządzeń zostaje 254."
        ],
        "subs": { "o4": ".0 – .255" },
        "metrics": [ { "label": "Adresy", "value": "256" }, { "label": "Hosty", "value": "254" } ]
      },
      {
        "title": "Ta sama podsieć: dostarcz bezpośrednio",
        "text": [
          "Ana przesyła wideo na telewizor pod <code>192.168.1.30</code>. Jej laptop porównuje pierwsze 24 bity: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Ta sama podsieć, więc to <b>sąsiad</b>: pakiet idzie prosto przez lokalne łącze, bez routera."
        ],
        "subs": { "o1": "vs 192", "o2": "vs 168", "o3": "vs 1", "o4": "vs 30" },
        "flows": [ "do .30" ],
        "callout": "192.168.1 = 192.168.1 → lokalnie"
      },
      {
        "title": "Inna podsieć: wyślij do bramy",
        "text": [
          "Teraz Ana otwiera shop.example pod <code>203.0.113.10</code>. Pierwsze 24 bity się różnią, więc nie jest na jej łączu.",
          "Laptop oddaje pakiet swojej <b>bramie domyślnej</b> (default gateway), routerowi pod <code>192.168.1.1</code>, który przekazuje go w stronę internetu."
        ],
        "takeaway": "Porównaj bity sieci: ta sama podsieć → wyślij bezpośrednio; inna → wyślij do bramy domyślnej.",
        "subs": { "o1": "vs 203", "o2": "vs 0", "o3": "vs 113", "o4": "vs 10" },
        "flows": [ "do 203.0.113.10", null ],
        "callout": "203.0.113 ≠ 192.168.1 → brama"
      }
    ],
    "quiz": [
      {
        "q": "Laptop ma 10.20.30.40/24. Który adres jest w tej samej podsieci?",
        "options": [ "10.20.31.40", "10.20.30.200", "10.21.30.40", "10.20.40.30" ],
        "why": "Przy /24 pierwsze trzy liczby muszą się zgadzać: 10.20.30.x. Pasuje tylko 10.20.30.200."
      },
      {
        "q": "Ile urządzeń może dostać adres w podsieci /24?",
        "options": [ "256", "255", "254", "24" ],
        "why": "8 bitów hosta daje 256 adresów, minus adres sieci (.0) i broadcast (.255): 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: od adresu IP do adresu MAC",
    "summary": "Laptop Any zna adres IP routera, ale potrzebuje jego MAC; ARP pyta całe łącze, zapisuje odpowiedź w cache i da się oszukać przez Mallory.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "sw": { "label": "Switch domowy", "sub": "jedno łącze" },
      "rtr": { "label": "Router", "sub": "192.168.1.1 · 58:ef:68:00:00:01" },
      "mal": { "label": "Mallory", "sub": "192.168.1.66 · 02:66:66:66:66:66", "tag": "atakujący" },
      "cache": { "label": "Cache ARP Any", "sub": "(pusty)" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Adres IP jest, MAC-a brak",
        "text": [
          "Laptop Any chce wysłać pakiet do internetu, więc idzie on do bramy <code>192.168.1.1</code>.",
          "Ale na łączu ramki adresuje się MAC-iem. Laptop potrzebuje <b>adresu MAC</b> routera, a jego cache jest pusty."
        ],
        "callout": "następny hop 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"Kto ma 192.168.1.1?\"",
        "text": [
          "Laptop wysyła broadcastem <b>żądanie ARP</b> na <code>ff:ff:ff:ff:ff:ff</code>: \"Kto ma 192.168.1.1? Powiedz 192.168.1.20.\"",
          "Odbiera je każde urządzenie na łączu, łącznie z Mallory."
        ],
        "flows": [ "kto ma .1?", null, null ]
      },
      {
        "title": "Właściciel odpowiada",
        "text": [
          "Tylko router ma <code>192.168.1.1</code>, więc tylko on odpowiada, prosto do Any: <b>odpowiedź ARP</b> \"192.168.1.1 jest pod 58:ef:68:00:00:01\".",
          "Mallory ignoruje żądanie."
        ],
        "flows": [ ".1 jest pod 58:ef…", null ]
      },
      {
        "title": "Zapisz w cache, potem wysyłaj",
        "text": [
          "Laptop zapisuje parę w swoim <b>cache ARP</b>, zwykle na kilka minut, żeby nie pytać przed każdym pakietem.",
          "Teraz każdy pakiet do internetu idzie w ramce zaadresowanej do MAC routera."
        ],
        "takeaway": "ARP: zadaj pytanie broadcastem, zapisz odpowiedź unicast w cache.",
        "subs": { "cache": "192.168.1.1 → 58:ef:68:00:00:01" },
        "flows": [ "zapisz", "ramka do 58:ef…", null ]
      },
      {
        "title": "ARP wierzy każdemu",
        "text": [
          "ARP nie ma dowodu, kto mówi. Mallory wysyła Anie odpowiedź, o którą nikt nie prosił: \"192.168.1.1 jest pod 02:66:66:66:66:66\", i powtarza ją co kilka sekund.",
          "Laptop Any nadpisuje swój cache. To <b>ARP spoofing</b>."
        ],
        "subs": { "cache": "192.168.1.1 → 02:66:66:66:66:66" },
        "flows": [ ".1 jest pod 02:66…", null, "nadpisz" ]
      },
      {
        "title": "Mallory pośrodku",
        "text": [
          "Ramki Any idą teraz do Mallory, która je czyta i przekazuje dalej do prawdziwego routera, więc nic nie wygląda na zepsute: to <b>man-in-the-middle</b>.",
          "Obrona: switche, które sprawdzają odpowiedzi ARP z rekordami DHCP, i szyfrowanie (HTTPS, VPN), żeby to, co widzi, było nieczytelne."
        ],
        "takeaway": "ARP ufa każdej odpowiedzi na łączu, więc każdy na nim może przekierować twój ruch.",
        "metrics": [ { "label": "Ana zauważa", "value": "nic" } ],
        "flows": [ "do 02:66…", null, "przekazane" ]
      }
    ],
    "quiz": [
      {
        "q": "Laptop Any wysyła pakiet do shop.example pod 203.0.113.10. O czyj adres MAC pyta przez ARP?",
        "options": [ "203.0.113.10", "Bramy domyślnej", "Serwera DNS", "Swój własny" ],
        "why": "203.0.113.10 nie jest w jej podsieci, więc ramka idzie do następnego hopu, bramy. ARP rozwiązuje tylko adresy na lokalnym łączu."
      },
      {
        "q": "Dlaczego Mallory może zatruć cache ARP Any?",
        "options": [
          "Odpowiedzi ARP są szyfrowane słabym kluczem",
          "ARP nie ma uwierzytelniania: hosty przyjmują odpowiedzi od każdego na łączu",
          "Mallory kontroluje serwer DNS",
          "Router przekazuje ARP do internetu"
        ],
        "why": "ARP zaprojektowano dla zaufanych łączy. Każde urządzenie może podać się za dowolny adres IP, a większość hostów aktualizuje cache, gdy się im to powie."
      }
    ]
  },
  "longest-prefix": {
    "title": "Najdłuższy pasujący prefiks",
    "summary": "Router ISP ma trzy nakładające się trasy; dla każdego pakietu wybiera najbardziej szczegółową pasującą i zmniejsza TTL pakietu o jeden.",
    "nodes": {
      "in": { "label": "Klienci", "sub": "pakiety przychodzą" },
      "rtr": { "label": "Router ISP", "sub": "sprawdza każdy pakiet" },
      "up": { "label": "Upstream", "sub": "reszta internetu" },
      "ca": { "label": "Rdzeń A", "sub": "całe 10.x" },
      "br": { "label": "Oddział B", "sub": "jedno biuro" },
      "r0": { "label": "0.0.0.0/0 → Upstream", "sub": "trasa domyślna" },
      "r8": { "label": "10.0.0.0/8 → Rdzeń A", "sub": "8 bitów musi pasować" },
      "r24": { "label": "10.1.2.0/24 → Oddział B", "sub": "24 bity muszą pasować" }
    },
    "edges": { "i-r": "pakiet" },
    "steps": [
      {
        "title": "Tabela z nakładającymi się trasami",
        "text": [
          "Router ISP ma <b>tabelę przekazywania</b> (forwarding table): bloki adresów i dokąd je wysyłać. Te trzy się nakładają: 10.1.2.0/24 leży w 10.0.0.0/8, a /0 pokrywa wszystko.",
          "Jeden adres może więc pasować do kilku wierszy. Który wygrywa?"
        ],
        "metrics": [ { "label": "Trasy", "value": "3" } ]
      },
      {
        "title": "Pakiet 1: pasuje tylko domyślna",
        "text": [
          "Przychodzi pakiet do <code>198.51.100.7</code>. Nie jest w 10.x, więc pasuje tylko <code>0.0.0.0/0</code>: <b>trasa domyślna</b>, \"wszystko inne\".",
          "Wychodzi do Upstream. Router zmniejsza też jego TTL z 64 na 63."
        ],
        "metrics": [ { "label": "Pasuje", "value": "/0" } ],
        "flows": [ "198.51.100.7", "TTL 63" ]
      },
      {
        "title": "Pakiet 2: /8 bije /0",
        "text": [
          "Następny: <code>10.9.8.7</code>. Pasują dwa wiersze: /0 i 10.0.0.0/8. Router bierze ten z dłuższym prefiksem, /8, bo mówi więcej o tym, gdzie mieszka ten adres.",
          "Ta zasada to <b>longest-prefix match</b>."
        ],
        "metrics": [ { "label": "Pasują", "value": "/0, /8" }, { "label": "Wybrana", "value": "/8" } ],
        "flows": [ "10.9.8.7", "TTL 63" ]
      },
      {
        "title": "Pakiet 3: wygrywa najbardziej szczegółowa",
        "text": [
          "Na koniec <code>10.1.2.50</code>. Pasują wszystkie trzy wiersze. /24 jest <b>najbardziej szczegółowa</b>: 24 bity zgadzają się z adresem.",
          "Pakiet idzie do Oddziału B, choć /8 też by \"zadziałało\". Tak wycina się jedno biuro z większego bloku."
        ],
        "takeaway": "Ze wszystkich pasujących tras użyj tej z najdłuższym prefiksem.",
        "metrics": [ { "label": "Pasują", "value": "/0, /8, /24" }, { "label": "Wybrana", "value": "/24" } ],
        "flows": [ "10.1.2.50", "TTL 63" ]
      },
      {
        "title": "TTL: licznik hopów",
        "text": [
          "Każdy router zmniejsza <b>TTL</b> o jeden. Pakiet, który przyjdzie z TTL 1, spadłby do 0, więc router go odrzuca i wysyła nadawcy wiadomość ICMP \"time exceeded\".",
          "To zabija pakiety uwięzione w pętli routingu. Traceroute używa tego celowo, żeby wypisać każdy hop."
        ],
        "takeaway": "Każdy hop: szukanie najdłuższego prefiksu, TTL − 1, przekaż (albo odrzuć przy 0).",
        "subs": { "rtr": "TTL 1 → 0: odrzuć" },
        "metrics": [ { "label": "Przyszedł z", "value": "TTL 1" }, { "label": "Wynik", "value": "odrzucony" } ],
        "flows": [ "TTL 1", "time exceeded" ]
      }
    ],
    "quiz": [
      {
        "q": "Trasy: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. Dokąd idzie pakiet do 172.16.9.1?",
        "options": [ "X", "Y", "Z", "Jest odrzucany" ],
        "why": "172.16.9.1 nie jest w 172.16.5.0/24, ale jest w 172.16.0.0/12. Z dwóch pasujących (/0 i /12) dłuższy jest /12."
      },
      {
        "q": "Pakiet wychodzi z TTL 3. Jest w pętli routingu. Co się dzieje?",
        "options": [
          "Krąży bez końca",
          "Po 3 routerach jego TTL dochodzi do 0; ten router go odrzuca i wysyła ICMP time exceeded",
          "TCP nadawcy go zatrzymuje",
          "Odrzuca go pierwszy router"
        ],
        "why": "Każdy router odejmuje 1; ten, który sprowadzi go do 0, go wyrzuca, więc pętle nie utrzymają pakietu przy życiu."
      }
    ]
  }
});
