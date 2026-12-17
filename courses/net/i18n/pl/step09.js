// Polski: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "Zapytanie DNS krok po kroku",
    "summary": "Ana wpisuje shop.example: jej laptop pyta jeden resolver, który przechodzi od roota przez TLD do własnego serwera nazw sklepu i przynosi jeden adres.",
    "nodes": {
      "ana": { "label": "Laptop Any", "sub": "stub resolver" },
      "res": { "label": "Resolver rekurencyjny", "sub": "198.51.100.53", "tag": "ISP" },
      "root": { "label": "Serwer root", "sub": "zna każdą TLD", "tag": "DNS" },
      "tld": { "label": "TLD .example", "sub": "wie, kto ma shop.example", "tag": "DNS" },
      "auth": { "label": "ns1.shop.example", "sub": "autorytatywny", "tag": "DNS" }
    },
    "edges": {
      "a-r": "pytanie", "r-a": "odpowiedź", "r-root": "pytaj", "root-r": "odesłanie",
      "r-tld": "pytaj", "tld-r": "odesłanie", "r-auth": "pytaj", "auth-r": "odpowiedź"
    },
    "steps": [
      {
        "title": "Jedno pytanie do jednego resolvera",
        "text": [
          "Ana wpisuje shop.example. Jej laptop ma tylko malutki <b>stub resolver</b>: wysyła jedno pytanie do resolvera rekurencyjnego, którego dała mu sieć, i czeka.",
          "Nigdzie jeszcze nic nie ma w cache."
        ],
        "metrics": [ { "label": "Cache", "value": "pusty" }, { "label": "Upłynęło", "value": "5 ms" } ],
        "flows": [ "shop.example A?" ]
      },
      {
        "title": "Root wskazuje TLD",
        "text": [
          "Resolver zaczyna od góry. <b>Serwer root</b> nie zna shop.example, ale wie, kto obsługuje każdą domenę najwyższego poziomu.",
          "Odpowiada odesłaniem: \"zapytaj serwery .example, oto ich nazwy i adresy\"."
        ],
        "metrics": [ { "label": "Upłynęło", "value": "35 ms" } ],
        "flows": [ "shop.example?", "idź do .example" ]
      },
      {
        "title": "TLD wskazuje serwer sklepu",
        "text": [
          "<b>Serwer TLD</b> dla .example też nie ma adresu sklepu. Wie, które serwery nazw sklep zarejestrował: ns1.shop.example pod 203.0.113.53.",
          "Kolejne odesłanie, poziom niżej."
        ],
        "metrics": [ { "label": "Upłynęło", "value": "65 ms" } ],
        "flows": [ "shop.example?", "pytaj ns1" ]
      },
      {
        "title": "Serwer autorytatywny odpowiada",
        "text": [
          "ns1.shop.example jest <b>autorytatywny</b>: sam trzyma rekordy sklepu. Zwraca rekord A (IPv4) 203.0.113.10, a zapytany, rekord AAAA (IPv6) 2001:db8::10.",
          "To pierwsza prawdziwa odpowiedź."
        ],
        "metrics": [ { "label": "Upłynęło", "value": "95 ms" } ],
        "flows": [ "shop.example A?", "203.0.113.10" ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Cztery serwery, jedna odpowiedź",
        "text": [
          "Resolver oddaje Anie adres i zatrzymuje kopię. Jej laptop może teraz otworzyć połączenie z 203.0.113.10.",
          "Całe chodzenie zrobił resolver: to właśnie znaczy <b>rekurencyjny</b>. Ana zapytała raz."
        ],
        "takeaway": "Root → TLD → autorytatywny: każdy wskazuje następny, aż któryś wie.",
        "subs": { "res": "198.51.100.53 · w cache" },
        "metrics": [ { "label": "Razem", "value": "~100 ms" }, { "label": "Użyte serwery", "value": "4" } ],
        "flows": [ "203.0.113.10" ]
      }
    ],
    "quiz": [
      {
        "q": "Resolver z pustym cache szuka api.bank.example. Który serwer faktycznie zwraca adres IP?",
        "options": [ "Serwer root", "Serwer TLD .example", "Autorytatywny serwer nazw dla bank.example", "Laptop Any" ],
        "why": "Serwery root i TLD tylko odsyłają resolver w dół. Rekord trzyma serwer autorytatywny dla strefy."
      },
      {
        "q": "Co zawiera odesłanie z serwera root?",
        "options": [
          "Ostateczny adres IP",
          "Nazwy i adresy serwerów dla poziomu niżej",
          "Błąd, bo root nie zna nazwy"
        ],
        "why": "Odesłanie to \"nie wiem, ale te serwery odpowiadają za tę część nazwy\". Resolver za nim idzie."
      }
    ]
  },
  "dns-ttl": {
    "title": "Cache i TTL",
    "summary": "shop.example przenosi się na nowy serwer: przy TTL jednego dnia część odwiedzających chodzi pod stary adres przez dzień; obniżenie TTL najpierw do 300 s sprawia, że zmiana trwa minuty.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "pyta pierwsza" },
      "ben": { "label": "Ben", "sub": "godzinę później" },
      "res": { "label": "Cache resolvera", "sub": "pusty", "tag": "resolver" },
      "auth": { "label": "ns1.shop.example", "sub": "A 203.0.113.10 · TTL 86 400", "tag": "DNS" },
      "old": { "label": "Stary serwer", "sub": "203.0.113.10", "tag": "serwer" },
      "new": { "label": "Nowy serwer", "sub": "198.51.100.20", "tag": "serwer" }
    },
    "edges": { "ana-r": "zapytanie", "ben-r": "zapytanie", "r-auth": "pytaj", "ana-old": "HTTPS", "ben-new": "HTTPS" },
    "steps": [
      {
        "title": "Każda odpowiedź ma TTL",
        "text": [
          "Ana szuka shop.example. Serwer autorytatywny odpowiada 203.0.113.10 z <b>TTL</b> (time to live) 86 400 sekund: jeden dzień.",
          "TTL mówi każdemu resolverowi, jak długo może używać tej odpowiedzi bez pytania od nowa."
        ],
        "subs": { "res": "A 203.0.113.10 · zostało 86 400 s" },
        "metrics": [ { "label": "TTL", "value": "86 400 s = 1 dzień" } ],
        "flows": [ "shop.example?", "pytaj", "A + TTL" ]
      },
      {
        "title": "Trafienie w cache: bez drogi w górę",
        "text": [
          "Godzinę później Ben pyta ten sam resolver. Ten wciąż ma odpowiedź, zostało 82 800 s, i odpowiada w około 2 ms.",
          "To <b>trafienie w cache</b> (cache hit) nigdy nie dociera do serwera autorytatywnego. Dzięki cache DNS może odpowiadać na miliardy zapytań dziennie."
        ],
        "subs": { "res": "A 203.0.113.10 · zostało 82 800 s" },
        "metrics": [ { "label": "Czas odpowiedzi", "value": "2 ms" }, { "label": "Zapytania w górę", "value": "0" } ],
        "flows": [ "shop.example?", "z cache" ]
      },
      {
        "title": "Sklep się przenosi; cache o tym nie wie",
        "text": [
          "Sklep przenosi się na nowy serwer, 198.51.100.20, i aktualizuje rekord. Resolver wciąż trzyma starą odpowiedź do 23 godzin i dalej ją rozdaje.",
          "To powolne rozchodzenie się ludzie nazywają <b>propagacją DNS</b>: tak naprawdę to wygasanie cache."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 86 400", "res": "A 203.0.113.10 (nieaktualny)" },
        "metrics": [ { "label": "Nieaktualny do", "value": "24 h" } ],
        "flows": [ "stare IP", "do starego IP" ]
      },
      {
        "title": "Rozwiązanie: najpierw obniż TTL",
        "text": [
          "Rób to po kolei. Dzień przed przeprowadzką ustaw TTL na 300 s i <b>przeczekaj stary TTL</b>, żeby każdy cache miał już ten krótki.",
          "Potem zmień adres. Każdy cache jest najwyżej 5 minut do tyłu, a Ben trafia na nowy serwer."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 300", "res": "A 198.51.100.20 · zostało 300 s" },
        "metrics": [ { "label": "TTL", "value": "300 s" }, { "label": "Nieaktualny do", "value": "5 min" } ],
        "flows": [ "odśwież", "nowe IP", "do nowego IP" ]
      },
      {
        "title": "Krótkie TTL kosztują zapytania",
        "text": [
          "Przy 300 s każdy zajęty resolver pyta znowu co 5 minut: do 288 razy dziennie zamiast raz, a niektórzy odwiedzający czekają na świeże zapytanie.",
          "Zwykły plan to więc <b>tymczasowo</b> niski TTL na czas zmiany, a potem znów godziny."
        ],
        "takeaway": "Zmiana dociera do wszystkich najwyżej po starym TTL. Obniż go przed przeprowadzką.",
        "metrics": [ { "label": "TTL 86 400", "value": "1 zapytanie/dzień" }, { "label": "TTL 300", "value": "288 zapytań/dzień" } ],
        "flows": [ "co 5 min" ]
      }
    ],
    "quiz": [
      {
        "q": "Rekord ma TTL 3600 s. Zmieniasz IP o 10:00. Resolver zapisał starą odpowiedź o 9:50. Do kiedy może jeszcze zwracać stare IP?",
        "options": [ "10:00", "10:50", "11:00", "Zawsze, do restartu" ],
        "why": "Kopia w cache żyje jeden TTL od pobrania: 9:50 + 1 godzina = 10:50."
      },
      {
        "q": "Obniżasz TTL z 1 dnia do 300 s i przenosisz serwer 10 minut później. Czemu część użytkowników wciąż przez godziny trafia na stary serwer?",
        "options": [
          "Przeglądarki ignorują TTL",
          "Cache, które pobrały rekord przed zmianą, wciąż mają stary TTL 1 dnia",
          "300 s to za mało, żeby było poprawne"
        ],
        "why": "Nowy krótki TTL działa dopiero, gdy cache pobierze rekord ponownie. Musisz przeczekać stary TTL, zanim niski będzie wszędzie."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing i DNSSEC",
    "summary": "Mallory na Wi-Fi w kawiarni podrabia odpowiedź DNS dla shop.example; DNSSEC pozwala resolverowi odrzucić podrobione rekordy, a DNS over HTTPS chroni odcinek od laptopa Any.",
    "nodes": {
      "ana": { "label": "Laptop Any", "sub": "Wi-Fi w kawiarni" },
      "wifi": { "label": "Wi-Fi kawiarni", "sub": "wspólne, otwarte", "tag": "sieć" },
      "res": { "label": "Resolver", "sub": "198.51.100.53", "tag": "DNS" },
      "auth": { "label": "DNS shop.example", "sub": "prawdziwy: 203.0.113.10", "tag": "DNS" },
      "mal": { "label": "Mallory", "sub": "to samo Wi-Fi", "tag": "atakujący" },
      "chain": { "label": "Łańcuch DNSSEC", "sub": "root → .example → shop" }
    },
    "edges": { "a-w": "zapytanie", "w-r": "zapytanie", "r-auth": "zapytanie", "m-a": "fałszywa odp.", "m-r": "fałszywe odp.", "c-r": "sprawdź" },
    "steps": [
      {
        "title": "Zwykłe zapytanie DNS, na widoku",
        "text": [
          "Ana jest na Wi-Fi w kawiarni i szuka shop.example. Klasyczny DNS to jeden nieszyfrowany pakiet UDP w każdą stronę.",
          "Jej laptop losuje 16-bitowy <b>transaction ID</b> i port źródłowy i przyjmuje pierwszą odpowiedź, która do nich pasuje."
        ],
        "metrics": [ { "label": "Szyfrowane", "value": "nie" }, { "label": "Transaction ID", "value": "16 bitów" } ],
        "flows": [ "id 0x5c21", "id 0x5c21", "A?" ]
      },
      {
        "title": "Mallory odpowiada pierwsza",
        "text": [
          "Mallory, na tym samym Wi-Fi, widzi zapytanie razem z ID. Od razu odpowiada shop.example = 192.0.2.66, swój własny serwer, i wyprzedza prawdziwą odpowiedź o dziesiątki milisekund.",
          "Laptop Any ją przyjmuje. To <b>DNS spoofing</b>."
        ],
        "subs": { "ana": "shop.example = 192.0.2.66 ✗" },
        "flows": [ "id 0x5c21", "192.0.2.66" ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Zatrucie całego cache",
        "text": [
          "Mallory może też celować w resolver: zalać go podrobionymi odpowiedziami, zgadując ID i port, gdy czeka na prawdziwą. Jedno trafienie i fałszywka siedzi w cache przez cały TTL.",
          "To <b>cache poisoning</b>, które zwodzi każdego, kto używa tego resolvera."
        ],
        "subs": { "res": "w cache: 192.0.2.66 ✗" },
        "metrics": [ { "label": "Próby", "value": "tysiące" }, { "label": "Ofiary", "value": "wszyscy" } ],
        "flows": [ "zgadnij" ]
      },
      {
        "title": "DNSSEC: podpisane rekordy",
        "text": [
          "Z <b>DNSSEC</b> sklep podpisuje swoje rekordy. Strefa .example poręcza za klucz sklepu, a root za .example.",
          "Walidujący resolver sprawdza ten łańcuch aż do klucza roota, któremu ufa. Rekord Mallory nie ma ważnego podpisu, więc idzie do kosza."
        ],
        "takeaway": "DNSSEC dowodzi, że odpowiedź jest prawdziwa. Nie ukrywa jej.",
        "subs": { "res": "waliduje · 203.0.113.10 ✓" },
        "flows": [ "fałszywa", "sprawdź podpis" ],
        "callout": "brak ważnego podpisu → odrzucona"
      },
      {
        "title": "Odcinek w kawiarni: DNS over HTTPS",
        "text": [
          "Resolver już waliduje, ale odcinek od laptopa Any to wciąż zwykłe UDP. <b>DNS over HTTPS</b> wkłada jej zapytania do połączenia TLS z resolverem.",
          "Mallory nie może ich ani czytać, ani podrabiać, a kawiarnia nie widzi, jakich nazw szuka Ana."
        ],
        "takeaway": "DNSSEC: czy odpowiedź jest prawdziwa? DoH: czy sieć może ją zobaczyć albo zmienić? To różne problemy.",
        "subs": { "ana": "shop.example = 203.0.113.10 ✓", "wifi": "widzi tylko TLS" },
        "labels": { "a-w": "HTTPS :443", "w-r": "HTTPS :443" },
        "flows": [ "szyfrowane", "szyfrowane", "fałszywa ✗" ],
        "callout": "nie przeczyta ani nie podrobi TLS"
      }
    ],
    "quiz": [
      {
        "q": "Firma wdraża DNSSEC w swojej strefie. Co to zatrzymuje?",
        "options": [
          "Wi-Fi w kawiarni przed widzeniem, jakich nazw szukają pracownicy",
          "Walidujące resolvery przed przyjmowaniem podrobionych rekordów tej strefy",
          "Wszystkie strony phishingowe",
          "Wolne zapytania DNS"
        ],
        "why": "DNSSEC dodaje podpisy, które sprawdzają walidujące resolvery. Nie szyfruje zapytań; od tego są DoH albo DoT."
      },
      {
        "q": "Dlaczego losowy transaction ID + losowy port źródłowy utrudniają cache poisoning spoza ścieżki?",
        "options": [
          "Atakujący musi zgadnąć obie wartości, żeby pasowały do prawdziwego zapytania",
          "To szyfruje odpowiedź",
          "To skraca TTL"
        ],
        "why": "Podrobiona odpowiedź liczy się tylko, gdy pasuje do ID i portu zapytania. Losowanie obu mnoży liczbę potrzebnych prób."
      }
    ]
  }
});
