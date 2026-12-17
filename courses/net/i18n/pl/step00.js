// Polski: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Co się dzieje, gdy otwierasz URL",
    "summary": "Ana otwiera shop.example na Wi-Fi w kawiarni: zapytanie DNS, handshake TCP, handshake TLS i żądanie HTTP, każde to runda pakietów przez te same kilka hopów.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "Wi-Fi w kawiarni" },
      "router": { "label": "Router kawiarni", "sub": "Wi-Fi na kabel" },
      "isp": { "label": "ISP", "sub": "dostawca" },
      "dns": { "label": "Resolver DNS", "sub": "nazwy → adresy" },
      "shop": { "label": "shop.example", "sub": "serwer WWW" }
    },
    "edges": { "a-r": "Wi-Fi", "r-i": "kabel", "i-s": "internet", "i-d": "zapytanie" },
    "steps": [
      {
        "title": "Jedno kliknięcie, wiele pakietów",
        "text": [
          "Ana siedzi w kawiarni i wpisuje <code>shop.example</code>. Strona pojawia się ułamek sekundy później.",
          "Pod spodem jej laptop wysyła małe kawałki danych zwane <b>pakietami</b>. Każdy skacze z laptopa do routera kawiarni, do ISP, przez internet, do sklepu."
        ],
        "metrics": [ { "label": "Hopy do sklepu", "value": "3 łącza" } ],
        "flows": [ "pakiet", "pakiet", "pakiet" ]
      },
      {
        "title": "Najpierw: jaki adres ma shop.example?",
        "text": [
          "Pakiety niosą liczby, nie nazwy. Laptop najpierw pyta <b>resolver DNS</b>: \"Jaki jest adres shop.example?\"",
          "Resolver ma go w cache i odpowiada <code>203.0.113.10</code>. Jedno małe pytanie, jedna mała odpowiedź: około 20 ms."
        ],
        "subs": { "ana": "zna adres" },
        "metrics": [ { "label": "DNS", "value": "20 ms" }, { "label": "Razem do tej pory", "value": "20 ms" } ],
        "flows": [ "shop.example?", null, null, "203.0.113.10", null, null ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Potem: otwórz połączenie (TCP)",
        "text": [
          "Teraz laptop wie, dokąd iść. Otwiera <b>połączenie TCP</b> handshake'iem: SYN w jedną stronę, SYN-ACK z powrotem, potem ACK, który wychodzi tuż przed następną wiadomością.",
          "To kosztuje jedną podróż w obie strony, czyli RTT: 40 ms z kawiarni do sklepu i z powrotem."
        ],
        "metrics": [ { "label": "Handshake TCP", "value": "1 RTT · 40 ms" }, { "label": "Razem do tej pory", "value": "60 ms" } ],
        "flows": [ "SYN", null, null, "SYN-ACK", null, null ]
      },
      {
        "title": "Potem: uzgodnij szyfrowanie (TLS)",
        "text": [
          "Sklep używa HTTPS, więc obie strony robią <b>handshake TLS</b>: sprawdzają certyfikat sklepu i uzgadniają klucze.",
          "W TLS 1.3 to jeszcze jedno RTT: kolejne 40 ms, zanim ruszą jakiekolwiek dane strony."
        ],
        "subs": { "shop": "TLS gotowy" },
        "metrics": [ { "label": "TLS 1.3", "value": "1 RTT · 40 ms" }, { "label": "Razem do tej pory", "value": "100 ms" } ],
        "flows": [ "ClientHello", null, null, "ServerHello + cert", null, null ]
      },
      {
        "title": "Na koniec: poproś o stronę (HTTP)",
        "text": [
          "Dopiero teraz przeglądarka wysyła <b>żądanie HTTP</b>: <code>GET /</code>. Sklep buduje stronę i odsyła ją strumieniem pakietów.",
          "Czas serwera plus transfer: około 120 ms."
        ],
        "subs": { "ana": "strona gotowa" },
        "metrics": [ { "label": "HTTP", "value": "120 ms" }, { "label": "Razem", "value": "220 ms" } ],
        "flows": [ "GET /", null, null, "200 OK + HTML", null, null ]
      },
      {
        "title": "Cztery rundy, jeden łańcuch",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Prawie połowa czekania, 100 z 220 ms, to <b>podróże w obie strony</b>, zanim strona w ogóle ruszy.",
          "Ten kurs otwiera każdy kawałek: łącza, routery, adresy i protokoły na górze."
        ],
        "takeaway": "Otwarcie URL = zapytanie DNS → handshake TCP → handshake TLS → żądanie HTTP, wszystko jako pakiety przez te same hopy.",
        "metrics": [ { "label": "Start (DNS+TCP+TLS)", "value": "100 ms" }, { "label": "Razem", "value": "220 ms" } ],
        "flows": [ "pakiety", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "RTT Any do odległego sklepu to 150 ms zamiast 40 ms. Która część ładowania strony rośnie najbardziej?",
        "options": [
          "Tylko zapytanie DNS",
          "Wszystko, co wymaga podróży w obie strony: TCP, TLS i HTTP",
          "Nic: RTT nie zależy od odległości",
          "Tylko czas, który serwer spędza na budowaniu strony"
        ],
        "why": "Każdy handshake i samo żądanie kosztują co najmniej jedno RTT, więc dłuższe RTT płacisz w każdej rundzie od nowa."
      },
      {
        "q": "Dlaczego laptop rozmawia z resolverem DNS, zanim połączy się z shop.example?",
        "options": [
          "Żeby sprawdzić certyfikat sklepu",
          "Żeby znaleźć adres IP sklepu, bo pakiety adresuje się liczbami",
          "Żeby szybciej otworzyć połączenie TCP"
        ],
        "why": "Routery przekazują pakiety według adresu IP. DNS najpierw zamienia nazwę na ten adres."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Warstwy: każda dodaje własny header",
    "summary": "Żądanie HTTP Any dostaje header TCP, header IP i ramkę dookoła; każdy router wymienia tylko zewnętrzną ramkę.",
    "nodes": {
      "app": { "label": "Aplikacja", "sub": "przeglądarka · HTTP" },
      "tcp": { "label": "Transport", "sub": "TCP · porty" },
      "ip": { "label": "Sieć", "sub": "IP · adresy" },
      "link": { "label": "Łącze", "sub": "Wi-Fi / Ethernet" },
      "hana": { "label": "Ana", "sub": "laptop" },
      "r1": { "label": "Router A", "sub": "Wi-Fi → światłowód" },
      "r2": { "label": "Router B", "sub": "następny hop" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10" },
      "eth": { "label": "Hdr ramki", "sub": "14 B", "tag": "łącze" },
      "iph": { "label": "Hdr IP", "sub": "20 B", "tag": "sieć" },
      "tcph": { "label": "Hdr TCP", "sub": "20 B", "tag": "transport" },
      "data": { "label": "GET /", "sub": "HTTP · 400 B", "tag": "dane" },
      "fcs": { "label": "FCS", "sub": "4 B", "tag": "łącze" }
    },
    "edges": {
      "app-data": "pisze",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "światłowód",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "Przeglądarka pisze żądanie",
        "text": [
          "Przeglądarka Any chce stronę główną sklepu. Pisze 400-bajtowe żądanie HTTP: <code>GET /</code> plus kilka headerów.",
          "Przeglądarkę obchodzi tylko ten tekst. Dostarczenie go to zadanie <b>warstw</b> pod nią."
        ],
        "metrics": [ { "label": "Rozmiar", "value": "400 B" } ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TCP dodaje porty",
        "text": [
          "Warstwa transportowa dokłada z przodu 20-bajtowy <b>header TCP</b>: port źródłowy 51000, port docelowy 443, plus numery sekwencyjne, żeby zgubione dane dało się wysłać ponownie.",
          "Nie czyta tekstu HTTP. Tylko go opakowuje."
        ],
        "metrics": [ { "label": "Rozmiar", "value": "420 B" } ],
        "flows": [ "dane", "+20 B" ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "IP dodaje adresy",
        "text": [
          "Warstwa sieciowa dodaje 20-bajtowy <b>header IP</b>: kto wysłał, dokąd idzie (203.0.113.10) i licznik hopów (TTL).",
          "Header + zawartość to teraz pakiet IP. Routery czytają ten header, żeby wybrać następny hop."
        ],
        "metrics": [ { "label": "Rozmiar", "value": "440 B" } ],
        "flows": [ "segment", "+20 B" ],
        "callout": "do 203.0.113.10 · TTL 64"
      },
      {
        "title": "Łącze pakuje go w ramkę",
        "text": [
          "Na koniec warstwa łącza wkłada pakiet do <b>ramki</b> (frame): z przodu header ze sprzętowym adresem następnego urządzenia, na końcu 4-bajtowa suma kontrolna (FCS).",
          "Tu z rozmiarami Ethernetu: 14 + 4 bajty. To właśnie leci przez powietrze albo kabel."
        ],
        "takeaway": "Każda warstwa opakowuje to, co dostała z góry, i nigdy nie zagląda do środka.",
        "metrics": [ { "label": "Na kablu", "value": "458 B" }, { "label": "Headery", "value": "58 B" } ],
        "flows": [ "pakiet", "+18 B" ]
      },
      {
        "title": "Każdy router wymienia tylko ramkę",
        "text": [
          "Ramka żyje tylko na jednym łączu. Router A zdejmuje ramkę Wi-Fi, czyta header IP i wkłada ten sam pakiet do nowej ramki dla światłowodu.",
          "Headery IP i TCP jadą przez całą drogę; tylko TTL spada o jeden na każdym routerze. To jest <b>enkapsulacja</b>."
        ],
        "subs": { "eth": "nowa na łączu", "iph": "TTL 64 → 63" },
        "metrics": [ { "label": "Ramka", "value": "wymieniona" }, { "label": "Pakiet IP", "value": "ten sam" } ],
        "flows": [ "ramka Wi-Fi", "nowa ramka" ]
      },
      {
        "title": "Limit 1500 bajtów",
        "text": [
          "Ethernet niesie najwyżej 1500 bajtów pakietu na ramkę: to <b>MTU</b>. Headery IP i TCP zajmują z tego 40.",
          "Więc jeden pełny pakiet mieści najwyżej 1460 bajtów danych strony. Zdjęcie 1 MB potrzebuje około 700 pakietów."
        ],
        "takeaway": "Dane w TCP w IP w ramce; routery przepisują ramkę, pakiet podróżuje od końca do końca.",
        "subs": { "data": "do 1460 B" },
        "metrics": [ { "label": "MTU", "value": "1500 B" }, { "label": "Maks. danych", "value": "1460 B" }, { "label": "Koszt headerów", "value": "2,7%" } ],
        "flows": [ "pełny pakiet", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Pakiet przechodzi przez 6 routerów między Aną a sklepem. Ile razy adres docelowy IP jest przepisywany?",
        "options": [
          "6 razy, raz na router",
          "Nigdy; na każdym hopie wymieniana jest tylko ramka (header łącza)",
          "Dwa razy: na pierwszym i ostatnim routerze",
          "Tylko gdy łącze zmienia się z Wi-Fi na światłowód"
        ],
        "why": "Routery zdejmują i budują od nowa ramkę warstwy łącza, ale docelowy adres IP zostaje ten sam od końca do końca (zmienia się tylko TTL). Wyjątkiem jest NAT, o którym później."
      },
      {
        "q": "Przy MTU 1500 bajtów ile danych TCP mieści się w jednym pakiecie z 20-bajtowymi headerami IP i TCP?",
        "options": [ "1500 bajtów", "1480 bajtów", "1460 bajtów", "1442 bajty" ],
        "why": "MTU liczy pakiet IP: 1500 − 20 (IP) − 20 (TCP) = 1460 bajtów. Header Ethernetu i FCS są poza MTU."
      }
    ]
  }
});
