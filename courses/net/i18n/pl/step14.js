// Polski: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Firewalle, które śledzą połączenia",
    "summary": "Router domowy wpuszcza odpowiedzi na połączenia zaczęte przez Anę, odrzuca skan portu 22 od obcego i otwiera SSH tylko dla jednego zaufanego adresu.",
    "nodes": {
      "laptop": { "label": "Laptop Any", "sub": "192.168.1.20" },
      "nas": { "label": "Domowy NAS", "sub": "SSH na porcie 22" },
      "fw": { "label": "Router domowy", "sub": "wyjście: tak · wejście: nie", "tag": "firewall" },
      "table": { "label": "Tabela połączeń", "sub": "(pusta)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "office": { "label": "Ana w pracy", "sub": "192.0.2.10" },
      "mallory": { "label": "Mallory", "sub": "198.51.100.66", "tag": "atakujący" }
    },
    "edges": { "l-f": "wyjście", "f-s": "TCP :443", "f-t": "zapisz", "m-f": "SYN :22", "o-f": "SSH :22", "f-n": "dozwolone" },
    "groups": { "home": "Sieć domowa" },
    "steps": [
      {
        "title": "Zacznij od \"nie\"",
        "text": [
          "Router domowy Any jest też firewallem. Jego polityka mieści się w jednej linii: wszystko ze środka może wyjść, nic z zewnątrz nie może wejść.",
          "Ta druga połowa to <b>default deny</b>: pakiet jest odrzucany, chyba że pozwala na niego jakaś reguła."
        ],
        "metrics": [ { "label": "Wychodzący", "value": "tak" }, { "label": "Przychodzący", "value": "nie" } ],
        "flows": [ "SYN" ]
      },
      {
        "title": "Wyjście zapisuje połączenie",
        "text": [
          "Ana otwiera shop.example. Gdy jej SYN wychodzi, firewall zapisuje połączenie w swojej <b>tabeli połączeń</b>: jej adres i port, adres i port strony, protokół, stan."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 TCP" },
        "flows": [ "SYN", "SYN", "nowy wpis" ]
      },
      {
        "title": "Odpowiedzi pasują do wpisu, więc wchodzą",
        "text": [
          "SYN-ACK strony i każdy kolejny pakiet przychodzą z zewnątrz. Ruch przychodzący jest domyślnie zabroniony, ale te pakiety dokładnie pasują do wpisu, więc przechodzą.",
          "To czyni firewall <b>stanowym</b> (stateful): decyduje na podstawie tego, co pamięta, a nie tylko pakietu przed sobą."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED" },
        "flows": [ "SYN-ACK", "pasuje", "SYN-ACK" ]
      },
      {
        "title": "Skan nic nie znajduje",
        "text": [
          "Mallory skanuje internet w poszukiwaniu SSH i wysyła SYN na publiczny adres Any, port 22. Żaden wpis nie pasuje: nikt w środku tego nie zaczął.",
          "Żadna reguła też na to nie pozwala, więc firewall go <b>odrzuca</b> bez odpowiedzi. Dla Mallory adres wygląda na pusty."
        ],
        "metrics": [ { "label": "Wynik skanu", "value": "brak odpowiedzi" } ],
        "flows": [ "SYN :22", "brak" ],
        "callout": "→ :22 · brak wpisu, brak reguły: odrzucony"
      },
      {
        "title": "Otwórz jedne drzwi, dla jednego adresu",
        "text": [
          "Ana chce SSH do swojego NAS-a z pracy. Dodaje <b>regułę</b> po porcie i adresie: zezwól na TCP 22 tylko z 192.0.2.10, przekierowane do NAS-a.",
          "Jej biuro przechodzi. Mallory, z każdego innego adresu, wciąż jest odrzucana."
        ],
        "takeaway": "Stanowy firewall wpuszcza odpowiedzi na to, co sam zacząłeś, plus tylko to, co nazywa reguła. Wszystko inne jest odrzucane.",
        "subs": { "fw": "allow tcp/22 from 192.0.2.10" },
        "flows": [ "SSH", "SSH", "SYN :22" ]
      }
    ],
    "quiz": [
      {
        "q": "Laptop Bena za stanowym firewallem streamuje muzykę przez UDP. Dlaczego pakiety z muzyką wchodzą, choć ruch przychodzący jest zabroniony?",
        "options": [
          "UDP nigdy nie jest filtrowane",
          "Firewall zapisał jego wychodzący przepływ UDP i wpuszcza pakiety, które do niego pasują",
          "Serwer muzyki jest domyślnie na liście dozwolonych",
          "Firewall filtruje tylko TCP na porcie 22"
        ],
        "why": "Stanowe firewalle śledzą też przepływy UDP: wychodzący pakiet tworzy wpis, a odpowiedzi z tego adresu i portu do niego pasują, aż wpis wygaśnie."
      },
      {
        "q": "Reguła pozwala na TCP 443 skądkolwiek do serwera WWW, a default deny obejmuje resztę. Który przychodzący pakiet zostanie odrzucony?",
        "options": [
          "SYN na port 443 z 198.51.100.5",
          "SYN na port 3306 (MySQL) z 198.51.100.5",
          "Odpowiedź na połączenie, które zaczął serwer WWW",
          "SYN na port 443 z 203.0.113.9"
        ],
        "why": "Port 3306 nie pasuje do żadnej reguły ani istniejącego połączenia, więc default deny go odrzuca."
      }
    ]
  },
  "dos-floods": {
    "title": "Ataki DoS przez zalewanie",
    "summary": "Serwer gry pada dwa razy: SYN flood zapełnia jego tabelę półotwartych połączeń, dopóki SYN cookies tego nie naprawią, potem atak DNS amplification zapełnia jego łącze, dopóki scrubbing wyżej go nie wchłonie.",
    "nodes": {
      "players": { "label": "Gracze", "sub": "5000 online" },
      "bots": { "label": "Botnet", "sub": "20 000 hostów", "tag": "atakujący" },
      "server": { "label": "Serwer gry", "sub": "203.0.113.40" },
      "table": { "label": "Tabela półotwartych", "sub": "12 / 1024 miejsc" },
      "dns": { "label": "Otwarte resolvery DNS", "sub": "odpowiadają każdemu" },
      "scrub": { "label": "Sieć scrubbingu", "sub": "anycast, wiele lokalizacji" }
    },
    "edges": { "p-s": "gra", "b-s": "SYN flood", "s-t": "półotwarte", "b-d": "małe zapytania", "d-s": "ogromne odp.", "d-x": "ogromne odp.", "p-x": "gra", "x-s": "tylko czysty" },
    "steps": [
      {
        "title": "Zwykły wieczór",
        "text": [
          "Serwer gry obsługuje 5000 graczy. Każdy loguje się przez TCP, więc każde nowe połączenie zaczyna się od zwykłego SYN, SYN-ACK, ACK.",
          "Między SYN-ACK a końcowym ACK serwer trzyma notatkę o <b>półotwartym</b> połączeniu. Ma miejsce na 1024 takie."
        ],
        "metrics": [ { "label": "Gracze", "value": "5000" }, { "label": "Półotwarte", "value": "12 / 1024" }, { "label": "Łącze", "value": "10 Gbit/s" } ],
        "flows": [ "SYN", "notatka" ]
      },
      {
        "title": "SYN flood: zapełnij tabelę duchami",
        "text": [
          "Botnet Mallory wysyła 100 000 SYN-ów na sekundę z fałszywych adresów. Serwer odpowiada na każdy i czeka na ACK, który nigdy nie przyjdzie.",
          "W ułamku sekundy wszystkie 1024 miejsca są zajęte. SYN-y prawdziwych graczy nie znajdują miejsca i są odrzucane. To <b>SYN flood</b>."
        ],
        "subs": { "table": "1024 / 1024 miejsc" },
        "metrics": [ { "label": "Zalew", "value": "100 000 SYN/s" }, { "label": "Półotwarte", "value": "1024 / 1024" } ],
        "flows": [ "SYN (fałszywy)", "pełna", "SYN" ]
      },
      {
        "title": "SYN cookies: nic nie pamiętaj",
        "text": [
          "Z <b>SYN cookies</b> serwer nie trzyma żadnej notatki. Pakuje szczegóły połączenia, podpisane sekretem, w numer sekwencyjny swojego SYN-ACK.",
          "ACK prawdziwego gracza przynosi ten numer z powrotem, więc serwer może wtedy odtworzyć połączenie. Fałszywe SYN-y nic go nie kosztują w pamięci."
        ],
        "subs": { "table": "0 zapisanych · stan w cookie" },
        "metrics": [ { "label": "Zapisane półotwarte", "value": "0" }, { "label": "Gracze", "value": "logują się" } ],
        "flows": [ "SYN (fałszywy)", "ACK + cookie" ]
      },
      {
        "title": "Amplifikacja: pożycz cudze pasmo",
        "text": [
          "Następnie Mallory wysyła małe zapytania DNS, około 60 bajtów, do otwartych resolverów, z adresem źródłowym podrobionym na adres serwera gry.",
          "Każdy resolver wysyła serwerowi odpowiedź 3000 bajtów: mniej więcej 50× więcej. To <b>amplifikacja</b>. Nadużyte serwery memcached osiągały dziesiątki tysięcy ×."
        ],
        "subs": { "server": "łącze pełne w 100%" },
        "metrics": [ { "label": "Mallory wysyła", "value": "1 Gbit/s" }, { "label": "Dociera", "value": "~50 Gbit/s" } ],
        "flows": [ "60 B, od .40", "3 KB" ]
      },
      {
        "title": "Wchłoń to wyżej",
        "text": [
          "Łącze jest pełne, zanim serwer zobaczy choć jeden pakiet, więc obrona musi stać wyżej. <b>Sieć scrubbingu</b> ogłasza adres serwera przez anycast z wielu lokalizacji.",
          "Każda lokalizacja bierze kawałek zalewu, odrzuca odpowiedzi DNS, o które nikt nie prosił, i przekazuje tylko czysty ruch gry."
        ],
        "takeaway": "Zalewy wyczerpują tabelę albo łącze. Nie trzymaj stanu dla obcych (SYN cookies) i wchłaniaj wolumen wyżej.",
        "subs": { "server": "łącze w 3% zajęte" },
        "metrics": [ { "label": "Wchłonięte", "value": "50 Gbit/s" }, { "label": "Do serwera", "value": "0,3 Gbit/s" } ],
        "flows": [ "3 KB", "gra", "czysty" ]
      }
    ],
    "quiz": [
      {
        "q": "Dlaczego ataki amplifikacji muszą podrabiać adres źródłowy?",
        "options": [
          "Żeby ukryć botnet przed antywirusem",
          "Żeby duże odpowiedzi trafiały do ofiary, a nie z powrotem do atakującego",
          "Bo DNS odrzuca prawdziwe adresy",
          "Żeby pakiety były mniejsze"
        ],
        "why": "UDP nie ma handshake'u, więc resolver odpowiada na adres źródłowy, jaki podaje zapytanie. Podrobienie adresu ofiary wysyła tam wzmocnione odpowiedzi."
      },
      {
        "q": "Serwer pod SYN floodem ma mnóstwo wolnego CPU i pasma, ale nowi użytkownicy nie mogą się połączyć. Co jest pełne?",
        "options": [ "Dysk", "Tabela półotwartych połączeń", "Cache DNS", "Cache sesji TLS" ],
        "why": "Każdy fałszywy SYN rezerwuje miejsce, gdy serwer czeka na ACK, który nigdy nie przyjdzie. SYN cookies w ogóle nie zapisują tych miejsc."
      }
    ]
  }
});
