// Polski: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start i AIMD",
    "summary": "Dziesięciu nadawców dzieli jedno łącze 100 Mbit/s i nikt nie zna swojego udziału: każdy sonduje przez slow start, potem dodaje po trochu i tnie o połowę przy stracie.",
    "nodes": {
      "you": { "label": "Twój upload", "sub": "RTT 50 ms" },
      "others": { "label": "9 innych nadawców", "sub": "to samo łącze" },
      "rtr": { "label": "Wąskie gardło", "sub": "100 Mbit/s · kolejka pusta", "tag": "router" },
      "srv": { "label": "Serwer", "sub": "203.0.113.80", "tag": "serwer" },
      "cwnd": { "label": "Twoje cwnd", "sub": "10 segmentów" },
      "rule": { "label": "okno = min(cwnd, rwnd)", "sub": "rwnd: na ile pozwala odbiorca" }
    },
    "edges": { "y-r": "twoje dane", "o-r": "ich dane", "r-s": "100 Mbit/s" },
    "steps": [
      {
        "title": "Dziesięciu nadawców, jedno łącze, bez sędziego",
        "text": [
          "Ty i 9 innych wysyłacie przez jedno łącze 100 Mbit/s. Sprawiedliwy udział to 10 Mbit/s na głowę, ale nikt ci tego nie mówi.",
          "Każdy nadawca TCP trzyma <b>okno przeciążenia</b> (cwnd): własne przypuszczenie, ile danych może mieć w locie."
        ],
        "metrics": [ { "label": "Łącze", "value": "100 Mbit/s" }, { "label": "Uczciwy udział", "value": "10 Mbit/s" } ],
        "flows": [ "ty", "inni", "mix" ]
      },
      {
        "title": "Slow start: podwajaj co RTT",
        "text": [
          "Nowe połączenie zaczyna z małym cwnd, zwykle 10 segmentów, potem podwaja je co RTT: 10, 20, 40, 80.",
          "Ten <b>slow start</b> jest wolny tylko na samym początku; rośnie wykładniczo i znajduje limit w kilka RTT."
        ],
        "subs": { "cwnd": "10 → 20 → 40 → 80" },
        "metrics": [ { "label": "Po 3 RTT", "value": "80 segmentów" }, { "label": "Czas", "value": "150 ms" } ],
        "flows": [ "cwnd ×2" ]
      },
      {
        "title": "Kolejka się przepełnia: tnij o połowę",
        "text": [
          "Przy 80 segmentach (około 19 Mbit/s) ty plus inni przekraczacie łącze. Kolejka routera się zapełnia i odrzuca twój pakiet.",
          "TCP odczytuje stratę jako przeciążenie i tnie cwnd o połowę, do 40: <b>multiplicative decrease</b>. (Reno tnie o połowę; CUBIC, domyślny w Linuksie, do 70%.)"
        ],
        "subs": { "rtr": "100 Mbit/s · kolejka pełna", "cwnd": "80 → 40" },
        "metrics": [ { "label": "Strata", "value": "1 pakiet" }, { "label": "cwnd", "value": "40" } ],
        "flows": [ "segment", "odrzucony" ]
      },
      {
        "title": "Potem rośnij o jeden na RTT",
        "text": [
          "Po stracie TCP sonduje delikatnie: <b>additive increase</b>, jeden segment więcej na RTT. 40, 41, 42…",
          "Dojście do 60 zajmuje 20 RTT, całą sekundę, zamiast jednego podwojenia."
        ],
        "subs": { "rtr": "100 Mbit/s · kolejka krótka", "cwnd": "40 → 41 → … → 60" },
        "metrics": [ { "label": "Wzrost", "value": "+1 / RTT" }, { "label": "40 → 60", "value": "1 s" } ],
        "flows": [ "+1", "dane" ]
      },
      {
        "title": "Piła dzieli łącze",
        "text": [
          "W górę o jeden, w dół o połowę przy stracie, powtórz: cwnd rysuje piłę między około 30 a 60 segmentami, co średnio daje blisko 10 Mbit/s przy RTT 50 ms.",
          "Wszystkich dziesięciu nadawców stosuje tę regułę <b>AIMD</b>, więc ich udziały dryfują ku równym bez żadnej koordynacji."
        ],
        "takeaway": "AIMD: dodaj 1 na RTT, tnij o połowę przy stracie. Wielu nadawców ustala się blisko uczciwego udziału.",
        "subs": { "cwnd": "piła 30 ↔ 60", "rtr": "100 Mbit/s · wspólne" },
        "metrics": [ { "label": "Twój udział", "value": "≈10 Mbit/s" }, { "label": "Użycie łącza", "value": "wysokie" } ],
        "flows": [ "≈10 Mbit/s", "≈10 każdy", "100 Mbit/s" ]
      },
      {
        "title": "Dwa limity, wygrywa mniejszy",
        "text": [
          "cwnd chroni sieć; rwnd odbiorcy chroni odbiorcę. TCP wysyła nie więcej niż mniejsze z nich: to <b>efektywne okno</b>.",
          "Jeśli serwer ogłasza tylko 30 segmentów, twoje okno to 30, nawet gdy cwnd to 60."
        ],
        "takeaway": "Okno = min(cwnd, rwnd): głos mają i sieć, i odbiorca.",
        "subs": { "cwnd": "cwnd 60, rwnd 30 → 30" },
        "callout": "rwnd = 30 segmentów"
      }
    ],
    "quiz": [
      {
        "q": "cwnd nadawcy to 64 segmenty, gdy wykrywa stratę po zduplikowanych ACK-ach. Ile wynosi cwnd jedno RTT po cięciu w klasycznym AIMD?",
        "options": [ "33", "1", "65", "128" ],
        "why": "Multiplicative decrease tnie je o połowę do 32, potem additive increase dodaje jeden segment na RTT: 33."
      },
      {
        "q": "Czemu nazywa się to \"slow\" start, skoro podwaja się co RTT?",
        "options": [
          "Bo naprawdę jest wolniejszy niż AIMD",
          "Jest wolny w porównaniu z wysłaniem całego okna naraz, co robiło wczesne TCP",
          "Bo czeka sekundę przed każdym podwojeniem"
        ],
        "why": "Przed slow startem nadawcy od razu wysyłali pełne okno i powodowali zapaść. Zaczynanie od małego jest przy tym \"wolne\", choć wzrost jest wykładniczy."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: gdy duże kolejki szkodzą",
    "summary": "Upload zdjęć zapełnia za duży bufor routera domowego: upload nie przyspiesza, ale każdy pakiet czeka 600 ms, a wideorozmowa się sypie, dopóki AQM nie utrzyma krótkiej kolejki.",
    "nodes": {
      "lap": { "label": "Laptop", "sub": "wysyła 2 GB zdjęć" },
      "ph": { "label": "Telefon Any", "sub": "wideorozmowa" },
      "rtr": { "label": "Router domowy", "sub": "kolejka: pusta", "tag": "router" },
      "net": { "label": "Internet", "sub": "chmura · rozmówca" },
      "aqm": { "label": "AQM: CoDel", "sub": "odrzuć, gdy pakiety czekają > 5 ms" }
    },
    "edges": { "l-r": "zdjęcia", "p-r": "rozmowa", "r-n": "uplink 10 Mbit/s" },
    "steps": [
      {
        "title": "Spokojna sieć: 20 ms",
        "text": [
          "Ana prowadzi wideorozmowę przez domowe łącze z uploadem 10 Mbit/s. Pakiety przechodzą prosto przez <b>kolejkę</b> routera, bo jest pusta.",
          "RTT: 20 ms. Rozmowa jest płynna."
        ],
        "metrics": [ { "label": "RTT", "value": "20 ms" }, { "label": "Uplink", "value": "10 Mbit/s" } ],
        "flows": [ "wideo", "wideo" ]
      },
      {
        "title": "Upload zapełnia łącze",
        "text": [
          "Ktoś zaczyna wysyłać 2 GB zdjęć. TCP powiększa okno, aż ma w locie więcej danych, niż uplink uniesie.",
          "Nadmiar czeka w routerze: tworzy się <b>stała kolejka</b> (standing queue)."
        ],
        "subs": { "rtr": "kolejka: rośnie" },
        "metrics": [ { "label": "Upload", "value": "10 Mbit/s" } ],
        "flows": [ "zdjęcia", "zdjęcia" ]
      },
      {
        "title": "Ogromny bufor: 600 ms czekania",
        "text": [
          "Ten router buforuje około 725 KB. Przy 10 Mbit/s opróżnienie trwa 580 ms, a TCP cofa się dopiero, gdy bufor jest pełny i pakiet ginie.",
          "Kolejka więc zostaje pełna: RTT skacze z 20 ms do 600 ms. To <b>bufferbloat</b>."
        ],
        "subs": { "rtr": "kolejka: 725 KB = 580 ms" },
        "metrics": [ { "label": "RTT", "value": "600 ms" }, { "label": "Upload", "value": "10 Mbit/s" } ],
        "flows": [ "zdjęcia", "zdjęcia" ]
      },
      {
        "title": "Rozmowa czeka za zdjęciami",
        "text": [
          "Pakiety wideo Any trafiają do tej samej kolejki, za 580 ms zdjęć. Jej głos dociera do drugiej strony ponad pół sekundy za późno, a obraz zamarza.",
          "Upload <b>nie przyspieszył</b>; duży bufor tylko dodał wszystkim opóźnienia."
        ],
        "subs": { "ph": "wideorozmowa · zamarza" },
        "metrics": [ { "label": "Opóźn. rozmowy", "value": "+580 ms" } ],
        "flows": [ "zdjęcia", "wideo", "wideo (spóźn.)" ],
        "callout": "\"Słyszysz mnie? …halo?\""
      },
      {
        "title": "AQM: odrzucaj wcześnie, trzymaj kolejkę krótką",
        "text": [
          "<b>Active queue management</b> odrzuca (albo oznacza) pakiety, zanim bufor się zapełni. CoDel działa, gdy pakiety czekają ponad 5 ms dłużej niż przez 100 ms.",
          "Upload trochę zwalnia, kolejka ma kilka ms głębokości, a rozmowa znów jest płynna przy pełnej prędkości uploadu."
        ],
        "takeaway": "Pełna kolejka dodaje opóźnienie, nie szybkość. Trzymaj kolejki krótkie i odrzucaj wcześnie.",
        "subs": { "rtr": "kolejka: ~5 ms", "ph": "wideorozmowa · płynna" },
        "metrics": [ { "label": "RTT", "value": "~25 ms" }, { "label": "Upload", "value": "10 Mbit/s" } ],
        "flows": [ "zdjęcia", "wideo", "razem" ]
      }
    ],
    "quiz": [
      {
        "q": "Uplink 20 Mbit/s stoi za routerem, który trzyma 2,5 MB danych w kolejce. Mniej więcej ile opóźnienia dodaje pełna kolejka?",
        "options": [ "Około 1 sekundy", "Około 125 ms", "Około 10 ms", "Nic, łącze jest szybkie" ],
        "why": "2,5 MB = 20 Mbit; przy 20 Mbit/s opróżnienie trwa 1 s. Każdy pakiet w kolejce czeka tyle samo."
      },
      {
        "q": "Dlaczego większy bufor routera nie przyspiesza uploadu?",
        "options": [
          "Przepustowość ogranicza szybkość łącza; dodatkowy bufor tylko dłużej trzyma pakiety",
          "Większe bufory odrzucają więcej pakietów",
          "TCP ignoruje bufory"
        ],
        "why": "Gdy łącze jest zajęte cały czas, przepustowość równa się szybkości łącza. Głębsza kolejka tylko wydłuża czekanie."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Pasmo × opóźnienie: czemu szybkie łącze bywa wolne",
    "summary": "Łącze 1 Gbit/s z RTT 150 ms potrzebuje 18,75 MB w locie, żeby było zajęte; okno 64 KB używa z tego 0,35%, a małymi transferami rządzą RTT, nie pasmo.",
    "nodes": {
      "a": { "label": "Centrum danych A", "sub": "198.51.100.0/24", "tag": "serwer" },
      "b": { "label": "Centrum danych B", "sub": "203.0.113.0/24", "tag": "serwer" },
      "fl": { "label": "Dane w locie", "sub": "potrzeba: ?" },
      "ana": { "label": "Ana", "sub": "ładuje stronę 50 KB" },
      "near": { "label": "Bliski serwer", "sub": "ta sama strona · RTT 15 ms", "tag": "serwer" }
    },
    "edges": { "a-b": "1 Gbit/s", "b-a": "ACK-i", "ana-b": "strona", "ana-n": "strona" },
    "steps": [
      {
        "title": "Szybka, długa rura",
        "text": [
          "Dwa centra danych po dwóch stronach oceanu: 1 Gbit/s między nimi i RTT 150 ms. Wyobraź sobie łącze jako rurę: pasmo to jej szerokość, opóźnienie jej długość.",
          "Dane, które mieszczą się w środku, to <b>bandwidth-delay product</b> (BDP)."
        ],
        "metrics": [ { "label": "Pasmo", "value": "1 Gbit/s" }, { "label": "RTT", "value": "150 ms" } ],
        "flows": [ "dane", "ACK" ]
      },
      {
        "title": "18,75 MB musi być w locie",
        "text": [
          "Żeby rura była pełna, nadawca musi wysłać dane na całe RTT, zanim wróci pierwszy ACK: 1 Gbit/s × 0,15 s = 150 Mbit = <b>18,75 MB</b>.",
          "Każde mniejsze okno zostawia rurę częściowo pustą."
        ],
        "takeaway": "BDP = pasmo × RTT: bajty, które muszą być jednocześnie niepotwierdzone.",
        "subs": { "fl": "potrzeba: 18,75 MB" },
        "metrics": [ { "label": "BDP", "value": "18,75 MB" } ],
        "flows": [ "18,75 MB" ]
      },
      {
        "title": "Okno 64 KB: 0,35% łącza",
        "text": [
          "Przy staromodnym oknie 64 KB nadawca staje po 64 KB i czeka 150 ms na ACK-i. 64 KB ÷ 0,15 s ≈ 3,5 Mbit/s.",
          "To <b>long fat network</b>: potrzebuje window scaling i dużych buforów socketów, inaczej gigabit stoi bezczynnie."
        ],
        "subs": { "fl": "64 KB z 18,75 MB" },
        "metrics": [ { "label": "Przepustowość", "value": "3,5 Mbit/s" }, { "label": "Użycie łącza", "value": "0,35%" } ],
        "flows": [ "64 KB", "ACK" ]
      },
      {
        "title": "Małe transfery: wygrywa opóźnienie",
        "text": [
          "Ana ładuje stronę 50 KB z centrum danych B, też 150 ms dalej. Wysłanie 50 KB przy 1 Gbit/s trwa 0,4 ms, ale handshake TCP i żądanie kosztują dwa RTT: 300 ms.",
          "Małe transfery są <b>ograniczone opóźnieniem</b> (latency-bound)."
        ],
        "subs": { "ana": "50 KB · 300 ms" },
        "metrics": [ { "label": "Wysłanie 50 KB", "value": "0,4 ms" }, { "label": "RTT-y", "value": "300 ms" } ],
        "flows": [ "SYN…", "GET" ]
      },
      {
        "title": "Szybsze łącze czy krótsza droga?",
        "text": [
          "Przejdź na 10 Gbit/s, a Ana zaoszczędzi około 0,36 ms. Podaj stronę z odległości 15 ms, a zaoszczędzi około 270 ms.",
          "Duże transfery potrzebują okna co najmniej tak dużego jak BDP; małe potrzebują <b>mniej i krótszych</b> RTT."
        ],
        "takeaway": "Duże dane ogranicza okno ÷ RTT; małe żądania liczba RTT.",
        "subs": { "fl": "okno ≥ 18,75 MB", "ana": "50 KB · 30 ms" },
        "metrics": [ { "label": "10× pasmo", "value": "−0,36 ms" }, { "label": "10× bliżej", "value": "−270 ms" } ],
        "flows": [ "30 ms", "18,75 MB" ]
      }
    ],
    "quiz": [
      {
        "q": "Ścieżka 100 Mbit/s ma RTT 80 ms. Ile wynosi jej bandwidth-delay product?",
        "options": [ "1 MB", "8 MB", "100 KB", "12,5 MB" ],
        "why": "100 Mbit/s × 0,08 s = 8 Mbit = 1 MB. Tyle musi być w locie, żeby ścieżka była zajęta."
      },
      {
        "q": "Odpowiedź API 20 KB dociera po 400 ms przez łącze 1 Gbit/s z RTT 200 ms. Co pomoże najbardziej?",
        "options": [
          "Łącze 10 Gbit/s",
          "Większe okno TCP",
          "Ponowne użycie otwartego połączenia albo serwer bliżej klienta"
        ],
        "why": "Samo wysłanie 20 KB trwa mikrosekundy. Czas to dwa RTT; usunięcie jednego albo skrócenie go to jedyny duży zysk."
      }
    ]
  }
});
