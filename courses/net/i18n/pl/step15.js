// Polski: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping i traceroute",
    "summary": "Z Limy Ana sprawdza pingiem, że serwer w Wirginii odpowiada, potem mapuje traceroute'em 9 hopów pomiędzy i dowiaduje się, że * * * to nie awaria.",
    "nodes": {
      "ana": { "label": "Laptop Any", "sub": "Lima" },
      "h1": { "label": "Router domowy", "sub": "hop 1" },
      "isp": { "label": "ISP, Lima", "sub": "hopy 2–4" },
      "mia": { "label": "Miami", "sub": "hopy 5–7" },
      "srv": { "label": "shop.example", "sub": "hop 9 · Wirginia" }
    },
    "edges": { "e3": "kabel podmorski" },
    "steps": [
      {
        "title": "ping: jesteś tam i jak daleko?",
        "text": [
          "<code>ping shop.example</code> wysyła ICMP <b>Echo Request</b>; serwer odsyła Echo Reply. Czas między nimi to RTT.",
          "Cztery odpowiedzi, po 118 ms, żadna nie zginęła: serwer jest osiągalny. ping nic nie mówi o ścieżce pomiędzy."
        ],
        "metrics": [ { "label": "RTT", "value": "118 ms" }, { "label": "Straty", "value": "0%" } ],
        "flows": [ "echo", "echo", "echo", "echo", "reply", "reply", "reply", "reply" ]
      },
      {
        "title": "TTL 1: pierwszy router się zdradza",
        "text": [
          "Każdy pakiet niesie <b>TTL</b> (time to live). Każdy router zmniejsza go o jeden i odrzuca pakiet, gdy dojdzie do zera, odsyłając ICMP Time Exceeded.",
          "traceroute wysyła pierwszą sondę z TTL 1. Router domowy ją odrzuca i odpowiada, ujawniając się: hop 1, 1 ms."
        ],
        "subs": { "h1": "hop 1 · 1 ms" },
        "flows": [ "TTL 1", "Time Exceeded" ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: za każdym razem hop dalej",
        "text": [
          "Kolejne sondy wychodzą z TTL 2, potem 3 i tak dalej. Każda ginie o jeden router dalej, a ten router się zgłasza.",
          "TTL 5 dociera do Miami. Czas skacze z 8 ms do 85 ms: to <b>kabel podmorski</b> z Peru, tysiące kilometrów światłowodu."
        ],
        "subs": { "isp": "hopy 2–4 · 8 ms", "mia": "hopy 5–7 · 85 ms" },
        "metrics": [ { "label": "Lima", "value": "8 ms" }, { "label": "Miami", "value": "85 ms" } ],
        "flows": [ "TTL 5", "TTL 4", "TTL 1", "Time Exceeded" ]
      },
      {
        "title": "* * * znaczy \"brak odpowiedzi\", nie \"nie działa\"",
        "text": [
          "Hop 7 pokazuje <code>* * *</code>: żadna z trzech sond nie dostała odpowiedzi. Wiele routerów limituje albo ignoruje te wiadomości ICMP, żeby się chronić.",
          "Hopy 8 i 9 odpowiadają, więc ruch wyraźnie przechodzi przez hop 7. <b>Milczący hop</b> to problem tylko wtedy, gdy każdy hop za nim też milczy."
        ],
        "flows": [ "TTL 7", "TTL 8 → 9" ],
        "callout": "hop 7: * * *  ·  hop 8: 112 ms"
      },
      {
        "title": "Cała ścieżka, hop po hopie",
        "text": [
          "Sonda z TTL 9 dociera do samego serwera, który odpowiada. traceroute się zatrzymuje: 9 hopów, 118 ms.",
          "Teraz wiesz, gdzie idzie czas: 8 ms w Peru, około 54 ms na kablu, reszta przez USA. Czytając <b>traceroute</b>, szukaj skoków, które zostają wysoko, a nie pojedynczych wolnych hopów."
        ],
        "takeaway": "ping: czy działa i jak daleko? traceroute: jakie routery są pomiędzy i gdzie idzie czas.",
        "subs": { "srv": "hop 9 · 118 ms" },
        "metrics": [ { "label": "Hopy", "value": "9" }, { "label": "Największy skok", "value": "+54 ms (kabel)" } ],
        "flows": [ "TTL 9", "TTL 9", "TTL 9", "TTL 9", "reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Traceroute pokazuje hop 4 jako * * *, a hopy 5 do 12 odpowiadają normalnie ze stałymi czasami. Co wnioskujesz?",
        "options": [
          "Hop 4 nie działa",
          "Ścieżka jest w porządku; hop 4 po prostu nie odpowiada na te sondy",
          "Pakiety giną na hopie 4",
          "Cel jest nieosiągalny"
        ],
        "why": "Dalsze hopy mogą odpowiedzieć tylko, jeśli pakiety przejdą przez hop 4. Przekazuje on ruch, ale nie wysyła odpowiedzi ICMP, na które czeka traceroute."
      },
      {
        "q": "Jak traceroute sprawia, że każdy router na ścieżce się przedstawia?",
        "options": [
          "Pyta każdy router o nazwę przez DNS",
          "Wysyła sondy z TTL 1, 2, 3…, więc każdy router po kolei odrzuca jedną i odpowiada Time Exceeded",
          "Czyta trasę z odpowiedzi serwera",
          "Pinguje każdy router w internecie"
        ],
        "why": "Router, który odrzuca pakiet z wyczerpanym TTL, odsyła ICMP Time Exceeded, co ujawnia jego adres i RTT do niego."
      }
    ]
  },
  "packet-capture": {
    "title": "Czytanie przechwyconych pakietów",
    "summary": "Wywołanie API, które powinno trwać 0,2 s, trwa 1,6 s; przechwycenie czytane linia po linii pokazuje zdrowy handshake, szybki serwer i trzy retransmisje na stratnym łączu.",
    "nodes": {
      "app": { "label": "Aplikacja Any", "sub": "198.51.100.7" },
      "net": { "label": "Ścieżka sieciowa", "sub": "RTT 35 ms" },
      "api": { "label": "api.shop.example", "sub": "203.0.113.20:443" },
      "cap": { "label": "tcpdump na routerze · port 443", "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Linie 1–3: handshake",
        "text": [
          "Ana przechwytuje swoje wolne wywołanie tcpdumpem na routerze domowym, po kablowej stronie Wi-Fi. Każda linia to jeden pakiet: znacznik czasu, kierunek i co niósł.",
          "SYN wychodzi, SYN-ACK wraca 35 ms później, ACK wychodzi. Ta przerwa to <b>RTT</b>: ścieżka działa i nie jest wolna."
        ],
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "SYN", "SYN", "SYN-ACK", "SYN-ACK" ]
      },
      {
        "title": "Linie 4–6: TLS, potem zapieczętowane dane",
        "text": [
          "Dalej idą ClientHello i ServerHello: handshake TLS, jeszcze jedno RTT.",
          "Potem GET leci jako <b>Application Data</b>. Przechwycenie pokazuje jego rozmiar i czas, nigdy ścieżkę ani headery, chyba że dasz Wiresharkowi klucze sesji."
        ],
        "subs": { "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B" },
        "flows": [ "ClientHello", "ClientHello", "ServerHello", "ServerHello" ]
      },
      {
        "title": "Linia 7: serwer dostał żądanie",
        "text": [
          "Po 0,145 s przychodzi <b>ACK</b> serwera dla GET. To dowód, że żądanie dotarło do serwera; sieć go nie zgubiła.",
          "Serwer zaczyna wysyłać odpowiedź po 0,180 s. Przygotowanie jej zajęło mu tylko około 50 ms."
        ],
        "subs": { "cap": "0.145 ← ACK · 0.180 ← App Data 1380 B (odpowiedź)" },
        "metrics": [ { "label": "Czas serwera", "value": "~50 ms" } ],
        "flows": [ "GET (zapieczęt.)", "GET (zapieczęt.)", "ACK", "ACK" ]
      },
      {
        "title": "Linie 8–10: ten sam pakiet, jeszcze trzy razy",
        "text": [
          "Odpowiedź nigdy nie dociera do Any: Wi-Fi ją gubi. Bez ACK serwer czeka i wysyła ją znowu, i znowu. Wireshark oznacza każdą jako <b>[TCP Retransmission]</b>.",
          "Czekanie się podwaja, 200, 400, 800 ms: to backoff timera retransmisji TCP. Czwarta kopia w końcu dociera po 1,58 s."
        ],
        "subs": { "net": "Wi-Fi gubi pakiety", "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]" },
        "metrics": [ { "label": "Retransmisje", "value": "3" }, { "label": "Stracony czas", "value": "1,4 s" } ],
        "flows": [ "dane (zgubione)", "retransmisja", "retransmisja", "w końcu" ]
      },
      {
        "title": "Werdykt: łącze, nie serwer",
        "text": [
          "Czytane razem linie opowiadają historię: szybki handshake, szybki serwer, odpowiedź zgubiona trzy razy w drodze powrotnej.",
          "Naprawić trzeba Wi-Fi, nie kod. <b>Przechwycenie pakietów</b> pozwala udowodnić, która warstwa jest winna, zamiast zgadywać."
        ],
        "takeaway": "W przechwyceniu szukaj przerw: RTT przy handshake'u, czas serwera po żądaniu, retransmisje pomiędzy.",
        "subs": { "cap": "razem 1,6 s = 0,2 s pracy + 1,4 s timeoutów retransmisji" },
        "metrics": [ { "label": "Oczekiwane", "value": "0,2 s" }, { "label": "Zmierzone", "value": "1,6 s" } ],
        "flows": [ "odpowiedź", "odpowiedź" ]
      }
    ],
    "quiz": [
      {
        "q": "W przechwyceniu serwer ACK-uje żądanie 30 ms po wysłaniu, ale pierwszy bajt odpowiedzi przychodzi 4 s później, bez retransmisji. Gdzie jest problem?",
        "options": [
          "Straty pakietów w sieci",
          "Serwer albo to, co woła (baza danych, inne serwisy)",
          "Handshake TLS",
          "DNS"
        ],
        "why": "Szybki ACK pokazuje, że żądanie doszło; długa cisza bez retransmisji znaczy, że serwer był zajęty pracą, a nie że pakiety ginęły."
      },
      {
        "q": "Dlaczego w zwykłym przechwyceniu pakietów nie widać URL-a żądania HTTPS?",
        "options": [
          "tcpdump wyrzuca headery HTTP",
          "Leci wewnątrz TLS jako zaszyfrowane Application Data",
          "URL-e wysyła się przez UDP",
          "URL jest tylko w zapytaniu DNS"
        ],
        "why": "Po handshake'u TLS wszystko, łącznie z metodą, ścieżką i headerami, jest zaszyfrowane. Widzisz tylko rozmiary i czasy, chyba że załadujesz klucze sesji."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Rozmowa rekrutacyjna: \"strona jest wolna\", znajdź warstwę",
    "summary": "Pytany, czemu shop.example jest wolne, dzielisz curlem jedno żądanie na DNS, połączenie, TLS, czekanie na serwer i pobieranie, a liczby wskazują backend, nie sieć.",
    "nodes": {
      "curl": { "label": "Twój laptop", "sub": "czasy curl -w" },
      "dns": { "label": "Zapytanie DNS", "sub": "nazwa → adres" },
      "tcp": { "label": "Połączenie TCP", "sub": "jedno RTT" },
      "tls": { "label": "Handshake TLS", "sub": "klucze i certyfikat" },
      "ttfb": { "label": "Czekanie na 1. bajt", "sub": "serwer pracuje" },
      "dl": { "label": "Pobieranie", "sub": "treść dociera" },
      "app": { "label": "Serwer aplikacji", "sub": "log żądań" },
      "db": { "label": "Baza danych", "sub": "tabela orders" }
    },
    "edges": { "w-a": "zajrzyj do środka", "a-db": "zapytanie" },
    "steps": [
      {
        "title": "\"Strona jest wolna.\" Zmierz, zanim zgadniesz",
        "text": [
          "Rekruter mówi, że shop.example wydaje się wolne. Nie zgaduj. Jedno żądanie przechodzi przez warstwy po kolei: nazwa, połączenie, szyfrowanie, serwer, transfer.",
          "Zmierz każdą. <code>curl -w</code> wypisuje moment końca każdej fazy; to czasy <b>skumulowane</b>, więc odejmuj, żeby dostać udział każdej warstwy."
        ],
        "metrics": [ { "label": "Razem", "value": "2,6 s" } ],
        "flows": [ "1", "2", "3", "4", "5" ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "Zapytanie o nazwę zajęło 2 ms: odpowiedź przyszła z bliskiego cache. DNS nie jest problemem.",
          "Gdyby to było 1–2 s, patrzyłbyś na <b>resolver</b>: timeouty, wolny upstream, brak cache."
        ],
        "subs": { "dns": "2 ms · z cache" },
        "flows": [ "2 ms" ]
      },
      {
        "title": "Połączenie 35 ms, TLS 73 ms: sieć jest OK",
        "text": [
          "Connect skończył się po 37 ms, więc handshake TCP zajął 35 ms: to jedno <b>RTT</b> do serwera. TLS skończył się po 110 ms: jeszcze dwa RTT, bo ten serwer wciąż używa TLS 1.2 (TLS 1.3 potrzebuje jednego).",
          "Oba pasują do zdrowej ścieżki 35 ms. Bez strat, bez objazdów: sieć nie jest problemem."
        ],
        "subs": { "tcp": "35 ms = 1 RTT", "tls": "73 ms ≈ 2 RTT" },
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "35 ms", "73 ms" ]
      },
      {
        "title": "Pierwszy bajt po 2,51 s: serwer na tym siedział",
        "text": [
          "Żądanie wyszło po 0,110 s; pierwszy bajt odpowiedzi wrócił po 2,510 s. To 2,4 s <b>time to first byte</b>, minus jedno RTT na samą podróż.",
          "Przez około 2,36 s nic nie było na kablu. Serwer, albo coś, na co czeka, był zajęty."
        ],
        "subs": { "ttfb": "2,4 s" },
        "metrics": [ { "label": "Time to first byte", "value": "2,4 s" } ],
        "flows": [ "2,4 s" ]
      },
      {
        "title": "Pobieranie 90 ms: transfer jest OK",
        "text": [
          "Strona 120 KB dotarła potem w 90 ms. Pasmo nie jest wąskim gardłem, a CDN niewiele by pomógł: oszczędza RTT, nie 2,4 s pracy serwera.",
          "Bilans: 0,2 s <b>sieci</b>, 2,4 s serwera. Znalazłeś warstwę."
        ],
        "subs": { "dl": "90 ms · 120 KB" },
        "metrics": [ { "label": "Sieć", "value": "0,2 s" }, { "label": "Serwer", "value": "2,4 s" } ],
        "flows": [ "90 ms" ]
      },
      {
        "title": "Teraz kop w backendzie",
        "text": [
          "Następny krok jest wewnątrz aplikacji: jej logi i trace'y dla tego żądania. Pokazują 2,3 s spędzone w jednym zapytaniu do bazy, które skanuje każdy wiersz tabeli orders.",
          "Naprawia to indeks. Twoja odpowiedź na rozmowie: zmierz każdą warstwę, znajdź <b>wolną warstwę</b>, potem schodź głębiej tylko tam."
        ],
        "takeaway": "Wolna strona? Podziel żądanie: DNS, połączenie, TLS, pierwszy bajt, pobieranie. Największa przerwa wskazuje warstwę.",
        "subs": { "db": "pełny skan: 2,3 s" },
        "flows": [ "trace", "zapytanie 2,3 s" ]
      }
    ],
    "quiz": [
      {
        "q": "curl raportuje: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (sekundy). Gdzie jest większość czasu?",
        "options": [ "Serwer", "Rozwiązywanie DNS", "Handshake TLS", "Pobieranie" ],
        "why": "Czasy są skumulowane: DNS skończył się po 0,9 s, a każda późniejsza faza dodała mniej niż 0,1 s. Sprawdź resolver."
      },
      {
        "q": "Faza połączenia TCP trwa 1,03 s do serwera, który pinguje 30 ms. Co podejrzewasz?",
        "options": [
          "Bazę danych",
          "Ścieżkę sieciową: straty albo retransmisje przy handshake'u",
          "Cache przeglądarki",
          "DNS"
        ],
        "why": "Handshake powinien kosztować jedno RTT. Dodatkowa sekunda pasuje do zgubionego SYN, ponowionego po początkowym 1-sekundowym timeoucie TCP: problem sieciowy."
      }
    ]
  }
});
