// Polski: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP daje ci adres",
    "summary": "Laptop Any dołącza do Wi-Fi w kawiarni bez adresu; cztery wiadomości DHCP (Discover, Offer, Request, Ack) dają mu adres IP, maskę, bramę i serwer DNS na 24 godziny.",
    "nodes": {
      "ana": { "label": "Laptop Any", "sub": "IP: brak (0.0.0.0)" },
      "srv": { "label": "Router kawiarni", "sub": "serwer DHCP · 192.168.50.1" },
      "lease": { "label": "Dzierżawa", "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 h" }
    },
    "edges": {},
    "steps": [
      {
        "title": "W Wi-Fi, ale bez adresu",
        "text": [
          "Ana łączy się z Wi-Fi w kawiarni. Jej laptop może już wysyłać ramki, ale nie ma adresu IP, bramy ani serwera DNS.",
          "Wszystko to dostaje z <b>DHCP</b> (Dynamic Host Configuration Protocol), zwykle uruchomionego na routerze kawiarni."
        ],
        "metrics": [ { "label": "Adres IP", "value": "brak" }, { "label": "Brama / DNS", "value": "nieznane" } ]
      },
      {
        "title": "1. Discover: \"Jest tu serwer DHCP?\"",
        "text": [
          "Laptop nie wie, kogo zapytać, więc wysyła broadcastem <b>DHCPDISCOVER</b> z 0.0.0.0 port 68 do 255.255.255.255 port 67.",
          "Dołącza swój adres MAC, żeby odpowiedź znalazła drogę z powrotem."
        ],
        "flows": [ "DISCOVER" ],
        "callout": "z 0.0.0.0:68 do 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Możesz wziąć .23\"",
        "text": [
          "Router wybiera wolny adres ze swojej puli i wysyła <b>DHCPOFFER</b>: 192.168.50.23, maska /24, brama 192.168.50.1, DNS 192.168.50.1, dzierżawa 24 godziny."
        ],
        "metrics": [ { "label": "Pula", "value": ".20 – .200" } ],
        "flows": [ "OFFER .23" ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 h"
      },
      {
        "title": "3. Request: \"Biorę\"",
        "text": [
          "Laptop odpowiada <b>DHCPREQUEST</b> o 192.168.50.23, wciąż jako broadcast.",
          "Broadcast ma znaczenie, gdy ofert złożyło kilka serwerów DHCP: te niewybrane to słyszą i oddają swoje oferty do puli."
        ],
        "flows": [ "REQUEST .23" ]
      },
      {
        "title": "4. Ack: \"Twój na 24 godziny\"",
        "text": [
          "Router zapisuje <b>dzierżawę</b> (lease) i potwierdza DHCPACK.",
          "Laptop sam się konfiguruje: adres 192.168.50.23/24, brama domyślna .1, DNS .1. Cztery wiadomości, dużo poniżej sekundy."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": { "ana": "IP: 192.168.50.23/24" },
        "metrics": [ { "label": "Adres IP", "value": "192.168.50.23" }, { "label": "Dzierżawa", "value": "24 h" } ],
        "flows": [ "zapisz", "ACK" ]
      },
      {
        "title": "Dzierżawy się odnawia albo wygasają",
        "text": [
          "Adres jest <b>dzierżawiony</b>, nie posiadany. Po 12 godzinach (połowie dzierżawy) laptop prosi router bezpośrednio o przedłużenie: jeden Request, jeden Ack.",
          "Jeśli Ana wyjdzie i nigdy nie odnowi, dzierżawa wygasa, a .23 wraca do puli dla następnego klienta."
        ],
        "takeaway": "DHCP rozdaje adres, maskę, bramę i DNS, na czas.",
        "subs": { "lease": "192.168.50.23 · odnowiona · znów 24 h" },
        "metrics": [ { "label": "Odnowienie po", "value": "12 h (50%)" } ],
        "flows": [ "REQUEST (odnów)", "ACK" ]
      }
    ],
    "quiz": [
      {
        "q": "Dlaczego pierwsza wiadomość DHCP to broadcast?",
        "options": [
          "Żeby oszczędzać baterię",
          "Laptop nie ma jeszcze adresu i nie zna adresu serwera",
          "Broadcasty są szyfrowane",
          "Routery odpowiadają tylko na broadcasty"
        ],
        "why": "Bez konfiguracji IP jedyny sposób, by dotrzeć do nieznanego serwera na łączu, to wysłać do wszystkich."
      },
      {
        "q": "Czego z tego DHCP zwykle NIE daje laptopowi?",
        "options": [ "Adresu IP i maski", "Bramy domyślnej", "Serwera DNS", "Adresu MAC" ],
        "why": "Adres MAC jest wbudowany w kartę sieciową. DHCP daje ustawienia na poziomie IP: adres, maskę, bramę i DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: wiele urządzeń za jednym adresem",
    "summary": "Pięć urządzeń rodziny dzieli jeden publiczny adres IPv4: router domowy przepisuje źródłowe adresy i porty ruchu wychodzącego, trzyma tabelę, by kierować odpowiedzi z powrotem, i odrzuca to, dla czego nie ma wpisu.",
    "nodes": {
      "ana": { "label": "Laptop Any", "sub": "192.168.1.20" },
      "fam": { "label": "Jeszcze 4 urządzenia", "sub": "telefony, TV, NAS .50" },
      "rtr": { "label": "Router domowy", "sub": "publiczny 203.0.113.7" },
      "tbl": { "label": "Tabela NAT", "sub": "(pusta)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "scan": { "label": "Ktoś z zewnątrz", "sub": "obcy, który skanuje" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Pięć urządzeń, jeden publiczny adres",
        "text": [
          "Rodzina ma pięć urządzeń w sieci. ISP daje jej jeden publiczny adres IPv4, 203.0.113.7.",
          "W środku urządzenia używają <b>adresów prywatnych</b> jak 192.168.1.20. Te same są w milionach domów, więc internet ich nie routuje."
        ],
        "metrics": [ { "label": "Urządzenia", "value": "5" }, { "label": "Publiczne IPv4", "value": "1" } ]
      },
      {
        "title": "Wychodzący: przepisz źródło",
        "text": [
          "Laptop Any wysyła z 192.168.1.20:51000 do sklepu. Router zamienia źródło na swoje: 203.0.113.7:40001.",
          "Zapisuje tę parę w swojej <b>tabeli NAT</b>. To translacja adresów (i portów) sieciowych."
        ],
        "subs": { "tbl": "40001 ↔ 192.168.1.20:51000" },
        "flows": [ "z .20:51000", "zapisz", "z 203.0.113.7:40001" ]
      },
      {
        "title": "Odpowiedzi wracają tą samą drogą",
        "text": [
          "Sklep odpowiada na 203.0.113.7:40001; nigdy nie widzi prywatnego adresu Any. Router szuka portu 40001 w tabeli.",
          "Przepisuje cel z powrotem na 192.168.1.20:51000 i wpuszcza pakiet. Dla obu stron po prostu <b>działa</b>."
        ],
        "flows": [ "do 203.0.113.7:40001", "szukaj", "do .20:51000" ]
      },
      {
        "title": "Wszyscy dzielą adres po portach",
        "text": [
          "Telefony i TV wychodzą tak samo, każde połączenie dostaje własny publiczny port: 40002, 40003 i tak dalej.",
          "Jeden adres daje około 64 000 portów, aż nadto dla domu. Tabela ma wpis na każde <b>połączenie</b>."
        ],
        "subs": { "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311" },
        "metrics": [ { "label": "Wpisy", "value": "3" }, { "label": "Porty na IP", "value": "~64 000" } ],
        "flows": [ "Ana", "TV, telefony", "wszystko z 203.0.113.7" ]
      },
      {
        "title": "Niezamówiony przychodzący: brak wpisu, odrzuć",
        "text": [
          "Obcy wysyła pakiet na 203.0.113.7 port 22. Nikt w środku nie zaczął tej rozmowy, więc w tabeli <b>nie ma wpisu</b>.",
          "Router nie wie, dla którego urządzenia jest pakiet, więc go odrzuca. NAT przy okazji blokuje nowe połączenia przychodzące."
        ],
        "flows": [ "do :22", "brak" ],
        "callout": "port 22? brak wpisu → odrzuć"
      },
      {
        "title": "Port forwarding: stały wpis",
        "text": [
          "Żeby dostać się do rodzinnego NAS-a z zewnątrz, dodają <b>port forward</b>: wszystko, co przychodzi na 203.0.113.7:8080, idzie do 192.168.1.50:80.",
          "Teraz przychodzące pakiety na port 8080 mają wpis i wchodzą."
        ],
        "takeaway": "NAT przepisuje adresy w drodze na zewnątrz i trzyma tabelę dla odpowiedzi; przychodzący ruch potrzebuje pasującego wpisu.",
        "subs": { "tbl": "stały: 8080 → 192.168.1.50:80", "scan": "Ana, z pracy" },
        "flows": [ "do :8080", "do .50:80" ]
      }
    ],
    "quiz": [
      {
        "q": "Do routera domowego przychodzi odpowiedź na 203.0.113.7:40002. Skąd router wie, które urządzenie ją dostanie?",
        "options": [
          "Rozsyła ją broadcastem do wszystkich urządzeń",
          "Szuka portu 40002 w swojej tabeli NAT",
          "Pakiet niesie w środku prywatny adres",
          "Pyta ISP"
        ],
        "why": "Publiczny port przydzielono, gdy urządzenie wysłało pierwszy pakiet; tabela mapuje go z powrotem na prywatny adres i port."
      },
      {
        "q": "Dlaczego obcy z internetu nie otworzy połączenia do laptopa za NAT (bez port forwardingu)?",
        "options": [
          "Adresy prywatne są szyfrowane",
          "Router nie ma wpisu dla połączenia przychodzącego, którego nikt w środku nie zaczął",
          "Laptopy odrzucają wszystkie połączenia",
          "ISP wszędzie blokuje port 22"
        ],
        "why": "Wpisy NAT tworzy ruch wychodzący. Nowy przychodzący pakiet do niczego nie pasuje, więc router nie może go dostarczyć."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, czyli czemu nie dosięgniesz domowego serwera",
    "summary": "Port forward Any do domowej kamery nic nie daje, bo jej ISP dokłada drugi NAT; STUN i hole punching i tak pozwalają kamerze i telefonowi połączyć się bezpośrednio.",
    "nodes": {
      "cam": { "label": "Kamera w domu", "sub": "192.168.1.50" },
      "home": { "label": "Router domowy", "sub": "WAN 100.64.12.34" },
      "cg": { "label": "CGNAT ISP", "sub": "publiczny 203.0.113.7" },
      "ana": { "label": "Telefon Any", "sub": "w pracy, 4G" },
      "stun": { "label": "Serwer STUN", "sub": "mówi, co widzi" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Port forward, który nic nie robi",
        "text": [
          "Ana ustawiła <b>port forward</b> na routerze domowym: port 8080 → kamera. Z pracy jej telefon próbuje połączyć się z adresem domu.",
          "Nic nie odpowiada. Reguła routera jest poprawna, więc gdzie ginie pakiet?"
        ],
        "metrics": [ { "label": "Kamera osiągalna", "value": "nie" } ],
        "flows": [ "połączyć?" ]
      },
      {
        "title": "\"Publiczny\" adres routera nie jest publiczny",
        "text": [
          "Zewnętrzny adres routera domowego to 100.64.12.34. Leży w 100.64.0.0/10, bloku zarezerwowanym do wewnętrznego użytku ISP.",
          "ISP-owi skończyły się adresy IPv4, więc stawia tysiące domów za własnym drugim NAT-em: <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [ { "label": "Domy na publiczne IP", "value": "dziesiątki" } ],
        "callout": "100.64.12.34: przestrzeń wspólna, nieroutowalna"
      },
      {
        "title": "Ruch przychodzący ginie na pierwszym NAT",
        "text": [
          "Pakiet z telefonu dociera do publicznego adresu CGNAT. Ten nie ma dla niego wpisu, a Ana nie może go dodać: to pudło należy do ISP.",
          "Pakiet ginie jeden NAT przed tym, jak router domowy w ogóle go zobaczy. Jej forward siedzi <b>o warstwę za głęboko</b>."
        ],
        "flows": [ "do 203.0.113.7:8080" ],
        "callout": "brak wpisu → odrzuć"
      },
      {
        "title": "Wychodzący wciąż działa, przez oba NAT-y",
        "text": [
          "Wyjście jest w porządku. Gdy kamera wysyła pakiet, każdy NAT dodaje wpis: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Odpowiedzi na <b>ten</b> publiczny adres i port wracają do środka. Sztuczka polega na tym, żeby zacząć od środka."
        ],
        "subs": { "cg": "203.0.113.7:62001 → dom" },
        "flows": [ "z :5000", "z :41000" ]
      },
      {
        "title": "STUN: \"jak wyglądam z zewnątrz?\"",
        "text": [
          "Kamera pyta serwer <b>STUN</b> w internecie: \"jaki adres i port u mnie widzisz?\" Odpowiedź: 203.0.113.7:62001.",
          "Telefon robi to samo przez NAT swojego operatora. Serwer aplikacji kamery przekazuje każdej stronie publiczny adres i port drugiej."
        ],
        "flows": [ "kim jestem?", "203.0.113.7:62001", "kim jestem?" ]
      },
      {
        "title": "Hole punching: obie strony nadają naraz",
        "text": [
          "Teraz kamera i telefon wysyłają pakiety na publiczny adres drugiej strony <b>w tej samej chwili</b>. Każdy wychodzący pakiet otwiera wpis w swoim NAT.",
          "Gdy więc przychodzi pakiet drugiej strony, pasuje i wchodzi: połączenie bezpośrednie. Jeśli NAT-y są zbyt restrykcyjne, aplikacje przechodzą na serwer pośredniczący (TURN)."
        ],
        "takeaway": "Za CGNAT nikt się nie dodzwoni do środka; zamiast tego obie strony dzwonią na zewnątrz naraz.",
        "metrics": [ { "label": "Kamera osiągalna", "value": "tak, bezpośr." } ],
        "flows": [ "punch", null, "wideo", "punch" ]
      }
    ],
    "quiz": [
      {
        "q": "Twój router pokazuje adres WAN 100.72.5.9. Co ci to mówi?",
        "options": [
          "Masz publiczny adres IPv4",
          "Twój ISP używa CGNAT: jesteś za drugim NAT-em",
          "Router jest źle skonfigurowany",
          "Jesteś na IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) to wspólna przestrzeń adresowa dla carrier-grade NAT, więc ISP tłumaczy adresy jeszcze raz przed internetem."
      },
      {
        "q": "Dlaczego hole punching wymaga, by obie strony nadawały mniej więcej w tym samym czasie?",
        "options": [
          "Żeby podwoić szybkość",
          "Wychodzący pakiet każdej strony tworzy wpis NAT, który wpuszcza pakiet drugiej strony",
          "Serwery STUN odpowiadają tylko parom",
          "Żeby zaszyfrować połączenie"
        ],
        "why": "NAT-y przyjmują tylko pakiety przychodzące pasujące do wpisu stworzonego przez ruch wychodzący, więc każda strona musi nadać pierwsza, żeby otworzyć swoje drzwi."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: dlaczego i co się zmienia",
    "summary": "ISP daje domowi /56 IPv6; każde urządzenie samo konfiguruje swój globalny adres przez SLAAC, NAT znika, a firewall routera wciąż musi blokować nieproszony ruch.",
    "nodes": {
      "isp": { "label": "ISP", "sub": "rozdaje /56" },
      "rtr": { "label": "Router domowy", "sub": "czeka na prefiks" },
      "ana": { "label": "Laptop Any", "sub": "jeszcze bez IPv6" },
      "srv": { "label": "shop.example", "sub": "2001:db8:5::10" },
      "scan": { "label": "Obcy", "sub": "próbuje wejść" }
    },
    "edges": { "i-r": "prefiks" },
    "steps": [
      {
        "title": "IPv4 się skończyło",
        "text": [
          "IPv4 ma adresy 32-bitowe, około 4,3 miliarda, a regionalne rejestry rozdały ostatnie wolne bloki między 2011 a 2019. NAT i CGNAT to obejścia.",
          "<b>IPv6</b> używa adresów 128-bitowych: około 3,4 × 10³⁸, dość, by nigdy więcej nie racjonować."
        ],
        "metrics": [ { "label": "IPv4", "value": "2³² ≈ 4,3 × 10⁹" }, { "label": "IPv6", "value": "2¹²⁸ ≈ 3,4 × 10³⁸" } ]
      },
      {
        "title": "ISP daje domowi /56",
        "text": [
          "Zamiast jednego adresu ISP deleguje routerowi domowemu cały blok: <code>2001:db8:4a00:1200::/56</code>.",
          "Router może pociąć go na 256 <b>podsieci /64</b>, po jednej na każdą sieć w domu. Każda /64 sama ma 2⁶⁴ adresów."
        ],
        "subs": { "rtr": "2001:db8:4a00:1200::/56" },
        "metrics": [ { "label": "Podsieci dla domu", "value": "256 × /64" } ],
        "flows": [ "/56" ]
      },
      {
        "title": "SLAAC: urządzenia konfigurują się same",
        "text": [
          "Router ogłasza w router advertisement \"to łącze to <code>2001:db8:4a00:1201::/64</code>\". Laptop Any dodaje własny 64-bitowy identyfikator interfejsu, zwykle losowy.",
          "To <b>SLAAC</b> (bezstanowa autokonfiguracja adresów): serwer DHCP niepotrzebny."
        ],
        "subs": { "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14" },
        "flows": [ "prefiks …:1201::/64" ]
      },
      {
        "title": "Każde urządzenie ma adres globalny",
        "text": [
          "Adres laptopa jest <b>globalny</b>: sklep widzi dokładnie ten adres, a odpowiedzi wracają prosto. Bez translacji, bez tabeli NAT.",
          "Dwa urządzenia mogą połączyć się bezpośrednio, bez STUN i sztuczek z hole punchingiem."
        ],
        "metrics": [ { "label": "NAT", "value": "brak" } ],
        "flows": [ "z …:7b14", "ten sam adres", "odpowiedź" ]
      },
      {
        "title": "Ale firewall wciąż jest potrzebny",
        "text": [
          "Bez NAT nic nie powstrzymuje obcego przed wysłaniem czegoś na adres laptopa. Dlatego routery domowe mają <b>stanowy firewall</b>: odpowiedzi na połączenia zaczęte w środku przechodzą, nowe połączenia przychodzące są domyślnie blokowane."
        ],
        "takeaway": "NAT nigdy nie był funkcją bezpieczeństwa; jest nią firewall.",
        "subs": { "rtr": "firewall: wejście zablok." },
        "flows": [ "do …:7b14" ],
        "callout": "to nie odpowiedź na nic → blokuj"
      },
      {
        "title": "Dual stack: oba naraz",
        "text": [
          "Przejście jest stopniowe. Większość urządzeń działa w <b>dual stack</b>: adres IPv4 i adres IPv6 obok siebie.",
          "DNS zwraca oba (rekordy A i AAAA), a urządzenie woli IPv6, gdy działa. Dziś duża część ruchu do dużych serwisów, blisko połowa, idzie już przez IPv6."
        ],
        "takeaway": "IPv6: ogromne adresy, autokonfiguracja, bez NAT; zostaw firewall; na razie używaj obu.",
        "subs": { "rtr": "IPv6 /56 + IPv4 NAT", "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20" },
        "flows": [ "IPv6", "IPv4 (NAT)" ]
      }
    ],
    "quiz": [
      {
        "q": "Dom dostaje prefiks IPv6 /56. Ile podsieci /64 może z niego zrobić?",
        "options": [ "8", "56", "256", "65 536" ],
        "why": "Od /56 do /64 jest 8 bitów więcej: 2⁸ = 256 podsieci."
      },
      {
        "q": "Co przy IPv6 bez NAT powstrzymuje obcych przed połączeniem z twoim laptopem?",
        "options": [
          "Nic; adresy IPv6 są tajne",
          "Stanowy firewall routera, który domyślnie blokuje nowe połączenia przychodzące",
          "SLAAC je odrzuca",
          "Adresy IPv6 są za długie, by je skanować, więc ochrona jest zbędna"
        ],
        "why": "Każde urządzenie jest w zasadzie osiągalne; nieproszony ruch zatrzymuje firewall, który wpuszcza tylko odpowiedzi na połączenia wychodzące."
      }
    ]
  }
});
