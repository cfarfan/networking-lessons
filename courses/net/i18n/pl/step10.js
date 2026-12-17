// Polski: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: żądanie i odpowiedź",
    "summary": "Przeglądarka Any prosi shop.example o /products: wychodzi linia żądania i headery, wraca kod statusu, headery i treść, a jedna wolna odpowiedź wstrzymuje następną.",
    "nodes": {
      "br": { "label": "Przeglądarka Any", "sub": "shop.example" },
      "srv": { "label": "shop.example", "sub": "serwer WWW · :443" },
      "codes": { "label": "Kody statusu", "sub": "2xx ok · 3xx szukaj gdzie indziej · 4xx błąd klienta · 5xx błąd serwera" }
    },
    "edges": { "req": "żądanie", "res": "odpowiedź" },
    "steps": [
      {
        "title": "Żądanie: linia tekstu i headery",
        "text": [
          "HTTP/1.1 to zwykły tekst. Przeglądarka wysyła <b>linię żądania</b> (metoda, ścieżka, wersja), potem headery, np. Host, potem pustą linię.",
          "GET nie ma treści; POST niósłby ją po pustej linii."
        ],
        "metrics": [ { "label": "Metoda", "value": "GET" } ],
        "flows": [ "GET /products" ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "Odpowiedź: status, headery, treść",
        "text": [
          "Serwer odpowiada linią statusu, headerami, pustą linią i <b>treścią</b> (body): tu 18 240 bajtów HTML.",
          "Content-Type mówi, czym jest treść; Content-Length mówi, gdzie się kończy."
        ],
        "metrics": [ { "label": "Status", "value": "200 OK" }, { "label": "Treść", "value": "18 240 B" } ],
        "flows": [ "200 OK" ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Kody statusu mówią, co się stało",
        "text": [
          "Trzycyfrowy <b>kod statusu</b> to pierwsze, co czyta klient. 301 Moved Permanently przychodzi z headerem Location, za którym trzeba iść; 404 Not Found znaczy, że nie ma takiej ścieżki; 503 Service Unavailable znaczy: spróbuj później."
        ],
        "metrics": [ { "label": "301", "value": "przeniesione" }, { "label": "404", "value": "nie ma" }, { "label": "503", "value": "niedostępne" } ],
        "flows": [ "301", "404", "503" ]
      },
      {
        "title": "Keep-alive: użyj połączenia ponownie",
        "text": [
          "Otwarcie połączenia TCP kosztuje RTT, więc HTTP/1.1 domyślnie trzyma je otwarte: to <b>połączenie trwałe</b> (persistent).",
          "Następne żądanie, GET /logo.png, idzie tym samym połączeniem bez nowego handshake'u."
        ],
        "subs": { "br": "1 połączenie, ponownie" },
        "metrics": [ { "label": "Oszczędzone", "value": "po 1 RTT" } ],
        "flows": [ "GET /logo.png", "200 OK" ]
      },
      {
        "title": "Jedna wolna odpowiedź blokuje kolejkę",
        "text": [
          "Nawet jeśli przeglądarka wyśle oba żądania jedno za drugim (<em>pipelining</em>), HTTP/1.1 musi odpowiadać po kolei. Budowanie /products trwa 800 ms, więc logo czeka za nim, choć jest gotowe.",
          "To <b>head-of-line blocking</b>."
        ],
        "subs": { "srv": "buduje /products…" },
        "metrics": [ { "label": "Opóźnienie logo", "value": "+800 ms" } ],
        "flows": [ "/products", "/logo.png", "products (800 ms)", "logo czeka" ],
        "callout": "logo gotowe, ale utknęło za /products"
      },
      {
        "title": "Obejście: sześć połączeń",
        "text": [
          "Przeglądarki obchodzą to, otwierając do około <b>sześciu połączeń</b> na host i rozkładając na nie żądania.",
          "To pomaga, ale każde połączenie potrzebuje własnego handshake'u i własnego okna przeciążenia."
        ],
        "takeaway": "HTTP/1.1: jedno żądanie naraz na połączenie, więc przeglądarki otwierają kilka.",
        "subs": { "br": "do 6 połączeń", "srv": "serwer WWW · :443" },
        "labels": { "req": "6 połączeń" },
        "flows": [ "poł. 1", "poł. 2", "poł. 3", "odpowiedzi" ]
      }
    ],
    "quiz": [
      {
        "q": "Klient prosi o /old-page i dostaje \"301 Moved Permanently\" z \"Location: /new-page\". Co powinien zrobić?",
        "options": [ "Pokazać stronę błędu", "Poprosić zamiast tego o /new-page", "Spróbować /old-page później", "Zamknąć połączenie" ],
        "why": "Kody 3xx znaczą \"szukaj gdzie indziej\"; header Location mówi gdzie. Przeglądarki idą za nim automatycznie."
      },
      {
        "q": "Dwa żądania idą tym samym połączeniem HTTP/1.1. Pierwsze potrzebuje 2 s na serwerze, drugie 10 ms. Kiedy może dotrzeć druga odpowiedź?",
        "options": [
          "Po około 10 ms",
          "Dopiero po wysłaniu pierwszej odpowiedzi",
          "Nigdy; HTTP/1.1 pozwala na jedno żądanie na połączenie"
        ],
        "why": "Odpowiedzi na jednym połączeniu HTTP/1.1 wracają w kolejności żądań, więc szybka czeka za wolną."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Liczenie RTT przy ładowaniu strony",
    "summary": "Zimne ładowanie shop.example przy RTT 100 ms zużywa 400 ms na DNS, TCP, TLS i żądanie HTML, zanim dotrze jakakolwiek treść; bliski węzeł CDN skraca podróże TCP, TLS i HTML z 300 ms do 30 ms.",
    "nodes": {
      "ana": { "label": "Przeglądarka Any", "sub": "zimno: bez cache" },
      "dns": { "label": "Resolver DNS", "sub": "shop.example?", "tag": "DNS" },
      "orig": { "label": "Serwer origin", "sub": "RTT 100 ms", "tag": "serwer" },
      "cdn": { "label": "Węzeł CDN", "sub": "RTT 10 ms", "tag": "CDN" }
    },
    "edges": { "a-d": "zapytanie", "a-o": "do origin", "o-a": "z powrotem", "a-c": "wszystko" },
    "steps": [
      {
        "title": "Zimne ładowanie strony",
        "text": [
          "Ana otwiera dziś shop.example pierwszy raz. Nic nie ma w cache: ani adresu, ani połączenia, ani kluczy.",
          "Żeby rachunek był widoczny, licz każdy <b>RTT</b> jako 100 ms (przykład: serwer jest daleko)."
        ],
        "metrics": [ { "label": "RTT", "value": "100 ms" }, { "label": "Upłynęło", "value": "0 ms" } ]
      },
      {
        "title": "RTT 1: DNS",
        "text": [
          "Najpierw nazwa: jedno <b>zapytanie DNS</b>, żeby dowiedzieć się, że shop.example jest pod 203.0.113.10.",
          "Ani jeden bajt strony jeszcze nie ruszył."
        ],
        "subs": { "dns": "→ 203.0.113.10" },
        "metrics": [ { "label": "RTT-y", "value": "1" }, { "label": "Upłynęło", "value": "100 ms" } ],
        "flows": [ "A?", "203.0.113.10" ]
      },
      {
        "title": "RTT 2: handshake TCP",
        "text": [
          "Dalej <b>handshake TCP</b>: SYN tam, SYN-ACK z powrotem. ACK Any może jechać z następną wiadomością, więc kosztuje to jedno RTT."
        ],
        "labels": { "a-o": "SYN", "o-a": "SYN-ACK" },
        "metrics": [ { "label": "RTT-y", "value": "2" }, { "label": "Upłynęło", "value": "200 ms" } ],
        "flows": [ "SYN", "SYN-ACK" ]
      },
      {
        "title": "RTT 3: TLS 1.3",
        "text": [
          "HTTPS potrzebuje kluczy. Handshake <b>TLS 1.3</b> zajmuje jedno RTT: ClientHello tam, ServerHello i certyfikat z powrotem. (TLS 1.2 potrzebował dwóch.)"
        ],
        "subs": { "ana": "TLS gotowy" },
        "labels": { "a-o": "ClientHello", "o-a": "ServerHello" },
        "metrics": [ { "label": "RTT-y", "value": "3" }, { "label": "Upłynęło", "value": "300 ms" } ],
        "flows": [ "ClientHello", "ServerHello + cert" ]
      },
      {
        "title": "RTT 4: HTML, a to nie koniec",
        "text": [
          "Dopiero teraz wychodzi GET /. Pierwszy bajt HTML dociera po 400 ms: to <b>time to first byte</b>.",
          "HTML wymienia potem CSS, skrypty i obrazki, które kosztują co najmniej jeszcze jedno RTT, więc treść pojawia się po 500 ms albo później."
        ],
        "labels": { "a-o": "GET", "o-a": "HTML" },
        "metrics": [ { "label": "1. bajt HTML", "value": "400 ms" }, { "label": "Strona z CSS", "value": "500+ ms" } ],
        "flows": [ "GET /", "HTML", "CSS, JS…" ]
      },
      {
        "title": "Krótsze podróże: węzeł CDN",
        "text": [
          "<b>CDN</b> stawia serwery blisko użytkowników. Podróże TCP, TLS i HTML Any idą teraz do węzła 10 ms dalej: 30 ms zamiast 300, a CSS i obrazki z cache przychodzą z tego samego miejsca.",
          "Mniej i krótszych RTT bije grubszą rurę."
        ],
        "takeaway": "Najpierw policz RTT: DNS, TCP, TLS, HTML. Każde kosztuje pełne RTT.",
        "metrics": [ { "label": "Origin", "value": "400 ms" }, { "label": "Węzeł CDN", "value": "~130 ms" } ],
        "flows": [ "TCP", "TLS", "HTML" ]
      }
    ],
    "quiz": [
      {
        "q": "Zimne ładowanie HTTPS (TLS 1.3) po ścieżce z RTT 60 ms, DNS też zajmuje 60 ms. Kiedy dotrze pierwszy bajt HTML, pomijając czas serwera?",
        "options": [ "60 ms", "180 ms", "240 ms", "360 ms" ],
        "why": "Cztery RTT: DNS, TCP, TLS 1.3 i żądanie HTML. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Która zmiana najbardziej skraca zimne ładowanie dla użytkowników daleko od origin?",
        "options": [ "Podwojenie pasma serwera", "Serwowanie z węzła CDN blisko użytkowników", "Kompresja HTML o 10%" ],
        "why": "Handshake'i i żądania kosztują RTT. Bliski węzeł skraca każde z nich; dla małej strony pasmo prawie nie ma znaczenia."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: wiele żądań na jednym połączeniu",
    "summary": "Strona produktu potrzebuje 40 małych obrazków: HTTP/2 wysyła wszystkie 40 żądań naraz jako streamy na jednym połączeniu TCP, kompresuje powtarzane headery, ale zatrzymuje każdy stream, gdy zginie jeden pakiet TCP.",
    "nodes": {
      "br": { "label": "Przeglądarka Any", "sub": "potrzebuje 40 obrazków" },
      "srv": { "label": "shop.example", "sub": "serwer HTTP/2" },
      "hp": { "label": "Tabela HPACK", "sub": "user-agent, cookie, accept… (zapisane raz)" }
    },
    "edges": { "req": "6 połączeń", "res": "obrazki" },
    "steps": [
      {
        "title": "HTTP/1.1: 40 obrazków, 7 rund",
        "text": [
          "Strona produktu ma 40 małych obrazków. Przez HTTP/1.1 przeglądarka może mieć w locie 6 żądań, po jednym na połączenie, więc potrzebuje 7 rund.",
          "Przy RTT 100 ms to około 700 ms, głównie <b>czekania</b> (przykład: malutkie obrazki, bez czasu serwera)."
        ],
        "metrics": [ { "label": "Rundy", "value": "7" }, { "label": "Czas", "value": "~700 ms" } ],
        "flows": [ "6 żądań", "6 obrazków" ]
      },
      {
        "title": "Jedno połączenie, wiele streamów",
        "text": [
          "HTTP/2 używa jednego połączenia TCP i daje każdemu żądaniu własny <b>stream</b>, numerowany 1, 3, 5… (nieparzyste dla klienta).",
          "Wszystkie 40 żądań wychodzi naraz, bez czekania na jakąkolwiek odpowiedź."
        ],
        "subs": { "br": "40 otwartych streamów" },
        "labels": { "req": "1 połączenie" },
        "metrics": [ { "label": "Połączenia", "value": "1" }, { "label": "Żądania w locie", "value": "40" } ],
        "flows": [ "stream 1", "stream 3", "stream 5", "… stream 79" ]
      },
      {
        "title": "Binarne ramki, przeplatane",
        "text": [
          "Wszystko podróżuje jako binarne <b>ramki</b> (frames): HEADERS i DATA, każda oznaczona numerem streamu. Serwer przeplata ramki wielu obrazków na tym samym połączeniu.",
          "Wszystkie 40 docierają w mniej więcej jedno RTT plus czas transferu."
        ],
        "subs": { "br": "40 obrazków gotowych" },
        "metrics": [ { "label": "Czas", "value": "~100 ms + transfer" } ],
        "flows": [ "DATA s1", "DATA s7", "DATA s3", "DATA s5" ]
      },
      {
        "title": "HPACK: powtarzane headery wysyłaj raz",
        "text": [
          "Każde żądanie powtarza te same headery: user-agent, cookies, accept. To może być 700 bajtów, 40 razy.",
          "<b>HPACK</b> trzyma tabelę po obu stronach: header widziany wcześniej idzie jako krótki indeks, więc większość żądań kurczy się do kilkudziesięciu bajtów."
        ],
        "metrics": [ { "label": "Pierwsze żądanie", "value": "~700 B" }, { "label": "Kolejne", "value": "~30 B" } ],
        "flows": [ "700 B (pierwsze)", "~30 B" ]
      },
      {
        "title": "Jeden zgubiony pakiet zatrzymuje każdy stream",
        "text": [
          "Haczyk: pod HTTP/2 wciąż jest jeden strumień bajtów TCP. Jeśli zginie jeden pakiet obrazka 4 (stream 7), TCP wstrzymuje każdy bajt za nim, aż dotrze ponowienie.",
          "Ramki innych obrazków, które już doszły, czekają niedostarczone: to <b>head-of-line blocking</b> w TCP."
        ],
        "takeaway": "HTTP/2 naprawił head-of-line blocking w HTTP, nie w TCP pod spodem.",
        "subs": { "br": "czeka na 1 ponowienie" },
        "metrics": [ { "label": "Zablok. streamy", "value": "wszystkie" }, { "label": "Dodatkowe czekanie", "value": "≥ 1 RTT" } ],
        "flows": [ "s7 zgubiony", "s9 czeka", "s11 czeka" ],
        "callout": "TCP: bajty za dziurą czekają"
      }
    ],
    "quiz": [
      {
        "q": "Dlaczego HTTP/2 może wysłać 40 żądań naraz na jednym połączeniu, a HTTP/1.1 nie?",
        "options": [
          "HTTP/2 używa UDP",
          "Każde żądanie to osobny stream, którego ramki niosą ID streamu, więc odpowiedzi mogą się przeplatać",
          "Serwery HTTP/2 są szybsze"
        ],
        "why": "ID streamów pozwalają obu stronom mieszać ramki wielu żądań na jednym połączeniu i nadal je rozdzielać."
      },
      {
        "q": "Na stratnym łączu mobilnym HTTP/2 czasem wypada gorzej niż HTTP/1.1 z 6 połączeniami. Dlaczego?",
        "options": [
          "HPACK psuje się przy stratach",
          "Jeden zgubiony pakiet blokuje wszystkie streamy na jedynym połączeniu TCP; przy 6 połączeniach blokuje tylko jedno",
          "HTTP/2 wyłącza retransmisję"
        ],
        "why": "TCP dostarcza bajty po kolei. Gdy wszystko jest na jednym połączeniu, pojedyncza strata zatrzymuje każdy stream."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 i QUIC",
    "summary": "Telefon Any ładuje shop.example przez QUIC: jedno RTT na połączenie (zero przy wznowieniu), zgubiony pakiet opóźnia tylko swój stream, a połączenie przeżywa przejście z Wi-Fi w kawiarni na 4G.",
    "nodes": {
      "ph": { "label": "Telefon Any", "sub": "HTTP/3" },
      "wifi": { "label": "Wi-Fi kawiarni", "sub": "telefon to 192.0.2.44", "tag": "sieć" },
      "lte": { "label": "Sieć 4G", "sub": "telefon to 198.51.100.77", "tag": "sieć" },
      "srv": { "label": "shop.example", "sub": "QUIC · UDP 443" }
    },
    "edges": { "p-w": "UDP", "w-s": "UDP", "p-l": "UDP", "l-s": "UDP" },
    "steps": [
      {
        "title": "QUIC: transport zbudowany od nowa na UDP",
        "text": [
          "<b>QUIC</b> działa na porcie UDP 443 i sam robi pracę transportu: niezawodne dostarczanie, streamy i kontrolę przeciążenia, wszystko szyfrowane. HTTP/3 to HTTP na nim.",
          "Zbudowanie go na UDP pozwoliło wdrożyć go w aplikacjach i przeglądarkach bez zmiany każdego routera i jądra."
        ],
        "metrics": [ { "label": "Działa na", "value": "UDP 443" }, { "label": "Szyfrowane", "value": "zawsze" } ],
        "flows": [ "QUIC", "QUIC" ]
      },
      {
        "title": "Jeden handshake zamiast dwóch",
        "text": [
          "TCP + TLS 1.3 potrzebuje dwóch RTT przed żądaniem: jednego na TCP, jednego na TLS. QUIC niesie wiadomości TLS 1.3 w swoim handshake'u, więc połączenie i klucze zajmują <b>jedno RTT</b>."
        ],
        "metrics": [ { "label": "TCP + TLS 1.3", "value": "2 RTT" }, { "label": "QUIC", "value": "1 RTT" } ],
        "flows": [ "Initial + ClientHello", "Initial + ClientHello", "ServerHello" ]
      },
      {
        "title": "0-RTT przy powrocie",
        "text": [
          "Ana była tu wczoraj, więc jej telefon zachował bilet wznowienia. Wysyła GET w swoim pierwszym pakiecie: <b>0-RTT</b>.",
          "Haczyk: atakujący mógłby odtworzyć te wczesne dane, więc serwery przyjmują je tylko dla bezpiecznych żądań jak GET."
        ],
        "subs": { "ph": "wznowione · 0-RTT" },
        "metrics": [ { "label": "Czekanie przed żądaniem", "value": "0 RTT" } ],
        "flows": [ "hello + GET", "hello + GET", "strona" ]
      },
      {
        "title": "Strata zatrzymuje tylko swój stream",
        "text": [
          "Strona pobiera CSS na streamie 0, skrypt na streamie 4 i obrazek na streamie 8. Jeden pakiet obrazka ginie.",
          "QUIC numeruje i ponawia per stream, więc streamy 0 i 4 są dostarczane od razu: każdy stream jest <b>niezależny</b>. Czeka tylko obrazek."
        ],
        "subs": { "ph": "CSS ✓ JS ✓ obrazek…" },
        "metrics": [ { "label": "Zablok. streamy", "value": "1 z 3" } ],
        "flows": [ "stream 0", "stream 4", "stream 8 zgubiony", "CSS, JS ✓" ]
      },
      {
        "title": "Wyjście z kawiarni: połączenie przeżywa",
        "text": [
          "Ana wychodzi; jej telefon przełącza się na 4G i dostaje nowy adres IP. Połączenie TCP, przywiązane do starego adresu i portu, by się zerwało.",
          "Pakiety QUIC niosą <b>connection ID</b>, więc po szybkim sprawdzeniu nowej ścieżki serwer działa dalej na tym samym połączeniu."
        ],
        "takeaway": "QUIC: start w 1 RTT, odzyskiwanie strat per stream, połączenia przeżywające zmianę sieci.",
        "subs": { "wifi": "poza zasięgiem", "ph": "to samo połączenie" },
        "metrics": [ { "label": "Nowe IP", "value": "198.51.100.77" }, { "label": "Ponowne łączenie", "value": "brak" } ],
        "flows": [ "conn ID 7f3a", "conn ID 7f3a" ]
      }
    ],
    "quiz": [
      {
        "q": "Na ścieżce z RTT 100 ms ile trzeba czekać, zanim można wysłać pierwsze żądanie HTTP na zupełnie nowym połączeniu?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "Oba: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "TCP potrzebuje jednego RTT, a TLS 1.3 kolejnego. QUIC łączy je w jedno. 0-RTT dotyczy tylko wznowienia wcześniejszej sesji."
      },
      {
        "q": "Dlaczego połączenie QUIC przeżywa przejście z Wi-Fi na 4G, a połączenie TCP nie?",
        "options": [
          "Pakiety QUIC niosą connection ID zamiast polegać na parze IP/port",
          "Sieć 4G przekazuje stare IP",
          "QUIC łączy się ponownie tak szybko, że nikt tego nie zauważa"
        ],
        "why": "TCP identyfikuje połączenie po adresach i portach, które się zmieniają. QUIC znajduje połączenie po jego ID i sprawdza nową ścieżkę."
      }
    ]
  }
});
