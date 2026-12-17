// Polski: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "Tunele VPN: pakiet w pakiecie",
    "summary": "Ana wchodzi na firmową wiki z kawiarni: jej laptop opakowuje każdy pakiet, zaszyfrowany, w pakiet UDP do firmowego serwera VPN, który rozpakowuje go w środku.",
    "nodes": {
      "ana": { "label": "Laptop Any", "sub": "IP tunelu 10.0.200.5" },
      "cafe": { "label": "Wi-Fi kawiarni", "sub": "i internet" },
      "vpn": { "label": "Serwer VPN", "sub": "203.0.113.30" },
      "wiki": { "label": "Firmowa wiki", "sub": "10.0.3.20" },
      "video": { "label": "video.example", "sub": "strona publiczna" }
    },
    "edges": { "a-c": "do 10.0.3.20", "v-w": "pakiet wewn." },
    "groups": { "office": "Sieć biura 10.0.0.0/16" },
    "steps": [
      {
        "title": "Prywatny adres z publicznej kawiarni",
        "text": [
          "Ana pracuje z kawiarni i potrzebuje firmowej wiki pod 10.0.3.20. To <b>adres prywatny</b>: coś znaczy tylko wewnątrz sieci biura.",
          "Wysłany tak, jak jest, pakiet nigdzie nie dotrze: żaden router w internecie nie niesie ruchu do adresów 10.x."
        ],
        "flows": [ "→ 10.0.3.20" ],
        "callout": "kawiarnia: brak trasy do 10.0.0.0/16, odrzucony"
      },
      {
        "title": "Opakuj: zaszyfruj, potem włóż do pakietu UDP",
        "text": [
          "VPN laptopa, tu WireGuard, bierze cały pakiet, szyfruje go i wkłada jako zawartość nowego pakietu UDP do serwera VPN, 203.0.113.30 port 51820.",
          "To <b>tunel</b>: pakiet w pakiecie. Opakowanie kosztuje 60 bajtów na pakiet przy IPv4."
        ],
        "labels": { "a-c": "UDP 51820" },
        "metrics": [ { "label": "Narzut", "value": "+60 bajtów" } ],
        "flows": [ "opakowany", "opakowany" ],
        "callout": "zewn.: → 203.0.113.30 UDP · wewn.: zaszyfrowany"
      },
      {
        "title": "Co widzi kawiarnia",
        "text": [
          "Sieć kawiarni widzi tylko zewnętrzny header: UDP od Any do jednego serwera. Nie adres wiki, nie strony, nawet nie to, że to wiki.",
          "Wciąż widzi <b>metadane</b>: kiedy Ana wysyła, ile i którego serwera VPN używa."
        ],
        "flows": [ "████", "████" ],
        "callout": "kawiarnia widzi: UDP → 203.0.113.30 · 1480 bajtów · ████"
      },
      {
        "title": "Rozpakuj w środku, odpowiedz tą samą drogą",
        "text": [
          "Serwer VPN sprawdza, że pakiet przyszedł od klucza Any, odszyfrowuje go i przekazuje wewnętrzny pakiet, 10.0.200.5 → 10.0.3.20, do sieci biura.",
          "Dla wiki Ana wygląda jak każda maszyna w biurze. Odpowiedź w drodze na zewnątrz znów jest <b>enkapsulowana</b>."
        ],
        "flows": [ "GET /wiki", "strona", "opakowany", "opakowany" ]
      },
      {
        "title": "Wszystko zawraca przez biuro",
        "text": [
          "Przy pełnym tunelu nawet wideo Any idzie kawiarnia → biuro → strona wideo → biuro → kawiarnia. Ta <b>pętla</b> (hairpin) dodaje drogę do biura w obie strony.",
          "Split tunnel wysyła przez VPN tylko 10.0.0.0/16, a resztę puszcza bezpośrednio. Jest szybciej, ale biuro już tego ruchu nie widzi ani nie filtruje."
        ],
        "takeaway": "VPN opakowuje każdy pakiet, zaszyfrowany, w inny pakiet do jednego serwera; obcy widzą tylko opakowanie.",
        "metrics": [ { "label": "Bezpośrednio", "value": "20 ms" }, { "label": "Przez biuro", "value": "65 ms" } ],
        "flows": [ "wideo", "wideo", "wideo" ]
      }
    ],
    "quiz": [
      {
        "q": "Ben używa VPN z pełnym tunelem w hotelu. Czego sieć hotelu wciąż może się dowiedzieć?",
        "options": [
          "Jakie strony odwiedza",
          "Adresu serwera VPN i ile danych wysyła",
          "Jego haseł",
          "Niczego"
        ],
        "why": "Zewnętrzny header musi być czytelny, żeby pakiet dotarł, więc adres serwera VPN, czasy i rozmiary są widoczne; wewnętrzne pakiety są zaszyfrowane."
      },
      {
        "q": "Dlaczego to serwer VPN, a nie laptop, wpuszcza pakiet Any do sieci biura?",
        "options": [
          "Bo stoi wewnątrz sieci biura, gdzie adresy 10.x są osiągalne",
          "Bo UDP może przejść tylko jeden hop",
          "Bo kawiarnia blokuje TCP",
          "Bo wiki przyjmuje tylko zaszyfrowane pakiety"
        ],
        "why": "Prywatne adresy 10.x są osiągalne tylko od środka. Tunel niesie pakiet do maszyny, która jest w środku, a ta go rozpakowuje i przekazuje."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnety: mesh VPN",
    "summary": "Laptop Any, jej domowy NAS za carrier-grade NAT i telefon na 4G dołączają do jednej prywatnej sieci: serwer koordynacji rozdaje klucze, a urządzenia łączą się bezpośrednio albo, gdy muszą, przez relay.",
    "nodes": {
      "coord": { "label": "Serwer koordynacji", "sub": "klucze i adresy" },
      "laptop": { "label": "Laptop Any", "sub": "100.64.0.1 · kawiarnia" },
      "nas": { "label": "Domowy NAS", "sub": "100.64.0.2 · CGNAT" },
      "phone": { "label": "Telefon Any", "sub": "100.64.0.3 · na 4G" },
      "relay": { "label": "Relay", "sub": "nie czyta pakietów" }
    },
    "edges": { "c-l": "klucze", "c-n": "klucze", "l-n": "UDP bezpośr.", "p-r": "szyfrowane", "r-n": "szyfrowane" },
    "steps": [
      {
        "title": "Jeden serwer rozdaje klucze, nie ruch",
        "text": [
          "Ana instaluje tego samego klienta na trzech urządzeniach. Każde loguje się do <b>serwera koordynacji</b>, który daje mu prywatny adres jak 100.64.0.2 i klucze publiczne pozostałych.",
          "To wszystko, co robi. Nigdy sam nie niesie danych."
        ],
        "metrics": [ { "label": "Urządzenia", "value": "3" } ],
        "flows": [ "klucze", "klucze", "klucze" ]
      },
      {
        "title": "Poznaj swój zewnętrzny adres",
        "text": [
          "NAS siedzi za dwiema warstwami NAT: jej routerem i <b>CGNAT</b> dostawcy. Nikt z zewnątrz nie otworzy do niego połączenia.",
          "Każde urządzenie pyta więc serwer STUN \"jaki adres u mnie widzisz?\" i zgłasza ten endpoint serwerowi koordynacji, który dzieli się nim z pozostałymi."
        ],
        "labels": { "c-l": "endpointy", "c-n": "endpointy" },
        "flows": [ "mój endpoint", "NAS pod 203.0.113.50:62001" ],
        "callout": "z zewnątrz widziany jako 203.0.113.50:62001"
      },
      {
        "title": "Hole punching: oboje pukają naraz",
        "text": [
          "Laptop i NAS wysyłają pakiety UDP na endpoint drugiej strony w tej samej chwili. Każdy NAT widzi pakiet wychodzący i dlatego wpuszcza pasującą odpowiedź.",
          "Ten <b>hole punching</b> otwiera bezpośrednią ścieżkę. Żaden port nie został otwarty ręcznie."
        ],
        "metrics": [ { "label": "Ścieżka", "value": "bezpośrednia" }, { "label": "RTT", "value": "12 ms" } ],
        "flows": [ "puk", "puk", "hello" ]
      },
      {
        "title": "Nazwy działają, a czytać mogą tylko końce",
        "text": [
          "Ana otwiera <code>http://nas</code>. Klient rozwiązuje nazwy wewnątrz tailnetu, więc \"nas\" znaczy 100.64.0.2, gdziekolwiek ona jest.",
          "Pakiety są szyfrowane WireGuardem <b>od końca do końca</b>, od laptopa do NAS-a. Serwer koordynacji nigdy ich nie widzi, a nawet gdyby, nie umiałby ich przeczytać."
        ],
        "labels": { "l-n": "WireGuard" },
        "flows": [ "GET /photos", "zdjęcia" ],
        "callout": "widzi klucze i endpointy, nigdy twoje pliki"
      },
      {
        "title": "Gdy punching zawodzi: relay",
        "text": [
          "Sieć 4G telefonu daje każdemu nowemu celowi inny zewnętrzny port, więc pukania nigdy się nie zgrywają i dziury nie da się przebić.",
          "Klient przechodzi na <b>relay</b>. Ten przekazuje wciąż zaszyfrowane pakiety: wolniej, ale zawsze działa."
        ],
        "takeaway": "Tailnet: centralne klucze, bezpośrednie szyfrowane ścieżki przez NAT, relay tylko w razie potrzeby.",
        "metrics": [ { "label": "Bezpośrednio", "value": "12 ms" }, { "label": "Przez relay", "value": "45 ms" } ],
        "flows": [ "zapieczętowane", "zapieczętowane" ]
      }
    ],
    "quiz": [
      {
        "q": "W tailnecie Ben kopiuje plik 2 GB z laptopa na NAS. Którędy idą dane pliku?",
        "options": [
          "Przez serwer koordynacji",
          "Bezpośrednio między dwoma urządzeniami albo przez relay, jeśli przejście przez NAT zawiedzie",
          "Przez CGNAT dostawcy, odszyfrowane",
          "Przez serwer STUN"
        ],
        "why": "Serwer koordynacji wymienia tylko klucze i endpointy. Dane idą peer to peer, zaszyfrowane, w ostateczności przez relay, który nie może ich przeczytać."
      },
      {
        "q": "Dlaczego podczas hole punchingu obie strony wysyłają pakiety w tym samym czasie?",
        "options": [
          "Żeby podwoić pasmo",
          "Bo każdy NAT wpuszcza tylko odpowiedzi na ruch, który najpierw wyszedł",
          "Żeby zmylić atakujących",
          "Bo UDP potrzebuje trójstronnego handshake'u"
        ],
        "why": "NAT odrzuca niezamówione pakiety przychodzące. Wysłanie najpierw na zewnątrz sprawia, że pakiet drugiej strony wygląda jak odpowiedź, więc jest wpuszczany."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxy",
    "summary": "Biuro 200 osób puszcza ruch WWW przez jedno proxy, które cache'uje, filtruje, tuneluje HTTPS przez CONNECT i może czytać HTTPS tylko, jeśli każdy laptop ufa własnemu CA biura.",
    "nodes": {
      "staff": { "label": "Pracownicy biura", "sub": "200 osób" },
      "proxy": { "label": "Forward proxy", "sub": "działa za pracowników" },
      "news": { "label": "news.example", "sub": "zwykłe HTTP" },
      "shop": { "label": "shop.example", "sub": "HTTPS" },
      "games": { "label": "games.example", "sub": "zablokowane regułami" },
      "ca": { "label": "CA biura", "sub": "na wszystkich laptopach" },
      "git": { "label": "git.example", "sub": "SSH na porcie 22" }
    },
    "edges": { "s-p": "ruch WWW", "p-n": "GET", "p-s": "tunel TCP", "p-g": "zablokowane", "ca-p": "podpisuje fałszywe certy", "p-t": "SOCKS5" },
    "steps": [
      {
        "title": "Jedna maszyna pobiera dla wszystkich",
        "text": [
          "Każda przeglądarka w biurze ma ustawione wysyłanie żądań do jednego <b>forward proxy</b>. Proxy pobiera stronę i ją oddaje.",
          "Działa za klientów: news.example widzi adres proxy, nigdy 200 osób za nim."
        ],
        "metrics": [ { "label": "Pracownicy", "value": "200" }, { "label": "Adresy widziane przez strony", "value": "1" } ],
        "flows": [ "GET news", "GET", "strona", "strona" ]
      },
      {
        "title": "Cache: pobierz raz, podaj 200 razy",
        "text": [
          "W poniedziałek rano wszystkie 200 laptopów chce tej samej aktualizacji 80 MB. Proxy pobiera ją raz i trzyma kopię: to <b>cache</b>.",
          "Pozostałe 199 żądań obsługuje się z biura, szybko, bez dotykania łącza do internetu."
        ],
        "subs": { "proxy": "cache: update.bin" },
        "metrics": [ { "label": "Ruch do internetu", "value": "80 MB, nie 16 GB" } ],
        "flows": [ "80 MB, raz", "z cache" ]
      },
      {
        "title": "Filtr: niektóre strony są zakazane",
        "text": [
          "Reguły biura blokują strony z grami. Żądanie do games.example nigdy nie opuszcza budynku; proxy samo odpowiada <b>403 Forbidden</b>.",
          "Może też logować, kto o co prosił, co jest jednym z powodów, dla których firmy je stawiają."
        ],
        "subs": { "proxy": "filtr + cache" },
        "flows": [ "GET games", "403" ]
      },
      {
        "title": "HTTPS: CONNECT otwiera ślepy tunel",
        "text": [
          "Dla https://shop.example przeglądarka wysyła <code>CONNECT shop.example:443</code>. Proxy otwiera połączenie TCP i od tej pory tylko kopiuje bajty w obie strony.",
          "TLS działa wewnątrz tego <b>tunelu</b>, od końca do końca. Proxy zna nazwę hosta, ale nie strony, koszyk ani hasło."
        ],
        "flows": [ "CONNECT :443", "TCP otwarte", "bajty TLS", "bajty TLS" ],
        "callout": "widzi: shop.example:443 · nie widzi: /cart, haseł"
      },
      {
        "title": "Czytanie HTTPS wymaga własnego CA biura",
        "text": [
          "Żeby zaglądać w HTTPS, proxy musi samo zakończyć TLS i pokazać laptopowi certyfikat shop.example, który samo wymyśliło.",
          "Działa to tylko dlatego, że IT zainstalowało na każdym laptopie <b>CA biura</b>, więc fałszywka jest zaufana. Aplikacje, które przypinają certyfikaty (pinning), ją odrzucają."
        ],
        "subs": { "proxy": "czyta HTTPS" },
        "labels": { "p-s": "drugie TLS" },
        "flows": [ "cert dla shop", "TLS do proxy", "nowe TLS" ],
        "callout": "wystawca certyfikatu: CA biura"
      },
      {
        "title": "SOCKS: proxy dla każdego TCP",
        "text": [
          "Proxy HTTP rozumieją żądania WWW. Proxy <b>SOCKS5</b> działa poziom niżej: klient podaje host i port, a SOCKS przekazuje tam dowolne połączenie TCP.",
          "Dlatego <code>git push</code> Bena przez SSH do git.example na porcie 22 może użyć tego samego wyjścia."
        ],
        "takeaway": "Forward proxy działa za klientów: cache'uje, filtruje i tuneluje, a do wnętrza HTTPS zagląda tylko, jeśli ufasz jego CA.",
        "subs": { "proxy": "działa za pracowników" },
        "labels": { "s-p": "SOCKS5", "p-s": "tunel TCP" },
        "flows": [ "SOCKS5: git.example:22", "bajty SSH" ]
      }
    ],
    "quiz": [
      {
        "q": "Co może zalogować biurowe proxy używające CONNECT (bez przechwytywania TLS), gdy Ana odwiedza https://bank.example/accounts?",
        "options": [
          "Pełny URL /accounts",
          "Tylko to, że połączyła się z bank.example na porcie 443, i ile danych przeszło",
          "Saldo jej konta",
          "Nic, nawet nazwy hosta"
        ],
        "why": "CONNECT podaje host i port, a potem TLS ukrywa wszystko w tunelu: ścieżkę, headery i treść."
      },
      {
        "q": "Firmowe proxy czyta ruch HTTPS pracowników bez ostrzeżeń przeglądarki. Co musi być prawdą?",
        "options": [
          "Proxy ma klucze prywatne stron",
          "Własne CA firmy jest zaufane na laptopach",
          "Strony używają HTTP/1.1",
          "Proxy używa SOCKS5"
        ],
        "why": "Proxy na bieżąco podrabia certyfikaty; przeglądarki przyjmują je tylko dlatego, że CA firmy zainstalowano jako zaufane."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxy",
    "summary": "shop.example ma aplikację WWW, API i panel admina za jednym publicznym adresem: reverse proxy kończy TLS, routuje po hoście i ścieżce, cache'uje, limituje i mówi aplikacjom, kim naprawdę jest klient.",
    "nodes": {
      "ana": { "label": "Przeglądarka Any", "sub": "198.51.100.7" },
      "mallory": { "label": "Mallory", "sub": "900 żądań/s", "tag": "atakujący" },
      "rp": { "label": "Reverse proxy", "sub": "203.0.113.10" },
      "web": { "label": "Aplikacja WWW", "sub": "10.0.1.11" },
      "api": { "label": "Serwis API", "sub": "10.0.1.12" },
      "admin": { "label": "Panel admina", "sub": "10.0.1.13" }
    },
    "edges": { "a-r": "HTTPS", "m-r": "zalew", "r-w": "/", "r-a": "/api", "r-d": "admin.shop.example" },
    "steps": [
      {
        "title": "Jeden publiczny adres, wiele aplikacji",
        "text": [
          "shop.example to trzy aplikacje na prywatnych adresach 10.0.1.x. Internet widzi tylko jeden: 203.0.113.10, czyli <b>reverse proxy</b>.",
          "Forward proxy działa za klientów; to działa za serwery. Ana rozmawia z nim i nigdy nie dowiaduje się, co jest za nim."
        ],
        "metrics": [ { "label": "Publiczne IP", "value": "1" }, { "label": "Aplikacje za nim", "value": "3" } ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TLS kończy się na proxy",
        "text": [
          "Certyfikat i klucz prywatny shop.example są na proxy. Ono kończy handshake TLS z Aną i odszyfrowuje żądanie: <b>terminuje TLS</b>.",
          "Aplikacje nie muszą już każda zarządzać certyfikatami; w środku proxy może mówić zwykłym HTTP albo otworzyć nowe połączenie TLS."
        ],
        "flows": [ "TLS hello", "certyfikat" ],
        "callout": "cert: shop.example, *.shop.example"
      },
      {
        "title": "Routuj po hoście i ścieżce",
        "text": [
          "Teraz proxy może przeczytać żądanie, więc wybiera aplikację. <code>/api/cart</code> idzie do API, wszystko inne pod <code>/</code> do aplikacji WWW.",
          "Żądania z <b>Host</b>: admin.shop.example idą do panelu admina, i to tylko z adresów biura."
        ],
        "flows": [ "GET /", "GET /api/cart", "Host: admin" ]
      },
      {
        "title": "Cache, kompresja, rate limit",
        "text": [
          "Proxy podaje logo ze swojego cache i gzipuje strony, ze 120 KB do 30 KB. Pilnuje też <b>rate limitu</b> 50 żądań na sekundę na adres.",
          "Mallory wysyła 900 na sekundę. Ponad limit dostaje <code>429 Too Many Requests</code>, a aplikacje nigdy nie widzą jej ruchu."
        ],
        "metrics": [ { "label": "Rozmiar strony", "value": "120 → 30 KB" }, { "label": "Limit", "value": "50 / s na IP" } ],
        "flows": [ "logo (cache)", "zalew", "429" ]
      },
      {
        "title": "Powiedz aplikacji, kim jest klient",
        "text": [
          "Każde żądanie dociera teraz do API z adresu proxy, więc aplikacja logowałaby proxy, nie Anę. Proxy dodaje <b>X-Forwarded-For</b>: 198.51.100.7 (albo standardowy header <code>Forwarded</code>).",
          "To samo pudło może rozkładać żądania na wiele kopii każdej aplikacji: zobacz <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Rozkładanie obciążenia</a> w kursie System Design."
        ],
        "takeaway": "Reverse proxy działa za serwery: jeden adres, TLS, routing, cache i limity w jednym miejscu.",
        "flows": [ "GET /api/cart", "+ X-Forwarded-For" ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Aplikacja za reverse proxy loguje każdego odwiedzającego jako 10.0.0.2. Jaka jest zwykła poprawka?",
        "options": [
          "Daj każdej aplikacji własne publiczne IP",
          "Czytaj adres klienta z headera X-Forwarded-For (albo Forwarded), który dodaje proxy",
          "Wyłącz TLS na proxy",
          "Użyj zamiast tego forward proxy"
        ],
        "why": "Połączenie TCP aplikacji przychodzi od proxy. Proxy zapisuje prawdziwy adres klienta w headerze, któremu aplikacja może ufać, o ile tylko proxy może dotrzeć do aplikacji."
      },
      {
        "q": "Które zadanie pasuje do reverse proxy, a nie do forward proxy?",
        "options": [
          "Blokowanie pracownikom stron z grami",
          "Kierowanie /api do jednego serwisu, a / do innego",
          "Cache'owanie aktualizacji oprogramowania dla biura",
          "Ukrywanie, jakie strony odwiedza laptop"
        ],
        "why": "Reverse proxy stoi przed serwerami i decyduje, który z nich obsłuży żądanie. Pozostałe to zadania po stronie klienta."
      }
    ]
  }
});
