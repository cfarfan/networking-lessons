// Polski: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Porty i sockety",
    "summary": "Laptop Any uruchamia naraz przeglądarkę, grę i pocztę: adres IP doprowadza pakiety do laptopa, numer portu doprowadza każdy do właściwego programu.",
    "nodes": {
      "web": { "label": "Przeglądarka", "sub": "shop.example" },
      "game": { "label": "Gra", "sub": "mecz na żywo" },
      "mail": { "label": "Poczta", "sub": "sprawdza skrzynkę" },
      "os": { "label": "Stos sieciowy OS", "sub": "jeden adres IP", "tag": "jądro" },
      "shop": { "label": "Serwer WWW", "sub": "203.0.113.10", "tag": "serwer" },
      "gsrv": { "label": "Serwer gry", "sub": "198.51.100.7", "tag": "serwer" },
      "msrv": { "label": "Serwer poczty", "sub": "203.0.113.25", "tag": "serwer" }
    },
    "edges": { "o-s": "TCP", "o-g": "UDP", "o-m": "TCP" },
    "groups": { "lap": "Laptop Any · 192.0.2.10" },
    "steps": [
      {
        "title": "Trzy programy, jeden adres",
        "text": [
          "Laptop Any ma jeden adres IP, 192.0.2.10. Teraz przeglądarka, gra i poczta rozmawiają z internetem jednocześnie.",
          "IP doprowadza każdy pakiet do laptopa. Ale który <b>program</b> ma dostać który?"
        ],
        "metrics": [ { "label": "Adresy IP", "value": "1" }, { "label": "Programy online", "value": "3" } ],
        "flows": [ "pakiet", "pakiet", "pakiet" ]
      },
      {
        "title": "Serwery czekają na znanych portach",
        "text": [
          "<b>Port</b> to 16-bitowa liczba (0–65535), która nazywa jeden program na maszynie. Serwery słuchają na uzgodnionych numerach.",
          "HTTPS używa 443, a bezpieczna poczta IMAP 993. Serwer tej gry po prostu wybrał 27015."
        ],
        "subs": { "shop": "203.0.113.10 :443", "gsrv": "198.51.100.7 :27015", "msrv": "203.0.113.25 :993" },
        "labels": { "o-s": "TCP :443", "o-g": "UDP :27015", "o-m": "TCP :993" },
        "metrics": [ { "label": "Rozmiar portu", "value": "16 bitów" }, { "label": "HTTPS", "value": ":443" } ]
      },
      {
        "title": "Każda aplikacja dostaje tymczasowy port",
        "text": [
          "Gdy aplikacja otwiera połączenie, OS daje jej wolny <b>port efemeryczny</b> z wysokiego zakresu (49152–65535 według reguły IANA).",
          "Przeglądarka dostaje 51000, gra 51001, poczta 51002. Każdy pakiet wysłany przez Anę niesie ten numer jako port źródłowy."
        ],
        "subs": { "web": "port 51000", "game": "port 51001", "mail": "port 51002" },
        "flows": [ ":51000", ":51001", ":51002" ]
      },
      {
        "title": "Port wybiera program",
        "text": [
          "Przychodzi odpowiedź z serwera poczty zaadresowana do 192.0.2.10, port 51002. OS czyta port i oddaje dane tylko poczcie.",
          "Rozdzielanie przychodzących pakietów do programów według portu to <b>demultipleksacja</b>."
        ],
        "takeaway": "IP znajduje maszynę; port znajduje program.",
        "flows": [ "do :51002", "nowy mail" ],
        "callout": "port docel. 51002 → Poczta"
      },
      {
        "title": "Socket i jego 5-tuple",
        "text": [
          "Koniec rozmowy po stronie programu to <b>socket</b>. OS odróżnia sockety po pięciu wartościach: źródłowe IP, port źródłowy, docelowe IP, port docelowy i protokół.",
          "Otwórz drugą kartę do tego samego sklepu, a różni się tylko port źródłowy (51003), i to wystarcza."
        ],
        "takeaway": "Zmień którąkolwiek z pięciu wartości, a to już inne połączenie.",
        "subs": { "web": "porty 51000, 51003" },
        "metrics": [ { "label": "Wartości na połączenie", "value": "5" } ],
        "flows": [ "karta 1", "karta 2", ":51000", ":51003" ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "Laptop Bena prowadzi dwie wideorozmowy z tym samym serwerem, obie przez UDP na port 3478. Jak jego OS je rozróżnia?",
        "options": [
          "Po porcie docelowym",
          "Po porcie źródłowym, który dostała każda rozmowa",
          "Po adresie IP serwera",
          "Nie da rady: działa tylko jedna rozmowa na serwer"
        ],
        "why": "Docelowe IP, port docelowy i protokół są takie same, więc to port źródłowy sprawia, że dwa 5-tuple się różnią."
      },
      {
        "q": "Pakiet dociera do 192.0.2.10 z portem docelowym 993. Co decyduje, który program go przeczyta?",
        "options": [
          "Router przed laptopem",
          "Adres IP",
          "OS, który szuka socketu przypiętego do portu 993 (i reszty 5-tuple)"
        ],
        "why": "Routery używają tylko adresu IP. Gdy pakiet jest już na maszynie, OS dopasowuje port (i resztę wartości) do socketu."
      }
    ]
  },
  "udp": {
    "title": "UDP: wyślij i miej nadzieję",
    "summary": "Rozmowa głosowa i gra Any lecą przez UDP: bez handshake'u, bez ponowień, bez kolejności, a zgubiony pakiet jest po prostu pomijany, bo spóźniony i tak byłby bezużyteczny.",
    "nodes": {
      "ana": { "label": "Telefon Any", "sub": "rozmowa głosowa" },
      "net": { "label": "Internet", "sub": "best effort" },
      "ben": { "label": "Telefon Bena", "sub": "odtwarza dźwięk" },
      "hdr": { "label": "Header UDP · 8 bajtów", "sub": "port źr. · port doc. · długość · suma" },
      "game": { "label": "Serwer gry", "sub": "30 aktualizacji / s", "tag": "serwer" }
    },
    "edges": { "a-n": "UDP", "n-b": "UDP", "g-a": "pozycje" },
    "steps": [
      {
        "title": "Bez handshake'u: po prostu wyślij",
        "text": [
          "Ana dzwoni do Bena. Jej telefon zamienia każde 20 ms dźwięku w jeden <b>datagram</b> i od razu wysyła go przez UDP.",
          "Nie ma konfiguracji ani połączenia: pierwszy pakiet już niesie głos."
        ],
        "metrics": [ { "label": "Pakiety", "value": "50 / s" }, { "label": "Czas startu", "value": "0 ms" } ],
        "flows": [ "#1", "#1" ]
      },
      {
        "title": "Malutki header",
        "text": [
          "<b>Header UDP</b> ma tylko 8 bajtów: port źródłowy, port docelowy, długość i suma kontrolna, po 2 bajty każde.",
          "Header TCP ma co najmniej 20 bajtów. UDP dodaje do IP porty i sumę kontrolną, i nic więcej."
        ],
        "metrics": [ { "label": "Header UDP", "value": "8 bajtów" }, { "label": "Header TCP", "value": "≥ 20 bajtów" } ],
        "flows": [ "8 B + głos" ]
      },
      {
        "title": "2% pakietów nigdy nie dociera",
        "text": [
          "Sieć działa na zasadzie <b>best effort</b>: może gubić pakiety. W tej rozmowie ginie 2%, jeden pakiet na pięćdziesiąt.",
          "UDP tego nie zauważa i nie wysyła ponownie. Aplikacja Bena ukrywa każdą 20-ms dziurę, wygładzając ją."
        ],
        "subs": { "ben": "dziura: 20 ms pominięte" },
        "metrics": [ { "label": "Straty", "value": "2%" }, { "label": "Ponowienia", "value": "0" } ],
        "flows": [ "#7", "#8 zgubiony", "#7" ]
      },
      {
        "title": "Spóźnione jest bezużyteczne",
        "text": [
          "Czemu nie wysłać ponownie? Telefon Bena odtwarza dźwięk z buforem tylko około 60 ms. Ponowienie wymagałoby RTT plus timeoutu, więc dotarłoby, gdy jego moment już minął.",
          "Dla dźwięku na żywo pakiet, który przychodzi <b>za późno</b>, jest tak samo zły jak zgubiony."
        ],
        "takeaway": "Gdy stare dane nie mają wartości, ponawianie tylko dodaje opóźnienie.",
        "flows": [ "#8 jeszcze raz?" ],
        "callout": "#8 był potrzebny 100 ms temu: wyrzuć"
      },
      {
        "title": "Kolejności też brak: decyduje aplikacja",
        "text": [
          "UDP oddaje datagramy aplikacji w takiej kolejności, w jakiej przyszły. Serwer gry wysyła 30 aktualizacji pozycji na sekundę; jeśli 41 zginie, 42 zastąpi ją 33 ms później.",
          "Aplikacje, którym zależy, dodają własne <b>numery sekwencyjne</b> i po prostu ignorują wszystko starsze od tego, co mają."
        ],
        "subs": { "ana": "rozmowa + gra" },
        "metrics": [ { "label": "Aktualizacja co", "value": "33 ms" } ],
        "flows": [ "poz. 41", "poz. 42" ]
      },
      {
        "title": "Gdzie UDP wygrywa",
        "text": [
          "UDP pasuje do krótkich pytań i danych na żywo: zapytanie <b>DNS</b> to jeden datagram tam i jeden z powrotem, a aplikacja przy timeoucie po prostu pyta znowu. Głos, wideorozmowy i gry go używają, bo świeże bije kompletne."
        ],
        "takeaway": "UDP: porty i suma kontrolna. Kolejność, ponowienia i tempo zależą od aplikacji.",
        "flows": [ "głos", "głos", "poz. 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Transmisja sportowa na żywo przez UDP gubi klatkę 900. Widz ogląda już klatkę 960. Co powinien zrobić odtwarzacz?",
        "options": [
          "Poprosić serwer o ponowne wysłanie klatki 900",
          "Zatrzymać się, aż przyjdzie klatka 900",
          "Pominąć ją i dalej grać najnowsze klatki",
          "Przejść na większy header UDP"
        ],
        "why": "Klatka 900 to już przeszłość. Dla danych na żywo pominięcie dziury kosztuje mniej niż czekanie na ponowienie."
      },
      {
        "q": "Jak duży jest header UDP?",
        "options": [ "8 bajtów", "20 bajtów", "40 bajtów" ],
        "why": "Cztery pola po 2 bajty: port źródłowy, port docelowy, długość, suma kontrolna. TCP potrzebuje co najmniej 20 bajtów."
      }
    ]
  },
  "tcp-handshake": {
    "title": "Trójstronny handshake TCP",
    "summary": "Laptop Any w Limie otwiera połączenie TCP z serwerem w Wirginii, 120 ms dalej: trzy segmenty, jedno RTT, zanim pójdzie choć bajt danych.",
    "nodes": {
      "ana": { "label": "Laptop Any", "sub": "Lima" },
      "srv": { "label": "shop.example", "sub": "Wirginia · :443" },
      "tl": { "label": "Oś czasu", "sub": "t = 0 ms" }
    },
    "edges": { "a-s": "do serwera", "s-a": "do Any" },
    "steps": [
      {
        "title": "Lima–Wirginia: 120 ms RTT",
        "text": [
          "Ana chce stronę z serwera w Wirginii. Pakiet leci około 60 ms w każdą stronę, więc jeden <b>round trip time</b> (RTT) to 120 ms.",
          "TCP nie wyśle danych, dopóki obie strony nie zgodzą się, że połączenie istnieje."
        ],
        "metrics": [ { "label": "RTT", "value": "120 ms" }, { "label": "W jedną stronę", "value": "60 ms" } ]
      },
      {
        "title": "SYN: \"pogadajmy, zaczynam od 8152\"",
        "text": [
          "Laptop Any wysyła segment <b>SYN</b>. Niesie on jej początkowy numer sekwencyjny, losową 32-bitową wartość; tu przykładowe 8152.",
          "Losowe numery startowe sprawiają, że zabłąkane segmenty ze starego połączenia albo ślepy atakujący nie pasują."
        ],
        "subs": { "tl": "t = 60 ms: SYN dociera" },
        "labels": { "a-s": "SYN" },
        "flows": [ "SYN seq=8152" ],
        "callout": "SYN, seq = 8152 (przykład; prawdziwe są losowe)"
      },
      {
        "title": "SYN-ACK: \"mam, zaczynam od 30117\"",
        "text": [
          "Serwer odpowiada jednym segmentem <b>SYN-ACK</b>: własny losowy start (przykładowo 30117) i ack = 8153, czyli \"dostałem twój SYN, wyślij następny bajt 8153\".",
          "Dociera do Any 120 ms po tym, jak zaczęła."
        ],
        "subs": { "tl": "t = 120 ms: SYN-ACK dociera" },
        "labels": { "s-a": "SYN-ACK" },
        "flows": [ "SYN-ACK" ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, a tuż za nim dane",
        "text": [
          "Ana wysyła końcowe <b>ACK</b> (ack = 30118) i może w tym samym locie dołożyć swoje żądanie. Handshake kosztował jedno pełne RTT, zanim ruszyły jakiekolwiek dane.",
          "Żądanie dociera po 180 ms; pierwszy bajt odpowiedzi dociera do Any po 240 ms."
        ],
        "takeaway": "Nowe połączenie TCP kosztuje jedno RTT przed danymi.",
        "subs": { "tl": "t = 240 ms: 1. bajt odpowiedzi" },
        "labels": { "a-s": "ACK + żądanie", "s-a": "dane" },
        "metrics": [ { "label": "Handshake", "value": "120 ms" }, { "label": "1. bajt odpowiedzi", "value": "240 ms" } ],
        "flows": [ "ACK + GET", "strona" ]
      },
      {
        "title": "Zamykanie: jeden FIN na kierunek",
        "text": [
          "Gdy Ana kończy, każda strona wysyła <b>FIN</b> (\"ode mnie już nic\"), a druga go ACK-uje: do czterech segmentów, często trzy, gdy ACK jedzie razem z FIN.",
          "Strona, która zamknęła pierwsza, czeka chwilę w TIME-WAIT, żeby spóźnione zabłąkane segmenty wygasły."
        ],
        "takeaway": "Otwarcie: SYN, SYN-ACK, ACK. Zamknięcie: FIN i ACK w każdą stronę.",
        "subs": { "tl": "zamknięte · Ana w TIME-WAIT" },
        "labels": { "a-s": "FIN", "s-a": "ACK, FIN" },
        "flows": [ "FIN", "ACK + FIN" ]
      }
    ],
    "quiz": [
      {
        "q": "Telefon w Madrycie otwiera nowe połączenie TCP z serwerem 80 ms dalej (RTT) i wysyła żądanie zaraz po handshake'u. Kiedy najwcześniej dotrze pierwszy bajt odpowiedzi?",
        "options": [ "80 ms", "160 ms", "240 ms", "40 ms" ],
        "why": "Jedno RTT na SYN/SYN-ACK, potem jedno RTT na żądanie i odpowiedź: 2 × 80 ms = 160 ms (pomijając czas serwera)."
      },
      {
        "q": "Dlaczego każda strona wybiera losowy początkowy numer sekwencyjny zamiast zaczynać od 0?",
        "options": [
          "Żeby skompresować header",
          "Żeby segmenty ze starego połączenia albo od ślepego atakującego raczej nie pasowały do nowego",
          "Żeby przyspieszyć handshake"
        ],
        "why": "Segment jest przyjmowany tylko, gdy jego numer sekwencyjny mieści się w oczekiwanym oknie. Losowe starty sprawiają, że stare lub podrobione segmenty prawie zawsze chybiają."
      }
    ]
  }
});
